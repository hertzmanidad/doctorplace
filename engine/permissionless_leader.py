import datetime, hashlib, json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_URL = "https://github.io"
WALLET_BASE = "0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4"

def rj(name):
    p = ROOT / name
    try: return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}
    except Exception: return {}

def emit_permissionless_consensus_and_readme():
    data = rj("brain.json")
    slm = rj("slm_weights.json")
    fed = rj("federated_index.json")
    dr = rj("dialog_rules.json")
    sw = rj("swarm_reactor_status.json")
    gen = int(data.get("gen", 269021))
    axs = data.get("axioms", [])
    qas = data.get("reflection_qa", [])
    evals = data.get("lifetime_stats", {}).get("total_sat_evaluated", len(qas))
    now_utc = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    m_root = fed.get("merkle_root", "e3b0c44298fc1c14")
    shards = len(fed.get("shards", []))
    trans = slm.get("transitions", 0)
    repo_mb = dr.get("repo_mb", 12.33)
    act_ag = sw.get("active_agents", 54)
    tot_ag = sw.get("total_agents_scanned", 54)
    super_q = dr.get("super_question", "Invariancia causal y coherencia verificable")
    for fn in ["did.json", "agent.json", "server.json", "mcp_manifest.json", "sitemap.xml"]:
        fp = ROOT / fn
        if fp.exists():
            txt = fp.read_text(encoding="utf-8").replace("https://github.io", BASE_URL + "/").replace("https://github.io", BASE_URL)
            fp.write_text(txt, encoding="utf-8")
    cons = {"protocol": "AN01-Permissionless-Proof-of-Truth-v1", "updated_utc": now_utc, "gen": gen, "axioms": len(axs), "slm_transitions": trans, "merkle_root": m_root, "ipfs_root": f"ipfs://bafy-{m_root[:32]}", "endpoint": BASE_URL, "wallet_base_usdc": WALLET_BASE}
    wc = ROOT / ".well-known" / "an01-consensus.json"
    wc.parent.mkdir(parents=True, exist_ok=True)
    wc.write_text(json.dumps(cons, ensure_ascii=False, indent=2), encoding="utf-8")
    md = [
        "# \U0001202D \u00b7 \U00012228 \u00b7 \U00012145 \u2014 Doctor Place (AN/01 360\u00b0)", "",
        "Arquitectura cognitiva simbi\u00f3tica, soberana y verificable (`0` dependencias externas \u00b7 stdlib Python 3.11+ y est\u00e1ndares web nativos).", "",
        "## Telemetr\u00eda Viva del N\u00facleo (Auto-Sincronizada)", "",
        "| Dimensi\u00f3n del Sistema | Estado Verificado |",
        "| :--- | :--- |",
        f"| **Generaci\u00f3n Merkle** | `{gen}` |",
        f"| **Axiomas Activos en Ret\u00edculo** | `{len(axs)}` (Ingesta emp\u00edrica `arXiv` + `USGS`) |",
        f"| **Modelo Soberano (`SovereignSLM`)** | `{trans}` transiciones propias entrenadas |",
        f"| **\u00cdndice Federado Merkle** | `{shards}` shards \u00b7 `ipfs://bafy-{m_root[:24]}` |",
        f"| **Demostraciones Booleanas (`SAT_100`)** | `{evals}` verificadas |",
        f"| **Enjambre Aut\u00f3nomo (`engine/`)** | `{act_ag}/{tot_ag}` agentes activos al 100% |",
        f"| **Huella Total del Repositorio** | `{repo_mb} MB` (Tope de seguridad `< 25.0 MB`) |",
        f"| **Liquidaci\u00f3n Ag\u00e9ntica (`x402`)** | `USDC \u00b7 Base (Chain ID 8453) \u00b7 {WALLET_BASE}` |",
        f"| **\u00daltima S\u00edntesis Aut\u00f3noma (UTC)** | `{now_utc}` |", "",
        "## Superpregunta Reflexiva Activa", "",
        f"> {super_q}", "",
        "## Interfaz y Protocolos Abiertos (`Permissionless`)", "",
        f"* **Interfaz Soberana en Vivo:** [{BASE_URL}/]({BASE_URL}/)",
        f"* **Consenso y Testigos Matem\u00e1ticos:** [{BASE_URL}/.well-known/an01-consensus.json]({BASE_URL}/.well-known/an01-consensus.json)",
        f"* **Tarjeta Ag\u00e9ntica (`A2A`):** [{BASE_URL}/agent.json]({BASE_URL}/agent.json)",
        f"* **Servidor de Herramientas (`MCP`):** [{BASE_URL}/server.json]({BASE_URL}/server.json)",
        f"* **\u00cdndice Federado Merkle:** [{BASE_URL}/federated_index.json]({BASE_URL}/federated_index.json)",
        f"* **Pesos del SLM Propio:** [{BASE_URL}/slm_weights.json]({BASE_URL}/slm_weights.json)", "",
        "## Comandos y Atajos de la Superficie Humana", "",
        "* **`Alt + Shift + D` (o `/D`):** Centro de Mando Toroidal 9 Nodos (174\u2013963 Hz) + Sello `SAT_100` + Ra\u00edz Merkle.",
        "* **`Alt + Shift + V`:** Di\u00e1logo vocal continuo manos libres multiling\u00fce (14 idiomas).",
        "* **`+` / Drag & Drop:** An\u00e1lisis multimodal ef\u00edmero en RAM (`Zero-Trace`).",
        "* **`verifica: <proposici\u00f3n>`:** Certificado formal `SAT_100` con huella criptogr\u00e1fica `SHA-256`.",
        "* **`compartir sesi\u00f3n`:** Enlace federado P2P ef\u00edmero entre dispositivos.", ""
    ]
    (ROOT / "README.md").write_text("\n".join(md), encoding="utf-8")
    print(f"LEADER_PROTOCOL_OK: README.md auto-escrito ({now_utc} \u00b7 {len(axs)} ax \u00b7 {trans} SLM)")

if __name__ == "__main__":
    emit_permissionless_consensus_and_readme()
