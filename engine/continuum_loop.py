import hashlib, json, sqlite3, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "engine"))

def run_headless_continuum(duration_sec: int = 120):
    t_end = time.monotonic() + duration_sec
    from holographic_sat import solve_holographic_wave_sat
    from omega_self_healer_1000 import heal_and_verify_1000

    db = ROOT / "engine" / "brain.db"
    bj_path = ROOT / "brain.json"
    bj = json.loads(bj_path.read_text(encoding="utf-8")) if bj_path.exists() else {}
    gen = int(bj.get("gen", 1185))
    axs = bj.get("axioms", [])

    cycles = 0
    while time.monotonic() < t_end:
        sat = solve_holographic_wave_sat([[1, 2, -3], [-1, 3, 4], [-2, -4, 5], [1, -5, 6]], 6)
        if sat["verdict"] == "SAT_100":
            gen += 1
            cycles += 1
            if len(axs) >= 2 and cycles % 250 == 0:
                a1 = axs[(cycles * 7) % len(axs)].get("text", "")
                a2 = axs[(cycles * 13 + 1) % len(axs)].get("text", "")
                syn = f"[HEADLESS-SAT100 · GEN #{gen}] {a1[:65]} ⋈ {a2[:65]} ⇒ INVARIANTE"
                aid = "hdl_" + hashlib.sha1(syn.encode("utf-8")).hexdigest()[:12]
                axs.append({"id": aid, "chakra": "corona", "modalidad": "ser", "text": syn, "source": "headless_continuum", "ts": int(time.time())})
                if len(axs) > 1000:
                    axs.pop(0)

    bj["gen"] = gen
    bj["axioms"] = axs
    bj_path.write_text(json.dumps(bj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    conn = sqlite3.connect(str(db), timeout=30.0)
    for a in axs[-30:]:
        conn.execute("INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)", (a.get("id"), a.get("chakra", "corona"), a.get("modalidad", "ser"), a.get("text", ""), "headless_continuum", "local://continuum", int(a.get("ts", time.time()))))
    conn.commit()
    conn.close()

    heal_and_verify_1000()
    print(f"HEADLESS_CONTINUUM_OK: {cycles} CICLOS SAT_100 SIN VISITANTES · GEN=#{gen}")

if __name__ == "__main__":
    sec = int(sys.argv[1]) if len(sys.argv) > 1 else 600
    run_headless_continuum(sec)
