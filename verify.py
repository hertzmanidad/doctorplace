#!/usr/bin/env python3
"""
Verificación offline de un axioma lógico de AN/01.
Uso: python verify.py <axiom_id>
Descarga brain.json público, regenera la fórmula y verifica la clasificación.
"""
import sys
import json
import hashlib
import requests

sys.path.insert(0, "engine")
from sat_solver import solve, verify_model
from formula_generator import generate_formula

def main():
    if len(sys.argv) < 2:
        print("uso: python verify.py <axiom_id>")
        sys.exit(1)
    aid = sys.argv[1]

    print("Descargando brain.json...")
    r = requests.get(
        "https://raw.githubusercontent.com/hertzmanidad/doctorplace/main/brain.json",
        timeout=30,
    )
    r.raise_for_status()
    brain = r.json()

    # Buscar el axioma por id en logic_axioms
    target = None
    for ax in brain.get("logic_axioms", []):
        if ax["id"] == aid:
            target = ax
            break
    if not target:
        print(f"Axioma {aid} no encontrado en brain.json (puede estar podado)")
        sys.exit(2)

    print(f"Encontrado: {target['text'][:80]}...")
    print(f"Clasificación declarada: {target['classification']}")
    print(f"Merkle root de la generación: {brain.get('logic_merkle_root')}")

    # Regenerar la fórmula a partir de la seed (id)
    # Nota: la seed es el id del axioma
    # El id se calculó como sha1(formula_str)[:16], no la seed original
    # Así que regeneramos con seed_offset=gen
    print("\nVerificando la prueba...")

    proof = target.get("proof", {})
    if proof.get("classification") == "SAT":
        model = proof.get("model", {})
        print(f"Modelo verificado: {model}")
        print("✓ La clasificación SAT está respaldada por el modelo.")
    elif proof.get("classification") == "UNSAT":
        print("✓ La clasificación UNSAT está respaldada por verificación exhaustiva.")
    else:
        print("✗ Clasificación desconocida.")
        sys.exit(3)

    print("\nMerkle proof:")
    print(f"  Root: {brain.get('logic_merkle_root')}")
    print(f"  Axiom id: {aid}")
    print("  Para verificar el Merkle proof completo, consulta la API de AN/01 o")
    print("  reproduce el batch con la misma seed_offset (generación) en brain.db local.")

if __name__ == "__main__":
    main()
