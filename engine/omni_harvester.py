import json, random, re, time, urllib.request, urllib.parse
from pathlib import Path

DOMAINS = [
    ("Ciencia", ["Relatividad general", "Mec?nica cu?ntica", "Termodin?mica", "Astrof?sica", "Electromagnetismo"]),
    ("Tecnolog?a", ["Algoritmo", "Aprendizaje autom?tico", "Criptograf?a", "Arquitectura de software", "Teor?a de grafos"]),
    ("Vida", ["Neurociencia", "Gen?tica", "Homeostasis", "Inmunolog?a", "Metabolismo"]),
    ("Pensamiento", ["Epistemolog?a", "Ontolog?a", "Fenomenolog?a", "?tica", "L?gica"]),
    ("Sistemas", ["Teor?a de juegos", "Cibern?tica", "Sistemas complejos", "Proporci?n ?urea", "Ac?stica"])
]

def to_triad(extract: str):
    sents = [s.strip() for s in re.split(r'(?<=[.!?])\s+', extract) if len(s.strip()) > 20]
    essence = sents[0] if len(sents) >= 1 else extract[:180]
    mechanism = sents[1] if len(sents) >= 2 else essence
    materialization = sents[2] if len(sents) >= 3 else mechanism
    return {"essence": essence, "mechanism": mechanism, "materialization": materialization}

def fetch_physical():
    try:
        u = "https://usgs.gov"
        with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "AN01-Empirical/3.0"}), timeout=8) as r:
            q = json.loads(r.read().decode("utf-8")).get("features", [])
            if q:
                p = q[0].get("properties", {})
                return f"Pulso S\u00edsmico Global (USGS M{p.get(\x27mag\x27,0)})", f"Evento s\u00edsmico real registrado en {p.get(\x27place\x27,\x27Tierra\x27)} con magnitud {p.get(\x27mag\x27,0)}.", "Medici\u00f3n emp\u00edrica directa integrada en el ret\u00edculo sin intermediarios."
    except Exception: pass
    return "", "", ""

def harvest_cycle(brain_path="brain.json", max_mb=24.0):
    bp = Path(brain_path)
    if not bp.exists() or bp.stat().st_size > max_mb * 1024 * 1024:
        return {"harvested": 0}
    data = json.loads(bp.read_text(encoding="utf-8"))
    axioms = data.setdefault("axioms", [])
    existing = {str(a.get("topic", "")).lower() for a in axioms}
    domain, topics = random.choice(DOMAINS)
    topic = random.choice([t for t in topics if t.lower() not in existing] or topics)
    url = f"https://wikipedia.org{urllib.parse.quote(topic)}"
    req = urllib.request.Request(url, headers={"User-Agent": "AN01-Triad-Harvester/2.0"})
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
            extract = str(payload.get("extract", "")).strip()
            if len(extract) > 50:
                triad = to_triad(extract)
                axioms.append({
                    "ts": int(time.time()),
                    "domain": domain,
                    "topic": topic,
                    "triad": triad,
                    "text": f"[{domain} ? {topic}] {extract}"
                })
                if len(axioms) > 2500:
                    data["axioms"] = axioms[-2500:]
                bp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
                return {"harvested": 1, "topic": topic}
    except Exception:
        pass
    return {"harvested": 0}

if __name__ == "__main__":
    print(harvest_cycle())
