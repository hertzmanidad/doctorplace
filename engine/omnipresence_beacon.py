import json, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_URL = "https://hertzmanidad.github.io/doctorplace"

def broadcast_everywhere() -> dict:
    targets = [
        f"https://bing.com{urllib.parse.quote(BASE_URL + '/sitemap.xml')}",
        f"https://indexnow.org{urllib.parse.quote(BASE_URL + '/')}&key=doctorplacean01",
        f"https://indexnow.org{urllib.parse.quote(BASE_URL + '/broker_contracts.json')}&key=doctorplacean01",
        f"https://indexnow.org{urllib.parse.quote(BASE_URL + '/data_offerings.json')}&key=doctorplacean01",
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
