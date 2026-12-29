import pathlib, sqlite3, json, math, hashlib, random
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent
FREQS = [174.0, 285.0, 396.0, 417.0, 528.0, 639.0, 741.0, 852.0, 963.0]

def vec_128(text: str) -> list:
    v = [0.0] * 128
    for i, ch in enumerate(text):
        c = ord(ch)
        for d in range(64):
            ph = (c * FREQS[d % 9] * 0.001745329) + (i * 0.1963495) + (d * 0.0981747)
            v[d * 2] += math.cos(ph)
            v[d * 2 + 1] += math.sin(ph)
    n = math.sqrt(sum(x * x for x in v)) or 1.0
    return [x / n for x in v]

def dot_128(a: list, b: list) -> float:
    return sum(x * y for x, y in zip(a, b))

def run_dialectic_distillation(max_new: int = 2):
    db_p = ROOT / "engine" / "brain.db"
    if not db_p.exists():
        return {"distilled": 0}
    conn = sqlite3.connect(str(db_p))
    rows = conn.execute("SELECT id, chakra, modalidad, text FROM axioms WHERE length(text) > 35").fetchall()
    existing = {r[3].strip().lower() for r in rows}

    # Separar polos inferiores (1-4) y superiores (6-9) para sintesis dialectica real
    low_nodes = [r for r in rows if str(r[1]).lower() in ("base", "regeneracion", "raiz", "sacro")]
    high_nodes = [r for r in rows if str(r[1]).lower() in ("corazon", "garganta", "ajna", "corona")]
    if not low_nodes:
        low_nodes = rows[:max(1, len(rows)//3)]
    if not high_nodes:
        high_nodes = rows[-max(1, len(rows)//3):]

    distilled = 0
    for _ in range(120):
        if distilled >= max_new:
            break
        t = random.choice(low_nodes)
        a = random.choice(high_nodes)
        if t[0] == a[0]:
            continue
        vt, va = vec_128(t[3]), vec_128(a[3])
        coh = dot_128(vt, va)
        # Zona critica dialectica: ni identicos (>0.65) ni inconexos (<0.12)
        if not (0.12 <= coh <= 0.65):
            continue

        s_tesis = t[3].split(":", 1)[-1].strip().rstrip(".")
        s_anti = a[3].split(":", 1)[-1].strip().rstrip(".")
        if len(s_tesis) < 25 or len(s_anti) < 25:
            continue

        target_chakra = t[1] if len(low_nodes) < len(high_nodes) else a[1]
        meta_text = f"Síntesis dialéctica ({target_chakra} · φ={coh:.3f}): {s_tesis}; unificado estructuralmente con {s_anti[0].lower() + s_anti[1:]}."
        if meta_text.lower() in existing:
            continue

        sig = hashlib.sha256(meta_text.encode("utf-8")).hexdigest()[:12].upper()
        ax_id = f"dial_{sig}"
        ts = datetime.now(timezone.utc).isoformat()
        cols = {r[1] for r in conn.execute("PRAGMA table_info(axioms)").fetchall()}
        ins_cols = ["id", "chakra", "modalidad", "text"]
        ins_vals = [ax_id, target_chakra, "ser", meta_text]
        if "source" in cols:
            ins_cols.append("source"); ins_vals.append("dialectic_invariant_128d")
        if "created_at" in cols:
            ins_cols.append("created_at"); ins_vals.append(ts)
        qmarks = ", ".join(["?"] * len(ins_cols))
        conn.execute(f"INSERT OR IGNORE INTO axioms ({', '.join(ins_cols)}) VALUES ({qmarks})", ins_vals)
        existing.add(meta_text.lower())
        distilled += 1

    conn.commit()
    total = conn.execute("SELECT COUNT(*) FROM axioms").fetchone()[0]
    conn.close()
    print(f"DIALECTIC_DISTILLATION_128D_OK | NuevasLeyes={distilled} | TotalAxiomas={total}")
    return {"distilled": distilled, "total": total}

if __name__ == "__main__":
    run_dialectic_distillation(2)
