import urllib.request, urllib.parse, json, sqlite3, pathlib, re, hashlib
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent

def api_get(host: str, path: str, params: dict, timeout: int = 7) -> dict:
    url = urllib.parse.urlunparse(("https", host, path, "", urllib.parse.urlencode(params), ""))
    req = urllib.request.Request(url, headers={
        "User-Agent": "DoctorPlace-AN01/1.0 (mailto:architect@doctorplace.local)",
        "Accept": "application/json"
    })
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode("utf-8"))
    except Exception:
        return {}

def harvest_all() -> list:
    items = []
    # 1. OpenAlex Works
    d1 = api_get("api.openalex.org", "/works", {"search": "neuro-symbolic artificial intelligence holographic memory", "per-page": 6, "select": "title,publication_year"})
    for w in d1.get("results", []):
        t = re.sub(r"\s+", " ", str(w.get("title") or "")).strip().rstrip(".")
        if len(t) > 25:
            items.append(("ajna", f"Investigación científica OpenAlex ({w.get('publication_year','')}): {t}."))

    # 2. Semantic Scholar Graph
    d2 = api_get("api.semanticscholar.org", "/graph/v1/paper/search", {"query": "automated theorem proving boolean satisfiability", "limit": 5, "fields": "title,year"})
    for p in d2.get("data", []):
        t = re.sub(r"\s+", " ", str(p.get("title") or "")).strip().rstrip(".")
        if len(t) > 25:
            items.append(("corona", f"Frontera Semantic Scholar ({p.get('year','')}): {t}."))

    # 3. GitHub Search Repositories
    d3 = api_get("https://github.com", "/search/repositories", {"q": "zero-dependency python neuro-symbolic", "sort": "stars", "per_page": 5})
    for repo in d3.get("items", []):
        desc = re.sub(r"\s+", " ", str(repo.get("description") or "")).strip().rstrip(".")
        if len(desc) > 25:
            items.append(("raiz", f"Arquitectura Open-Source ({repo.get('full_name','')}): {desc}."))

    # 4. ConceptNet Open Ontology
    for concept, node in [("harmony", "sacro"), ("truth", "corona"), ("coherence", "corazon"), ("structure", "base")]:
        d4 = api_get("api.conceptnet.io", f"/c/en/{concept}", {"limit": 5})
        for edge in d4.get("edges", []):
            surf = re.sub(r"\s+", " ", str(edge.get("surfaceText") or "")).replace("[[", "").replace("]]", "").strip().rstrip(".")
            if 20 < len(surf) < 180:
                items.append((node, f"Relación ontológica verificada ({concept}): {surf}."))
                break

    # 5. Hacker News Algolia Frontier
    d5 = api_get("https://algolia.com", "/api/v1/search", {"query": "formal verification OR zero-knowledge", "tags": "story", "hitsPerPage": 4})
    for hit in d5.get("hits", []):
        t = re.sub(r"\s+", " ", str(hit.get("title") or "")).strip().rstrip(".")
        if len(t) > 25:
            items.append(("plexo", f"Frontera de ingeniería ({hit.get('points',0)} pts): {t}."))

    return items

def run_deep_harvest():
    db_p = ROOT / "engine" / "brain.db"
    if not db_p.exists():
        return {"added": 0}
    conn = sqlite3.connect(str(db_p))
    cols = {r[1] for r in conn.execute("PRAGMA table_info(axioms)").fetchall()}
    existing = {r[0].strip().lower() for r in conn.execute("SELECT text FROM axioms").fetchall()}
    added = 0
    ts = datetime.now(timezone.utc).isoformat()
    for node, text in harvest_all():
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
    print(f"DEEP_5_SOURCES_HARVEST_OK | NuevosAxiomas={added} | TotalEnRetículo={total}")
    return {"added": added, "total": total}

if __name__ == "__main__":
    run_deep_harvest()
