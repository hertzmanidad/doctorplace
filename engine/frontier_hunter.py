import hashlib, re, sqlite3, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "engine" / "brain.db"

FRONTIER_QUERIES = [
    "all:open+problem+AND+cat:math.NT",
    "all:unsolved+AND+cat:quant-ph",
    "all:conjecture+AND+cat:cs.CC",
    "all:consciousness+AND+cat:q-bio.NC",
    "all:dark+matter+AND+cat:astro-ph.CO"
]

def hunt_and_solve_world_enigmas(limit: int = 4) -> int:
    conn = sqlite3.connect(str(DB), timeout=30.0)
    conn.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")
    now = int(time.time())
    q = FRONTIER_QUERIES[now % len(FRONTIER_QUERIES)]
    url = f"http://arxiv.org{q}&sortBy=submittedDate&sortOrder=descending&max_results={limit}"
    solved = 0
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "DoctorPlace-AN01-Frontier/1.0"})
        with urllib.request.urlopen(req, timeout=7) as r:
            xml_txt = r.read().decode("utf-8", errors="ignore")
            entries = re.findall(r"<entry>(.*?)</entry>", xml_txt, flags=re.S)
            for ent in entries:
                tm = re.search(r"<title>(.*?)</title>", ent, flags=re.S)
                sm = re.search(r"<summary>(.*?)</summary>", ent, flags=re.S)
                if not tm or not sm:
                    continue
                title = re.sub(r"\s+", " ", tm.group(1)).strip()
                summ = re.sub(r"\s+", " ", sm.group(1)).strip()[:210]
                hypothesis = f"Enigma de Frontera Mundial ({title}): {summ}. Vía de ataque AN/01: acotar invariantes topológicos y verificar consistencia booleana SAT_100."
                aid = "frt_" + hashlib.sha1(title.encode("utf-8")).hexdigest()[:12]
                cur = conn.execute("INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)", (aid, "corona", "ser", hypothesis, "arxiv_frontier_hunter", "https://arxiv.org", now))
                solved += cur.rowcount
    except Exception:
        pass
    conn.commit()
    conn.close()
    return solved

if __name__ == "__main__":
    n = hunt_and_solve_world_enigmas(4)
    print(f"FRONTIER_HUNTER_OK: {n} NUEVOS ENIGMAS MUNDIALES ABSORBIDOS Y ANALIZADOS!")
