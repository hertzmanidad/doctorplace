#!/usr/bin/env python3
"""
Regenera la generación N de axiomas lógicos de AN/01 desde la semilla
y comprueba que el Merkle root coincide con el publicado en brain.json.

Uso: python verify_gen.py 18
"""
import sys, json, hashlib, requests
from pathlib import Path

sys.path.insert(0, "engine")
from logic_axioms import generate_batch
from merkle_publish import leaf_hash, build_tree

BATCH_DEFAULT = 30000
MAX_DEC_DEFAULT = 500

def main():
    if len(sys.argv) < 2:
        print("uso: python verify_gen.py <gen>")
        sys.exit(1)
    gen = int(sys.argv[1])

    print("Descargando brain.json público...")
    r = requests.get(
        "https://raw.githubusercontent.com/hertzmanidad/doctorplace/main/brain.json",
        timeout=30,
    )
    r.raise_for_status()
    brain = r.json()

    target = next(
        (x for x in brain.get("logic_roots", []) if x["gen"] == gen),
        None,
    )
    if not target:
        print(f"gen {gen} no encontrada en brain.json (solo últimos 100)")
        sys.exit(2)

    batch = target["batch"]
    max_dec = MAX_DEC_DEFAULT  # o leer de brain.json si lo amplías
    print(f"Regenerando gen={gen} batch={batch}...")

    items = generate_batch(batch, seed_offset=gen, max_decisions=max_dec)
    leaves = [leaf_hash(b["id"], b["text"], b["proof_json"]) for b in items]
    computed_root = build_tree(leaves)["root"]

    print(f"Root publicado:   {target['root']}")
    print(f"Root recalculado: {computed_root}")
    if computed_root == target["root"]:
        print("✓ VERIFICADO — los axiomas son reproducibles offline")
        sys.exit(0)
    else:
        print("✗ DISCREPANCIA — alguien manipuló los datos o cambió el código")
        sys.exit(3)

if __name__ == "__main__":
    main()
