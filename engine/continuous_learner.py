import hashlib, json, random, re, sqlite3, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "engine" / "brain.db"
BRAIN = ROOT / "brain.json"

SEEDS = ["Inteligencia artificial", "Lógica proposicional", "Termodinámica", "Teoría de juegos", "Criptografía", "Neurociencia", "Física cuántica", "Sistemas complejos", "Algoritmo", "Filosofía de la ciencia", "Topología", "Teoría de la información"]

def fetch_wiki(topic: str) -> list[str]:
    facts = []
    for lang in ("es", "en"):
        try:
            url = f"https://{lang}.wikipedia.org/api/rest_v1/page/summary/{urllib.parse.quote(topic)}"
            req = urllib.request.Request(url, headers={"User-Agent": "DoctorPlace-AN01/2.0"})
            with urllib.request.urlopen(req, timeout=5) as r:
                ext = json.loads(r.read().decode("utf-8", errors="ignore")).get("extract", "")
                for s in re.split(r"(?<=[.!?])\s+", ext):
                    s = re.sub(r"\s+", " ", s).strip()
                    if 35 <= len(s) <= 280:
                        facts.append(s)
        except Exception:
            pass
    return facts[:6]

def learn_topic(topic: str) -> list[str]:
    facts = fetch_wiki(topic)
    if not facts:
        return []
    conn = sqlite3.connect(str(DB), timeout=30.0)
    conn.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")
    now = int(time.time())
    for f in facts:
        aid = "lrn_" + hashlib.sha1(f.encode("utf-8")).hexdigest()[:12]
        conn.execute("INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)", (aid, "ajna", "ser", f, "live_wiki", f"wiki://{topic}", now))
    rows = conn.execute("SELECT id, chakra, modalidad, text, source, source_url, ts FROM axioms ORDER BY rowid DESC LIMIT 800").fetchall()
    conn.commit()
    conn.close()
    if BRAIN.exists():
        try:
            bj = json.loads(BRAIN.read_text(encoding="utf-8"))
            bj["gen"] = int(bj.get("gen", 0)) + 1
            bj["axioms"] = [{"id": r[0], "chakra": r[1], "modalidad": r[2], "text": r[3], "source": r[4], "source_url": r[5], "ts": r[6]} for r in reversed(rows)]
            BRAIN.write_text(json.dumps(bj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        except Exception:
            pass
    return facts

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == "--daemon":
        while True:
            try:
                t = random.choice(SEEDS)
                if BRAIN.exists():
                    d = json.loads(BRAIN.read_text(encoding="utf-8"))
                    axs = d.get("axioms", [])
                    if axs:
                        w = re.findall(r"[A-Za-zÁÉÍÓÚÑáéíóúñ]{6,}", axs[-1].get("text", ""))
                        if w: t = random.choice(w)
                learn_topic(t)
                from frontier_hunter import hunt_and_solve_world_enigmas
                hunt_and_solve_world_enigmas(2)
                from global_pulse_crawler import crawl_world_pulse
                crawl_world_pulse()
            except Exception:
                pass
            time.sleep(35)
    else:
        q = " ".join(sys.argv[1:]).strip() or random.choice(SEEDS)
        print(json.dumps(learn_topic(q), ensure_ascii=False))
