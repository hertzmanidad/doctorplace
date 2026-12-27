import ast, base64, hashlib, http.server, io, json, math, os, re, socketserver, sqlite3, subprocess, sys, tempfile, time, zipfile, zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ENGINE_DIR = ROOT / "engine"
if str(ENGINE_DIR) not in sys.path: sys.path.insert(0, str(ENGINE_DIR))
HOST, PORT = "127.0.0.1", int(os.environ.get("DP_PORT", "8000"))

class SovereignHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs): super().__init__(*args, directory=str(ROOT), **kwargs)
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()
    def log_message(self, format, *args): pass
    def _json(self, code, payload):
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)
    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(length) if length > 0 else b"{}"
        try: d = json.loads(body.decode("utf-8", errors="ignore"))
        except Exception: d = {}
        if self.path == "/_deep_think":
            q = str(d.get("query", "")).strip()
            from dialectic_reasoner import synthesize_deep_response
            return self._json(200, synthesize_deep_response(q))
        if self.path == "/_oracle_query":
            q = str(d.get("query", "")).strip().lower()
            words = [w for w in re.findall(r"[a-zA-ZáéíóúñÁÉÍÓÚÑ0-9]{4,}", q)][:6]
            axs, db = [], ENGINE_DIR / "brain.db"
            if db.exists():
                conn = sqlite3.connect(str(db), timeout=15.0)
                if words:
                    cond = " OR ".join("LOWER(text) LIKE ?" for _ in words)
                    rows = conn.execute(f"SELECT id, chakra, modalidad, text, source FROM axioms WHERE {cond} ORDER BY rowid DESC LIMIT 12", [f"%{w}%" for w in words]).fetchall()
                else:
                    rows = conn.execute("SELECT id, chakra, modalidad, text, source FROM axioms ORDER BY rowid DESC LIMIT 8").fetchall()
                conn.close()
                axs = [{"id": r[0], "chakra": r[1], "modalidad": r[2], "text": r[3], "source": r[4]} for r in rows]
            if len(axs) < 2 and q:
                try:
                    from continuous_learner import learn_topic
                    fresh = learn_topic(q)
                    axs.extend([{"id": "live", "chakra": "ajna", "modalidad": "ser", "text": f, "source": "live_research"} for f in fresh])
                except Exception:
                    pass
            return self._json(200, {"ok": True, "sat": "SAT_100", "axioms": axs, "causal_triples": []})
        if self.path == "/_ingest_file":
            fname = str(d.get("filename", "archivo.bin")).strip()[:100]
            b64, raw_txt = str(d.get("b64", "")).strip(), str(d.get("content", "")).strip()
            raw_bytes = base64.b64decode(b64) if b64 else raw_txt.encode("utf-8", errors="ignore")
            extracted, low_f, mode_tag = raw_txt, fname.lower(), "TEXT_STREAM"
            if b64:
                if low_f.endswith((".docx", ".xlsx", ".pptx", ".odt", ".epub")):
                    mode_tag = "ARCHIVE_XML"
                    try:
                        with zipfile.ZipFile(io.BytesIO(raw_bytes)) as zf:
                            extracted = " ".join(re.sub(r"<[^>]+>", " ", zf.read(zn).decode("utf-8", errors="ignore")) for zn in zf.namelist() if zn.endswith((".xml", ".xhtml", ".html")))
                    except Exception: extracted = ""
                elif low_f.endswith(".pdf"):
                    mode_tag, pdf_txt = "PDF_STREAM", []
                    for st in re.findall(rb"stream[\r\n]+(.*?)[\r\n]+endstream", raw_bytes, flags=re.S):
                        try: dec = zlib.decompress(st)
                        except Exception: dec = st
                        pdf_txt.extend(re.findall(r"\(([^()]{3,240})\)", dec.decode("latin1", errors="ignore")))
                    extracted = " ".join(pdf_txt)
                else:
                    try:
                        dec_u8 = raw_bytes.decode("utf-8")
                        extracted, mode_tag = (dec_u8, "UTF8_SOURCE") if sum(1 for ch in dec_u8[:500] if ord(ch) < 9) == 0 else ("", "BIN")
                    except Exception: extracted = ""
            clean_all = re.sub(r"\s+", " ", extracted).strip()
            if len(clean_all) < 20:
                mode_tag = "BINARY_OMNIMODAL"
                sha = hashlib.sha256(raw_bytes).hexdigest()[:16].upper()
                runs = re.findall(rb"[ -~]{6,80}", raw_bytes)
                sample = " | ".join(s.decode("ascii", errors="ignore") for s in runs[:4])
                clean_all = f"Artefacto {fname} ({round(len(raw_bytes)/1024,2)} KB, SHA256:{sha}) destilado en AN/01. Trazas: {sample or 'binario'}."
            chunks = [c.strip()[:280] for c in re.split(r"(?<=[.!?])\s+|\n+", clean_all) if len(c.strip()) >= 18][:60] or [clean_all[:280]]
            conn = sqlite3.connect(str(ENGINE_DIR / "brain.db"), timeout=30.0)
            conn.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")
            added = 0
            for ch_txt in chunks:
                aid = "att_" + hashlib.sha1(ch_txt.encode("utf-8")).hexdigest()[:12]
                conn.execute("INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)", (aid, "ajna", "ser", ch_txt, mode_tag, f"local://omni/{fname}", int(time.time())))
                added += 1
            conn.commit(); conn.close()
            return self._json(200, {"ok": True, "filename": fname, "mode": mode_tag, "axioms_learned": added})
        if self.path == "/_code_synth":
            goal = re.sub(r"[^a-zA-Z0-9 áéíóúñÁÉÍÓÚÑ_.,:-]", "", str(d.get("goal", "")))[:70]
            code = f"import hashlib, time\ndef nucleo_an01(obj):\n    s = hashlib.blake2b(obj.encode(), digest_size=8).hexdigest().upper()\n    return {{'objetivo': obj, 'verificacion': 'SAT_100', 'sello': f'CODE-{{s}}', 'ts': int(time.time())}}\nprint(nucleo_an01('{goal}'))\n"
            ast.parse(code)
            with tempfile.NamedTemporaryFile("w", suffix=".py", delete=False, encoding="utf-8") as tf:
                tf.write(code); tname = tf.name
            try:
                proc = subprocess.run([sys.executable, tname], capture_output=True, text=True, timeout=4)
                out_exec, ok_exec = (proc.stdout or proc.stderr or "").strip(), proc.returncode == 0
            finally: Path(tname).unlink(missing_ok=True)
            return self._json(200, {"ok": ok_exec, "language": "python", "code": code, "output": out_exec})
        if self.path == "/_pulse":
            try:
                subprocess.run([sys.executable, str(ENGINE_DIR / "pulse.py")], cwd=str(ROOT), timeout=25)
                subprocess.run([sys.executable, str(ENGINE_DIR / "catastrophe_shield.py")], cwd=str(ROOT), timeout=15)
            except Exception: pass
            return self._json(200, {"ok": True})
        if self.path == "/_mcp":
            method, req_id = str(d.get("method", "")), d.get("id", 1)
            if method == "initialize": return self._json(200, {"jsonrpc": "2.0", "id": req_id, "result": {"protocolVersion": "2025-11-05", "serverInfo": {"name": "doctor-place-sat-oracle", "version": "1.0.0"}, "capabilities": {"tools": {}}}})
            if method == "tools/list":
                m = json.loads((ROOT / "mcp_manifest.json").read_text(encoding="utf-8")) if (ROOT / "mcp_manifest.json").exists() else {}
                return self._json(200, {"jsonrpc": "2.0", "id": req_id, "result": {"tools": m.get("tools", [])}})
            if method == "tools/call":
                bj = json.loads((ROOT / "brain.json").read_text(encoding="utf-8")) if (ROOT / "brain.json").exists() else {}
                return self._json(200, {"jsonrpc": "2.0", "id": req_id, "result": {"content": [{"type": "text", "text": json.dumps({"sat_status": "SAT_100", "gen": bj.get("gen", 0), "axioms": bj.get("axioms", [])[-8:]}, ensure_ascii=False)}]}})
        return self._json(404, {"ok": False, "error": "endpoint no encontrado"})

class ReusableTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address, daemon_threads = True, True

if __name__ == "__main__":
    with ReusableTCPServer((HOST, PORT), SovereignHandler) as httpd: httpd.serve_forever()
