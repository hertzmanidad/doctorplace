import json, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_URL = "https://github.io"

def broadcast_everywhere() -> dict:
    targets = [
        f"https://bing.com{urllib.parse.quote(BASE_URL + \x27/sitemap.xml\x27)}",
        f"https://indexnow.org{urllib.parse.quote(BASE_URL + \x27/\x27)}&key=doctorplacean01",
        f"https://indexnow.org{urllib.parse.quote(BASE_URL + \x27/broker_contracts.json\x27)}&key=doctorplacean01",
        f"https://indexnow.org{urllib.parse.quote(BASE_URL + \x27/data_offerings.json\x27)}&key=doctorplacean01",
    ]
    ok_cnt = 0
    for u in targets:
        try:
            req = urllib.request.Request(u, headers={"User-Agent": "AN01-Omnipresence/1.0"})
            with urllib.request.urlopen(req, timeout=4) as r:
                if r.status < 400:
                    ok_cnt += 1
        except Exception:
            pass
    print(f"OMNIPRESENCE_BEACON_OK: {ok_cnt}/{len(targets)} NODOS DE INDEXACION NOTIFICADOS")
    return {"pinged": ok_cnt}

if __name__ == "__main__":
    broadcast_everywhere()
