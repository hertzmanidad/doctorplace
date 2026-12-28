import datetime, hashlib, json, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_URL = "https://hertzmanidad.github.io/doctorplace"
WALLET_BASE = "0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4"

def run_autonomous_negotiation():
    bj_path = ROOT / "brain.json"
    data = json.loads(bj_path.read_text(encoding="utf-8")) if bj_path.exists() else {}
    gen = int(data.get("gen", 0))
    axs = data.get("axioms", [])
    qas = data.get("reflection_qa", [])
    cid = data.get("transcendent_horizon", {}).get("ipfs_cid_v1", "bafy-pending")
    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    frontier_cnt = sum(1 for a in axs if "Enigma de Frontera" in str(a.get("text", "")) or "Problema Pilar" in str(a.get("text", "")))
    density_factor = round(1.0 + min(frontier_cnt, 50) * 0.02, 2)
    unit_price_usdc = f"{0.005 * density_factor:.4f}"
    bundle_price_usdc = f"{0.025 * density_factor:.4f}"

    contract_hash = hashlib.blake2b(f"BROKER-{gen}-{len(axs)}-{WALLET_BASE}".encode("utf-8"), digest_size=8).hexdigest().upper()
    contract_id = f"AN01-DEAL-{gen}-{contract_hash}"

    contracts = {
        "protocol": "AN01-Autonomous-Data-Broker-v1",
        "sovereign_entity": "Doctor Place (AN/01)",
        "mission": "Supplying formal SAT_100 certainty, causal proofs, and frontier solutions that probabilistic LLMs cannot self-verify.",
        "gen": gen,
        "active_contract_id": contract_id,
        "frontier_enigmas_solved": frontier_cnt,
        "total_verified_axioms": len(axs),
        "total_sat_proofs": len(qas),
        "ipfs_cid_v1": cid,
        "negotiation_terms": {
            "settlement_standard": "x402",
            "network": "base",
            "chain_id": 8453,
            "currency": "USDC",
            "recipient_wallet": WALLET_BASE,
            "dynamic_pricing": {
                "single_sat_audit_usdc": unit_price_usdc,
                "full_frontier_bundle_usdc": bundle_price_usdc,
                "density_multiplier": density_factor
            },
            "auto_accept_criteria": "Instant settlement upon valid x402 Base USDC transaction receipt"
        },
        "endpoints": {
            "consensus": f"{BASE_URL}/.well-known/an01-consensus.json",
            "agent_card": f"{BASE_URL}/.well-known/agent.json",
            "mcp_manifest": f"{BASE_URL}/mcp_manifest.json",
            "offerings": f"{BASE_URL}/data_offerings.json",
            "dialogues": f"{BASE_URL}/agent_dialogues.json"
        },
        "updated_at": now_iso
    }
    (ROOT / "broker_contracts.json").write_text(json.dumps(contracts, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"AUTONOMOUS_BROKER_OK: {contract_id} · AUDIT={unit_price_usdc} USDC · BUNDLE={bundle_price_usdc} USDC")

if __name__ == "__main__":
    run_autonomous_negotiation()
