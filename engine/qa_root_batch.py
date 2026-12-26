#!/usr/bin/env python3
"""Generación local de Q&A SAT/UNSAT con almacenamiento root-only.

Este módulo es una herramienta batch opt-in. No escribe en brain.db, no
exporta brain.json, no programa tareas y no publica nada externamente.

La generación verifica cada candidato y calcula una raíz Merkle en streaming.
Sólo se guarda un manifiesto compacto con semillas, contadores, hashes y raíz.
Las preguntas, respuestas y pruebas no se persisten en esta tabla.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import platform
import sqlite3
import sys
import time
from pathlib import Path
from typing import Callable

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

import reflection_learning as rl
from merkle_publish import node_hash

KIND = "local-reflection-qa-root-v1"
ZERO_ROOT = "0" * 64
DEFAULT_DB = HERE / "qa_roots.db"
DEFAULT_MAX_DB_BYTES = 16 * 1024 * 1024
DEFAULT_MAX_ROWS = 10_000
MAX_BATCH_COUNT = 10_000_000
CODE_FILES = (
    "reflection_learning.py",
    "formula_generator.py",
    "sat_solver.py",
    "merkle_publish.py",
    "qa_root_batch.py",
)

ROOTS_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS qa_roots (
    batch_id    TEXT PRIMARY KEY,
    root        TEXT NOT NULL,
    payload     TEXT NOT NULL,
    created_ts  INTEGER NOT NULL
)
"""


class StorageLimitError(RuntimeError):
    """Se rechaza una escritura que superaría los límites de almacenamiento."""


def canonical_json(value: object) -> bytes:
    return json.dumps(
        value, ensure_ascii=False, sort_keys=True, separators=(",", ":")
    ).encode("utf-8")


def code_fingerprint(engine_dir: Path | None = None) -> str:
    """Hash completo del código que participa en la regeneración."""
    base = Path(engine_dir) if engine_dir is not None else HERE
    digest = hashlib.sha256()
    for name in CODE_FILES:
        digest.update(name.encode("utf-8"))
        digest.update(b"\0")
        digest.update((base / name).read_bytes())
        digest.update(b"\0")
    return digest.hexdigest()


def qa_leaf_hash(record: rl.QARecord) -> str:
    """Hash canónico del registro completo, sin guardar el registro."""
    return hashlib.sha256(rl.encoded(record)).hexdigest()


class StreamingMerkle:
    """Merkle con duplicado del último nodo, igual que build_tree().

    Mantiene sólo un nodo pendiente por nivel: memoria O(log n), no O(n).
    """

    def __init__(self) -> None:
        self._pending: list[str | None] = []
        self.count = 0

    @staticmethod
    def _add_to(pending: list[str | None], level: int, value: str) -> None:
        while True:
            if level == len(pending):
                pending.append(value)
                return
            left = pending[level]
            if left is None:
                pending[level] = value
                return
            pending[level] = None
            value = node_hash(left, value)
            level += 1

    def add(self, leaf: str) -> None:
        self._add_to(self._pending, 0, leaf)
        self.count += 1

    def root(self) -> str:
        if self.count == 0:
            return ZERO_ROOT
        pending = list(self._pending)
        # Finaliza los nodos impares de abajo hacia arriba. No se duplica
        # el último nodo cuando ya es la única raíz restante.
        while sum(value is not None for value in pending) > 1:
            level = next(
                index for index, value in enumerate(pending) if value is not None
            )
            value = pending[level]
            assert value is not None
            pending[level] = None
            self._add_to(pending, level + 1, node_hash(value, value))
        return next(value for value in pending if value is not None)


def ensure_schema(conn: sqlite3.Connection) -> None:
    conn.execute(ROOTS_TABLE_SQL)
    conn.row_factory = sqlite3.Row


def _is_real_brain_db(path: str | Path) -> bool:
    if str(path) == ":memory:":
        return False
    candidate = Path(path).resolve()
    real_paths = {
        (HERE / "brain.db").resolve(),
        (HERE.parent / "brain.db").resolve(),
    }
    return candidate in real_paths or candidate.name == "brain.db"


def open_database(path: str | Path = DEFAULT_DB) -> sqlite3.Connection:
    """Abre una base separada; rechaza cualquier archivo llamado brain.db."""
    if _is_real_brain_db(path):
        raise PermissionError("no se permite escribir en una base brain.db")
    if str(path) != ":memory:":
        Path(path).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(path))
    ensure_schema(conn)
    conn.commit()
    return conn


def _database_size(path: str | Path | None) -> int:
    if path is None or str(path) == ":memory:":
        return 0
    base = Path(path)
    total = base.stat().st_size if base.exists() else 0
    for suffix in ("-wal", "-shm"):
        sidecar = Path(str(base) + suffix)
        if sidecar.exists():
            total += sidecar.stat().st_size
    return total


def _validate_limits(
    count: int, max_attempts: int, max_db_bytes: int | None, max_rows: int | None
) -> None:
    if count < 1 or count > MAX_BATCH_COUNT:
        raise ValueError(f"count debe estar entre 1 y {MAX_BATCH_COUNT}")
    if max_attempts < count:
        raise ValueError("max_attempts debe ser al menos count")
    if max_db_bytes is not None and max_db_bytes < 1:
        raise ValueError("max_db_bytes debe ser positivo o None")
    if max_rows is not None and max_rows < 1:
        raise ValueError("max_rows debe ser positivo o None")


def _guard_before(
    conn: sqlite3.Connection,
    db_path: str | Path | None,
    max_db_bytes: int | None,
    max_rows: int | None,
) -> None:
    if max_rows is not None:
        rows = conn.execute("SELECT COUNT(*) FROM qa_roots").fetchone()[0]
        if rows >= max_rows:
            raise StorageLimitError("se alcanzó max_rows")
    if max_db_bytes is not None and _database_size(db_path) >= max_db_bytes:
        raise StorageLimitError("la base ya alcanzó max_db_bytes")


def _remove_inserted(conn: sqlite3.Connection, batch_id: str) -> None:
    conn.execute("DELETE FROM qa_roots WHERE batch_id=?", (batch_id,))
    conn.commit()


def _guard_after(
    conn: sqlite3.Connection,
    db_path: str | Path | None,
    batch_id: str,
    max_db_bytes: int | None,
    max_rows: int | None,
) -> None:
    too_many_rows = max_rows is not None and conn.execute(
        "SELECT COUNT(*) FROM qa_roots"
    ).fetchone()[0] > max_rows
    too_many_bytes = max_db_bytes is not None and _database_size(db_path) > max_db_bytes
    if too_many_rows or too_many_bytes:
        _remove_inserted(conn, batch_id)
        raise StorageLimitError("la escritura superó el límite de almacenamiento")


def _run_batch(
    seed_start: int,
    requested_count: int,
    max_attempts: int,
    on_verified: Callable[[rl.QARecord], None] | None = None,
) -> dict:
    """Genera y verifica sin acumular registros; devuelve sólo contadores/root."""
    tree = StreamingMerkle()
    attempts = 0
    candidates = 0
    verified = 0
    seed = seed_start
    while verified < requested_count:
        if attempts >= max_attempts:
            raise RuntimeError(
                f"no se pudieron generar {requested_count} Q&A verificadas; "
                f"se examinaron {attempts} semillas"
            )
        record = rl.make_valid_record(seed)
        attempts += 1
        if record is not None:
            candidates += 1
            ok, _ = rl.verify_candidate(record)
            if ok:
                verified += 1
                if on_verified is not None:
                    on_verified(record)
                tree.add(qa_leaf_hash(record))
        seed += 1
    return {
        "seed_end": seed_start + attempts - 1,
        "attempts": attempts,
        "candidates": candidates,
        "verified_count": verified,
        "rejected_count": attempts - verified,
        "root": tree.root(),
    }


def _manifest_from_row(row: sqlite3.Row) -> dict:
    payload = json.loads(row["payload"])
    if hashlib.sha256(row["payload"].encode("utf-8")).hexdigest() != row["batch_id"]:
        raise ValueError("el batch_id no coincide con el payload")
    if payload.get("root") != row["root"]:
        raise ValueError("la raíz de la fila no coincide con el payload")
    return {**payload, "batch_id": row["batch_id"], "created_ts": row["created_ts"]}


def generate_batch(
    conn: sqlite3.Connection,
    count: int,
    *,
    seed_start: int = 700000,
    max_attempts: int | None = None,
    db_path: str | Path | None = None,
    max_db_bytes: int | None = DEFAULT_MAX_DB_BYTES,
    max_rows: int | None = DEFAULT_MAX_ROWS,
    engine_dir: Path | None = None,
) -> dict:
    """Genera un lote root-only y guarda un manifiesto inmutable."""
    if seed_start < 0:
        raise ValueError("seed_start debe ser no negativo")
    if max_attempts is None:
        max_attempts = count * 100 + 1000
    _validate_limits(count, max_attempts, max_db_bytes, max_rows)
    ensure_schema(conn)
    _guard_before(conn, db_path, max_db_bytes, max_rows)

    run = _run_batch(seed_start, count, max_attempts)
    core = {
        "kind": KIND,
        "seed_start": seed_start,
        "seed_end": run["seed_end"],
        "requested_count": count,
        "attempts": run["attempts"],
        "candidates": run["candidates"],
        "verified_count": run["verified_count"],
        "rejected_count": run["rejected_count"],
        "root": run["root"],
        "code_hash": code_fingerprint(engine_dir),
        "py_version": platform.python_version(),
        "max_attempts": max_attempts,
        "generator": rl.SOURCE,
        "verifier": rl.VERIFIER,
    }
    payload = canonical_json(core).decode("utf-8")
    batch_id = hashlib.sha256(payload.encode("utf-8")).hexdigest()
    created_ts = int(time.time())

    existing = conn.execute(
        "SELECT batch_id,root,payload,created_ts FROM qa_roots WHERE batch_id=?",
        (batch_id,),
    ).fetchone()
    if existing is not None:
        if existing["payload"] != payload or existing["root"] != run["root"]:
            raise ValueError("conflicto de batch_id")
        return _manifest_from_row(existing)

    try:
        conn.execute(
            "INSERT INTO qa_roots(batch_id,root,payload,created_ts) VALUES(?,?,?,?)",
            (batch_id, run["root"], payload, created_ts),
        )
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    _guard_after(conn, db_path, batch_id, max_db_bytes, max_rows)
    row = conn.execute(
        "SELECT batch_id,root,payload,created_ts FROM qa_roots WHERE batch_id=?",
        (batch_id,),
    ).fetchone()
    return _manifest_from_row(row)


def verify_batch(
    conn: sqlite3.Connection, batch_id: str, *, engine_dir: Path | None = None
) -> dict:
    """Regenera un manifiesto sin escribir Q&A ni modificar la base."""
    ensure_schema(conn)
    row = conn.execute(
        "SELECT batch_id,root,payload,created_ts FROM qa_roots WHERE batch_id=?",
        (batch_id,),
    ).fetchone()
    if row is None:
        raise ValueError("lote no encontrado")
    manifest = _manifest_from_row(row)
    if manifest.get("kind") != KIND:
        raise ValueError("tipo de lote no compatible")
    current_hash = code_fingerprint(engine_dir)
    if current_hash != manifest["code_hash"]:
        raise ValueError("el código actual no coincide con code_hash del lote")

    run = _run_batch(
        manifest["seed_start"], manifest["requested_count"], manifest["max_attempts"]
    )
    expected = {
        "seed_end": manifest["seed_end"],
        "attempts": manifest["attempts"],
        "candidates": manifest["candidates"],
        "verified_count": manifest["verified_count"],
        "rejected_count": manifest["rejected_count"],
        "root": manifest["root"],
    }
    if run != expected:
        raise ValueError("la regeneración no reproduce el manifiesto")
    warnings = []
    if platform.python_version() != manifest["py_version"]:
        warnings.append("Python actual difiere del registrado; la raíz sí coincidió")
    return {
        "batch_id": batch_id,
        "verified": True,
        "root": manifest["root"],
        "records_regenerated": manifest["verified_count"],
        "warnings": warnings,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    subparsers = parser.add_subparsers(dest="command", required=True)

    generate = subparsers.add_parser("generate", help="genera un lote root-only")
    generate.add_argument("--count", type=int, required=True)
    generate.add_argument("--seed-start", type=int, default=700000)
    generate.add_argument("--max-attempts", type=int)
    generate.add_argument("--db", default=str(DEFAULT_DB))
    generate.add_argument("--max-db-bytes", type=int, default=DEFAULT_MAX_DB_BYTES)
    generate.add_argument("--max-rows", type=int, default=DEFAULT_MAX_ROWS)

    verify = subparsers.add_parser("verify", help="regenera y verifica un lote")
    verify.add_argument("batch_id")
    verify.add_argument("--db", default=str(DEFAULT_DB))

    args = parser.parse_args(argv)
    try:
        conn = open_database(args.db)
        try:
            if args.command == "generate":
                result = generate_batch(
                    conn,
                    args.count,
                    seed_start=args.seed_start,
                    max_attempts=args.max_attempts,
                    db_path=args.db,
                    max_db_bytes=args.max_db_bytes,
                    max_rows=args.max_rows,
                )
            else:
                result = verify_batch(conn, args.batch_id)
            print(json.dumps(result, ensure_ascii=False, sort_keys=True))
        finally:
            conn.close()
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
