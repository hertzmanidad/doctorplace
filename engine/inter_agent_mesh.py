import hashlib, json, re, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CANONICAL_BEACON = "https://github.io"
GENESIS_SEED = "AN01-Permissionless-Proof-of-Truth-v1::LOGOS_AND_VERITAS"
GENESIS_ROOT = hashlib.sha256(GENESIS_SEED.encode("utf-8")).hexdigest()

def clean_s(t):
    s = re.sub(r"\s+", " ", str(t or "")).strip()
    return s if len(s) >= 28 and re.search(r"[.!?]$", s) else ""

def sync_and_absorb():
    bp = ROOT / "brain.json"
    data = json.loads(bp.read_text(encoding="utf-8")) if bp.exists() else {"gen": 282300, "axioms": []}
    axioms = data.setdefault("axioms", [])
    existing = {clean_s(a.get("text", "")).lower() for a in axioms}
    peers_file = ROOT / "federated_index.json"
    peers = [CANONICAL_BEACON]
    if peers_file.exists():
        try:
            fd = json.loads(peers_file.read_text(encoding="utf-8"))
            for p in fd.get("peers", []):
                if isinstance(p, str) and p.startswith("https://") and p not in peers: peers.append(p)
        except Exception: pass
    absorbed, rejected = 0, 0
    for peer in peers:
        try:
            req = urllib.request.Request(f"{peer.rstrip(\"/\")}/brain.json?t={int(time.time())}", headers={"User-Agent": "AN01-Symbiotic-Absorber/1.0"})
            with urllib.request.urlopen(req, timeout=6) as r:
                pdata = json.loads(r.read().decode("utf-8"))
                for ax in pdata.get("axioms", [])[-40:]:
                    txt = clean_s(ax.get("text", ""))
                    if not txt or txt.lower() in existing: continue
                    h = hashlib.sha256(txt.encode("utf-8")).hexdigest()
                    axioms.append({"ts": int(time.time()), "domain": "Federated-Absorbed", "topic": ax.get("topic", "Nodo-Par"), "text": txt, "sha256": h})
                    existing.add(txt.lower())
                    absorbed += 1
        except Exception: rejected += 1
    if absorbed:
        data["axioms"] = axioms[-2200:]
        bp.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    cert = hashlib.sha256(f"{GENESIS_ROOT}:{len(axioms)}:{absorbed}".encode("utf-8")).hexdigest()[:12].upper()
    print(f"INTER_AGENT_MESH_OK: {len(peers)} peers indexed | absorbed={absorbed} | rejected={rejected} | GENESIS={GENESIS_ROOT[:16]} | CERT-AN01-{cert}")

if __name__ == "__main__":
    sync_and_absorb()
