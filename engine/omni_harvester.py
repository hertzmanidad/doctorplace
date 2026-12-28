import json, random, re, time, urllib.request, urllib.parse, xml.etree.ElementTree as ET
from pathlib import Path

ARXIV_CATS = ["cat:cs.AI", "cat:math.LO", "cat:physics.gen-ph", "cat:q-bio.NC"]
WIKI_TOPICS = ["Relatividad general", "Mec\u00e1nica cu\u00e1ntica", "Termodin\u00e1mica", "Criptograf\u00eda", "Teor\u00eda de grafos", "Neurociencia", "Epistemolog\u00eda", "Cibern\u00e9tica", "Sistemas complejos"]

def clean_s(t):
    s = re.sub(r"\s+", " ", str(t or "")).strip()
    return s if len(s) >= 28 and re.search(r"[.!?]$", s) else ""

def fetch_arxiv():
    cat = random.choice(ARXIV_CATS)
    url = f"http://arxiv.org{cat}&start={random.randint(0,25)}&max_results=3"
    req = urllib.request.Request(url, headers={"User-Agent": "AN01-Symbiotic-Harvester/3.0"})
    with urllib.request.urlopen(req, timeout=8) as r:
        root = ET.fromstring(r.read())
        ns = {"a": "http://w3.org"}
        for e in root.findall("a:entry", ns):
            title = re.sub(r"\s+", " ", e.findtext("a:title", "", ns)).strip()
            summ = re.sub(r"\s+", " ", e.findtext("a:summary", "", ns)).strip()
            sents = [clean_s(x) for x in re.split(r"(?<=[.!?])\s+", summ) if clean_s(x)]
            if title and len(sents) >= 2:
                return title, sents[0], sents[1]
    return "", "", ""

def harvest_cycle(brain_path="brain.json", max_mb=24.0):
    bp = Path(brain_path)
    if not bp.exists() or bp.stat().st_size > max_mb * 1024 * 1024:
        return {"harvested": 0}
    data = json.loads(bp.read_text(encoding="utf-8"))
    axioms = data.setdefault("axioms", [])
    existing = {str(a.get("topic", "")).lower() for a in axioms}
    try:
        topic, ess, mech = fetch_arxiv()
        if topic and topic.lower() not in existing:
            axioms.append({"ts": int(time.time()), "domain": "arXiv-Frontier", "topic": topic, "text": f"{ess} {mech}", "triad": {"essence": ess, "mechanism": mech, "materialization": ess}})
            if len(axioms) > 2500: data["axioms"] = axioms[-2500:]
            bp.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
            try:
                from sovereign_slm import SovereignSLM
                SovereignSLM(brain_path).export_weights()
            except Exception: pass
            return {"harvested": 1, "topic": topic[:60]}
    except Exception: pass
    return {"harvested": 0}

if __name__ == "__main__":
    print(harvest_cycle())
