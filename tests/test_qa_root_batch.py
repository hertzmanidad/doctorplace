from __future__ import annotations

import hashlib
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
ENGINE = ROOT / "engine"
sys.path.insert(0, str(ENGINE))

import qa_root_batch as qb
from merkle_publish import build_tree


class QARootBatchTest(unittest.TestCase):
    def test_streaming_root_matches_existing_merkle_tree(self):
        for count in range(0, 80):
            leaves = [
                hashlib.sha256(str(index).encode("utf-8")).hexdigest()
                for index in range(count)
            ]
            streaming = qb.StreamingMerkle()
            for leaf in leaves:
                streaming.add(leaf)
            self.assertEqual(streaming.root(), build_tree(leaves)["root"], count)

    def test_generation_is_root_only_and_verifiable(self):
        with tempfile.TemporaryDirectory() as temporary:
            db_path = Path(temporary) / "qa.db"
            conn = qb.open_database(db_path)
            try:
                manifest = qb.generate_batch(
                    conn, 2, seed_start=100000, db_path=db_path
                )
                self.assertEqual(manifest["verified_count"], 2)
                self.assertEqual(len(manifest["root"]), 64)
                row = conn.execute(
                    "SELECT payload FROM qa_roots WHERE batch_id=?",
                    (manifest["batch_id"],),
                ).fetchone()
                self.assertNotIn("question", row["payload"])
                self.assertNotIn("answer", row["payload"])
                self.assertNotIn("proof", row["payload"])
                tables = {
                    row[0]
                    for row in conn.execute(
                        "SELECT name FROM sqlite_master WHERE type='table'"
                    )
                }
                self.assertNotIn("reflection_qa", tables)
                result = qb.verify_batch(conn, manifest["batch_id"])
                self.assertTrue(result["verified"])
                self.assertEqual(result["records_regenerated"], 2)
            finally:
                conn.close()

    def test_tampered_manifest_is_rejected(self):
        with tempfile.TemporaryDirectory() as temporary:
            db_path = Path(temporary) / "qa.db"
            conn = qb.open_database(db_path)
            try:
                manifest = qb.generate_batch(
                    conn, 1, seed_start=100000, db_path=db_path
                )
                row = conn.execute(
                    "SELECT payload FROM qa_roots WHERE batch_id=?",
                    (manifest["batch_id"],),
                ).fetchone()
                payload = json.loads(row["payload"])
                payload["root"] = "0" * 64
                conn.execute(
                    "UPDATE qa_roots SET payload=? WHERE batch_id=?",
                    (json.dumps(payload, sort_keys=True), manifest["batch_id"]),
                )
                conn.commit()
                with self.assertRaises(ValueError):
                    qb.verify_batch(conn, manifest["batch_id"])
            finally:
                conn.close()

    def test_row_limit_rejects_new_batch(self):
        with tempfile.TemporaryDirectory() as temporary:
            db_path = Path(temporary) / "qa.db"
            conn = qb.open_database(db_path)
            try:
                qb.generate_batch(
                    conn, 1, seed_start=100000, db_path=db_path, max_rows=1
                )
                with self.assertRaises(qb.StorageLimitError):
                    qb.generate_batch(
                        conn,
                        1,
                        seed_start=200000,
                        db_path=db_path,
                        max_rows=1,
                    )
                self.assertEqual(
                    conn.execute("SELECT COUNT(*) FROM qa_roots").fetchone()[0], 1
                )
            finally:
                conn.close()

    def test_byte_limit_rejects_write(self):
        with tempfile.TemporaryDirectory() as temporary:
            db_path = Path(temporary) / "qa.db"
            conn = qb.open_database(db_path)
            try:
                with self.assertRaises(qb.StorageLimitError):
                    qb.generate_batch(
                        conn,
                        1,
                        seed_start=100000,
                        db_path=db_path,
                        max_db_bytes=1,
                    )
                self.assertEqual(
                    conn.execute("SELECT COUNT(*) FROM qa_roots").fetchone()[0], 0
                )
            finally:
                conn.close()

    def test_real_brain_database_is_rejected(self):
        with self.assertRaises(PermissionError):
            qb.open_database(ENGINE / "brain.db")


if __name__ == "__main__":
    unittest.main()
