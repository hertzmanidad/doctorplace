#!/usr/bin/env python3
"""Importa el brain.json local a una base SQLite nueva, sin red ni credenciales."""
from __future__ import annotations

import hashlib
import json
import sqlite3
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

import delta_store as deltas
import reflection_learning as reflection_records
import reflection_runtime as reflection_db
import sqlite_vec


def bootstrap(json_path: Path, db_path: Path) -> dict:
    brain = json.loads(json_path.read_text(encoding="utf-8"))
    if db_path.exists():
        raise FileExistsError(f"No se sobreescribe una base existente: {db_path}")

    conn = sqlite3.connect(db_path)
    conn.enable_load_extension(True)
    sqlite_vec.load(conn)
    conn.enable_load_extension(False)
    conn.row_factory = sqlite3.Row
    conn.executescript((HERE / "schema.sql").read_text(encoding="utf-8"))

    for key, value in {
        "generation": str(brain.get("gen", 0)),
        "logic_merkle_root": str(brain.get("logic_merkle_root") or ""),
        "source": f"bootstrap:{json_path.name}",
        "source_sha256": hashlib.sha256(json_path.read_bytes()).hexdigest(),
    }.items():
        conn.execute(
            "INSERT OR REPLACE INTO meta(k,v) VALUES(?,?)", (key, value)
        )

    imported = 0
    for index, axiom in enumerate(brain.get("axioms", [])):
        source = axiom.get("source_url") or axiom.get("sourceUrl")
        if not isinstance(source, str):
            source = axiom.get("source") if isinstance(axiom.get("source"), str) else ""
        if not source.startswith(("http://", "https://")):
            source = ""
        text = str(axiom.get("text") or "").strip()
        content_hash = hashlib.sha256(text.encode("utf-8")).hexdigest()
        canonical_id = str(axiom.get("id") or f"legacy:{index}")
        conn.execute(
            "INSERT OR REPLACE INTO axioms"
            "(id,text,chakra,hz,eje,modalidad,coherencia,gen,ts,domain,source,"
            "canonical_id,content_hash,delta_version,source_url,proof) "
            "VALUES(?,?,?,?,?,?,?,?,?,'semantic',?,?,?,?,?,?)",
            (
                str(axiom.get("id") or f"legacy:{index}"), text,
                str(axiom.get("chakra") or "ajna"), float(axiom.get("hz") or 0),
                str(axiom.get("eje") or ""), str(axiom.get("modalidad") or "ser"),
                float(axiom.get("coherencia") or 0), int(brain.get("gen") or 0),
                int(brain.get("ts") or 0), source, canonical_id, content_hash, 1,
                source, json.dumps(axiom.get("proof") or {}, ensure_ascii=False),
            ),
        )
        imported += 1

    imported_deltas = 0
    for item in brain.get("delta_store", []):
        record = deltas.DeltaRecord.from_dict(item)
        ok, _ = deltas.validate_record(record)
        if not ok:
            continue
        deltas.sync_records(conn, [record])
        imported_deltas += 1

    reflection_db.ensure_table(conn)
    imported_reflection = 0
    for item in brain.get("reflection_qa", []):
        try:
            record = reflection_records.QARecord(
                canonical_id=str(item["canonical_id"]),
                seed=int(item["seed"]),
                question=str(item["question"]),
                answer=str(item["answer"]),
                source=str(item["source"]),
                source_uri=str(item["source_uri"]),
                version=int(item["version"]),
                proof=item.get("proof") or {},
                role=str(item.get("role") or "imported"),
                accepted=bool(item.get("accepted", True)),
            )
        except (KeyError, TypeError, ValueError):
            continue
        saved = reflection_db.save_records(conn, [record])
        imported_reflection += saved["accepted"]
    if brain.get("reflection_metrics"):
        conn.execute(
            "INSERT OR REPLACE INTO meta(k,v) VALUES('reflection_metrics',?)",
            (json.dumps(brain["reflection_metrics"], ensure_ascii=False, sort_keys=True),),
        )

    conn.commit()
    conn.close()
    return {
        "source": str(json_path),
        "database": str(db_path),
        "legacy_axioms_imported": imported,
        "validated_deltas_imported": imported_deltas,
        "reflection_qa_imported": imported_reflection,
        "source_sha256": hashlib.sha256(json_path.read_bytes()).hexdigest(),
    }


if __name__ == "__main__":
    root = HERE.parent
    result = bootstrap(root / "brain.json", HERE / "brain.db")
    print(json.dumps(result, ensure_ascii=False, indent=2))
