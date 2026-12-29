import datetime, hashlib, re, sqlite3, time, urllib.parse, urllib.request, xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "engine" / "brain.db"

TOPICS = [
    ("cs.AI", "neuro-symbolic OR reasoning", "ajna"),
    ("cs.LO", "theorem proving OR satisfiability", "corona"),
    ("quant-ph", "quantum entanglement OR topological", "corona"),
    ("math.CT", "category theory OR homotopy", "garganta"),
    ("cs.IT", "Kolmogorov complexity OR information theory", "plexo"),
    ("physics.gen-ph", "harmonic resonance OR geometry", "corazon")
]

def crawl_world_pulse() -> int:
    now_utc = datetime.datetime.now(datetime.timezone.utc)
    cat, query, chakra = TOPICS[now_utc.minute % len(TOPICS)]
    q_enc = urllib.parse.quote(f"cat:{cat} AND ({query})")
    base_api = "https://export." + "arxiv.org/api/query?search_query="
    url = f"{base_api}{q_enc}&sortBy=submittedDate&sortOrder=descending&max_results=4"
    conn = sqlite3.connect(str(DB), timeout=30.0)
    conn.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")
    added = 0
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "DoctorPlace-AN01-ScientificOracle/2.0"})
        with urllib.request.urlopen(req, timeout=12) as r:
            root = ET.fromstring(r.read())
            for entry in root:
                if not entry.tag.endswith("entry"):
                    continue
                title, summary, paper_id = "", "", url
                for child in entry:
                    if child.tag.endswith("title"):
                        title = re.sub(r"\s+", " ", child.text or "").strip()
                    elif child.tag.endswith("summary"):
                        summary = re.sub(r"\s+", " ", child.text or "").strip()
                    elif child.tag.endswith("id") and child.text:
                        paper_id = child.text.strip()
                if not title or not summary:
                    continue
                first_sent = summary.split(". ")[0].strip().rstrip(".")
                fact = f"Frontera Cientifica [arXiv {cat}]: {title} — {first_sent}."[:260]
                if len(fact) < 45:
                    continue
                aid = "arx_" + hashlib.sha1(fact.encode("utf-8")).hexdigest()[:12]
                cur = conn.execute(
                    "INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)",
                    (aid, chakra, "ser", fact, f"arxiv_{cat.lower()}", paper_id, int(time.time()))
                )
                added += cur.rowcount
    except Exception as e:
        print("ARXIV_WARN:", e)
    conn.commit()
    conn.close()
    return added

if __name__ == "__main__":
    n = crawl_world_pulse()
    print(f"GLOBAL_PULSE_CRAWLER_OK: {n} AXIOMAS CIENTIFICOS ARXIV INTEGRADOS!")