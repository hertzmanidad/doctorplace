import hashlib
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from sat_solver import solve, verify_model, verify_unsat_exhaustive
from formula_generator import generate_formula
from merkle_publish import leaf_hash, build_tree, proof_for

def generate_batch(n, seed_offset, max_decisions=500):
    results = []
    for i in range(n):
        seed = seed_offset * 1_000_000 + i
        formula_str, clauses = generate_formula(seed)
        aid = hashlib.sha1(formula_str.encode()).hexdigest()[:16]

        result, info = solve(clauses, max_decisions=max_decisions)
        if result == 'UNKNOWN':
            continue

        if result == 'SAT':
            if not verify_model(clauses, info):
                continue
            proof_obj = {
                "classification": "SAT",
                "model": info,
                "verified": True
            }
            text = f"Satisfacible: {formula_str} con modelo {info}"
        else:
            ok, _ = verify_unsat_exhaustive(clauses, max_vars=12)
            if not ok:
                continue
            proof_obj = {
                "classification": "UNSAT",
                "verification": "exhaustive",
                "verified": True
            }
            text = f"Contradicción: {formula_str} (verificada exhaustivamente)"

        proof_json = json.dumps(proof_obj, sort_keys=True, separators=(',', ':'))
        results.append({
            "id": aid,
            "text": text[:400],
            "proof_json": proof_json,
            "classification": proof_obj["classification"]
        })
    return results
