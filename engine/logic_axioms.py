import hashlib
import json
from pathlib import Path

from sat_solver import solve, verify_model, verify_unsat_exhaustive
from formula_generator import generate_formula

CODE_FILES = (
    "sat_solver.py",
    "formula_generator.py",
    "merkle_publish.py",
    "logic_axioms.py",
)


def code_fingerprint(directory=None):
    base = Path(directory) if directory is not None else Path(__file__).resolve().parent
    digest = hashlib.sha256()
    for name in CODE_FILES:
        digest.update(name.encode("utf-8"))
        digest.update(b"\0")
        digest.update((base / name).read_bytes())
        digest.update(b"\0")
    return digest.hexdigest()


def generate_batch(n, seed_offset, max_decisions=500):
    results = []
    for i in range(n):
        seed = seed_offset * 1_000_000 + i
        formula_str, clauses = generate_formula(seed)
        aid = hashlib.sha1(formula_str.encode("utf-8")).hexdigest()[:16]
        result, info = solve(clauses, max_decisions=max_decisions)

        if result == "SAT":
            if not verify_model(clauses, info):
                continue
            model = dict(sorted(info.items()))
            proof_obj = {
                "classification": "SAT",
                "model": model,
                "verified": True,
            }
            text = f"Satisfacible: {formula_str} con modelo {model}"
        elif result == "UNSAT":
            ok, _ = verify_unsat_exhaustive(clauses, max_vars=12)
            if not ok:
                continue
            proof_obj = {
                "classification": "UNSAT",
                "verification": "exhaustive",
                "verified": True,
            }
            text = f"Contradicción: {formula_str} (verificada exhaustivamente)"
        else:
            continue

        proof_json = json.dumps(proof_obj, sort_keys=True, separators=(",", ":"))
        results.append({
            "id": aid,
            "text": text[:400],
            "proof_json": proof_json,
            "classification": proof_obj["classification"],
        })
    return results
