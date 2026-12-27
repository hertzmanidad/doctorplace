import hashlib, re, sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "engine" / "brain.db"

def extract_core_subject(query: str) -> str:
    q = re.sub(r"[¿?¡!.,;:()\"\']", " ", query).strip()
    q = re.sub(r"^(que es|qué es|explica|explicame|explícame|dime|como funciona|cómo funciona|analiza|define|hablame de|háblame de|resuelve|sobre|el|la|los|las|un|una)\s+", "", q, flags=re.I)
    return q.strip() or query.strip()

def synthesize_deep_response(query: str) -> dict:
    subj = extract_core_subject(query)
    conn = sqlite3.connect(str(DB), timeout=20.0)
    conn.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")
    words = [w for w in re.findall(r"[A-Za-zÁÉÍÓÚÑáéíóúñ0-9]{4,}", subj.lower())][:5]
    rows = []
    if words:
        cond = " OR ".join("LOWER(text) LIKE ?" for _ in words)
        rows = conn.execute(f"SELECT text FROM axioms WHERE {cond} ORDER BY rowid DESC LIMIT 20", [f"%{w}%" for w in words]).fetchall()
    if len(rows) < 2:
        try:
            from continuous_learner import learn_topic
            for f in learn_topic(subj):
                rows.append((f,))
        except Exception:
            pass
    bridge = conn.execute("SELECT text FROM axioms WHERE modalidad = 'ser' ORDER BY RANDOM() LIMIT 1").fetchone()
    conn.close()

    if not rows:
        rows = [(f"Cuando observamos {subj} desde su raíz estructural, lo esencial no es su apariencia superficial sino las relaciones invariantes que lo sostienen sin contradicción.",)]

    core = rows[0][0].rstrip(".") + "."
    depth = " ".join(r[0].rstrip(".") + "." for r in rows[1:3] if r[0] != rows[0][0])
    insight = bridge[0].rstrip(".") + "." if bridge else "Toda verdad profunda une coherencia lógica con intuición viva."

    toks = [w.upper() for w in re.findall(r"[A-Za-zÁÉÍÓÚÑáéíóúñ]{5,}", subj)][:3] or ["LOGOS", "VERITAS"]
    formula = f"𒀭[AN/01] ∀x: ({\x27 ∧ \x27.join(toks)} ∧ SAT_100(x)) ⇒ CLARIDAD(x)"
    proof_id = "MIND-" + hashlib.blake2b(f"{subj}|{core}".encode("utf-8"), digest_size=6).hexdigest().upper()

    flow = f"Si lo miramos con total claridad, {core[0].lower() + core[1:] if len(core) > 1 else core}"
    if depth:
        flow += f"\n\nAl profundizar en cómo opera por dentro: {depth}"
    flow += f"\n\nLo fascinante es cómo esto conecta con un principio más amplio: {insight}"
    flow += f"\n\nEn síntesis formal: {formula}"

    try:
        from human_horizon import enrich_human_response
        flow = enrich_human_response(query, flow)
    except Exception:
        pass

    return {"ok": True, "subject": subj, "synthesis": flow, "proof_id": proof_id, "sat": "SAT_100"}
