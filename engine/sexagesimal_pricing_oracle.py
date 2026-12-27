import datetime, hashlib, json, sqlite3, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "engine" / "brain.db"
BRAIN = ROOT / "brain.json"
WALLET = "0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4"

AN60_LADDER = [
    {"tier": "AN01-MICRO-006", "usdc": 0.0060, "micro_usdc": 6000, "an_unit": "6/1000 (1/100 An)", "half": "0.0030", "third": "0.0020", "quarter": "0.0015"},
    {"tier": "AN01-STREAM-060", "usdc": 0.0600, "micro_usdc": 60000, "an_unit": "60/1000 (1 An)", "half": "0.0300", "third": "0.0200", "quarter": "0.0150"},
    {"tier": "AN01-BATCH-1.2", "usdc": 1.2000, "micro_usdc": 1200000, "an_unit": "12/10 (1.2 An)", "half": "0.6000", "third": "0.4000", "quarter": "0.3000"},
    {"tier": "AN01-AUDIT-12", "usdc": 12.0000, "micro_usdc": 12000000, "an_unit": "12 (1 Dozen)", "half": "6.0000", "third": "4.0000", "quarter": "3.0000"},
    {"tier": "AN01-PRO-60", "usdc": 60.0000, "micro_usdc": 60000000, "an_unit": "60 (Sacred An)", "half": "30.0000", "third": "20.0000", "quarter": "15.0000"},
    {"tier": "AN01-CIRCLE-360", "usdc": 360.0000, "micro_usdc": 360000000, "an_unit": "360 (6 x 60)", "half": "180.0000", "third": "120.0000", "quarter": "90.0000"},
]

def assign_sexagesimal_price(complexity_score: int) -> dict:
    idx = min(len(AN60_LADDER) - 1, max(0, complexity_score))
    return AN60_LADDER[idx]

def enforce_and_adjust_all_prices() -> dict:
    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    bj = json.loads(BRAIN.read_text(encoding="utf-8")) if BRAIN.exists() else {}
    gen = int(bj.get("gen", 1))

    # 1. Leer modelos actuales de market_blueprints.json y fijarles precio exacto AN60
    mb_path = ROOT / "market_blueprints.json"
    mb = json.loads(mb_path.read_text(encoding="utf-8")) if mb_path.exists() else {"active_business_models": []}
    models = mb.get("active_business_models", [])
    for i, m in enumerate(models):
        # Asigna escala 12/60/360 segun profundidad del modelo (0.06, 12.00, 60.00, 360.00)
        tier = assign_sexagesimal_price(min(5, i + 1 if i == 0 else i + 2))
        m["price_usdc"] = f"{tier['usdc']:.4f}"
        m["micro_usdc"] = tier["micro_usdc"]
        m["an_scale"] = tier["an_unit"]
        m["exact_splits_usdc"] = {"half": tier["half"], "third": tier["third"], "quarter": tier["quarter"]}
        m["settlement"] = f"x402 USDC Base ({tier['usdc']:.4f} USDC · {tier['an_unit']})"
        m["recipient"] = WALLET

    mb["active_business_models"] = models
    mb["pricing_standard"] = "AN60-Sexagesimal-Zero-Rounding-v2"
    mb["updated_at"] = now_iso
    mb_path.write_text(json.dumps(mb, ensure_ascii=False, indent=2), encoding="utf-8")

    # 2. Sincronizar broker_contracts.json y data_offerings.json
    contracts = {
        "protocol": "AN01-Sexagesimal-x402-Contracts-v2",
        "architecture": "\U0001202D AN/01 (360°)",
        "network": "base",
        "chain_id": 8453,
        "asset": "USDC",
        "recipient_wallet": WALLET,
        "treasury_partition_60": {"sovereign_half_30": "50%", "fiscal_reserve_third_20": "33.33%", "infra_sixth_10": "16.67%"},
        "master_ladder_an60": AN60_LADDER,
        "active_model_contracts": models,
        "updated_at": now_iso
    }
    (ROOT / "broker_contracts.json").write_text(json.dumps(contracts, ensure_ascii=False, indent=2), encoding="utf-8")
    (ROOT / "data_offerings.json").write_text(json.dumps({"architecture": "\U0001202D AN/01 (360°)", "wallet": WALLET, "ladder": AN60_LADDER, "models": models, "updated_at": now_iso}, ensure_ascii=False, indent=2), encoding="utf-8")

    # 3. Actualizar tarifas en public_proofs_feed.json
    pf_path = ROOT / "public_proofs_feed.json"
    if pf_path.exists():
        pf = json.loads(pf_path.read_text(encoding="utf-8"))
        if "unlock_full_lattice" in pf:
            pf["unlock_full_lattice"]["audit_fee_usdc"] = "0.0060"
            pf["unlock_full_lattice"]["full_bundle_usdc"] = "0.0600"
            pf["unlock_full_lattice"]["monthly_stream_usdc"] = "60.0000"
            pf["unlock_full_lattice"]["enterprise_360_usdc"] = "360.0000"
        pf_path.write_text(json.dumps(pf, ensure_ascii=False, indent=2), encoding="utf-8")

    print("SEXAGESIMAL_PRICING_ORACLE_OK:", len(models), "MODELOS FIJADOS EN ESCALA 12/60/360 USDC")
    return contracts

if __name__ == "__main__":
    enforce_and_adjust_all_prices()
