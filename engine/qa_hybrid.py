#!/usr/bin/env python3
"""Archivo híbrido local y acotado para Q&A verificadas.

Genera Q&A SAT/UNSAT deterministas, conserva las recientes comprimidas en un
SQLite separado y guarda un manifiesto Merkle por lote. El historial completo
se regenera desde las semillas; no se guarda en brain.db ni exporta brain.json.

No programa tareas, no contacta servicios externos y no aplica aprendizaje.
El número total predeterminado es 100.000 Q&A, la ventana reciente es de 10.000
registros y el archivo, sus sidecars, blobs e índices no pueden superar 1 GiB.
"""
from __future__ import annotations

import argparse
from collections import deque
import hashlib
import json
import platform
import sqlite3
import sys
import time
import zlib
from pathlib import Path

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

import reflection_learning as rl
import qa_root_batch as qb

TOTAL_QA_TARGET = 100_000
RECENT_WINDOW = 10_000
HARD_MAX_DB_BYTES = 1024 * 1024 * 1024
DEFAULT_COMPRESSION_LEVEL = 6
MAX_HYBRID_BATCH_COUNT = TOTAL_QA_TARGET

RECENT_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS recent_qa (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    batch_id     TEXT NOT NULL,
    seed         INTEGER NOT NULL,
    canonical_id TEXT NOT NULL,
    qa_hash      TEXT NOT NULL,
    payload      BLOB NOT NULL,
    created_ts   INTEGER NOT NULL,
    UNIQUE(batch_id, seed)
)
"""
RECENT_INDEX_SQL = """
CREATE UNIQUE INDEX IF NOT EXISTS idx_recent_qa_batch_seed
ON recent_qa(batch_id, seed)
"""


def _ensure_schema(conn: sqlite3.Connection) -> None:
    qb.ensure_schema(conn)
    conn.execute(RECENT_TABLE_SQL)
    conn.execute(RECENT_INDEX_SQL)
    conn.row_factory = sqlite3.Row


def _guard_db_path(path: str | Path) -> None:
    if str(path) == ":memory:":
        return
    candidate = Path(path).resolve()
    forbidden = {
        (HERE / "brain.db").resolve(),
        (HERE.parent / "brain.db").resolve(),
        (HERE / "brain.json").resolve(),
        (HERE.parent / "brain.json").resolve(),
    }
    if (
        candidate in forbidden
        or candidate.name == "brain.json"
        or candidate.name.startswith("brain.db")
    ):
        raise PermissionError("no se permite escribir en un archivo brain")


def open_hybrid_database(path: str | Path = qb.DEFAULT_DB) -> sqlite3.Connection:
    """Abre la base separada y crea únicamente su esquema de archivo."""
    _guard_db_path(path)
    conn = qb.open_database(path)
    _ensure_schema(conn)
    conn.commit()
    return conn


def _record_from_dict(data: dict) -> rl.QARecord:
    return rl.QARecord(
        canonical_id=str(data["canonical_id"]),
        seed=int(data["seed"]),
        question=str(data["question"]),
        answer=str(data["answer"]),
        source=str(data["source"]),
        source_uri=str(data["source_uri"]),
        version=int(data["version"]),
        proof=data.get("proof") or {},
        role=str(data.get("role", "generated")),
        accepted=bool(data.get("accepted", True)),
    )


def _sidecar_bytes(path: str | Path | None) -> int:
    if path is None or str(path) == ":memory:":
        return 0
    base = Path(path)
    total = 0
    # El journal también cuenta durante una escritura transaccional.
    for suffix in ("-wal", "-shm", "-journal"):
        sidecar = Path(str(base) + suffix)
        if sidecar.exists():
            total += sidecar.stat().st_size
    return total


def _footprint(conn: sqlite3.Connection, db_path: str | Path | None) -> int:
    """Cuenta páginas SQLite (blobs e índices incluidos) y sidecars."""
    page_size = int(conn.execute("PRAGMA page_size").fetchone()[0])
    page_count = int(conn.execute("PRAGMA page_count").fetchone()[0])
    allocated = page_size * page_count
    if db_path is None or str(db_path) == ":memory:":
        return allocated
    base = Path(db_path)
    on_disk = base.stat().st_size if base.exists() else 0
    return max(on_disk, allocated) + _sidecar_bytes(db_path)


def _validate_configuration(
    count: int,
    seed_start: int,
    max_attempts: int,
    total_target: int,
    recent_max_records: int,
    recent_max_bytes: int,
    max_db_bytes: int,
    max_rows: int | None,
    compression_level: int,
) -> None:
    if seed_start < 0:
        raise ValueError("seed_start debe ser no negativo")
    if not 1 <= total_target <= TOTAL_QA_TARGET:
        raise ValueError(f"total_target debe estar entre 1 y {TOTAL_QA_TARGET}")
    if not 1 <= count <= min(MAX_HYBRID_BATCH_COUNT, total_target):
        raise ValueError("count supera el lote o el objetivo total permitido")
    if max_attempts < count:
        raise ValueError("max_attempts debe ser al menos count")
    if not 1 <= recent_max_records <= RECENT_WINDOW:
        raise ValueError(f"recent_max_records debe estar entre 1 y {RECENT_WINDOW}")
    if not 1 <= recent_max_bytes <= HARD_MAX_DB_BYTES:
        raise ValueError("recent_max_bytes supera el tope duro de 1 GiB")
    if not 1 <= max_db_bytes <= HARD_MAX_DB_BYTES:
        raise ValueError("max_db_bytes debe ser positivo y no superar 1 GiB")
    if max_rows is not None and max_rows < 1:
        raise ValueError("max_rows debe ser positivo o None")
    if not 0 <= compression_level <= 9:
        raise ValueError("compression_level debe estar entre 0 y 9")


def _stored_total(conn: sqlite3.Connection) -> int:
    """Suma los manifiestos; las Q&A evictadas siguen contando para el total."""
    total = 0
    rows = conn.execute("SELECT payload FROM qa_roots").fetchall()
    for row in rows:
        payload = json.loads(row["payload"])
        value = payload.get("verified_count")
        if not isinstance(value, int) or value < 0:
            raise ValueError("manifiesto con verified_count inválido")
        total += value
    return total


def _recent_stats(conn: sqlite3.Connection) -> tuple[int, int]:
    row = conn.execute(
        "SELECT COUNT(*) AS n, COALESCE(SUM(LENGTH(payload)),0) AS bytes "
        "FROM recent_qa"
    ).fetchone()
    return int(row["n"]), int(row["bytes"])


def archive_summary(
    conn: sqlite3.Connection,
    *,
    db_path: str | Path | None = None,
    total_target: int = TOTAL_QA_TARGET,
    recent_max_records: int = RECENT_WINDOW,
    recent_max_bytes: int = HARD_MAX_DB_BYTES,
    max_db_bytes: int = HARD_MAX_DB_BYTES,
) -> dict:
    """Devuelve contadores y consumo sin devolver texto de las Q&A."""
    if not 1 <= total_target <= TOTAL_QA_TARGET:
        raise ValueError(f"total_target debe estar entre 1 y {TOTAL_QA_TARGET}")
    if not 1 <= recent_max_records <= RECENT_WINDOW:
        raise ValueError(f"recent_max_records debe estar entre 1 y {RECENT_WINDOW}")
    if not 1 <= recent_max_bytes <= HARD_MAX_DB_BYTES:
        raise ValueError("recent_max_bytes supera el tope duro de 1 GiB")
    if not 1 <= max_db_bytes <= HARD_MAX_DB_BYTES:
        raise ValueError("max_db_bytes debe ser positivo y no superar 1 GiB")
    _ensure_schema(conn)
    total = _stored_total(conn)
    recent_count, recent_bytes = _recent_stats(conn)
    root_batches = int(conn.execute("SELECT COUNT(*) FROM qa_roots").fetchone()[0])
    db_bytes = _footprint(conn, db_path)
    return {
        "root_batches": root_batches,
        "total_verified": total,
        "total_target": total_target,
        "remaining": max(0, total_target - total),
        "recent_records": recent_count,
        "recent_limit": recent_max_records,
        "recent_compressed_bytes": recent_bytes,
        "recent_bytes_limit": recent_max_bytes,
        "db_bytes": db_bytes,
        "max_db_bytes": max_db_bytes,
        "within_limits": (
            total <= total_target
            and recent_count <= recent_max_records
            and recent_bytes <= recent_max_bytes
            and db_bytes <= max_db_bytes
        ),
    }


def _insert_recent(
    conn: sqlite3.Connection,
    record: rl.QARecord,
    batch_id: str,
    created_ts: int,
    compression_level: int,
) -> None:
    compressed = zlib.compress(rl.encoded(record), level=compression_level)
    conn.execute(
        "INSERT INTO recent_qa"
        "(batch_id,seed,canonical_id,qa_hash,payload,created_ts) "
        "VALUES(?,?,?,?,?,?)",
        (
            batch_id,
            record.seed,
            record.canonical_id,
            record.qa_hash,
            sqlite3.Binary(compressed),
            created_ts,
        ),
    )


def _enforce_recent_limits(
    conn: sqlite3.Connection, max_records: int, max_bytes: int
) -> None:
    """Eviction FIFO determinista por id; nunca borra manifiestos."""
    while True:
        count, bytes_used = _recent_stats(conn)
        if count <= max_records and bytes_used <= max_bytes:
            return
        oldest = conn.execute(
            "SELECT id FROM recent_qa ORDER BY id ASC LIMIT 1"
        ).fetchone()
        if oldest is None:
            return
        if count == 1 and bytes_used > max_bytes:
            raise qb.StorageLimitError(
                "recent_max_bytes no permite conservar la Q&A más reciente"
            )
        conn.execute("DELETE FROM recent_qa WHERE id=?", (oldest["id"],))


def _set_page_cap(
    conn: sqlite3.Connection, db_path: str | Path | None, max_db_bytes: int
) -> None:
    """Impide que SQLite crezca más allá del presupuesto de páginas."""
    page_size = int(conn.execute("PRAGMA page_size").fetchone()[0])
    current_pages = int(conn.execute("PRAGMA page_count").fetchone()[0])
    # Deja margen para sidecars y una página de metadatos durante la escritura.
    reserve = _sidecar_bytes(db_path) + page_size
    max_pages = max(1, (max_db_bytes - reserve) // page_size)
    if current_pages > max_pages:
        raise qb.StorageLimitError("la base ya supera max_db_bytes")
    conn.execute(f"PRAGMA max_page_count={max_pages}")


def _manifest_row(conn: sqlite3.Connection, batch_id: str) -> sqlite3.Row | None:
    return conn.execute(
        "SELECT batch_id,root,payload,created_ts FROM qa_roots WHERE batch_id=?",
        (batch_id,),
    ).fetchone()


def _with_archive(
    conn: sqlite3.Connection,
    manifest: dict,
    *,
    db_path: str | Path | None,
    total_target: int,
    recent_max_records: int,
    recent_max_bytes: int,
    max_db_bytes: int,
) -> dict:
    return {
        **manifest,
        "archive": archive_summary(
            conn,
            db_path=db_path,
            total_target=total_target,
            recent_max_records=recent_max_records,
            recent_max_bytes=recent_max_bytes,
            max_db_bytes=max_db_bytes,
        ),
    }


def generate_hybrid_batch(
    conn: sqlite3.Connection,
    count: int,
    *,
    seed_start: int = 700000,
    max_attempts: int | None = None,
    db_path: str | Path | None = None,
    total_target: int = TOTAL_QA_TARGET,
    recent_max_records: int = RECENT_WINDOW,
    recent_max_bytes: int = HARD_MAX_DB_BYTES,
    max_db_bytes: int = HARD_MAX_DB_BYTES,
    max_rows: int | None = TOTAL_QA_TARGET,
    compression_level: int = DEFAULT_COMPRESSION_LEVEL,
    engine_dir: Path | None = None,
) -> dict:
    """Genera un lote y guarda sus recientes comprimidas de forma atómica.

    La memoria de generación se limita a la última ventana de registros. Si el
    lote es mayor que esa ventana, sólo se conservan las más recientes; el resto
    puede regenerarse desde el manifiesto y sus semillas.
    """
    if db_path is not None:
        _guard_db_path(db_path)
    if max_attempts is None:
        max_attempts = count * 100 + 1000
    _validate_configuration(
        count,
        seed_start,
        max_attempts,
        total_target,
        recent_max_records,
        recent_max_bytes,
        max_db_bytes,
        max_rows,
        compression_level,
    )
    _ensure_schema(conn)
    conn.commit()
    # DELETE evita sidecars WAL persistentes en esta base de archivo local.
    conn.execute("PRAGMA journal_mode=DELETE").fetchone()
    conn.commit()

    root_rows = int(conn.execute("SELECT COUNT(*) FROM qa_roots").fetchone()[0])
    if max_rows is not None and root_rows >= max_rows:
        raise qb.StorageLimitError("se alcanzó max_rows")
    if _footprint(conn, db_path) >= max_db_bytes:
        raise qb.StorageLimitError("la base ya alcanzó max_db_bytes")
    _set_page_cap(conn, db_path, max_db_bytes)

    # deque(maxlen) acota memoria incluso para un lote grande.
    recent_records: deque[rl.QARecord] = deque(maxlen=recent_max_records)
    run = qb._run_batch(
        seed_start, count, max_attempts, on_verified=recent_records.append
    )
    core = {
        "kind": qb.KIND,
        "seed_start": seed_start,
        "seed_end": run["seed_end"],
        "requested_count": count,
        "attempts": run["attempts"],
        "candidates": run["candidates"],
        "verified_count": run["verified_count"],
        "rejected_count": run["rejected_count"],
        "root": run["root"],
        "code_hash": qb.code_fingerprint(engine_dir),
        "py_version": platform.python_version(),
        "max_attempts": max_attempts,
        "generator": rl.SOURCE,
        "verifier": rl.VERIFIER,
    }
    payload = qb.canonical_json(core).decode("utf-8")
    batch_id = hashlib.sha256(payload.encode("utf-8")).hexdigest()
    created_ts = int(time.time())

    existing = _manifest_row(conn, batch_id)
    if existing is not None:
        if existing["payload"] != payload or existing["root"] != run["root"]:
            raise ValueError("conflicto de batch_id")
        # No resucita registros que una eviction posterior pudiera haber borrado.
        return _with_archive(
            conn,
            qb._manifest_from_row(existing),
            db_path=db_path,
            total_target=total_target,
            recent_max_records=recent_max_records,
            recent_max_bytes=recent_max_bytes,
            max_db_bytes=max_db_bytes,
        )

    stored_total = _stored_total(conn)
    if stored_total + count > total_target:
        raise ValueError(
            f"el lote superaría total_target={total_target}; "
            f"quedan {max(0, total_target - stored_total)} Q&A"
        )

    try:
        conn.execute("BEGIN IMMEDIATE")
        # La generación dura más que una escritura: revalidamos bajo el lock.
        concurrent = _manifest_row(conn, batch_id)
        if concurrent is not None:
            if concurrent["payload"] != payload or concurrent["root"] != run["root"]:
                raise ValueError("conflicto de batch_id")
            conn.rollback()
            return _with_archive(
                conn,
                qb._manifest_from_row(concurrent),
                db_path=db_path,
                total_target=total_target,
                recent_max_records=recent_max_records,
                recent_max_bytes=recent_max_bytes,
                max_db_bytes=max_db_bytes,
            )
        current_rows = int(conn.execute("SELECT COUNT(*) FROM qa_roots").fetchone()[0])
        if max_rows is not None and current_rows >= max_rows:
            raise qb.StorageLimitError("se alcanzó max_rows")
        if _stored_total(conn) + count > total_target:
            raise ValueError("otro lote ocupó el total disponible")
        if _footprint(conn, db_path) >= max_db_bytes:
            raise qb.StorageLimitError("la base ya alcanzó max_db_bytes")
        for record in recent_records:
            _insert_recent(conn, record, batch_id, created_ts, compression_level)
        _enforce_recent_limits(conn, recent_max_records, recent_max_bytes)
        conn.execute(
            "INSERT INTO qa_roots(batch_id,root,payload,created_ts) VALUES(?,?,?,?)",
            (batch_id, run["root"], payload, created_ts),
        )
        # page_count incluye blobs e índices; sidecars se suman aparte.
        # Con journal DELETE, el commit elimina el journal y no añade páginas:
        # el footprint final no puede superar el valor validado aquí.
        if _footprint(conn, db_path) > max_db_bytes:
            raise qb.StorageLimitError("la escritura superó max_db_bytes")
        conn.commit()
    except qb.StorageLimitError:
        conn.rollback()
        raise
    except sqlite3.OperationalError as error:
        conn.rollback()
        if "full" in str(error).lower() or "disk" in str(error).lower():
            raise qb.StorageLimitError("SQLite alcanzó el límite de páginas") from error
        raise
    except Exception:
        conn.rollback()
        raise

    row = _manifest_row(conn, batch_id)
    if row is None:
        raise RuntimeError("el manifiesto insertado no está disponible")
    result = _with_archive(
        conn,
        qb._manifest_from_row(row),
        db_path=db_path,
        total_target=total_target,
        recent_max_records=recent_max_records,
        recent_max_bytes=recent_max_bytes,
        max_db_bytes=max_db_bytes,
    )
    return result


def list_recent(conn: sqlite3.Connection, limit: int = 20) -> list[dict]:
    """Descomprime y valida las Q&A recientes, de la más nueva a la antigua."""
    if not 1 <= limit <= 1000:
        raise ValueError("limit debe estar entre 1 y 1000")
    _ensure_schema(conn)
    rows = conn.execute(
        "SELECT batch_id,seed,qa_hash,payload FROM recent_qa "
        "ORDER BY id DESC LIMIT ?",
        (limit,),
    ).fetchall()
    result = []
    for row in rows:
        try:
            data = json.loads(zlib.decompress(row["payload"]).decode("utf-8"))
            record = _record_from_dict(data)
        except (ValueError, KeyError, TypeError, zlib.error) as error:
            raise ValueError("blob reciente corrupto") from error
        if record.qa_hash != row["qa_hash"]:
            raise ValueError("el hash de una Q&A reciente no coincide")
        if not rl.verify_candidate(record)[0]:
            raise ValueError("una Q&A reciente ya no supera la verificación")
        result.append(
            {
                "batch_id": row["batch_id"],
                "seed": row["seed"],
                "record": record.as_dict(),
            }
        )
    return result


def _load_manifest(conn: sqlite3.Connection, batch_id: str) -> dict:
    _ensure_schema(conn)
    row = _manifest_row(conn, batch_id)
    if row is None:
        raise ValueError("lote no encontrado")
    manifest = qb._manifest_from_row(row)
    if manifest.get("kind") != qb.KIND:
        raise ValueError("tipo de lote no compatible")
    return manifest


def _check_regeneration(manifest: dict, run: dict) -> None:
    expected = {
        key: manifest[key]
        for key in (
            "seed_end",
            "attempts",
            "candidates",
            "verified_count",
            "rejected_count",
            "root",
        )
    }
    if run != expected:
        raise ValueError("la regeneración no reproduce el manifiesto")


def regenerate_batch(
    conn: sqlite3.Connection,
    batch_id: str,
    *,
    seed: int | None = None,
    limit: int = 100,
    engine_dir: Path | None = None,
) -> dict:
    """Regenera bajo demanda sin insertar Q&A en la base."""
    if not 1 <= limit <= 1000:
        raise ValueError("limit debe estar entre 1 y 1000")
    manifest = _load_manifest(conn, batch_id)
    if qb.code_fingerprint(engine_dir) != manifest["code_hash"]:
        raise ValueError("el código actual no coincide con code_hash del lote")
    selected: list[dict] = []
    found = False

    def collect(record: rl.QARecord) -> None:
        nonlocal found
        if seed is not None and record.seed != seed:
            return
        found = True
        if len(selected) < limit:
            selected.append(record.as_dict())

    run = qb._run_batch(
        manifest["seed_start"],
        manifest["requested_count"],
        manifest["max_attempts"],
        on_verified=collect,
    )
    _check_regeneration(manifest, run)
    if seed is not None and not found:
        raise ValueError("la semilla no pertenece a una Q&A verificada del lote")
    warnings = []
    if platform.python_version() != manifest["py_version"]:
        warnings.append("Python actual difiere del registrado; la raíz sí coincidió")
    return {
        "batch_id": batch_id,
        "verified": True,
        "root": manifest["root"],
        "records": selected,
        "records_returned": len(selected),
        "warnings": warnings,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    subparsers = parser.add_subparsers(dest="command", required=True)

    generate = subparsers.add_parser("generate", help="genera un lote híbrido")
    generate.add_argument("--count", type=int, required=True)
    generate.add_argument("--seed-start", type=int, default=700000)
    generate.add_argument("--max-attempts", type=int)
    generate.add_argument("--db", default=str(qb.DEFAULT_DB))
    generate.add_argument("--total-target", type=int, default=TOTAL_QA_TARGET)
    generate.add_argument("--recent-max-records", type=int, default=RECENT_WINDOW)
    generate.add_argument("--recent-max-bytes", type=int, default=HARD_MAX_DB_BYTES)
    generate.add_argument("--max-db-bytes", type=int, default=HARD_MAX_DB_BYTES)
    generate.add_argument("--max-rows", type=int, default=TOTAL_QA_TARGET)
    generate.add_argument("--compression-level", type=int, default=DEFAULT_COMPRESSION_LEVEL)

    verify = subparsers.add_parser("verify", help="regenera y verifica un manifiesto")
    verify.add_argument("batch_id")
    verify.add_argument("--db", default=str(qb.DEFAULT_DB))

    recent = subparsers.add_parser("recent", help="lee Q&A recientes descomprimidas")
    recent.add_argument("--db", default=str(qb.DEFAULT_DB))
    recent.add_argument("--limit", type=int, default=20)

    regenerate = subparsers.add_parser(
        "regenerate", help="regenera Q&A bajo demanda sin persistirlas"
    )
    regenerate.add_argument("batch_id")
    regenerate.add_argument("--db", default=str(qb.DEFAULT_DB))
    regenerate.add_argument("--seed", type=int)
    regenerate.add_argument("--limit", type=int, default=100)

    status = subparsers.add_parser("status", help="muestra consumo y contadores")
    status.add_argument("--db", default=str(qb.DEFAULT_DB))
    status.add_argument("--total-target", type=int, default=TOTAL_QA_TARGET)
    status.add_argument("--recent-max-records", type=int, default=RECENT_WINDOW)
    status.add_argument("--recent-max-bytes", type=int, default=HARD_MAX_DB_BYTES)
    status.add_argument("--max-db-bytes", type=int, default=HARD_MAX_DB_BYTES)

    args = parser.parse_args(argv)
    try:
        conn = open_hybrid_database(args.db)
        try:
            if args.command == "generate":
                result = generate_hybrid_batch(
                    conn,
                    args.count,
                    seed_start=args.seed_start,
                    max_attempts=args.max_attempts,
                    db_path=args.db,
                    total_target=args.total_target,
                    recent_max_records=args.recent_max_records,
                    recent_max_bytes=args.recent_max_bytes,
                    max_db_bytes=args.max_db_bytes,
                    max_rows=args.max_rows,
                    compression_level=args.compression_level,
                )
            elif args.command == "verify":
                result = qb.verify_batch(conn, args.batch_id)
            elif args.command == "recent":
                result = list_recent(conn, args.limit)
            elif args.command == "regenerate":
                result = regenerate_batch(
                    conn, args.batch_id, seed=args.seed, limit=args.limit
                )
            else:
                result = archive_summary(
                    conn,
                    db_path=args.db,
                    total_target=args.total_target,
                    recent_max_records=args.recent_max_records,
                    recent_max_bytes=args.recent_max_bytes,
                    max_db_bytes=args.max_db_bytes,
                )
            print(json.dumps(result, ensure_ascii=False, sort_keys=True))
        finally:
            conn.close()
    except Exception as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
