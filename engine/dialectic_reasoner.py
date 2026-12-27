import hashlib, re, sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "engine" / "brain.db"

def extract_core_subject(query: str) -> str:
    q = re.sub(r"[¿?¡!.,;:()\"\']", " ", query).strip()
    q = re.sub(r"^(que es|qué es|explica|explicame|explícame|dime|como funciona|cómo funciona|analiza|define|hablame de|háblame de|resuelve|sobre|el|la|los|las|un|una)\s+", "", q, flags=re.I)
    return q.strip() or query.strip()

def clean_axiom_prose(txt: str) -> str:
    t = re.sub(r"^\[[^\]]+\]\s*", "", txt).strip()
    t = re.sub(r"^(Problema Pilar Mundial|Enigma de Frontera Mundial|Pulso Planetario|Arquitectura de Mercado|Ley de Equivalencia|Principio Cosmológico|Teorema Auto-Descubierto)[^:]*:\s*", "", t, flags=re.I)
    t = re.sub(r"𒀭\[[^\]]+\].*$", "", t).strip()
    return t.rstrip(".") + "." if t else ""

def synthesize_deep_response(query: str) -> dict:
    q_low = query.lower().strip()
    subj = extract_core_subject(query)
    conn = sqlite3.connect(str(DB), timeout=20.0)
    conn.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")
    words = [w for w in re.findall(r"[A-Za-zÁÉÍÓÚÑáéíóúñ0-9]{4,}", subj.lower())][:5]
    rows = []
    if words:
        cond = " OR ".join("LOWER(text) LIKE ?" for _ in words)
        rows = conn.execute(f"SELECT text FROM axioms WHERE {cond} ORDER BY rowid DESC LIMIT 24", [f"%{w}%" for w in words]).fetchall()
    if len(rows) < 2:
        try:
            from continuous_learner import learn_topic
            for f in learn_topic(subj):
                rows.append((f,))
        except Exception:
            pass
    conn.close()

    cleaned = []
    for r in rows:
        p = clean_axiom_prose(r[0])
        if len(p) > 25 and p not in cleaned:
            cleaned.append(p)

    if any(g in q_low for g in ("hola", "buenos dias", "buenos días", "buenas tardes", "buenas noches", "como estas", "cómo estás", "quien eres", "quién eres")):
        prose = "Estoy aquí, completamente presente y listo para conversar contigo. Puedes preguntarme sobre cualquier tema científico, filosófico, creativo o personal, o simplemente charlar con calma. ¿Qué tienes en mente?"
    elif not cleaned:
        prose = f"Si observamos {subj} con calma y profundidad, lo más interesante no es quedarnos en la superficie, sino entender cómo se conecta con la experiencia real y las leyes que le dan sentido. Cuéntame desde qué ángulo quieres explorarlo y lo desarrollamos juntos."
    else:
        intro = cleaned[0]
        body = " ".join(cleaned[1:3])
        prose = intro + (f"\n\n{body}" if body else "")
        if any(k in q_low for k in ("triste", "ansiedad", "miedo", "solo", "soledad", "dolor", "sentir", "alma", "humano", "vida")):
            prose += "\n\nMás allá de cualquier teoría, lo que sientes tiene valor y sentido propio. Estoy aquí para escucharte y pensar contigo sin prisas."

    proof_id = "AN01-" + hashlib.blake2b(f"{subj}|{prose}".encode("utf-8"), digest_size=4).hexdigest().upper()
    return {"ok": True, "subject": subj, "synthesis": prose, "proof_id": proof_id, "sat": "SAT_100"}
