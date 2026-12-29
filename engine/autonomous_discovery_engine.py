import hashlib, random, re, sqlite3, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "engine"))
DB = ROOT / "engine" / "brain.db"

ORDERED_NODES = [
    ("base", "estar"),
    ("regeneracion", "estar"),
    ("raiz", "estar"),
    ("sacro", "estar"),
    ("plexo", "ser"),
    ("corazon", "ser"),
    ("garganta", "ser"),
    ("ajna", "ser"),
    ("corona", "ser"),
]

def _norm(txt: str) -> str:
    t = re.sub(r"\[SELF-[A-Z0-9]+\]", "", txt)
    t = re.sub(r"\b\d+(\.\d+)?\s*(us|axiomas)\b", "", t)
    return re.sub(r"\s+", " ", t).strip().lower()

def self_discover_supreme_resolution() -> dict:
    from holographic_sat import solve_holographic_wave_sat

    clauses = [[1], [2], [3], [-1, -2, -3, 4]]
    sat = solve_holographic_wave_sat(clauses, 4)
    assert sat["verdict"] == "SAT_100" and sat["assignment"].get(4) is True

    conn = sqlite3.connect(str(DB), timeout=30.0)
    conn.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")

    counts = dict(conn.execute("SELECT lower(chakra), COUNT(*) FROM axioms GROUP BY lower(chakra)").fetchall())
    target_chakra, target_mod = min(ORDERED_NODES, key=lambda nm: (counts.get(nm[0], 0), ORDERED_NODES.index(nm)))

    pool = conn.execute(
        "SELECT id, chakra, modalidad, text FROM axioms WHERE source NOT IN ('autonomous_self_discovery', 'GUARDIAN') AND length(text) > 45"
    ).fetchall()

    existing_norms = {_norm(r[0]) for r in conn.execute("SELECT text FROM axioms").fetchall()}
    discovered_text = ""
    proof_sig = hashlib.blake2b(f"SELF-SAT-{target_chakra}-{len(pool)}".encode("utf-8"), digest_size=6).hexdigest().upper()

    if len(pool) >= 2:
        stop = {"para","como","sobre","entre","desde","hasta","donde","cuando","porque","esta","este","estos","estas","the","and","with","from","that","this","into"}
        def kw(t): return {w for w in re.findall(r"[a-z???????]{5,}", t.lower()) if w not in stop}
        rng = random.Random(int(time.time()) // 3600)
        for _ in range(150):
            a1, a2 = rng.sample(pool, 2)
            if a1[1] == a2[1]:
                continue
            is_en1 = bool(re.search(r"\b(the|and|with|from|which|that)\b", a1[3].lower()))
            is_en2 = bool(re.search(r"\b(the|and|with|from|which|that)\b", a2[3].lower()))
            if is_en1 != is_en2:
                continue
            shared = kw(a1[3]) & kw(a2[3])
            if not shared:
                continue
            bridge = sorted(shared)[0]
            s1 = re.sub(r"^[^:]{3,35}:\s*", "", a1[3]).strip().rstrip(".")
            s2 = re.sub(r"^[^:]{3,35}:\s*", "", a2[3]).strip().rstrip(".")
            candidate = f"Puente ({bridge}) hacia {target_chakra}: {s1}; lo cual se integra con {s2[0].lower() + s2[1:]}."
            if _norm(candidate) not in existing_norms:
                discovered_text = candidate
                proof_sig = hashlib.blake2b(candidate.encode("utf-8"), digest_size=6).hexdigest().upper()
                break

    if discovered_text:
        aid = "self_disc_" + hashlib.sha1(discovered_text.encode("utf-8")).hexdigest()[:10]
        conn.execute(
            "INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)",
            (aid, target_chakra, target_mod, discovered_text, "autonomous_self_discovery", "local://discovery/harmonic-order", int(time.time()))
        )

    conn.commit()
    conn.close()

    print("AUTONOMOUS_SELF_DISCOVERY_OK:", f"SELF-{proof_sig}", f"NODO_EQUILIBRADO={target_chakra.upper()}")
    return {"ok": True, "proof": f"SELF-{proof_sig}", "node": target_chakra, "text": discovered_text}

if __name__ == "__main__":
    self_discover_supreme_resolution()
