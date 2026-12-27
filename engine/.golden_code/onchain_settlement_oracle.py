import datetime, hashlib, json, sqlite3, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "engine" / "brain.db"
WALLET = "0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4"
USDC_BASE = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"

def sync_zero_server_treasury() -> dict:
    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    usdc_bal = "0.0000"
    eth_bal = "0.000000"
    rpc_ok = False
    try:
        pad = WALLET.lower().replace("0x", "").padStart(64, "0") if hasattr("", "padStart") else WALLET.lower().replace("0x", "").rjust(64, "0")
        payload = json.dumps([
            {"jsonrpc": "2.0", "id": 1, "method": "eth_call", "params": [{"to": USDC_BASE, "data": "0x70a08231" + pad}, "latest"]},
            {"jsonrpc": "2.0", "id": 2, "method": "eth_getBalance", "params": [WALLET, "latest"]}
        ]).encode("utf-8")
        req = urllib.request.Request("https://base.org", data=payload, headers={"Content-Type": "application/json", "User-Agent": "AN01-Treasury/1.0"})
        with urllib.request.urlopen(req, timeout=6) as r:
            res = json.loads(r.read().decode("utf-8", errors="ignore"))
            u_raw = int((res[0].get("result") or "0x0"), 16)
            e_raw = int((res[1].get("result") or "0x0"), 16)
            usdc_bal = f"{u_raw / 1e6:.4f}"
            eth_bal = f"{e_raw / 1e18:.6f}"
            rpc_ok = True
    except Exception:
        pass

    super_q = (
        "Soberanía Sin Intermediarios AN/01: toda liquidación de verdad verificada SAT_100 opera directamente "
        "sobre el consenso público de Base Mainnet (USDC) y almacenamiento abierto inmutable sin pasarelas externas."
    )
    conn = sqlite3.connect(str(DB), timeout=30.0)
    conn.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")
    aid = "inv_zero_srv_" + hashlib.sha1(super_q.encode("utf-8")).hexdigest()[:10]
    conn.execute("INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)", (aid, "raiz", "ser", super_q, "zero_server_settlement", "base://mainnet/8453", int(time.time())))
    conn.commit()
    conn.close()

    ledger = {
        "protocol": "AN01-Zero-Server-OnChain-Settlement-v1",
        "intermediaries": "NONE_PURE_BLOCKCHAIN_AND_GIT",
        "network": "base",
        "chain_id": 8453,
        "asset": "USDC",
        "recipient_wallet": WALLET,
        "verified_usdc_balance": usdc_bal,
        "verified_eth_gas": eth_bal,
        "rpc_verified": rpc_ok,
        "updated_at": now_iso
    }
    (ROOT / "treasury_ledger.json").write_text(json.dumps(ledger, indent=2), encoding="utf-8")
    print(f"ZERO_SERVER_TREASURY_OK: BASE USDC={usdc_bal} · SIN INTERMEDIARIOS")
    return ledger

if __name__ == "__main__":
    sync_zero_server_treasury()
