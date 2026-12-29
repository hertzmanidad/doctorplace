import hashlib, json, math, random, re, sqlite3, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "engine" / "brain.db"
BRAIN = ROOT / "brain.json"

SEEDS = [
    "Inteligencia artificial", "Logica proposicional", "Termodinamica",
    "Teoria de juegos", "Criptografia", "Neurociencia", "Fisica cuantica",
    "Sistemas complejos", "Algoritmo", "Filosofia de la ciencia",
    "Topologia", "Teoria de la informacion", "Teoria de categorias",
    "Incompletitud de Godel", "Complejidad de Kolmogorov", "Geometria diferencial",
    "Mecanica estadistica", "Computacion cuantica", "Epistemologia", "Semantica formal"
]

CHAKRAS = ["base", "regeneracion", "raiz", "sacro", "plexo", "corazon", "garganta", "ajna", "corona"]

def embed_128d(text: str) -> list[float]:
    vec = [0.0] * 128
    clean = re.sub(r"[^a-z0-9\s]", " ", text.lower())
    tokens = [t for t in clean.split() if len(t) >= 3]
    for tok in tokens:
        h = hashlib.blake2b(tok.encode("utf-8"), digest_size=16).digest()
        for i in range(16):
            byte_val = h[i]
            for bit in range(8):
                idx = i * 8 + bit
                vec[idx] += 1.0 if ((byte_val >> bit) & 1) else -1.0
    norm = math.sqrt(sum(x * x for x in vec)) or 1.0
    return [x / norm for x in vec]

def cosine_128d(v1: list[float], v2: list[float]) -> float:
    return sum(a * b for a, b in zip(v1, v2))

def fetch_wiki(topic: str) -> list[str]:
    facts = []
    for lang in ("es", "en"):
        try:
            url = f"https://{lang}.wikipedia.org/api/rest_v1/page/summary/{urllib.parse.quote(topic)}"
            req = urllib.request.Request(url, headers={"User-Agent": "DoctorPlace-AN01-Tensor128D/3.0"})
            with urllib.request.urlopen(req, timeout=6) as r:
                ext = json.loads(r.read().decode("utf-8", errors="ignore")).get("extract", "")
                for s in re.split(r"(?<=[.!?])\s+", ext):
                    s = re.sub(r"\s+", " ", s).strip()
                    if 40 <= len(s) <= 280 and "(en la imagen)" not in s.lower():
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
    existing_rows = conn.execute("SELECT text FROM axioms ORDER BY rowid DESC LIMIT 250").fetchall()
    existing_vecs = [embed_128d(r[0]) for r in existing_rows if r and r[0]]

    now = int(time.time())
    accepted = []
    for f in facts:
        v = embed_128d(f)
        max_sim = max((cosine_128d(v, ev) for ev in existing_vecs), default=0.0)
        if max_sim > 0.82:
            continue
        existing_vecs.append(v)
        chakra_idx = int(abs(sum(v[:16])) * 100) % len(CHAKRAS)
        chakra = CHAKRAS[chakra_idx]
        aid = "lrn_" + hashlib.sha1(f.encode("utf-8")).hexdigest()[:12]
        cur = conn.execute(
            "INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)",
            (aid, chakra, "ser", f, "tensor_128d_wiki", f"wiki://{topic}", now)
        )
        if cur.rowcount > 0:
            accepted.append(f)

    rows = conn.execute("SELECT id, chakra, modalidad, text, source, source_url, ts FROM axioms ORDER BY rowid DESC LIMIT 5000").fetchall()
    conn.commit()
    conn.close()

    if BRAIN.exists():
        try:
            bj = json.loads(BRAIN.read_text(encoding="utf-8"))
            bj["gen"] = int(bj.get("gen", 0)) + 1
            bj["tensor_dim"] = 128
            bj["axioms"] = [{"id": r[0], "chakra": r[1], "modalidad": r[2], "text": r[3], "source": r[4], "source_url": r[5], "ts": r[6]} for r in reversed(rows)]
            BRAIN.write_text(json.dumps(bj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        except Exception:
            pass
    return accepted

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == "--daemon":
        while True:
            try:
                t = random.choice(SEEDS)
                learn_topic(t)
                from global_pulse_crawler import crawl_world_pulse
                crawl_world_pulse()
            except Exception:
                pass
            time.sleep(30)
    else:
        q = " ".join(sys.argv[1:]).strip() or random.choice(SEEDS)
        res = learn_topic(q)
        print(json.dumps({"topic": q, "accepted_128d": len(res), "axioms": res}, ensure_ascii=False))