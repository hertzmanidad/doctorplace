from __future__ import annotations

import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
ENGINE = ROOT / "engine"
sys.path.insert(0, str(ENGINE))

import qa_hybrid as hybrid
import qa_root_batch as qb


class QAHybridTest(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temporary.name) / "archive.db"
        self.conn = hybrid.open_hybrid_database(self.db_path)

    def tearDown(self):
        self.conn.close()
        self.temporary.cleanup()

    def generate(self, count: int, seed: int, **overrides):
        options = {
            "db_path": self.db_path,
            "total_target": 20,
            "recent_max_records": 3,
        }
        options.update(overrides)
        return hybrid.generate_hybrid_batch(
            self.conn, count, seed_start=seed, **options
        )

    def test_recent_are_compressed_and_history_regenerates(self):
        manifest = self.generate(5, 100000, total_target=8)
        self.assertEqual(manifest["verified_count"], 5)
        self.assertEqual(manifest["archive"]["total_verified"], 5)
        self.assertEqual(manifest["archive"]["recent_records"], 3)

        row = self.conn.execute(
            "SELECT payload, typeof(payload) AS kind FROM recent_qa LIMIT 1"
        ).fetchone()
        self.assertEqual(row["kind"], "blob")
        self.assertGreater(len(row["payload"]), 0)
        root_payload = self.conn.execute(
            "SELECT payload FROM qa_roots WHERE batch_id=?",
            (manifest["batch_id"],),
        ).fetchone()["payload"]
        self.assertNotIn("question", root_payload)
        self.assertNotIn("answer", root_payload)

        recent = hybrid.list_recent(self.conn, 10)
        self.assertEqual(len(recent), 3)
        self.assertEqual(
            [item["seed"] for item in recent],
            sorted((item["seed"] for item in recent), reverse=True),
        )
        all_regenerated = hybrid.regenerate_batch(
            self.conn, manifest["batch_id"], limit=10
        )
        self.assertTrue(all_regenerated["verified"])
        self.assertEqual(all_regenerated["records_returned"], 5)
        evicted_seed = all_regenerated["records"][0]["seed"]
        self.assertNotIn(evicted_seed, {item["seed"] for item in recent})
        one = hybrid.regenerate_batch(
            self.conn, manifest["batch_id"], seed=evicted_seed, limit=1
        )
        self.assertEqual(one["records_returned"], 1)
        self.assertEqual(one["records"][0]["seed"], evicted_seed)
        self.assertTrue(qb.verify_batch(self.conn, manifest["batch_id"])["verified"])

    def test_fifo_eviction_and_total_target_are_deterministic(self):
        first = self.generate(3, 100000, total_target=5, recent_max_records=2)
        second = self.generate(2, 200000, total_target=5, recent_max_records=2)
        recent = hybrid.list_recent(self.conn, 10)
        self.assertEqual(len(recent), 2)
        self.assertEqual({item["batch_id"] for item in recent}, {second["batch_id"]})
        self.assertEqual(second["archive"]["total_verified"], 5)

        before = hybrid.archive_summary(
            self.conn, db_path=self.db_path, total_target=5, recent_max_records=2
        )
        with self.assertRaises(ValueError):
            self.generate(2, 300000, total_target=5, recent_max_records=2)
        after = hybrid.archive_summary(
            self.conn, db_path=self.db_path, total_target=5, recent_max_records=2
        )
        self.assertEqual(after["total_verified"], before["total_verified"])
        self.assertEqual(after["recent_records"], before["recent_records"])
        self.assertEqual(
            self.conn.execute("SELECT COUNT(*) FROM qa_roots").fetchone()[0], 2
        )
        repeated = self.generate(2, 200000, total_target=5, recent_max_records=2)
        self.assertEqual(repeated["batch_id"], second["batch_id"])
        self.assertNotEqual(first["batch_id"], second["batch_id"])

    def test_byte_limit_rolls_back_root_and_recent(self):
        with self.assertRaises(qb.StorageLimitError):
            self.generate(1, 100000, recent_max_bytes=1)
        self.assertEqual(
            self.conn.execute("SELECT COUNT(*) FROM qa_roots").fetchone()[0], 0
        )
        self.assertEqual(
            self.conn.execute("SELECT COUNT(*) FROM recent_qa").fetchone()[0], 0
        )
        with self.assertRaises(qb.StorageLimitError):
            self.generate(1, 200000, max_db_bytes=1)
        with self.assertRaises(ValueError):
            self.generate(1, 300000, max_db_bytes=hybrid.HARD_MAX_DB_BYTES + 1)
        with self.assertRaises(ValueError):
            self.generate(1, 400000, recent_max_records=hybrid.RECENT_WINDOW + 1)
        with self.assertRaises(ValueError):
            hybrid.archive_summary(
                self.conn, db_path=self.db_path, max_db_bytes=hybrid.HARD_MAX_DB_BYTES + 1
            )

    def test_memory_mode_and_page_cap(self):
        memory = hybrid.open_hybrid_database(":memory:")
        try:
            result = hybrid.generate_hybrid_batch(
                memory,
                2,
                seed_start=600000,
                db_path=":memory:",
                total_target=2,
                recent_max_records=1,
            )
            self.assertTrue(result["archive"]["within_limits"])
            self.assertEqual(len(hybrid.list_recent(memory, 2)), 1)
        finally:
            memory.close()

        before = hybrid._footprint(self.conn, self.db_path)
        page_size = self.conn.execute("PRAGMA page_size").fetchone()[0]
        cap = before + page_size
        try:
            result = self.generate(
                2,
                500000,
                total_target=20,
                recent_max_records=2,
                max_db_bytes=cap,
            )
        except qb.StorageLimitError:
            self.assertEqual(
                self.conn.execute("SELECT COUNT(*) FROM qa_roots").fetchone()[0], 0
            )
        else:
            self.assertLessEqual(result["archive"]["db_bytes"], cap)
        self.assertLessEqual(hybrid._footprint(self.conn, self.db_path), cap)

    def test_tampered_recent_blob_is_rejected(self):
        manifest = self.generate(2, 100000, recent_max_records=2)
        row = self.conn.execute("SELECT id,payload FROM recent_qa LIMIT 1").fetchone()
        self.conn.execute(
            "UPDATE recent_qa SET payload=? WHERE id=?",
            (b"not-a-zlib-blob", row["id"]),
        )
        self.conn.commit()
        with self.assertRaises(ValueError):
            hybrid.list_recent(self.conn, 10)
        self.assertTrue(qb.verify_batch(self.conn, manifest["batch_id"])["verified"])

    def test_brain_paths_are_rejected_without_modification(self):
        paths = [ENGINE / "brain.db", ENGINE / "brain.json", ROOT / "brain.json"]
        before = {
            path: hashlib.sha256(path.read_bytes()).hexdigest()
            for path in paths
            if path.exists()
        }
        for path in paths:
            with self.assertRaises(PermissionError):
                hybrid.open_hybrid_database(path)
        after = {
            path: hashlib.sha256(path.read_bytes()).hexdigest()
            for path in paths
            if path.exists()
        }
        self.assertEqual(before, after)

    def test_cli_executes_small_batch_and_status(self):
        db_path = Path(self.temporary.name) / "cli.db"
        command = [
            sys.executable,
            str(ENGINE / "qa_hybrid.py"),
            "generate",
            "--count",
            "1",
            "--seed-start",
            "500000",
            "--db",
            str(db_path),
            "--total-target",
            "1",
            "--recent-max-records",
            "1",
        ]
        generated = subprocess.run(command, capture_output=True, text=True, timeout=60)
        self.assertEqual(generated.returncode, 0, generated.stderr)
        payload = json.loads(generated.stdout)
        self.assertEqual(payload["verified_count"], 1)
        status = subprocess.run(
            [
                sys.executable,
                str(ENGINE / "qa_hybrid.py"),
                "status",
                "--db",
                str(db_path),
                "--total-target",
                "1",
                "--recent-max-records",
                "1",
            ],
            capture_output=True,
            text=True,
            timeout=60,
        )
        self.assertEqual(status.returncode, 0, status.stderr)
        self.assertEqual(json.loads(status.stdout)["total_verified"], 1)


if __name__ == "__main__":
    unittest.main()
