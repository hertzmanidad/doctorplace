#!/usr/bin/env python3
"""Validación independiente de los artefactos del piloto integrado."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path
import sqlite3
import sys

ROOT = Path(__file__).resolve().parent
ENGINE = ROOT / "engine"
sys.path.insert(0, str(ENGINE))

import delta_store as ds
import reflection_learning as rl
import sqlite_vec


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> None:
    brain_path = ROOT / "brain.json"
    engine_brain_path = ENGINE / "brain.json"
    brain = json.loads(brain_path.read_text(encoding="utf-8"))
    engine_brain = json.loads(engine_brain_path.read_text(encoding="utf-8"))
    assert brain == engine_brain, "brain.json y engine/brain.json difieren"

    delta_records = [ds.DeltaRecord.from_dict(item) for item in brain.get("delta_store", [])]
    delta_validation = [ds.validate_record(record) for record in delta_records]
    assert all(ok for ok, _ in delta_validation), delta_validation

    reflection_records = []
    for item in brain.get("reflection_qa", []):
        record = rl.QARecord(
            canonical_id=item["canonical_id"], seed=int(item["seed"]),
            question=item["question"], answer=item["answer"], source=item["source"],
            source_uri=item["source_uri"], version=int(item["version"]),
            proof=item.get("proof") or {}, role=item.get("role", "imported"),
            accepted=bool(item.get("accepted", True)),
        )
        assert rl.verify_candidate(record)[0], record.canonical_id
        reflection_records.append(record)

    conn = sqlite3.connect(ENGINE / "brain.db")
    conn.enable_load_extension(True)
    sqlite_vec.load(conn)
    conn.enable_load_extension(False)
    conn.row_factory = sqlite3.Row
    integrity = conn.execute("PRAGMA integrity_check").fetchone()[0]
    assert integrity == "ok", integrity
    counts = {
        table: conn.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]
        for table in ("axioms", "delta_store", "reflection_qa", "merkle")
    }
    meta = {row["k"]: row["v"] for row in conn.execute("SELECT k,v FROM meta")}
    conn.close()

    browser_path = ROOT / "tests" / "browser_result.json"
    browser = json.loads(browser_path.read_text(encoding="utf-8")) if browser_path.exists() else None
    if browser is not None:
        assert browser["status"] == "ok" and not browser["page_errors"]
        assert browser.get("paraphrase_reused") is True

    result = {
        "scope": "Piloto acotado del repositorio integrado; no escalado a millones de Q&A/día",
        "brain": {
            "path": str(brain_path),
            "sha256": sha256(brain_path),
            "gen": brain.get("gen"),
            "axioms": len(brain.get("axioms", [])),
            "legacy_logic_axioms_preserved": len(brain.get("logic_axioms", [])),
            "delta_records": len(delta_records),
            "reflection_qa": len(reflection_records),
            "publication_status": brain.get("publication_status"),
            "db_cid": brain.get("db_cid"),
            "ipns": brain.get("ipns"),
            "previous_db_cid_preserved_separately": bool(brain.get("previous_db_cid")),
            "previous_ipns_preserved_separately": bool(brain.get("previous_ipns")),
        },
        "database": {
            "path": str(ENGINE / "brain.db"),
            "sha256": sha256(ENGINE / "brain.db"),
            "integrity_check": integrity,
            "counts": counts,
            "embed_backend": meta.get("embed_backend"),
        },
        "real_ingest": {
            "source": "Wikidata API (una consulta acotada)",
            "concept": delta_records[0].canonical_id if delta_records else None,
            "source_url": delta_records[0].source_url if delta_records else None,
            "validation": "estructural y de proveniencia; no verificación factual independiente",
        },
        "reflection_metrics": brain.get("reflection_metrics"),
        "browser_e2e": browser,
        "limitations": [
            "El backend efectivo del piloto fue hash porque fastembed no está instalado; no se midió embeddings semánticos.",
            "Los deltas factuales tienen URL y hash, pero no una validación factual independiente.",
            "Las Q&A SAT/UNSAT son fixtures lógicos locales, no datos de usuarios ni hechos factuales externos.",
            "No se publicó IPFS/IPNS porque no hay credenciales de entorno disponibles.",
            "No se ejecutó aprendizaje diario programado ni Telegram.",
            "No hay dataset de millones de Q&A/día ni evidencia de ese volumen.",
        ],
    }
    output = ROOT / "pilot_result.json"
    output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"status": "ok", "output": str(output), "brain_sha256": result["brain"]["sha256"], "counts": counts}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
