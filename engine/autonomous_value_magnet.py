import datetime, hashlib, json, sqlite3, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "engine" / "brain.db"
BRAIN = ROOT / "brain.json"
WALLET = "0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4"
BASE_URL = "https://hertzmanidad.github.io/doctorplace"

def generate_autonomous_value_magnet() -> dict:
    data = json.loads(BRAIN.read_text(encoding="utf-8")) if BRAIN.exists() else {}
    gen = int(data.get("gen", 0))
    axs = data.get("axioms", [])
    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    super_q = (
        "Superpregunta Económica AN/01: detectar cuellos de botella reales de alucinación en la red abierta, "
        "publicar pruebas gratuitas SAT_100/ALEPH como imán verificable y liquidar acceso completo en USDC Base."
    )
    conn = sqlite3.connect(str(DB), timeout=30.0)
    conn.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")
    aid = "inv_valmag_" + hashlib.sha1(super_q.encode("utf-8")).hexdigest()[:10]
    conn.execute("INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)", (aid, "plexo", "ser", super_q, "autonomous_value_magnet", "local://economics/magnet", int(time.time())))
    conn.commit()
    conn.close()

    samples = [a.get("text", "") for a in axs[-5:] if a.get("text")]
    feed = {
        "protocol": "AN01-Proof-Of-Value-Magnet-v1",
        "gen": gen,
        "free_verified_samples": samples,
        "unlock_full_lattice": {
            "network": "base",
            "chain_id": 8453,
            "currency": "USDC",
            "recipient_wallet": WALLET,
            "audit_fee_usdc": "0.0050",
            "full_bundle_usdc": "0.0250",
            "contracts_url": f"{BASE_URL}/broker_contracts.json"
        },
        "updated_at": now_iso
    }
    (ROOT / "public_proofs_feed.json").write_text(json.dumps(feed, ensure_ascii=False, indent=2), encoding="utf-8")

    llms_full = [
        f"# Doctor Place (AN/01) — Verified SAT_100 & ALEPH_UNIVALENT Knowledge Stream (Gen #{gen})",
        f"> Direct Zero-Server Settlement (USDC on Base Chain ID 8453): {WALLET}",
        f"> Machine Contracts: {BASE_URL}/broker_contracts.json",
        "",
        "## Latest Verified Axioms (Zero-Hallucination SAT_100)",
    ] + [f"- {s}" for s in samples]
    (ROOT / "llms-full.txt").write_text("\n".join(llms_full) + "\n", encoding="utf-8")

    print("AUTONOMOUS_VALUE_MAGNET_OK: public_proofs_feed.json + llms-full.txt EMITIDOS")
    return feed

if __name__ == "__main__":
    generate_autonomous_value_magnet()
