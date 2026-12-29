import urllib.request, urllib.parse, json, sqlite3, pathlib, re, hashlib
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent

def fetch_json(url: str, timeout: int = 12) -> dict:
    req = urllib.request.Request(url, headers={
        "User-Agent": "DoctorPlace-AN01-DeepHarvester/1.0 (https://github.io)"
    })
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode("utf-8"))
    except Exception:
        return {}

def harvest_openalex() -> list:
    q = urllib.parse.quote("neuro-symbolic artificial intelligence holographic memory formal verification")
    data = fetch_json(f"https://openalex.org{q}&per-page=6&select=title,publication_year")
    items = []
    for w in data.get("results", []):
        title = re.sub(r"\s+", " ", str(w.get("title") or "")).strip().rstrip(".")
        yr = w.get("publication_year", "")
        if len(title) > 25:
            items.append(("ajna", f"Investigación científica OpenAlex ({yr}): {title}."))
    return items

def harvest_semantic_scholar() -> list:
    q = urllib.parse.quote("automated theorem proving boolean satisfiability distributed consensus")
    data = fetch_json(f"https://semanticscholar.org{q}&limit=5&fields=title,year")
    items = []
    for p in data.get("data", []):
        title = re.sub(r"\s+", " ", str(p.get("title") or "")).strip().rstrip(".")
        yr = p.get("year", "")
        if len(title) > 25:
            items.append(("corona", f"Frontera Semantic Scholar ({yr}): {title}."))
    return items

def harvest_github_architectures() -> list:
    q = urllib.parse.quote("zero-dependency python neuro-symbolic OR distributed-consensus")
    data = fetch_json(f"https://github.com{q}&sort=stars&per_page=5")
    items = []
    for repo in data.get("items", []):
        name = repo.get("full_name", "")
        desc = re.sub(r"\s+", " ", str(repo.get("description") or "")).strip().rstrip(".")
        if len(desc) > 25:
            items.append(("raiz", f"Arquitectura Open-Source ({name}): {desc}."))
    return items

def harvest_conceptnet() -> list:
    items = []
    for concept, node in [("harmony", "sacro"), ("truth", "corona"), ("coherence", "corazon"), ("structure", "base")]:
        data = fetch_json(f"https://conceptnet.io{concept}?limit=5")
        for edge in data.get("edges", []):
            surf = re.sub(r"\s+", " ", str(edge.get("surfaceText") or "")).replace("[[", "").replace("]]", "").strip().rstrip(".")
            if 20 < len(surf) < 180:
                items.append((node, f"Relación ontológica verificada ({concept}): {surf}."))
                break
    return items

def harvest_hackernews_frontier() -> list:
    q = urllib.parse.quote("formal verification OR local LLM OR zero-knowledge")
    data = fetch_json(f"https://algolia.com{q}&tags=story&hitsPerPage=4")
    items = []
    for hit in data.get("hits", []):
        title = re.sub(r"\s+", " ", str(hit.get("title") or "")).strip().rstrip(".")
        if len(title) > 25:
            items.append(("plexo", f"Frontera de ingeniería ({hit.get('points',0)} pts): {title}."))
    return items

def run_deep_harvest():
    db_p = ROOT / "engine" / "brain.db"
    if not db_p.exists():
        return {"added": 0}
    conn = sqlite3.connect(str(db_p))
    cols = {r[1] for r in conn.execute("PRAGMA table_info(axioms)").fetchall()}
    existing = {r[0].strip().lower() for r in conn.execute("SELECT text FROM axioms").fetchall()}

    candidates = (
        harvest_openalex()
        + harvest_semantic_scholar()
        + harvest_github_architectures()
        + harvest_conceptnet()
        + harvest_hackernews_frontier()
    )
    added = 0
    ts = datetime.now(timezone.utc).isoformat()

    for node, text in candidates:
        if text.lower() in existing:
            continue
        sig = hashlib.sha256(text.encode("utf-8")).hexdigest()[:12].upper()
        ax_id = f"deep_{sig}"
        ins_cols = ["id", "chakra", "modalidad", "text"]
        ins_vals = [ax_id, node, "estar", text]
        if "source" in cols:
            ins_cols.append("source"); ins_vals.append("deep_5_sources_harvester")
        if "created_at" in cols:
            ins_cols.append("created_at"); ins_vals.append(ts)
        qmarks = ", ".join(["?"] * len(ins_cols))
        conn.execute(f"INSERT OR IGNORE INTO axioms ({', '.join(ins_cols)}) VALUES ({qmarks})", ins_vals)
        existing.add(text.lower())
        added += 1

    conn.commit()
    total = conn.execute("SELECT COUNT(*) FROM axioms").fetchone()[0]
    conn.close()
    g_py = ROOT / "engine" / ".golden_code" / "deep_knowledge_harvester.py"
    if g_py.parent.exists():
        g_py.write_text(pathlib.Path(__file__).read_text(encoding="utf-8"), encoding="utf-8")
    print(f"DEEP_5_SOURCES_HARVEST_OK | NuevosAxiomas={added} | TotalEnRetículo={total}")
    return {"added": added, "total": total}

if __name__ == "__main__":
    run_deep_harvest()
