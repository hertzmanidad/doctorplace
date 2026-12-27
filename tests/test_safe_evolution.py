from __future__ import annotations

import hashlib
import json
from pathlib import Path
import shutil
import sqlite3
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "engine"))

import pulse
import safe_evolution as safe


class SafeEvolutionTest(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.root = Path(self.temporary.name) / "repo"
        self.engine = self.root / "engine"
        self.engine.mkdir(parents=True)
        self.db = self.engine / "brain.db"
        shutil.copy(ROOT / "engine" / "brain.db", self.db)
        shutil.copy(ROOT / "engine" / "pulse.py", self.engine / "pulse.py")
        shutil.copy(ROOT / "brain.json", self.root / "brain.json")
        shutil.copy(ROOT / "engine" / "brain.json", self.engine / "brain.json")
        self.proposals = self.root / "proposals"
        self.patches = [
            patch.object(safe, "ROOT", self.root),
            patch.object(safe, "ENGINE", self.engine),
            patch.object(safe, "DB", self.db),
            patch.object(safe, "PROPOSALS", self.proposals),
            patch.object(pulse, "HERE", self.engine),
            patch.object(pulse, "DB", self.db),
        ]
        for patcher in self.patches:
            patcher.start()

    def tearDown(self):
        for patcher in reversed(self.patches):
            patcher.stop()
        self.temporary.cleanup()

    def digest(self, path: Path) -> str:
        return hashlib.sha256(path.read_bytes()).hexdigest()

    def test_generate_is_non_mutating_and_requires_approval(self):
        before_db = self.digest(self.db)
        before_brain = self.digest(self.root / "brain.json")
        proposal = safe.generate_proposal(batch_size=2, seed_offset=123)
        self.assertEqual(proposal["status"], "pending")
        self.assertEqual(len(proposal["records"]), 4)
        self.assertEqual(proposal["code_changes"], [])
        self.assertFalse(proposal["runtime_modified"])
        self.assertEqual(self.digest(self.db), before_db)
        self.assertEqual(self.digest(self.root / "brain.json"), before_brain)
        self.assertEqual(safe.load_proposal(proposal["id"])["id"], proposal["id"])
        with self.assertRaises(PermissionError):
            safe.approve_proposal(proposal["id"], approved=False)
        self.assertEqual(self.digest(self.db), before_db)

    def test_explicit_approval_applies_only_local_qa(self):
        proposal = safe.generate_proposal(batch_size=2, seed_offset=456)
        before_count = len(safe._current_records(self.db))
        code_before = self.digest(self.engine / "pulse.py")
        result = safe.approve_proposal(proposal["id"], approved=True)
        self.assertEqual(result["status"], "applied")
        self.assertTrue(result["approved"])
        self.assertGreater(len(safe._current_records(self.db)), before_count)
        brain = json.loads((self.root / "brain.json").read_text(encoding="utf-8"))
        self.assertGreaterEqual(brain["gen"], 22)
        self.assertEqual(self.digest(self.engine / "pulse.py"), code_before)
        self.assertEqual(safe.load_proposal(proposal["id"])["status"], "applied")

    def test_stale_proposal_cannot_be_applied(self):
        proposal = safe.generate_proposal(batch_size=2, seed_offset=111)
        conn = sqlite3.connect(self.db)
        conn.execute("UPDATE meta SET v='999' WHERE k='generation'")
        conn.commit()
        conn.close()
        with self.assertRaises(ValueError):
            safe.approve_proposal(proposal["id"], approved=True)

    def test_tampered_proposal_is_rejected(self):
        proposal = safe.generate_proposal(batch_size=2, seed_offset=789)
        path = self.proposals / f"{proposal['id']}.json"
        data = json.loads(path.read_text(encoding="utf-8"))
        data["records"][0]["answer"] = "texto alterado"
        path.write_text(json.dumps(data), encoding="utf-8")
        with self.assertRaises(ValueError):
            safe.load_proposal(proposal["id"])

    def test_autonomous_generation_is_limited_audited_and_non_mutating(self):
        before_db = self.digest(self.db)
        before_brain = self.digest(self.root / "brain.json")
        before_engine_brain = self.digest(self.engine / "brain.json")
        before_count = len(safe._current_records(self.db))

        proposal = safe.generate_autonomous_proposal(batch_size=2, seed_offset=321)

        self.assertEqual(proposal["status"], "pending")
        self.assertFalse(proposal["approved"])
        self.assertFalse(proposal["applied"])
        self.assertEqual(proposal["code_changes"], [])
        self.assertFalse(proposal["runtime_modified"])
        self.assertEqual(self.digest(self.db), before_db)
        self.assertEqual(self.digest(self.root / "brain.json"), before_brain)
        self.assertEqual(self.digest(self.engine / "brain.json"), before_engine_brain)
        self.assertEqual(len(safe._current_records(self.db)), before_count)

        audit_path = self.proposals / "autonomy_audit.jsonl"
        entries = [json.loads(line) for line in audit_path.read_text(encoding="utf-8").splitlines()]
        entry = next(item for item in entries if item.get("proposal_id") == proposal["id"])
        self.assertEqual(entry["action"], "generate_proposal")
        self.assertTrue(entry["autonomous"])
        self.assertTrue(entry["brain_unchanged"])

        with self.assertRaises(PermissionError):
            safe.autonomy.require_allowed("approve_proposal")

    def test_automatic_learning_applies_verified_local_qa_with_audit(self):
        before_count = len(safe._current_records(self.db))
        before_generation = safe._current_generation(self.db)
        before_code = self.digest(self.engine / "pulse.py")

        result = safe.learn_automatically(batch_size=2, seed_offset=456)

        self.assertTrue(result["automatic"])
        self.assertTrue(result["applied"])
        self.assertEqual(result["proposal"]["status"], "applied")
        self.assertGreater(len(safe._current_records(self.db)), before_count)
        self.assertGreater(safe._current_generation(self.db), before_generation)
        self.assertEqual(self.digest(self.engine / "pulse.py"), before_code)

        entries = [
            json.loads(line)
            for line in (self.proposals / "autonomy_audit.jsonl")
            .read_text(encoding="utf-8")
            .splitlines()
        ]
        self.assertTrue(any(
            item.get("action") == "learn_automatically" and item.get("applied") is True
            for item in entries
        ))
        self.assertTrue(any(
            item.get("action") == "approve_proposal"
            and item.get("source") == "automatic"
            for item in entries
        ))

    def test_automatic_learning_does_not_apply_rejected_proposal(self):
        proposal = safe.generate_proposal(batch_size=2, seed_offset=111)
        proposal["status"] = "rejected"
        before_db = self.digest(self.db)

        with patch.object(safe, "generate_autonomous_proposal", return_value=proposal), patch.object(
            safe, "approve_proposal"
        ) as approve:
            result = safe.learn_automatically()

        approve.assert_not_called()
        self.assertFalse(result["applied"])
        self.assertEqual(self.digest(self.db), before_db)

    def test_automatic_apply_rolls_back_on_export_error(self):
        proposal = safe.generate_proposal(batch_size=2, seed_offset=456)
        before_generation = safe._current_generation(self.db)
        before_count = len(safe._current_records(self.db))
        before_brain = self.digest(self.root / "brain.json")
        before_engine_brain = self.digest(self.engine / "brain.json")

        with patch("pulse.write_brain_json", side_effect=RuntimeError("export failed")):
            with self.assertRaises(RuntimeError):
                safe.approve_proposal(
                    proposal["id"],
                    approved=True,
                    approval_source="automatic",
                )

        self.assertEqual(safe._current_generation(self.db), before_generation)
        self.assertEqual(len(safe._current_records(self.db)), before_count)
        self.assertEqual(self.digest(self.root / "brain.json"), before_brain)
        self.assertEqual(self.digest(self.engine / "brain.json"), before_engine_brain)

    def test_root_only_batch_is_integrated_and_non_mutating(self):
        before_db = self.digest(self.db)
        before_brain = self.digest(self.root / "brain.json")
        before_engine_brain = self.digest(self.engine / "brain.json")
        qa_db = self.root / "qa.db"

        result = safe.generate_root_only_batch(
            count=2, seed_start=100000, db_path=qa_db
        )

        self.assertTrue(result["root_only"])
        self.assertTrue(result["brain_unchanged"])
        self.assertEqual(result["manifest"]["verified_count"], 2)
        self.assertEqual(self.digest(self.db), before_db)
        self.assertEqual(self.digest(self.root / "brain.json"), before_brain)
        self.assertEqual(self.digest(self.engine / "brain.json"), before_engine_brain)
        verified = safe.verify_root_only_batch(
            result["manifest"]["batch_id"], db_path=qa_db
        )
        self.assertTrue(verified["verified"])
        entries = [
            json.loads(line)
            for line in (self.proposals / "autonomy_audit.jsonl")
            .read_text(encoding="utf-8")
            .splitlines()
        ]
        self.assertTrue(any(
            item.get("action") == "generate_root_only_requested"
            and item.get("root_only") is True
            for item in entries
        ))

    def test_hybrid_batch_is_integrated_and_non_mutating(self):
        paths = [self.db, self.root / "brain.json", self.engine / "brain.json"]
        before = {path: self.digest(path) for path in paths}
        qa_db = self.root / "hybrid.db"

        result = safe.generate_hybrid_batch(
            count=3,
            seed_start=100000,
            db_path=qa_db,
            total_target=5,
            recent_max_records=2,
        )

        self.assertTrue(result["root_only"])
        self.assertTrue(result["hybrid"])
        self.assertTrue(result["brain_unchanged"])
        self.assertEqual(result["manifest"]["verified_count"], 3)
        self.assertEqual(result["manifest"]["archive"]["recent_records"], 2)
        self.assertEqual(result["manifest"]["archive"]["total_verified"], 3)
        self.assertEqual({path: self.digest(path) for path in paths}, before)
        recent = safe.list_hybrid_recent(limit=5, db_path=qa_db)
        self.assertEqual(len(recent), 2)
        regenerated = safe.regenerate_hybrid_batch(
            result["manifest"]["batch_id"], limit=3, db_path=qa_db
        )
        self.assertTrue(regenerated["verified"])
        self.assertEqual(regenerated["records_returned"], 3)
        self.assertEqual({path: self.digest(path) for path in paths}, before)
        entries = [
            json.loads(line)
            for line in (self.proposals / "autonomy_audit.jsonl")
            .read_text(encoding="utf-8")
            .splitlines()
        ]
        self.assertTrue(any(
            item.get("action") == "generate_hybrid_requested"
            and item.get("hybrid") is True
            for item in entries
        ))

    def test_root_only_request_count_is_bounded(self):
        with self.assertRaises(ValueError):
            safe.generate_root_only_batch(
                count=safe.MAX_ROOT_REQUEST_COUNT + 1,
                db_path=self.root / "qa.db",
            )


if __name__ == "__main__":
    unittest.main()
