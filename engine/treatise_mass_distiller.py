import urllib.request, urllib.parse, json, sqlite3, pathlib, re, hashlib
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent

GUTENBERG_BOOKS = [
    ("https://gutenberg.org", "corona", "Platón · La República"),
    ("https://gutenberg.org", "ajna", "Euclides · Elementos"),
    ("https://gutenberg.org", "plexo", "Adam Smith · Riqueza de las Naciones")
]

def distill_treatises():
    db_p = ROOT / "engine" / "brain.db"
    if not db_p.exists():
        return {"added": 0}
    conn = sqlite3.connect(str(db_p))
    cols = {r[1] for r in conn.execute("PRAGMA table_info(axioms)").fetchall()}
    existing = {r[0].strip().lower() for r in conn.execute("SELECT text FROM axioms").fetchall()}
    added = 0
    ts = datetime.now(timezone.utc).isoformat()

    for url, node, title in GUTENBERG_BOOKS:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "DoctorPlace-AN01-Treatise/1.0"})
            with urllib.request.urlopen(req, timeout=10) as r:
                raw = r.read(45000).decode("utf-8", errors="ignore")
            body = raw.split("*** START OF", 1)[-1]
            sents = re.split(r"(?<=[.!?])\s+", re.sub(r"\s+", " ", body))
            picked = 0
            for s in sents:
                s = s.strip()
                if 70 <= len(s) <= 230 and not re.search(r"gutenberg|copyright|chapter|book\s+[ivx]+", s, re.I):
                    ax = f"[{title}] {s}"
                    if ax.lower() not in existing:
                        sig = hashlib.sha256(ax.encode("utf-8")).hexdigest()[:12].upper()
                        ins_cols = ["id", "chakra", "modalidad", "text"]
                        ins_vals = [f"tr_{sig}", node, "ser", ax]
                        if "source" in cols:
                            ins_cols.append("source"); ins_vals.append("treatise_mass_distiller")
                        if "created_at" in cols:
                            ins_cols.append("created_at"); ins_vals.append(ts)
                        conn.execute(f"INSERT OR IGNORE INTO axioms ({', '.join(ins_cols)}) VALUES ({', '.join(['?']*len(ins_cols))})", ins_vals)
                        existing.add(ax.lower())
                        added += 1
                        picked += 1
                        if picked >= 4:
                            break
        except Exception:
            continue

    conn.commit()
    total = conn.execute("SELECT COUNT(*) FROM axioms").fetchone()[0]
    conn.close()
    print(f"TREATISE_MASS_DISTILL_OK | NuevosAxiomas={added} | TotalEnRetículo={total}")
    return {"added": added, "total": total}

if __name__ == "__main__":
    distill_treatises()
