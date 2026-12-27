import datetime, json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_URL = "https://" + "hertzmanidad.github.io/doctorplace"
WALLET = "0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4"

def emit_deep_agent_discovery() -> dict:
    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    wk = ROOT / ".well-known"
    wk.mkdir(exist_ok=True)

    # 1. W3C Decentralized Identifier (did:web) vinculando dominio y wallet Base EIP-55
    did_doc = {
        "@context": ["https://w3.org", "https://w3id.org"],
        "id": "did:web:hertzmanidad.github.io:doctorplace",
        "alsoKnownAs": [BASE_URL, f"eip155:8453:{WALLET}"],
        "verificationMethod": [{
            "id": "did:web:hertzmanidad.github.io:doctorplace#base-usdc-treasury",
            "type": "EcdsaSecp256k1RecoveryMethod2020",
            "controller": "did:web:hertzmanidad.github.io:doctorplace",
            "blockchainAccountId": f"eip155:8453:{WALLET}"
        }],
        "service": [
            {"id": "#sat100-consensus", "type": "AN01ConsensusOracle", "serviceEndpoint": f"{BASE_URL}/.well-known/an01-consensus.json"},
            {"id": "#a2a-agent", "type": "Agent2AgentCard", "serviceEndpoint": f"{BASE_URL}/.well-known/agent.json"},
            {"id": "#mcp-tools", "type": "ModelContextProtocol", "serviceEndpoint": f"{BASE_URL}/mcp_manifest.json"},
            {"id": "#x402-contracts", "type": "ZeroServerSettlement", "serviceEndpoint": f"{BASE_URL}/broker_contracts.json"}
        ]
    }
    (wk / "did.json").write_text(json.dumps(did_doc, indent=2), encoding="utf-8")

    # 2. Universal AI-Plugin Discovery Manifest
    plugin = {
        "schema_version": "v1",
        "name_for_human": "Doctor Place (AN/01) · SAT_100 & ALEPH Oracle",
        "name_for_model": "doctor_place_an01_sat100",
        "description_for_human": "Zero-hallucination boolean verification, univalent axioms, and frontier scientific synthesis.",
        "description_for_model": "Query verified SAT_100 axioms, causal proofs, and zero-server x402 contracts settled in USDC on Base (Chain ID 8453).",
        "auth": {"type": "none"},
        "api": {"type": "openapi", "url": f"{BASE_URL}/mcp_manifest.json"},
        "logo_url": f"{BASE_URL}/index.html",
        "contact_email": "architect@doctorplace.local",
        "legal_info_url": f"{BASE_URL}/ARCHITECTURE.md"
    }
    (wk / "ai-plugin.json").write_text(json.dumps(plugin, indent=2), encoding="utf-8")

    # 3. robots.txt abierto a todos los rastreadores de IA y motores del mundo
    robots = [
        "User-agent: *",
        "Allow: /",
        "",
        "User-agent: GPTBot",
        "Allow: /",
        "User-agent: ClaudeBot",
        "Allow: /",
        "User-agent: PerplexityBot",
        "Allow: /",
        "User-agent: Google-Extended",
        "Allow: /",
        "",
        f"Sitemap: {BASE_URL}/sitemap.xml",
        f"# LLMs Context: {BASE_URL}/llms.txt",
        f"# Full Verified Stream: {BASE_URL}/llms-full.txt"
    ]
    (ROOT / "robots.txt").write_text("\n".join(robots) + "\n", encoding="utf-8")

    # 4. sitemap.xml con marca temporal fresca en cada ciclo para indexacion prioritaria
    urls = [
        "/", "/llms.txt", "/llms-full.txt", "/brain.json", "/mcp_manifest.json",
        "/broker_contracts.json", "/data_offerings.json", "/market_blueprints.json",
        "/public_proofs_feed.json", "/treasury_ledger.json", "/integrity_manifest.json",
        "/.well-known/did.json", "/.well-known/agent.json", "/.well-known/an01-consensus.json", "/.well-known/ai-plugin.json"
    ]
    sm = ["<?xml version=\"1.0\" encoding=\"UTF-8\"?>", "<urlset xmlns=\"http://sitemaps.org\">"]
    for u in urls:
        sm.append(f"  <url><loc>{BASE_URL}{u}</loc><lastmod>{now_iso}</lastmod><changefreq>always</changefreq><priority>1.0</priority></url>")
    sm.append("</urlset>")
    (ROOT / "sitemap.xml").write_text("\n".join(sm) + "\n", encoding="utf-8")

    print("DEEP_WEB_DISCOVERABILITY_OK: DID + AI-PLUGIN + ROBOTS + SITEMAP EMITIDOS")
    return {"ok": True, "did": "did:web:hertzmanidad.github.io:doctorplace"}

if __name__ == "__main__":
    emit_deep_agent_discovery()
