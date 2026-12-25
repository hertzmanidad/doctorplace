#!/usr/bin/env python3
"""Servidor local de Doctor Place con API de propuestas revisables.

Sirve la interfaz existente y expone sólo operaciones locales acotadas.
Incluye generación root-only e híbrido opcional en una base separada; no aplica
aprendizaje al brain. No instala un schedule, no contacta Telegram y no publica IPFS.
"""
from __future__ import annotations

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import sys
from urllib.parse import parse_qs, urlsplit

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "engine"))
import safe_evolution as evolution
import qa_root_batch as qb


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def _json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _body(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > 1_000_000:
            raise ValueError("cuerpo JSON ausente o demasiado grande")
        data = json.loads(self.rfile.read(length).decode("utf-8"))
        if not isinstance(data, dict):
            raise ValueError("se esperaba un objeto JSON")
        return data

    def _error(self, error: Exception) -> None:
        if isinstance(error, PermissionError):
            status = 403
        elif isinstance(error, qb.StorageLimitError):
            status = 409
        elif isinstance(error, (ValueError, KeyError, json.JSONDecodeError)):
            status = 400
        else:
            status = 500
        self._json(status, {"error": str(error), "type": type(error).__name__})

    def do_GET(self) -> None:
        path = self.path.split("?", 1)[0]
        if path == "/api/status":
            try:
                brain = json.loads((ROOT / "brain.json").read_text(encoding="utf-8"))
                proposals = evolution.list_proposals()
                self._json(200, {
                    "status": "ok",
                    "mode": "safe-local",
                    "gen": brain.get("gen"),
                    "pending": sum(item["status"] == "pending" for item in proposals),
                    "applied": sum(item["status"] == "applied" for item in proposals),
                    "proposals": len(proposals),
                })
            except Exception as error:
                self._error(error)
            return
        if path == "/api/evolution/qa-recent":
            try:
                query = parse_qs(urlsplit(self.path).query)
                limit = int(query.get("limit", ["20"])[0])
                self._json(200, {
                    "hybrid": True,
                    "recent": evolution.list_hybrid_recent(limit=limit),
                })
            except Exception as error:
                self._error(error)
            return
        if path == "/api/evolution/qa-archive":
            try:
                self._json(200, {"hybrid": True, "archive": evolution.hybrid_archive_summary()})
            except Exception as error:
                self._error(error)
            return
        if path == "/api/evolution/proposals/prioritized":
            try:
                self._json(200, {"proposals": evolution.prioritize_proposals()})
            except Exception as error:
                self._error(error)
            return
        if path == "/api/evolution/proposals":
            try:
                self._json(200, {"proposals": evolution.list_proposals()})
            except Exception as error:
                self._error(error)
            return
        if path.startswith("/.git") or path.startswith("/.env"):
            self.send_error(404)
            return
        super().do_GET()

    def do_POST(self) -> None:
        path = self.path.split("?", 1)[0]
        try:
            data = self._body()
            if path in {
                "/api/evolution/qa-root",
                "/api/evolution/qa-root/verify",
                "/api/evolution/qa-root/regenerate",
            }:
                if data.get("apply_local") is True:
                    self._json(403, {"error": "root-only no aplica aprendizaje al brain"})
                    return
                if data.get("root_only") is not True:
                    self._json(403, {"error": "se requiere root_only=true"})
                    return
                if path == "/api/evolution/qa-root":
                    if data.get("hybrid") is True:
                        options = {
                            "count": data.get("count", 2),
                            "seed_start": data.get("seed_start"),
                            "max_attempts": data.get("max_attempts"),
                        }
                        for key in (
                            "total_target",
                            "recent_max_records",
                            "recent_max_bytes",
                            "max_db_bytes",
                            "max_rows",
                            "compression_level",
                        ):
                            if key in data:
                                options[key] = data[key]
                        result = evolution.generate_hybrid_batch(**options)
                    else:
                        result = evolution.generate_root_only_batch(
                            count=data.get("count", 2),
                            seed_start=data.get("seed_start"),
                            max_attempts=data.get("max_attempts"),
                        )
                    self._json(201, result)
                elif path == "/api/evolution/qa-root/verify":
                    result = evolution.verify_root_only_batch(data.get("id", ""))
                    self._json(200, result)
                else:
                    result = evolution.regenerate_hybrid_batch(
                        data.get("id", ""),
                        seed=data.get("seed"),
                        limit=data.get("limit", 100),
                    )
                    self._json(200, {"hybrid": True, **result})
                return
            if path == "/api/evolution/propose":
                if data.get("autonomous") is True:
                    result = evolution.generate_autonomous_proposal(
                        batch_size=data.get("batch_size", 2)
                    )
                else:
                    result = evolution.generate_proposal(batch_size=data.get("batch_size", 2))
                self._json(201, {"proposal": evolution.summary(result)})
                return
            if path == "/api/evolution/learn":
                if data.get("apply_local") is not True:
                    self._json(403, {"error": "se requiere apply_local=true"})
                    return
                result = evolution.learn_automatically(
                    batch_size=data.get("batch_size", 2)
                )
                self._json(200, result)
                return
            if path == "/api/evolution/approve":
                proposal_id = data.get("id", "")
                # La aprobación debe venir explícitamente del usuario.
                result = evolution.approve_proposal(proposal_id, approved=data.get("approved") is True)
                self._json(200, {"proposal": result})
                return
            if path == "/api/evolution/reject":
                result = evolution.reject_proposal(data.get("id", ""))
                self._json(200, {"proposal": result})
                return
            self._json(404, {"error": "ruta no encontrada"})
        except Exception as error:
            self._error(error)


def main() -> None:
    port = int(os.environ.get("PORT", "8766"))
    server = ThreadingHTTPServer(("0.0.0.0", port), Handler)
    server.daemon_threads = True
    print(f"Doctor Place seguro escuchando en 0.0.0.0:{port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
