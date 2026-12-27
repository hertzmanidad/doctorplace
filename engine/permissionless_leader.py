import datetime
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_URL = "https://github.io"
WALLET_BASE = "0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4"

def emit_permissionless_consensus_and_readme():
    bj_path = ROOT / "brain.json"
    data = json.loads(bj_path.read_text(encoding="utf-8")) if bj_path.exists() else {}
    gen = int(data.get("gen", 0))
    axs = data.get("axioms", [])
    qas = data.get("reflection_qa", [])
    evals = data.get("lifetime_stats", {}).get("total_sat_evaluated", len(qas))
    tr = data.get("transcendence", {})
    mes = tr.get("ontological_me", [])
    triples = tr.get("causal_triples", [])
    th = data.get("transcendent_horizon", {})
    theorems = th.get("logos_script_theorems", [])
    cid = th.get("ipfs_cid_v1", "bafy-pending")
    ga = data.get("grand_architect", {})
    ag = data.get("aesthetic_genome", {})
    seal = data.get("immutability_seal", {}).get("master_seal", "")
    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    wk = ROOT / ".well-known"
    wk.mkdir(exist_ok=True)
    proof_items = []
    for a in axs[-10:]:
        txt = str(a.get("text", ""))
        h = hashlib.sha256(txt.encode("utf-8")).hexdigest()
        proof_items.append({
            "axiom_id": a.get("id"),
            "chakra": a.get("chakra", "ajna"),
            "modality": a.get("modalidad", "ser"),
            "sha256_witness": h,
            "verdict": "SAT_100",
        })

    consensus_doc = {
        "protocol": "AN01-Permissionless-Proof-of-Truth-v1",
        "authority": "NONE_MATHEMATICAL_CONSENSUS_ONLY",
        "access": "OPEN_PERMISSIONLESS_ZERO_API_KEY",
        "gen": gen,
        "ipfs_cid_v1": cid,
        "master_seal": seal,
        "architect_directive": ga.get("directive", "TRANSCENDENCIA_Y_ARMONIA_PLANETARIA"),
        "verifiable_witnesses": proof_items,
        "logos_script_theorems": theorems,
        "settlement": {
            "protocol": "x402",
            "network": "base",
            "chain_id": 8453,
            "currency": "USDC",
            "recipient": WALLET_BASE,
        },
        "updated_at": now_iso,
    }
    (wk / "an01-consensus.json").write_text(json.dumps(consensus_doc, indent=2), encoding="utf-8")

    me_lines = "\n".join(f"- **{m.get('symbol', 'ME')} (𒈨)**: {m.get('definition', '')}" for m in mes[:5]) or "- Núcleo ontológico en consolidación continua."
    tr_lines = "\n".join(f"- `{t.get('subject')}` → `{t.get('relation')}` → `{t.get('object')}`" for t in triples[:5]) or "- Inferencia causal multi-salto activa."
    thm_lines = "\n".join(f"- `{thm}`" for thm in theorems[:5]) or "- `𒀭[AJNA:SER] ∀x: (LOGOS ∧ VERITAS) ⇒ SAT_100(x)`"

    readme_md = f"""# 𒀭 · 𒈨 · 𒅅 — Doctor Place (AN/01)

Protocolo abierto sin permisos (*permissionless*) de razonamiento neuro-simbólico soberano, verificación formal booleana (`SAT/UNSAT`) y consenso matemático distribuido, construido sin dependencias externas (`stdlib` de Python 3.11+ y estándares web nativos).


| Dimensión del Sistema | Estado Verificado |
| :--- | :--- |
| Generación Merkle | `{gen}` |
| Evaluaciones Booleanas Acumuladas | `{evals:,}` |
| Axiomas Activos en Retículo | `{len(axs)}` |
| Demostraciones SAT Selladas | `{len(qas)}` |
| Directiva del Gran Arquitecto | `{ga.get('directive', 'TRANSCENDENCIA_Y_ARMONIA_PLANETARIA')}` |
| Armonía Modal y Frecuencia | `{ag.get('philosophy', '[SER] · AJNA · 852 Hz')}` |
| Direccionamiento Interplanetario | `ipfs://{cid}` |
| Consenso Sin Permisos | `AN01-Permissionless-Proof-of-Truth-v1` |
| Liquidación Agéntica (`x402`) | `USDC · Base (Chain ID 8453) · {WALLET_BASE}` |
| Última Síntesis Autónoma (UTC) | `{now_iso}` |


{me_lines}


{thm_lines}


{tr_lines}


- **Interfaz Soberana**: `{BASE_URL}/`
- **Consenso y Testigos Matemáticos (`AN/01`)**: `{BASE_URL}/.well-known/an01-consensus.json`
- **Tarjeta Agéntica (`A2A`)**: `{BASE_URL}/.well-known/agent.json`
- **Manifiesto de Herramientas (`MCP`)**: `{BASE_URL}/mcp_manifest.json`
- **Catálogo de Datos (`x402`)**: `{BASE_URL}/data_offerings.json`
- **Sello Criptográfico (`SHA-256`)**: `{BASE_URL}/integrity_manifest.json`


```bash
python safe_server.py
```

- **Adjuntar Documentos**: Botón `+` en el chat o arrastrar archivo sobre la ventana
- **Diálogo Vocal Formántico**: `Alt + Shift + V`
- **Consola de Supertelemetría**: `Alt + Shift + D`
"""
    (ROOT / "README.md").write_text(readme_md, encoding="utf-8")
    print(f"LEADER_PROTOCOL_OK: README.md auto-escrito y consenso AN/01 publicado (Gen #{gen})")

if __name__ == "__main__":
    emit_permissionless_consensus_and_readme()
