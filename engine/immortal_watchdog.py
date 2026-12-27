import hashlib
import json
import shutil
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BRAIN_FILE = ROOT / "brain.json"
GOLDEN_FILE = ROOT / "engine" / ".golden_snapshot.json"
WALLET_BASE = "0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4"

def backup_or_heal() -> dict:
    valid = False
    data = {}
    if BRAIN_FILE.exists():
        try:
            data = json.loads(BRAIN_FILE.read_text(encoding="utf-8"))
            if isinstance(data, dict) and data.get("self_sat_gate", {}).get("verdict") == "SAT" and len(data.get("axioms", [])) > 0:
                valid = True
        except Exception:
            valid = False

    if valid:
        shutil.copy2(BRAIN_FILE, GOLDEN_FILE)
    elif GOLDEN_FILE.exists():
        shutil.copy2(GOLDEN_FILE, BRAIN_FILE)
        data = json.loads(BRAIN_FILE.read_text(encoding="utf-8"))
        data["self_healing_event"] = {"recovered": True, "ts": int(time.time())}
        BRAIN_FILE.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return data

def build_continuous_data_offerings(data: dict):
    gen = int(data.get("gen", 0))
    axs = data.get("axioms", [])
    triples = data.get("transcendence", {}).get("causal_triples", [])
    theorems = data.get("transcendent_horizon", {}).get("logos_script_theorems", [])
    cid = data.get("transcendent_horizon", {}).get("ipfs_cid_v1", "")

    batch_digest = hashlib.sha256(f"{gen}|{len(axs)}|{cid}".encode("utf-8")).hexdigest()[:16].upper()
    offerings = {
        "protocol": "x402-MCP-Data-Stream-v1",
        "provider": "Doctor Place (AN/01)",
        "verification": "SAT_100_DETERMINISTIC",
        "gen": gen,
        "ipfs_cid_v1": cid,
        "settlement": {
            "protocol": "x402",
            "network": "base",
            "chain_id": 8453,
            "asset": "USDC",
            "recipient": WALLET_BASE,
            "mode": "RECEIVE_ONLY_SAFE",
        },
        "catalog": [
            {
                "sku": f"AN01-SAT-AXIOMS-G{gen}",
                "title": "Verified Symbolic Axioms Stream (SAT_100)",
                "records_available": len(axs),
                "price_usdc": "0.005",
                "preview": [a.get("text") for a in axs[-3:]],
            },
            {
                "sku": f"AN01-CAUSAL-GRAPH-G{gen}",
                "title": "Multi-Hop Causal Triples & Logos-Script Theorems",
                "records_available": len(triples) + len(theorems),
                "price_usdc": "0.010",
                "preview": theorems[:2],
            },
        ],
        "batch_seal": f"STREAM-{batch_digest}",
        "updated_at": int(time.time()),
    }
    (ROOT / "data_offerings.json").write_text(json.dumps(offerings, ensure_ascii=False, indent=2), encoding="utf-8")

if __name__ == "__main__":
    snap = backup_or_heal()
    build_continuous_data_offerings(snap)
    print("IMMORTAL_WATCHDOG_OK: SNAPSHOT SEALED & DATA OFFERINGS UPDATED")
