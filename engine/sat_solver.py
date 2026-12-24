from collections import defaultdict
import itertools

def _parse_lit(lit):
    if lit[0] in ('¬', '-', '~'):
        return (lit[1:], False)
    return (lit, True)

def _simplify(clauses, assign):
    out = []
    for c in clauses:
        new_c = set()
        sat = False
        for lit in c:
            v, p = _parse_lit(lit)
            if v in assign:
                if assign[v] == p:
                    sat = True
                    break
                continue
            new_c.add(lit)
        if sat:
            continue
        if not new_c:
            return None
        out.append(frozenset(new_c))
    return out

def _unit(clauses):
    for c in clauses:
        if len(c) == 1:
            return next(iter(c))
    return None

def _pure(clauses):
    pos = defaultdict(int)
    neg = defaultdict(int)
    for c in clauses:
        for lit in c:
            v, p = _parse_lit(lit)
            if p:
                pos[v] += 1
            else:
                neg[v] += 1
    for v in set(pos) | set(neg):
        if pos[v] and not neg[v]:
            return (v, True)
        if neg[v] and not pos[v]:
            return (v, False)
    return None

def _dpll(clauses, assign, budget):
    if budget[0] <= 0:
        return ('UNKNOWN', None)
    budget[0] -= 1
    while True:
        u = _unit(clauses)
        if u is None:
            break
        v, p = _parse_lit(u)
        if v in assign and assign[v] != p:
            return ('UNSAT', f'unit_conflict_{v}')
        assign[v] = p
        clauses = _simplify(clauses, assign)
        if clauses is None:
            return ('UNSAT', 'empty_clause')
    while True:
        pu = _pure(clauses)
        if pu is None:
            break
        v, p = pu
        assign[v] = p
        clauses = _simplify(clauses, assign)
        if clauses is None:
            return ('UNSAT', 'empty_clause_pure')
    if not clauses:
        return ('SAT', dict(assign))
    shortest = min(clauses, key=len)
    var = _parse_lit(next(iter(shortest)))[0]
    for val in (True, False):
        a2 = dict(assign)
        a2[var] = val
        c2 = _simplify(clauses, a2)
        if c2 is None:
            continue
        r, info = _dpll(c2, a2, budget)
        if r == 'SAT':
            return r, info
        if r == 'UNKNOWN':
            return r, None
    return ('UNSAT', f'both_unsat_{var}')

def solve(clauses, max_decisions=500):
    return _dpll(clauses, {}, [max_decisions])

def verify_model(clauses, model):
    for c in clauses:
        ok = False
        for lit in c:
            v, p = _parse_lit(lit)
            if v in model and model[v] == p:
                ok = True
                break
        if not ok:
            return False
    return True

def verify_unsat_exhaustive(clauses, max_vars=12):
    variables = sorted({_parse_lit(lit)[0] for c in clauses for lit in c})
    if len(variables) > max_vars:
        return (False, "too_many_vars")
    for vals in itertools.product([False, True], repeat=len(variables)):
        assign = dict(zip(variables, vals))
        if verify_model(clauses, assign):
            return (False, f"found_model")
    return (True, "verified")
