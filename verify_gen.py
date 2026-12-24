#!/usr/bin/env python3
import json
import os
import platform
import sys
from pathlib import Path
from urllib.request import urlopen

HERE = Path(__file__).resolve().parent
ENGINE = HERE / "engine"
if not ENGINE.is_dir():
    ENGINE = HERE
sys.path.insert(0, str(ENGINE))

from logic_axioms import code_fingerprint, generate_batch
from merkle_publish import build_tree, leaf_hash

DEFAULT_URL = "https://raw.githubusercontent.com/hertzmanidad/doctorplace/main/brain.json"


def load_brain(path=None):
    if path:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    url = os.environ.get("BRAIN_JSON_URL", DEFAULT_URL)
    with urlopen(url, timeout=30) as response:
        return json.load(response)


def find_target(brain, gen):
    for row in brain.get("logic_roots", []):
        if int(row.get("gen", -1)) == gen:
            return row
    return None


def verify_generation(gen, brain, engine_dir=ENGINE):
    target = find_target(brain, gen)
    if target is None:
        raise ValueError(f"la generación {gen} no está en logic_roots")

    required = ("root", "batch", "max_decisions", "code_hash", "py_version")
    missing = [key for key in required if key not in target]
    if missing:
        raise ValueError("faltan campos en logic_roots: " + ", ".join(missing))

    current_hash = code_fingerprint(engine_dir)
    if current_hash != target["code_hash"]:
        print("AVISO: el código actual no coincide con el code_hash guardado")

    current_python = platform.python_version()
    if current_python != target["py_version"]:
        print(
            f"AVISO: Python actual {current_python}; "
            f"el registro indica {target['py_version']}"
        )

    batch = int(target["batch"])
    max_decisions = int(target["max_decisions"])
    items = generate_batch(batch, seed_offset=gen, max_decisions=max_decisions)
    leaves = [leaf_hash(item["id"], item["text"], item["proof_json"]) for item in items]
    computed_root = build_tree(leaves)["root"]

    if computed_root != target["root"]:
        raise ValueError("la raíz recalculada no coincide con la publicada")
    return items, target, computed_root


def main():
    if len(sys.argv) not in (2, 3):
        print("uso: python verify_gen.py <gen> [brain.json]")
        return 1
    try:
        gen = int(sys.argv[1])
        brain = load_brain(sys.argv[2] if len(sys.argv) == 3 else None)
        items, target, root = verify_generation(gen, brain)
    except Exception as exc:
        print(f"ERROR: {exc}")
        return 2

    print(f"Generación: {gen}")
    print(f"Axiomas regenerados: {len(items)}")
    print(f"Root publicado: {target['root']}")
    print(f"Root recalculado: {root}")
    print("VERIFICADO")
    return 0


if __name__ == "__main__":
    sys.exit(main())
