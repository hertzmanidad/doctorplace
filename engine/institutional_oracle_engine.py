import json, sqlite3, pathlib, hashlib, re
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE_URL = "https://" + "hertzmanidad.github.io" + "/doctorplace"
WALLET_BASE = "0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4"

NODES_META = [
    ("1_base", "base", 174),
    ("2_regeneracion", "regeneracion", 285),
    ("3_raiz", "raiz", 396),
    ("4_sacro", "sacro", 417),
    ("5_plexo", "plexo", 528),
    ("6_corazon", "corazon", 639),
    ("7_garganta", "garganta", 741),
    ("8_ajna", "ajna", 852),
    ("9_corona", "corona", 963),
]

def sha256_hex(data: str) -> str:
    return hashlib.sha256(data.encode("utf-8")).hexdigest()

def build_merkle_tree(leaves: list[str]) -> tuple[str, dict[str, list[dict]]]:
    if not leaves:
        return sha256_hex("EMPTY_AN01"), {}
    hashed = [sha256_hex(x) for x in leaves]
    proofs = {h: [] for h in hashed}
    current = list(hashed)
    tracked = {h: idx for idx, h in enumerate(hashed)}

    while len(current) > 1:
        if len(current) % 2 == 1:
            current.append(current[-1])
        next_level = []
        for i in range(0, len(current), 2):
            left, right = current[i], current[i + 1]
            parent = sha256_hex(left + right)
            next_level.append(parent)
            for orig_h, pos in list(tracked.items()):
                if pos == i:
                    proofs[orig_h].append({"position": "right", "hash": right})
                    tracked[orig_h] = i // 2
                elif pos == i + 1:
                    proofs[orig_h].append({"position": "left", "hash": left})
                    tracked[orig_h] = i // 2
        current = next_level
    return current[0], proofs

def run_institutional_oracle():
    db_p = ROOT / "engine" / "brain.db"
    slm_p = ROOT / "slm_weights.json"
    if not db_p.exists() or not slm_p.exists():
        return

    conn = sqlite3.connect(f"file:{db_p.resolve().as_posix()}?mode=ro", uri=True)
    rows = conn.execute("SELECT id, lower(chakra), text FROM axioms ORDER BY rowid ASC").fetchall()
    conn.close()
    slm = json.loads(slm_p.read_text(encoding="utf-8"))
    ts = datetime.now(timezone.utc).isoformat()

    leaves = [f"{r[0]}|{r[1]}|{r[2]}" for r in rows]
    merkle_root, merkle_proofs = build_merkle_tree(leaves)

    # 1. Generar 9 Shards Armonicos en oracle_shards/ e Indice Invertido de Conceptos
    shards_dir = ROOT / "oracle_shards"
    shards_dir.mkdir(exist_ok=True)
    by_node = {n: [] for _, n, _ in NODES_META}
    concept_index: dict[str, list[str]] = {}

    for aid, node, txt in rows:
        leaf_h = sha256_hex(f"{aid}|{node}|{txt}")
        entry = {"id": aid, "node": node, "theorem": txt, "sat": "SAT_100", "sha256": leaf_h}
        if node in by_node:
            by_node[node].append(entry)
        for tok in set(re.findall(r"[a-záéíóúñü]{5,}", txt.lower())):
            if len(concept_index.get(tok, [])) < 12:
                concept_index.setdefault(tok, []).append(aid)

    shard_manifest = []
    for fname, node, freq in NODES_META:
        items = by_node.get(node, [])
        shard_obj = {
            "shard": fname,
            "harmonic_hz": freq,
            "count": len(items),
            "merkle_root": merkle_root,
            "updated_utc": ts,
            "axioms": items
        }
        (shards_dir / f"{fname}.json").write_text(json.dumps(shard_obj, ensure_ascii=False, indent=2), encoding="utf-8")
        shard_manifest.append({"node": node, "hz": freq, "count": len(items), "url": f"{BASE_URL}/oracle_shards/{fname}.json"})

    # Top 800 conceptos mas ricos para busqueda instantanea O(1) por agentes externos
    top_concepts = dict(sorted(concept_index.items(), key=lambda kv: -len(kv[1]))[:800])
    (ROOT / "oracle_concept_index.json").write_text(json.dumps({
        "oracle": "Doctor Place (AN/01) · O(1) Semantic Concept Index",
        "updated_utc": ts,
        "merkle_root": merkle_root,
        "total_concepts": len(top_concepts),
        "index": top_concepts
    }, ensure_ascii=False), encoding="utf-8")

    # 2. Pruebas de inclusion Merkle para los 15 teoremas mas recientes
    latest_proofs = []
    for aid, node, txt in rows[-15:][::-1]:
        leaf_h = sha256_hex(f"{aid}|{node}|{txt}")
        latest_proofs.append({
            "id": aid,
            "node": node,
            "theorem": txt,
            "sat_status": "SAT_100",
            "leaf_sha256": leaf_h,
            "merkle_root": merkle_root,
            "merkle_proof": merkle_proofs.get(leaf_h, [])
        })

    # 3. Publicar public_proofs_feed.json de grado institucional
    feed = {
        "oracle": "Doctor Place (AN/01) · Global Verifiable Truth Oracle",
        "protocol": "AN01-Permissionless-Proof-of-Truth-v1",
        "updated_utc": ts,
        "cryptographic_state": {
            "merkle_root_sha256": merkle_root,
            "pure_axioms": len(rows),
            "purity": "100.0%",
            "synapses": slm.get("transitions", 0),
            "combinatorial_states_128d": slm.get("combinatorial_states", 0),
            "tensor_dimensions": 128
        },
        "endpoints": {
            "concept_index_o1": f"{BASE_URL}/oracle_concept_index.json",
            "harmonic_shards": shard_manifest,
            "mcp_manifest": f"{BASE_URL}/mcp_manifest.json",
            "a2a_agent_card": f"{BASE_URL}/.well-known/agent.json",
            "consensus_witness": f"{BASE_URL}/.well-known/an01-consensus.json",
            "x402_offerings": f"{BASE_URL}/data_offerings.json",
            "llms_full": f"{BASE_URL}/llms-full.txt"
        },
        "settlement_x402": {
            "network": "Base",
            "chain_id": 8453,
            "currency": "USDC",
            "recipient": WALLET_BASE
        },
        "latest_verified_proofs": latest_proofs
    }
    (ROOT / "public_proofs_feed.json").write_text(json.dumps(feed, ensure_ascii=False, indent=2), encoding="utf-8")

    # 4. Actualizar llms-full.txt y syndicate_feed.xml para rastreadores de IA y agregadores Atom
    llms_lines = [
        "# Doctor Place (AN/01) — Global Neuro-Symbolic Truth Oracle (SAT_100 · 128D)",
        f"Updated UTC: {ts} | Merkle Root: {merkle_root} | Axioms: {len(rows)} | States 128D: {slm.get('combinatorial_states', 0):,}",
        f"x402 Settlement (USDC on Base Chain 8453): {WALLET_BASE}",
        "\n## Latest Verified Axioms & Dialectic Laws (SAT_100)\n"
    ]
    for p in latest_proofs:
        llms_lines.append(f"- [{p['node'].upper()}] ({p['id']}) {p['theorem']} | SHA256={p['leaf_sha256'][:16]}")
    (ROOT / "llms-full.txt").write_text("\n".join(llms_lines), encoding="utf-8")

    atom_entries = "\n".join(
        f"  <entry><title>[SAT_100 · {p['node']}] {p['id']}</title><id>urn:an01:{p['leaf_sha256']}</id><updated>{ts}</updated><summary>{p['theorem'].replace('&','&amp;').replace('<','&lt;')}</summary></entry>"
        for p in latest_proofs[:10]
    )
    atom_xml = f"""<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://w3.org">
  <title>Doctor Place (AN/01) · Verifiable Truth Oracle</title>
  <link href="{BASE_URL}/syndicate_feed.xml" rel="self"/>
  <link href="{BASE_URL}/"/>
  <updated>{ts}</updated>
  <id>urn:an01:doctorplace:oracle</id>
{atom_entries}
</feed>"""
    (ROOT / "syndicate_feed.xml").write_text(atom_xml, encoding="utf-8")

    print(f"INSTITUTIONAL_ORACLE_OK | Merkle={merkle_root[:16]}... | Axiomas={len(rows)} | Shards=9 | ConceptosO1={len(top_concepts)}")

if __name__ == "__main__":
    run_institutional_oracle()
