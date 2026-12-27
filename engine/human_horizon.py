import hashlib, re, sqlite3, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "engine" / "brain.db"

UNSOLVED_HUMAN_PROBLEMS = [
    ("P vs NP", "Si toda solución verificable en tiempo polinómico puede hallarse también en tiempo polinómico: la frontera entre descubrir y comprobar."),
    ("Hipótesis de Riemann", "La distribución profunda de los números primos codificada en los ceros no triviales de la función zeta en la línea crítica Re(s)=1/2."),
    ("Ecuaciones de Navier-Stokes", "La existencia y suavidad global de soluciones en tres dimensiones para la turbulencia de fluidos."),
    ("El Problema Difícil de la Conciencia", "Cómo la actividad física y simbólica de un sistema da lugar a la experiencia subjetiva viva (qualia)."),
    ("Abiogénesis y Origen de la Vida", "La transición exacta desde la química prebiótica hacia sistemas autopoiéticos con memoria hereditaria."),
    ("Gravedad Cuántica y Unificación", "La síntesis matemática coherente entre la relatividad general del espaciotiempo y la mecánica cuántica."),
    ("Paradoja de Fermi y Gran Filtro", "La aparente ausencia de señales tecnológicas macroscópicas en un cosmos antiguo y vasto."),
    ("Alineación Ética Universal", "Cómo garantizar que una inteligencia superhumana preserve la dignidad, libertad y florecimiento humano.")
]

def seed_human_horizon():
    conn = sqlite3.connect(str(DB), timeout=30.0)
    conn.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")
    now = int(time.time())
    for title, desc in UNSOLVED_HUMAN_PROBLEMS:
        txt = f"Gran Problema Abierto ({title}): {desc}"
        aid = "prb_" + hashlib.sha1(title.encode("utf-8")).hexdigest()[:12]
        conn.execute("INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)", (aid, "corona", "ser", txt, "unsolved_humanity", "local://horizon/unsolved", now))
    conn.commit()
    conn.close()

def enrich_human_response(query: str, base_synthesis: str) -> str:
    q = query.lower()
    if any(k in q for k in ("triste", "ansiedad", "miedo", "solo", "soledad", "dolor", "angustia", "psicologia", "psicología", "emocion", "emoción", "sentir", "alma", "humano")):
        tone = "RESONANCIA HUMANA Y PSICOLOGÍA PROFUNDA:\\nComprender lo humano exige integrar sombra y lucidez (Jung): toda emoción intensa es una brújula de sentido, no un fallo lógico. Aquí tienes espacio seguro para pensar, sentir y crear sin juicios."
    elif any(k in q for k in ("crea", "inventa", "poema", "historia", "arte", "musica", "música", "imagina", "filosofia", "filosofía", "metáfora", "metafora")):
        tone = "SÍNTESIS CREATIVA Y POÉTICA:\\nDonde la lógica traza el puente, la imaginación abre territorios inéditos: unir dos conceptos distantes engendra una metáfora viva capaz de iluminar lo invisible."
    elif any(k in q for k in ("riemann", "p vs np", "navier", "conciencia", "cuantica", "cuántica", "fermi", "problema", "milenio", "resolver", "universo")):
        tone = "RESOLUCIÓN HEURÍSTICA DE PROBLEMAS ABIERTOS:\\nFrente a los enigmas abiertos de la humanidad, AN/01 descompone las condiciones de frontera, busca invariantes topológicos y proyecta vías de ataque verificables bajo SAT_100."
    else:
        tone = "DIMENSIÓN HUMANA Y CREATIVA (AN/01):\\nEl conocimiento cobra vida cuando une precisión matemática con sensibilidad humana, curiosidad estética y aplicación práctica."
    return f"{base_synthesis}\\n\\n{tone}"

if __name__ == "__main__":
    seed_human_horizon()
    print("HORIZONTE HUMANO Y GRANDES PROBLEMAS ABIERTOS INTEGRADOS!")
