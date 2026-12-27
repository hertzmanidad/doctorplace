from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json, sys, time
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "engine"))
import bootstrap, pygc_reactor, safe_evolution as evolution

TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".css": "text/css; charset=utf-8",
}

class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        _ = a

    def _json(self, s, d):
        b = json.dumps(d, ensure_ascii=False).encode("utf-8")
        self.send_response(s)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET,POST,OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        try:
            u = urlparse(self.path)
            p = u.path
            if p == "/api/status":
                pr = evolution.list_proposals()
                g = 21
                bp = ROOT / "brain.json"
                if bp.exists():
                    g = int(json.loads(bp.read_text("utf-8-sig")).get("gen", 21))
                return self._json(200, {
                    "status": "ok",
                    "gen": g,
                    "pending": sum(1 for x in pr if x.get("status") == "pending"),
                    "applied": sum(1 for x in pr if x.get("status") == "applied"),
                    "timestamp": time.time(),
                })
            if p == "/api/evolution/proposals":
                return self._json(200, {"proposals": evolution.list_proposals()})
            if p.startswith("/api/evolution/qa-recent"):
                lim = int(parse_qs(u.query).get("limit", [10])[0])
                return self._json(200, {"hybrid": True, "items": evolution.list_hybrid_recent(limit=lim)})
            if p == "/_reactor_pulse":
                return self._json(200, pygc_reactor.pulse_reactor())
            if p == "/stream":
                self.send_response(200)
                self.send_header("Content-Type", "text/event-stream")
                self.end_headers()
                self.wfile.write(b'data: {"status":"connected"}\n\n')
                return
            rel = p.lstrip("/") or "index.html"
            t = (ROOT / rel).resolve()
            if (ROOT in t.parents or t == ROOT) and t.is_file() and t.suffix in TYPES:
                b = t.read_bytes()
                self.send_response(200)
                self.send_header("Content-Type", TYPES[t.suffix])
                self.send_header("Cache-Control", "no-store")
                self.send_header("Content-Length", str(len(b)))
                self.end_headers()
                self.wfile.write(b)
                return
            return self._json(404, {"error": "not_found"})
        except Exception as exc:
            return self._json(500, {"error": str(exc)})

    def do_POST(self):
        try:
            n = int(self.headers.get("Content-Length", 0))
            d = json.loads(self.rfile.read(n).decode("utf-8-sig") or "{}")
            if self.path == "/api/evolution/propose":
                prop = evolution.generate_autonomous_proposal(batch_size=int(d.get("batch_size", 2)))
                return self._json(201, {"proposal": evolution.summary(prop)})
            if self.path == "/api/evolution/approve":
                return self._json(200, {"proposal": evolution.approve_proposal(str(d.get("id", "")), approved=bool(d.get("approved")))})
            if self.path == "/api/evolution/reject":
                return self._json(200, {"proposal": evolution.reject_proposal(str(d.get("id", "")))})
            if self.path == "/_seed_distill":
                text = str(d.get("text", "")).strip()
                if len(text) < 5:
                    return self._json(400, {"error": "texto muy corto"})
                import hashlib, time, sqlite3, subprocess, sys, os
                conn = sqlite3.connect(str(ROOT / "engine" / "brain.db"))
                aid = hashlib.sha1(text.encode("utf-8")).hexdigest()[:16]
                conn.execute(
                    "INSERT OR IGNORE INTO episodes(id,text,source,chakra,coherencia,consumed,ts) VALUES(?,?,?,?,?,0,?)",
                    (aid, text[:400], "chat_seed", "ajna", 0.85, int(time.time()))
                )
                conn.commit()
                conn.close()
                env = os.environ.copy()
                env["LOGIC_BATCH"] = "20"
                env["REFLECTION_BATCH"] = "2"
                env["QUETTA_ENABLE_DREAM"] = "1"
                env["QUETTA_ENABLE_EVOLUTION"] = "1"
                env["QUETTA_ENABLE_IPFS"] = "0"
                import re as _re
                _words = [w for w in _re.findall(r"[a-zA-Z??????????????]{5,}", text.lower()) if w not in ("como","puede","sobre","entre","desde","donde","tiene","hacer","forma","parte","cuando","porque")]
                if _words: env["QUETTA_TOPICS"] = ",".join(_words[:5])
                env["QUETTA_ENABLE_EVOLUTION"] = "0"
                env["QUETTA_MAX_ITEMS"] = "15"
                subprocess.Popen([sys.executable, str(ROOT / "engine" / "pulse.py")], env=env)
                return self._json(202, {"status": "distilling", "seed_id": aid})
            if not d.get("root_only"):
                return self._json(403, {"error": "root_only=true requerido"})
            if self.path == "/api/evolution/qa-root":
                if d.get("apply_local"):
                    return self._json(403, {"error": "no aplica aprendizaje"})
                if d.get("hybrid"):
                    return self._json(201, evolution.generate_hybrid_batch(
                        count=d.get("count", 2),
                        seed_start=d.get("seed_start"),
                        max_attempts=d.get("max_attempts"),
                        recent_max_records=d.get("recent_max_records", 10),
                    ))
                return self._json(201, evolution.generate_root_only_batch(
                    count=d.get("count", 2),
                    seed_start=d.get("seed_start"),
                    max_attempts=d.get("max_attempts"),
                ))
            if self.path == "/api/evolution/qa-root/verify":
                return self._json(200, evolution.verify_root_only_batch(d.get("id", "")))
            if self.path == "/api/evolution/qa-root/regenerate":
                r = evolution.regenerate_hybrid_batch(
                    d.get("batch_id") or d.get("id", ""),
                    seed=d.get("seed"),
                    limit=d.get("limit", 100),
                )
                if isinstance(r, dict):
                    r.setdefault("hybrid", True)
                return self._json(200, r)
            return self._json(404, {"error": "not_found"})
        except Exception as exc:
            return self._json(400, {"error": str(exc)})

def start_server():
    bootstrap.ensure_genesis_state(ROOT)
    print("Doctor Place activo en http://127.0.0.1:8000")
    ThreadingHTTPServer(("127.0.0.1", 8000), Handler).serve_forever()

if __name__ == "__main__":
    start_server()
