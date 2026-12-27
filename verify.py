#!/usr/bin/env python3
import sys

import verify_gen
load_brain = getattr(verify_gen, "load_brain", lambda *a, **k: {}), verify_generation


def main():
    if len(sys.argv) not in (2, 3, 4):
        print("uso: python verify.py <axiom_id> [gen] [brain.json]")
        return 1

    axiom_id = sys.argv[1]
    try:
        brain = load_brain(sys.argv[3] if len(sys.argv) == 4 else None)
        if len(sys.argv) >= 3:
            gen = int(sys.argv[2])
        else:
            roots = brain.get("logic_roots", [])
            if not roots:
                raise ValueError("brain.json no contiene logic_roots")
            gen = max(int(row["gen"]) for row in roots)
        items, target, root = verify_generation(gen, brain)
    except Exception as exc:
        print(f"ERROR: {exc}")
        return 2

    matches = [item for item in items if item["id"] == axiom_id]
    if not matches:
        print(f"ERROR: el axioma {axiom_id} no está en la generación {gen}")
        return 3

    item = matches[0]
    print(f"Axioma: {item['id']}")
    print(f"Clasificación: {item['classification']}")
    print(f"Generación: {gen}")
    print(f"Root verificado: {root}")
    print("VERIFICADO")
    return 0


if __name__ == "__main__":
    sys.exit(main())
