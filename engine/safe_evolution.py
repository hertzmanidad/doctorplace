#!/usr/bin/env python3
"""Evolución local acotada: propuestas y aprendizaje verificable.

Generar una propuesta NO modifica brain.db ni brain.json. La aplicación manual
requiere approved=True. learn_automatically sólo aplica Q&A SAT/UNSAT
verificadas, con gate, auditoría y rollback, sin modificar el runtime, publicar
IPFS ni contactar Telegram.
"""
from __future__ import annotations

from dataclasses import replace
import hashlib
import json
import os
from pathlib import Path
import re
import sqlite3
import time

import reflection_learning as rl
import reflection_runtime as rr
import autonomy_policy as autonomy
import qa_root_batch as qb
import qa_hybrid as qh

ROOT = Path(__file__).resolve().parent.parent
ENGINE = ROOT / "engine"
DB = ENGINE / "brain.db"
PROPOSALS = ROOT / "proposals"
MAX_ROOT_REQUEST_COUNT = 1000
MAX_HYBRID_REQUEST_COUNT = MAX_ROOT_REQUEST_COUNT
PAYLOAD_KEYS = (
    "type", "version", "records", "metrics", "holdout_isolation",
    "code_changes", "runtime_modified", "approval_required",
    "base_generation", "base_fingerprint",
)
ID_RE = re.compile(r"^[a-f0-9]{64}$")


def _canonical(value: object) -> str:
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def _write_json(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(path.suffix + ".tmp")
    temporary.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    temporary.replace(path)


def _record_from_dict(item: dict) -> rl.QARecord:
    return rl.QARecord(
        canonical_id=str(item["canonical_id"]),
        seed=int(item["seed"]),
        question=str(item["question"]),
        answer=str(item["answer"]),
        source=str(item["source"]),
        source_uri=str(item["source_uri"]),
        version=int(item["version"]),
        proof=item.get("proof") or {},
        role=str(item.get("role") or "proposal"),
        accepted=bool(item.get("accepted", True)),
    )


def _read_only_connection(db_path: Path) -> sqlite3.Connection:
    return sqlite3.connect(f"{db_path.resolve().as_uri()}?mode=ro", uri=True)


def _current_records(db_path: Path) -> list[rl.QARecord]:
    if not db_path.exists():
        return []
    conn = _read_only_connection(db_path)
    conn.row_factory = sqlite3.Row
    try:
        table = conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='reflection_qa'"
        ).fetchone()
        if not table:
            return []
        rows = conn.execute(
            "SELECT * FROM reflection_qa ORDER BY canonical_id,version DESC,ts DESC,qa_hash"
        ).fetchall()
        return [rr._from_row(row) for row in rows]
    finally:
        conn.close()


def _current_generation(db_path: Path) -> int:
    if not db_path.exists():
        return 0
    conn = _read_only_connection(db_path)
    try:
        row = conn.execute("SELECT v FROM meta WHERE k='generation'").fetchone()
        return int(row[0]) if row else 0
    finally:
        conn.close()


def _payload_hash(payload: dict) -> str:
    return hashlib.sha256(_canonical(payload).encode("utf-8")).hexdigest()


def _payload_from_data(data: dict) -> dict:
    return {key: data[key] for key in PAYLOAD_KEYS}


def _store_proposal(payload: dict, status: str) -> dict:
    payload_hash = _payload_hash(payload)
    data = {
        **payload,
        "id": payload_hash,
        "payload_hash": payload_hash,
        "status": status,
        "created_at": int(time.time()),
        "approved": False,
        "applied": False,
    }
    _write_json(PROPOSALS / f"{payload_hash}.json", data)
    return data


def generate_proposal(batch_size: int = 2, seed_offset: int | None = None) -> dict:
    """Genera una propuesta verificable sin escribir en la base ni en el brain."""
    batch_size = max(1, min(int(batch_size), 4))
    current_records = _current_records(DB)
    existing_ids = {record.canonical_id for record in current_records}
    generation = _current_generation(DB)
    if seed_offset is None:
        seed_offset = int(time.time()) % 1_000_000
    base = 700000 + (generation % 1000) * 100000 + int(seed_offset) * 10

    selected = None
    for attempt in range(12):
        start = base + attempt * 1000
        used: set[str] = set()
        validation_size = max(2, batch_size)
        validation_train, validation_ref = rl.make_pair_group(
            start, validation_size, "proposal_validation_train", "proposal_validation", used
        )
        runtime = [
            replace(record, role="proposal")
            for record in rl.generate_valid_group(start + 100000, batch_size, used)
        ]
        unknown = rl.make_reference_group(
            start + 200000, validation_size, "proposal_unknown", used
        )
        training = validation_train + runtime
        if any(record.canonical_id in existing_ids for record in training):
            continue
        selected = (training, validation_ref, unknown)
        break
    if selected is None:
        raise RuntimeError("no se pudo generar un lote nuevo y no duplicado")

    training, validation_ref, unknown = selected
    probes = [rl.Probe(record, record, "validation") for record in validation_ref]
    probes += [rl.Probe(record, None, "unknown") for record in unknown]
    training_hashes = {record.qa_hash for record in training}
    isolated = all(probe.query.qa_hash not in training_hashes for probe in probes)
    if not isolated:
        raise RuntimeError("holdout isolation failed")

    verified: list[rl.QARecord] = []
    rejected = 0
    for record in training:
        ok, _ = rl.verify_candidate(record)
        if ok:
            verified.append(record)
        else:
            rejected += 1

    current_store = rl.build_store(current_records)
    candidate_store = rl.update_store(current_store, verified)
    before = rl.evaluate(current_store, probes)
    candidate_metrics = rl.evaluate(candidate_store, probes)
    kept, after, accepted = rl.apply_acceptance_gate(
        current_store, candidate_store, probes, before
    )
    payload = {
        "type": "reflection_qa_batch",
        "version": 1,
        "records": [record.as_dict() for record in verified],
        "metrics": {
            "before": before,
            "candidate": candidate_metrics,
            "after": after if accepted else before,
            "accepted": accepted,
        },
        "holdout_isolation": isolated,
        "code_changes": [],
        "runtime_modified": False,
        "approval_required": accepted and rejected == 0,
        "base_generation": generation,
        "base_fingerprint": rl.store_fingerprint(current_store),
    }
    # rejected_candidates queda fuera de la firma, como el estado de aprobación.
    payload_hash = _payload_hash(payload)
    data = {
        **payload,
        "id": payload_hash,
        "payload_hash": payload_hash,
        "status": "pending" if accepted and rejected == 0 else "rejected",
        "created_at": int(time.time()),
        "approved": False,
        "applied": False,
        "rejected_candidates": rejected,
    }
    _write_json(PROPOSALS / f"{payload_hash}.json", data)
    return data


def _brain_fingerprints() -> dict[str, str | None]:
    paths = (DB, ENGINE / "brain.json", ROOT / "brain.json")
    return {
        str(path): hashlib.sha256(path.read_bytes()).hexdigest() if path.exists() else None
        for path in paths
    }


def generate_autonomous_proposal(batch_size: int = 2, seed_offset: int | None = None) -> dict:
    """Genera una propuesta local sin aplicar cambios ni tocar el brain."""
    autonomy.require_allowed("generate_proposal")
    before = _brain_fingerprints()
    result = generate_proposal(batch_size=batch_size, seed_offset=seed_offset)
    if _brain_fingerprints() != before:
        raise RuntimeError("la generación autónoma modificó el brain")
    autonomy.audit(
        PROPOSALS,
        "generate_proposal",
        result["id"],
        autonomous=True,
        brain_unchanged=True,
        batch_size=batch_size,
    )
    return result


def _qa_roots_db_path() -> Path:
    return Path(os.environ.get("QA_ROOTS_DB", str(ROOT / "engine" / "qa_roots.db")))


def generate_root_only_batch(
    count: int = 2,
    *,
    seed_start: int | None = None,
    max_attempts: int | None = None,
    db_path: str | Path | None = None,
) -> dict:
    """Genera un manifiesto root-only sin modificar el brain ni aplicarlo."""
    count = 2 if count is None else int(count)
    if not 1 <= count <= MAX_ROOT_REQUEST_COUNT:
        raise ValueError(f"count debe estar entre 1 y {MAX_ROOT_REQUEST_COUNT}")
    if seed_start is None:
        seed_start = int(time.time()) % 1_000_000
    seed_start = int(seed_start)
    if max_attempts is not None:
        max_attempts = int(max_attempts)
    target_db = Path(db_path) if db_path is not None else _qa_roots_db_path()
    audit_dir = Path(os.environ.get("QA_ROOT_AUDIT_DIR", str(PROPOSALS)))
    before = _brain_fingerprints()
    conn = qb.open_database(target_db)
    try:
        # La auditoría registra la solicitud, nunca el texto de las Q&A.
        autonomy.audit(
            audit_dir,
            "generate_root_only_requested",
            None,
            root_only=True,
            count=count,
            seed_start=seed_start,
        )
        manifest = qb.generate_batch(
            conn,
            count,
            seed_start=seed_start,
            max_attempts=max_attempts,
            db_path=target_db,
        )
    finally:
        conn.close()
    after = _brain_fingerprints()
    if before != after:
        raise RuntimeError("el brain cambió durante la generación root-only")
    return {
        "root_only": True,
        "brain_unchanged": True,
        "manifest": manifest,
    }


def verify_root_only_batch(
    batch_id: str, *, db_path: str | Path | None = None
) -> dict:
    """Verifica un manifiesto root-only en la base separada."""
    target_db = Path(db_path) if db_path is not None else _qa_roots_db_path()
    conn = qb.open_database(target_db)
    try:
        return qb.verify_batch(conn, batch_id)
    finally:
        conn.close()


def generate_hybrid_batch(
    count: int = 2,
    *,
    seed_start: int | None = None,
    max_attempts: int | None = None,
    db_path: str | Path | None = None,
    total_target: int = qh.TOTAL_QA_TARGET,
    recent_max_records: int = qh.RECENT_WINDOW,
    recent_max_bytes: int = qh.HARD_MAX_DB_BYTES,
    max_db_bytes: int = qh.HARD_MAX_DB_BYTES,
    max_rows: int | None = qh.TOTAL_QA_TARGET,
    compression_level: int = qh.DEFAULT_COMPRESSION_LEVEL,
) -> dict:
    """Genera el archivo híbrido sin aplicar aprendizaje ni tocar el brain."""
    count = 2 if count is None else int(count)
    if not 1 <= count <= MAX_HYBRID_REQUEST_COUNT:
        raise ValueError(f"count debe estar entre 1 y {MAX_HYBRID_REQUEST_COUNT}")
    if seed_start is None:
        seed_start = int(time.time()) % 1_000_000
    seed_start = int(seed_start)
    if max_attempts is not None:
        max_attempts = int(max_attempts)
    target_db = Path(db_path) if db_path is not None else _qa_roots_db_path()
    audit_dir = Path(os.environ.get("QA_ROOT_AUDIT_DIR", str(PROPOSALS)))
    before = _brain_fingerprints()
    conn = qh.open_hybrid_database(target_db)
    try:
        autonomy.audit(
            audit_dir,
            "generate_hybrid_requested",
            None,
            root_only=True,
            hybrid=True,
            count=count,
            seed_start=seed_start,
            total_target=int(total_target),
            recent_max_records=int(recent_max_records),
            max_db_bytes=int(max_db_bytes),
        )
        manifest = qh.generate_hybrid_batch(
            conn,
            count,
            seed_start=seed_start,
            max_attempts=max_attempts,
            db_path=target_db,
            total_target=int(total_target),
            recent_max_records=int(recent_max_records),
            recent_max_bytes=int(recent_max_bytes),
            max_db_bytes=int(max_db_bytes),
            max_rows=None if max_rows is None else int(max_rows),
            compression_level=int(compression_level),
        )
    finally:
        conn.close()
    after = _brain_fingerprints()
    if before != after:
        raise RuntimeError("el brain cambió durante la generación híbrida")
    return {
        "root_only": True,
        "hybrid": True,
        "brain_unchanged": True,
        "manifest": manifest,
    }


def regenerate_hybrid_batch(
    batch_id: str,
    *,
    seed: int | None = None,
    limit: int = 100,
    db_path: str | Path | None = None,
) -> dict:
    """Regenera bajo demanda desde el archivo separado, sin aplicarlo."""
    target_db = Path(db_path) if db_path is not None else _qa_roots_db_path()
    conn = qh.open_hybrid_database(target_db)
    try:
        return qh.regenerate_batch(
            conn,
            batch_id,
            seed=None if seed is None else int(seed),
            limit=int(limit),
        )
    finally:
        conn.close()


def list_hybrid_recent(limit: int = 20, *, db_path: str | Path | None = None) -> list[dict]:
    """Lee sólo la ventana comprimida; no modifica el brain."""
    target_db = Path(db_path) if db_path is not None else _qa_roots_db_path()
    conn = qh.open_hybrid_database(target_db)
    try:
        return qh.list_recent(conn, int(limit))
    finally:
        conn.close()


def hybrid_archive_summary(*, db_path: str | Path | None = None) -> dict:
    """Devuelve contadores y bytes, sin incluir el contenido de las Q&A."""
    target_db = Path(db_path) if db_path is not None else _qa_roots_db_path()
    conn = qh.open_hybrid_database(target_db)
    try:
        return qh.archive_summary(conn, db_path=target_db)
    finally:
        conn.close()


def prioritize_proposals() -> list[dict]:
    """Devuelve las propuestas pendientes ordenadas por puntuación."""
    autonomy.require_allowed("prioritize_proposals")
    pending = [item for item in list_proposals() if item.get("status") == "pending"]
    pending.sort(
        key=lambda item: (
            item.get("score") is not None,
            item.get("score") or 0,
            item.get("created_at") or 0,
        ),
        reverse=True,
    )
    autonomy.audit(
        PROPOSALS,
        "prioritize_proposals",
        autonomous=True,
        count=len(pending),
    )
    return pending


def _proposal_path(proposal_id: str) -> Path:
    if not ID_RE.fullmatch(proposal_id):
        raise ValueError("identificador de propuesta inválido")
    return PROPOSALS / f"{proposal_id}.json"


def load_proposal(proposal_id: str) -> dict:
    path = _proposal_path(proposal_id)
    data = json.loads(path.read_text(encoding="utf-8"))
    payload = _payload_from_data(data)
    expected = _payload_hash(payload)
    if data.get("id") != proposal_id or data.get("payload_hash") != expected or expected != proposal_id:
        raise ValueError("la propuesta fue modificada o su hash no es válido")
    return data


def list_proposals() -> list[dict]:
    if not PROPOSALS.exists():
        return []
    result = []
    for path in PROPOSALS.glob("*.json"):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        result.append(summary(data))
    return sorted(result, key=lambda item: item.get("created_at", 0), reverse=True)


def summary(data: dict) -> dict:
    metrics = data.get("metrics") or {}
    candidate = metrics.get("candidate") or {}
    return {
        "id": data.get("id"),
        "type": data.get("type"),
        "status": data.get("status"),
        "created_at": data.get("created_at"),
        "records_count": len(data.get("records") or []),
        "score": candidate.get("score"),
        "approved": bool(data.get("approved")),
        "applied": bool(data.get("applied")),
        "approval_required": bool(data.get("approval_required")),
        "code_changes": data.get("code_changes") or [],
        "runtime_modified": bool(data.get("runtime_modified")),
    }


def _restore_file(path: Path, content: bytes | None) -> None:
    if content is None:
        path.unlink(missing_ok=True)
    else:
        path.write_bytes(content)


def approve_proposal(
    proposal_id: str,
    approved: bool = False,
    *,
    approval_source: str = "explicit",
) -> dict:
    """Aplica Q&A verificadas con permiso explícito o learn_local; nunca modifica código."""
    if approval_source == "automatic":
        autonomy.require_allowed("learn_local")
    elif approval_source != "explicit":
        raise ValueError("origen de aprobación no permitido")
    if approved is not True:
        raise PermissionError("se requiere aprobación explícita")
    data = load_proposal(proposal_id)
    if data.get("status") == "applied":
        return summary(data)
    if data.get("status") != "pending" or not data.get("approval_required"):
        raise ValueError("la propuesta no está pendiente de aprobación")
    if data.get("type") != "reflection_qa_batch" or data.get("code_changes"):
        raise ValueError("tipo de propuesta no permitido")
    if data.get("runtime_modified"):
        raise ValueError("la propuesta no puede modificar el runtime")
    if (
        _current_generation(DB) != data.get("base_generation")
        or rl.store_fingerprint(rl.build_store(_current_records(DB))) != data.get("base_fingerprint")
    ):
        raise ValueError("el brain cambió desde la propuesta; genera una nueva")

    records = [_record_from_dict(item) for item in data.get("records") or []]
    if not records or any(not rl.verify_candidate(record)[0] for record in records):
        raise ValueError("la propuesta contiene Q&A no verificadas")

    import pulse

    conn = pulse.open_db(path=DB)
    brain_paths = [ENGINE / "brain.json", ROOT / "brain.json"]
    backups = {path: path.read_bytes() if path.exists() else None for path in brain_paths}
    savepoint = False
    try:
        rr.ensure_table(conn)
        conn.execute("SAVEPOINT safe_apply")
        savepoint = True
        saved = rr.save_records(conn, records)
        if saved["rejected"]:
            raise RuntimeError("la base rechazó candidatos de la propuesta")

        row = conn.execute("SELECT v FROM meta WHERE k='generation'").fetchone()
        last_merkle = conn.execute("SELECT COALESCE(MAX(gen),0) FROM merkle").fetchone()[0]
        new_gen = max(int(row[0]) if row else 0, int(last_merkle)) + 1
        cid = pulse.state_hash(conn)[:32]
        parent = conn.execute("SELECT cid FROM merkle ORDER BY gen DESC LIMIT 1").fetchone()
        conn.execute(
            "INSERT INTO merkle(gen,cid,parent_cid,state_hash,n_axioms,n_vectors,ts) "
            "VALUES(?,?,?,?,?,?,?)",
            (
                new_gen, cid, parent["cid"] if parent else None, cid,
                conn.execute("SELECT COUNT(*) FROM axioms").fetchone()[0],
                conn.execute("SELECT COUNT(*) FROM vectors").fetchone()[0],
                int(time.time()),
            ),
        )
        conn.execute("UPDATE meta SET v=? WHERE k='generation'", (str(new_gen),))
        # Exporta localmente, sin publish_ipfs ni ninguna llamada externa.
        pulse.write_brain_json(conn, new_gen, cid)
        conn.execute(
            "INSERT OR REPLACE INTO meta(k,v) VALUES('safe_evolution_last',?)",
            (_canonical({"proposal_id": proposal_id, "approved": True, "ts": int(time.time())}),),
        )
        conn.execute("RELEASE SAVEPOINT safe_apply")
        savepoint = False
        conn.commit()
    except Exception:
        if savepoint:
            try:
                conn.execute("ROLLBACK TO SAVEPOINT safe_apply")
                conn.execute("RELEASE SAVEPOINT safe_apply")
            except Exception:
                pass
        conn.rollback()
        for path, content in backups.items():
            _restore_file(path, content)
        raise
    finally:
        conn.close()

    data.update({
        "status": "applied",
        "approved": True,
        "applied": True,
        "applied_at": int(time.time()),
        "brain_sha256": hashlib.sha256((ROOT / "brain.json").read_bytes()).hexdigest(),
    })
    _write_json(_proposal_path(proposal_id), data)
    autonomy.audit(
        PROPOSALS,
        "approve_proposal",
        proposal_id,
        approved=True,
        applied=True,
        source=approval_source,
    )
    return summary(data)


def reject_proposal(proposal_id: str) -> dict:
    data = load_proposal(proposal_id)
    if data.get("status") != "pending":
        raise ValueError("la propuesta no está pendiente")
    data.update({"status": "rejected", "approved": False, "rejected_at": int(time.time())})
    _write_json(_proposal_path(proposal_id), data)
    autonomy.audit(
        PROPOSALS,
        "reject_proposal",
        proposal_id,
        approved=False,
        applied=False,
    )
    return summary(data)


def learn_automatically(batch_size: int = 2, seed_offset: int | None = None) -> dict:
    """Ejecuta un ciclo local de aprendizaje con gate, auditoría y rollback.

    No programa tareas, no modifica el runtime y no realiza publicación externa.
    """
    autonomy.require_allowed("learn_local")
    proposal = generate_autonomous_proposal(
        batch_size=batch_size,
        seed_offset=seed_offset,
    )
    if proposal.get("status") != "pending" or not proposal.get("approval_required"):
        autonomy.audit(
            PROPOSALS,
            "learn_automatically",
            proposal["id"],
            automatic=True,
            applied=False,
        )
        return {
            "proposal": summary(proposal),
            "applied": False,
            "automatic": True,
        }

    result = approve_proposal(
        proposal["id"],
        approved=True,
        approval_source="automatic",
    )
    autonomy.audit(
        PROPOSALS,
        "learn_automatically",
        proposal["id"],
        automatic=True,
        applied=True,
    )
    return {
        "proposal": result,
        "applied": True,
        "automatic": True,
    }


def main() -> None:
    import argparse

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["generate", "list", "approve", "reject"], nargs="?", default="generate")
    parser.add_argument("proposal_id", nargs="?")
    parser.add_argument("--batch-size", type=int, default=2)
    parser.add_argument("--seed-offset", type=int)
    parser.add_argument("--yes", action="store_true", help="confirma explícitamente la aplicación")
    args = parser.parse_args()

    if args.action == "generate":
        result = summary(generate_proposal(args.batch_size, args.seed_offset))
    elif args.action == "list":
        result = list_proposals()
    elif args.action == "approve":
        if not args.proposal_id or not args.yes:
            parser.error("approve requiere ID y --yes")
        result = approve_proposal(args.proposal_id, approved=args.yes)
    else:
        if not args.proposal_id:
            parser.error("reject requiere ID")
        result = reject_proposal(args.proposal_id)
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
