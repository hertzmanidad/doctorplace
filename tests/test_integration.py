from __future__ import annotations

from dataclasses import replace
import json
from pathlib import Path
import sqlite3
import sys
import unittest
from unittest.mock import patch

import sqlite_vec

ROOT = Path(__file__).resolve().parents[1]
ENGINE = ROOT / "engine"
sys.path.insert(0, str(ENGINE))

import delta_store as ds
import reflection_learning as rl
import reflection_runtime as rr


class IntegrationTest(unittest.TestCase):
    def connection(self) -> sqlite3.Connection:
        conn = sqlite3.connect(":memory:")
        conn.enable_load_extension(True)
        sqlite_vec.load(conn)
        conn.enable_load_extension(False)
        conn.row_factory = sqlite3.Row
        conn.executescript((ENGINE / "schema.sql").read_text(encoding="utf-8"))
        return conn

    def test_delta_validation_dedup_and_conflict_rollback(self):
        conn = self.connection()
        item = {
            "text": "agua: compuesto químico",
            "source": "wikidata",
            "source_url": "https://www.wikidata.org/wiki/Q283",
            "concept_id": "wikidata:Q283",
        }
        record = ds.DeltaRecord.from_item(item)
        self.assertEqual(ds.validate_record(record), (True, "ok"))
        self.assertEqual(ds.sync_records(conn, [record, record])["accepted"], 1)
        self.assertEqual(len(ds.load_records(conn)), 1)

        missing = ds.DeltaRecord.from_item({"text": "sin fuente", "source": "test"})
        self.assertFalse(ds.validate_record(missing)[0])
        self.assertEqual(ds.sync_records(conn, [missing])["rejected"], 1)

        current = {record.canonical_id: record}
        conflict = ds.DeltaRecord.from_item({**item, "text": "texto conflictivo"}, version=1)
        kept, rejected = ds.apply_deltas(current, [conflict])
        self.assertEqual(len(rejected), 1)
        self.assertEqual(ds.store_fingerprint(list(kept.values())), ds.store_fingerprint([record]))

        newer = ds.DeltaRecord.from_item(item, version=2)
        kept, rejected = ds.apply_deltas(current, [newer])
        self.assertFalse(rejected)
        self.assertEqual(kept[record.canonical_id].version, 2)
        self.assertEqual(current[record.canonical_id].version, 1)  # no mutación
        conn.close()

    def test_reflection_self_test(self):
        result = rr.self_test()
        self.assertTrue(all(result.values()), result)

    def test_reflection_phase_persists_and_measures_holdout(self):
        conn = self.connection()
        result = rr.reflection_phase(conn, gen=7, batch_size=2)
        conn.commit()
        self.assertTrue(result["accepted"], result)
        self.assertFalse(result["rolled_back"])
        self.assertEqual(result["records_saved"], 4)
        self.assertTrue(result["holdout_isolation"])
        self.assertEqual(len(rr.load_records(conn)), 4)
        self.assertEqual(result["validation_after"]["exact_accuracy"], 1.0)
        self.assertEqual(result["validation_after"]["false_positive_rate"], 0.0)
        self.assertEqual(result["validation_after"]["abstention_rate"], 1.0)
        self.assertEqual(rr.load_metrics(conn)["accepted"], True)

        # Una segunda pasada con las mismas semillas no duplica Q&A.
        second = rr.reflection_phase(conn, gen=7, batch_size=2)
        conn.commit()
        self.assertEqual(second["records_saved"], 0)
        self.assertEqual(len(rr.load_records(conn)), 4)
        conn.close()

    def test_reflection_gate_forces_database_rollback(self):
        conn = self.connection()

        def reject(current, candidate, probes, current_metrics=None):
            metrics = current_metrics or rl.evaluate(current, probes)
            return current, metrics, False

        with patch.object(rl, "apply_acceptance_gate", side_effect=reject):
            result = rr.reflection_phase(conn, gen=8, batch_size=2)
        conn.commit()
        self.assertFalse(result["accepted"])
        self.assertTrue(result["rolled_back"])
        self.assertEqual(result["records_saved"], 0)
        self.assertEqual(len(rr.load_records(conn)), 0)
        self.assertEqual(
            result["store_fingerprint_before"], result["store_fingerprint_after"]
        )
        conn.close()

    def test_invalid_reflection_is_not_saved(self):
        conn = self.connection()
        rr.ensure_table(conn)
        record = rl.make_valid_record(123456)
        self.assertIsNotNone(record)
        invalid = replace(record, accepted=False)
        saved = rr.save_records(conn, [invalid])
        self.assertEqual(saved["rejected"], 1)
        self.assertEqual(len(rr.load_records(conn)), 0)
        conn.close()


if __name__ == "__main__":
    unittest.main()
