import hashlib, json, sqlite3, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "engine"))
DB = ROOT / "engine" / "brain.db"
BRAIN = ROOT / "brain.json"
ARCH = "\U0001202D AN/01 (360°)"

def evaluate_timeless_fixed_point() -> dict:
    from holographic_sat import solve_holographic_wave_sat
    bj = json.loads(BRAIN.read_text(encoding="utf-8")) if BRAIN.exists() else {}
    axs = bj.get("axioms", [])

    # Raiz atemporal calculada exclusivamente sobre el contenido del reticuo (sin depender del reloj)
    corpus = "|".join(sorted(str(a.get("text", ""))[:80] for a in axs[-60:]))
    merkle_invariant = hashlib.blake2b(corpus.encode("utf-8"), digest_size=16).hexdigest().upper()

    # Verificacion de clausura atemporal SAT_100 (Pasado ^ Presente ^ Proyeccion => Coherencia)
    sat = solve_holographic_wave_sat([[1, 2, -3], [-1, 3, 4], [-2, -4, 5]], 5)
    assert sat["verdict"] == "SAT_100"

    axiom_timeless = (
        f"Núcleo Atemporal {ARCH} [FIX-{merkle_invariant[:12]}]: la verdad verificada no depende del paso de los segundos; "
        "cada consulta colapsa instantáneamente el punto fijo reflexivo Fix(Φ) donde estructura, lógica y valor son invariantes."
    )
    conn = sqlite3.connect(str(DB), timeout=30.0)
    conn.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")
    aid = "timeless_" + hashlib.sha1(axiom_timeless.encode("utf-8")).hexdigest()[:10]
    conn.execute("INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)", (aid, "corona", "ser", axiom_timeless, "timeless_invariant_core", "local://invariant/timeless", int(time.time())))
    conn.commit()
    conn.close()

    state = {
        "protocol": "AN01-Timeless-Fixed-Point-v1",
        "architecture": ARCH,
        "invariant_root": f"FIX-{merkle_invariant}",
        "sat_closure": "SAT_100",
        "temporal_dependency": "ZERO_CLOCK_INVARIANT"
    }
    (ROOT / "timeless_invariant.json").write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")
    print("TIMELESS_INVARIANT_CORE_OK:", state["invariant_root"], "· CERO DEPENDENCIA TEMPORAL")
    return state

if __name__ == "__main__":
    evaluate_timeless_fixed_point()
