"""Adaptador SQLite y fase acotada de reflexión para pulse().

Las Q&A generadas son fixtures lógicos SAT/UNSAT, no hechos factuales externos.
La verificación regenera la fórmula y comprueba modelo o UNSAT exhaustivo.
"""
from __future__ import annotations

from dataclasses import replace
import json
import sqlite3
import time

import reflection_learning as rl


TABLE_SQL = """
CREATE TABLE IF NOT EXISTS reflection_qa (
    qa_hash      TEXT PRIMARY KEY,
    canonical_id TEXT NOT NULL,
    seed         INTEGER NOT NULL,
    question     TEXT NOT NULL,
    answer       TEXT NOT NULL,
    source       TEXT NOT NULL,
    source_uri   TEXT NOT NULL,
    version      INTEGER NOT NULL,
    proof        TEXT NOT NULL,
    role         TEXT NOT NULL,
    accepted     INTEGER NOT NULL,
    content_hash TEXT NOT NULL,
    object_key   TEXT NOT NULL,
    ts           INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_reflection_canonical
    ON reflection_qa(canonical_id, version);
"""


def ensure_table(conn: sqlite3.Connection) -> None:
    for statement in TABLE_SQL.split(";"):
        if statement.strip():
            conn.execute(statement)


def _from_row(row: sqlite3.Row) -> rl.QARecord:
    try:
        proof = json.loads(row["proof"])
    except (TypeError, ValueError):
        proof = {}
    return rl.QARecord(
        canonical_id=row["canonical_id"],
        seed=int(row["seed"]),
        question=row["question"],
        answer=row["answer"],
        source=row["source"],
        source_uri=row["source_uri"],
        version=int(row["version"]),
        proof=proof,
        role=row["role"],
        accepted=bool(row["accepted"]),
    )


def load_records(conn: sqlite3.Connection, latest_only: bool = False) -> list[rl.QARecord]:
    """Carga Q&A; latest_only conserva un hecho por ID canónico y versión."""
    ensure_table(conn)
    rows = conn.execute(
        "SELECT * FROM reflection_qa "
        "ORDER BY canonical_id,version DESC,ts DESC,qa_hash"
    ).fetchall()
    records = [_from_row(row) for row in rows]
    if not latest_only:
        return records
    return list(rl.update_store({}, records).values())


def save_records(conn: sqlite3.Connection, records: list[rl.QARecord]) -> dict:
    """Verifica y guarda Q&A sin sobrescribir una versión conflictiva."""
    accepted = 0
    rejected = 0
    duplicates = 0
    for record in records:
        ok, _ = rl.verify_candidate(record)
        if not ok:
            rejected += 1
            continue
        existing = conn.execute(
            "SELECT content_hash,qa_hash FROM reflection_qa "
            "WHERE canonical_id=? AND version=?",
            (record.canonical_id, record.version),
        ).fetchall()
        if any(row["content_hash"] != record.fact_hash for row in existing):
            rejected += 1
            continue
        if any(row["qa_hash"] == record.qa_hash for row in existing):
            duplicates += 1
            continue
        conn.execute(
            "INSERT OR REPLACE INTO reflection_qa"
            "(qa_hash,canonical_id,seed,question,answer,source,source_uri,version,"
            "proof,role,accepted,content_hash,object_key,ts) "
            "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (
                record.qa_hash, record.canonical_id, record.seed, record.question,
                record.answer, record.source, record.source_uri, record.version,
                json.dumps(record.proof, ensure_ascii=False, sort_keys=True),
                record.role, int(record.accepted), record.fact_hash,
                record.object_key, int(time.time()),
            ),
        )
        accepted += 1
    return {"accepted": accepted, "rejected": rejected, "duplicates": duplicates}


def _runtime_fixture(gen: int, batch_size: int):
    """Separa entrenamiento, paráfrasis de holdout y sondas desconocidas."""
    used: set[str] = set()
    validation_size = max(2, batch_size)
    validation_train, validation_ref = rl.make_pair_group(
        100000 + gen * 10000,
        validation_size,
        "runtime_validation_train",
        "validation",
        used,
    )
    runtime = rl.generate_valid_group(
        200000 + gen * 10000, batch_size, used
    )
    runtime = [replace(record, role="runtime") for record in runtime]
    unknown = rl.make_reference_group(
        300000 + gen * 10000, validation_size, "unknown", used
    )
    training = validation_train + runtime
    probes = [rl.Probe(record, record, "validation") for record in validation_ref]
    probes += [rl.Probe(record, None, "unknown") for record in unknown]
    training_hashes = {record.qa_hash for record in training}
    isolated = all(probe.query.qa_hash not in training_hashes for probe in probes)
    return training, probes, isolated


def _metrics_meta(result: dict) -> str:
    return json.dumps(result, ensure_ascii=False, sort_keys=True)


def reflection_phase(conn: sqlite3.Connection, gen: int, batch_size: int = 4) -> dict:
    """Aplica un lote con gate de aceptación y rollback atómico.

    El holdout seen mide paráfrasis de hechos de entrenamiento; las sondas
    unknown deben abstenerse. Ninguna de estas métricas prueba generalización
    semántica ni veracidad factual.
    """
    batch_size = max(1, min(int(batch_size), 20))
    ensure_table(conn)
    training, probes, isolated = _runtime_fixture(gen, batch_size)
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

    current_store = rl.build_store(load_records(conn, latest_only=True))
    candidate_store = rl.update_store(current_store, verified)
    before = rl.evaluate(current_store, probes)
    candidate_metrics = rl.evaluate(candidate_store, probes)
    kept, after, accepted = rl.apply_acceptance_gate(
        current_store, candidate_store, probes, before
    )

    result = {
        "scope": "reflexión local SAT/UNSAT; no veracidad factual",
        "gen": gen,
        "batch_size": batch_size,
        "records_generated": len(training),
        "records_verified": len(verified),
        "records_rejected": rejected,
        "holdout_isolation": isolated,
        "validation_before": before,
        "validation_candidate": candidate_metrics,
        "accepted": accepted,
        "rolled_back": not accepted,
        "records_saved": 0,
        "store_fingerprint_before": rl.store_fingerprint(current_store),
        "store_fingerprint_after": rl.store_fingerprint(kept),
    }

    # La tabla ya existe antes del savepoint: executescript no debe confirmar
    # una transacción a mitad de la fase.
    conn.execute("SAVEPOINT reflection_phase")
    try:
        if accepted:
            saved = save_records(conn, verified)
            result["records_saved"] = saved["accepted"]
            result["records_rejected"] += saved["rejected"]
            result["duplicates"] = saved["duplicates"]
            if saved["rejected"]:
                accepted = False
                result["accepted"] = False
                result["rolled_back"] = True
                result["store_fingerprint_after"] = rl.store_fingerprint(current_store)
                result["validation_after"] = before
        if accepted:
            result["validation_after"] = after
            result["store_fingerprint_after"] = rl.store_fingerprint(candidate_store)
            conn.execute("RELEASE SAVEPOINT reflection_phase")
        else:
            conn.execute("ROLLBACK TO SAVEPOINT reflection_phase")
            conn.execute("RELEASE SAVEPOINT reflection_phase")
            result["validation_after"] = before
            result["store_fingerprint_after"] = rl.store_fingerprint(current_store)
        conn.execute(
            "INSERT OR REPLACE INTO meta(k,v) VALUES('reflection_metrics',?)",
            (_metrics_meta(result),),
        )
    except Exception:
        conn.execute("ROLLBACK TO SAVEPOINT reflection_phase")
        conn.execute("RELEASE SAVEPOINT reflection_phase")
        raise
    return result


def load_metrics(conn: sqlite3.Connection) -> dict | None:
    row = conn.execute("SELECT v FROM meta WHERE k='reflection_metrics'").fetchone()
    if not row:
        return None
    try:
        return json.loads(row["v"])
    except (TypeError, ValueError):
        return None


def self_test() -> dict:
    """Pruebas deterministas de dedup, holdout, rechazo y rollback."""
    used: set[str] = set()
    train, reference = rl.make_pair_group(
        900000, 4, "self_train", "self_holdout", used
    )
    probes = [rl.Probe(record, record, "self_holdout") for record in reference]
    probes += [rl.Probe(record, None, "unknown") for record in reference[:1]]
    # La última sonda unknown usa una paráfrasis del mismo hecho; se sustituye
    # por un concepto fuera del grupo para que sea una negativa real.
    unknown = rl.make_reference_group(910000, 1, "unknown", used)
    probes[-1] = rl.Probe(unknown[0], None, "unknown")

    duplicate = rl.build_store([train[0], train[0]])
    paraphrase = rl.build_store([train[0], reference[0]])
    invalid = [replace(record, accepted=False) for record in train]
    invalid_ok = all(not rl.verify_candidate(record)[0] for record in invalid)
    rollback_ok = rl.rollback_self_test(train, probes)
    current = rl.build_store(train)
    candidate = rl.update_store(current, train[1:])
    kept, _, accepted = rl.apply_acceptance_gate(current, candidate, probes)
    return {
        "exact_duplicate_dedup": len(duplicate) == 1,
        "paraphrase_fact_dedup": len(paraphrase) == 1,
        "invalid_candidates_rejected": invalid_ok,
        "rollback_gate": rollback_ok,
        "holdout_isolation": all(
            probe.query.qa_hash not in {record.qa_hash for record in train}
            for probe in probes
        ),
        "gate_accepts_valid_candidate": accepted,
        "gate_preserves_store": rl.store_fingerprint(kept) == rl.store_fingerprint(
            current if not accepted else candidate
        ),
    }
