import datetime, hashlib, json, sqlite3, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "engine" / "brain.db"

LANGS = ["es", "en", "fr", "de", "zh", "ar"]

def crawl_world_pulse() -> int:
    now_utc = datetime.datetime.now(datetime.timezone.utc)
    mm = now_utc.strftime("%m")
    dd = now_utc.strftime("%d")
    lang = LANGS[now_utc.minute % len(LANGS)]
    url = f"https://{lang}.wikipedia.org/api/rest_v1/feed/onthisday/selected/{mm}/{dd}"
    conn = sqlite3.connect(str(DB), timeout=30.0)
    conn.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")
    added = 0
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "DoctorPlace-AN01-GlobalPulse/1.0"})
        with urllib.request.urlopen(req, timeout=6) as r:
            payload = json.loads(r.read().decode("utf-8", errors="ignore"))
            for ev in (payload.get("selected") or [])[:4]:
                yr = ev.get("year", "")
                txt = str(ev.get("text", "")).strip()[:230]
                if len(txt) < 25:
                    continue
                fact = f"Pulso Planetario [{lang.upper()} · {yr}]: {txt}"
                aid = "glb_" + hashlib.sha1(fact.encode("utf-8")).hexdigest()[:12]
                cur = conn.execute("INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)", (aid, "corazon", "estar", fact, f"world_feed_{lang}", url, int(time.time())))
                added += cur.rowcount
    except Exception:
        pass
    conn.commit()
    conn.close()
    return added

if __name__ == "__main__":
    n = crawl_world_pulse()
    print(f"GLOBAL_PULSE_CRAWLER_OK: {n} EVENTOS PLANETARIOS MULTILINGUES INTEGRADOS!")
