import random

def generate_formula(seed):
    rng = random.Random(seed)
    n_vars = rng.randint(3, 8)
    n_clauses = rng.randint(3, 9)
    vars_ = [f"x{i+1}" for i in range(n_vars)]
    clauses = []
    for _ in range(n_clauses):
        n_lits = rng.randint(1, 3)
        picked = rng.sample(vars_, min(n_lits, n_vars))
        clause = []
        for v in picked:
            if rng.random() < 0.5:
                clause.append(v)
            else:
                clause.append(f"¬{v}")
        clauses.append(frozenset(clause))
    formula_str = " ∧ ".join("(" + " ∨ ".join(sorted(c)) + ")" for c in clauses)
    return formula_str, clauses
