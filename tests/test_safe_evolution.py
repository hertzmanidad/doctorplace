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
        self.assertEqual(brain["gen"], 22)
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


if __name__ == "__main__":
    unittest.main()
