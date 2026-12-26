from __future__ import annotations

import http.client
import json
from pathlib import Path
import sys
import threading
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "engine"))

import safe_server


class SafeServerTest(unittest.TestCase):
    def setUp(self):
        self.server = safe_server.ThreadingHTTPServer(
            ("127.0.0.1", 0), safe_server.Handler
        )
        self.server.daemon_threads = True
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.port = self.server.server_address[1]

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=5)

    def request(self, path: str, payload: dict) -> tuple[int, dict]:
        connection = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        body = json.dumps(payload)
        connection.request(
            "POST", path, body=body, headers={"Content-Type": "application/json"}
        )
        response = connection.getresponse()
        data = json.loads(response.read().decode("utf-8"))
        connection.close()
        return response.status, data

    def test_root_only_requires_explicit_opt_in(self):
        status, payload = self.request("/api/evolution/qa-root", {"count": 2})
        self.assertEqual(status, 403)
        self.assertIn("root_only=true", payload["error"])

    def test_root_only_rejects_apply_local(self):
        status, payload = self.request(
            "/api/evolution/qa-root", {"root_only": True, "apply_local": True}
        )
        self.assertEqual(status, 403)
        self.assertIn("no aplica aprendizaje", payload["error"])

    def test_generate_route_uses_integrated_service(self):
        expected = {
            "root_only": True,
            "brain_unchanged": True,
            "manifest": {"batch_id": "abc", "verified_count": 2},
        }
        with patch.object(
            safe_server.evolution, "generate_root_only_batch", return_value=expected
        ) as generate:
            status, payload = self.request(
                "/api/evolution/qa-root",
                {"root_only": True, "count": 2, "seed_start": 123},
            )
        self.assertEqual(status, 201)
        self.assertEqual(payload, expected)
        generate.assert_called_once_with(count=2, seed_start=123, max_attempts=None)

    def test_verify_route_uses_integrated_service(self):
        with patch.object(
            safe_server.evolution,
            "verify_root_only_batch",
            return_value={"verified": True, "batch_id": "abc"},
        ) as verify:
            status, payload = self.request(
                "/api/evolution/qa-root/verify",
                {"root_only": True, "id": "abc"},
            )
        self.assertEqual(status, 200)
        self.assertTrue(payload["verified"])
        verify.assert_called_once_with("abc")

    def test_hybrid_generate_is_explicit_and_uses_integrated_service(self):
        expected = {
            "root_only": True,
            "hybrid": True,
            "brain_unchanged": True,
            "manifest": {"batch_id": "abc", "verified_count": 2},
        }
        with patch.object(
            safe_server.evolution, "generate_hybrid_batch", return_value=expected
        ) as generate:
            status, payload = self.request(
                "/api/evolution/qa-root",
                {
                    "root_only": True,
                    "hybrid": True,
                    "count": 2,
                    "seed_start": 123,
                    "recent_max_records": 10,
                },
            )
        self.assertEqual(status, 201)
        self.assertEqual(payload, expected)
        generate.assert_called_once_with(
            count=2,
            seed_start=123,
            max_attempts=None,
            recent_max_records=10,
        )

    def test_hybrid_regenerate_route_requires_root_only(self):
        with patch.object(
            safe_server.evolution,
            "regenerate_hybrid_batch",
            return_value={"verified": True, "batch_id": "abc", "records": []},
        ) as regenerate:
            status, payload = self.request(
                "/api/evolution/qa-root/regenerate",
                {"root_only": True, "id": "abc", "seed": 123, "limit": 1},
            )
        self.assertEqual(status, 200)
        self.assertTrue(payload["hybrid"])
        regenerate.assert_called_once_with("abc", seed=123, limit=1)
        status, _ = self.request(
            "/api/evolution/qa-root/regenerate", {"id": "abc"}
        )
        self.assertEqual(status, 403)

    def test_recent_route_is_read_only_and_bounded(self):
        with patch.object(
            safe_server.evolution, "list_hybrid_recent", return_value=[]
        ) as recent:
            connection = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
            connection.request("GET", "/api/evolution/qa-recent?limit=7")
            response = connection.getresponse()
            payload = json.loads(response.read().decode("utf-8"))
            connection.close()
        self.assertEqual(response.status, 200)
        self.assertTrue(payload["hybrid"])
        recent.assert_called_once_with(limit=7)


if __name__ == "__main__":
    unittest.main()
