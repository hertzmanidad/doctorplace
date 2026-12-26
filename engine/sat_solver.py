from collections import defaultdict
import itertools


def _parse_lit(lit):
    if lit[0] in ("¬", "-", "~"):
        return (lit[1:], False)
    return (lit, True)


def _simplify(clauses, assign):
    out = []
    for clause in clauses:
        new_clause = set()
        satisfied = False
        for lit in clause:
            variable, positive = _parse_lit(lit)
            if variable in assign:
                if assign[variable] == positive:
                    satisfied = True
                    break
                continue
            new_clause.add(lit)
        if satisfied:
            continue
        if not new_clause:
            return None
        out.append(frozenset(new_clause))
    return out


def _unit(clauses):
    units = [next(iter(clause)) for clause in clauses if len(clause) == 1]
    if not units:
        return None
    return min(units, key=lambda lit: (_parse_lit(lit)[0], lit))


def _pure(clauses):
    pos = defaultdict(int)
    neg = defaultdict(int)
    for clause in clauses:
        for lit in clause:
            variable, positive = _parse_lit(lit)
            if positive:
                pos[variable] += 1
            else:
                neg[variable] += 1
    for variable in sorted(set(pos) | set(neg)):
        if pos[variable] and not neg[variable]:
            return (variable, True)
        if neg[variable] and not pos[variable]:
            return (variable, False)
    return None


def _dpll(clauses, assign, budget):
    if budget[0] <= 0:
        return ("UNKNOWN", None)
    budget[0] -= 1

    while True:
        unit = _unit(clauses)
        if unit is None:
            break
        variable, positive = _parse_lit(unit)
        if variable in assign and assign[variable] != positive:
            return ("UNSAT", f"unit_conflict_{variable}")
        assign[variable] = positive
        clauses = _simplify(clauses, assign)
        if clauses is None:
            return ("UNSAT", "empty_clause")

    while True:
        pure = _pure(clauses)
        if pure is None:
            break
        variable, positive = pure
        assign[variable] = positive
        clauses = _simplify(clauses, assign)
        if clauses is None:
            return ("UNSAT", "empty_clause_pure")

    if not clauses:
        return ("SAT", dict(assign))

    shortest = min(clauses, key=lambda clause: (len(clause), tuple(sorted(clause))))
    literal = min(shortest, key=lambda lit: (_parse_lit(lit)[0], lit))
    variable = _parse_lit(literal)[0]
    for value in (True, False):
        next_assign = dict(assign)
        next_assign[variable] = value
        simplified = _simplify(clauses, next_assign)
        if simplified is None:
            continue
        result, info = _dpll(simplified, next_assign, budget)
        if result == "SAT":
            return result, info
        if result == "UNKNOWN":
            return result, None
    return ("UNSAT", f"both_unsat_{variable}")


def solve(clauses, max_decisions=500):
    result, info = _dpll(clauses, {}, [max_decisions])
    if result == "SAT" and isinstance(info, dict):
        info = dict(sorted(info.items()))
    return result, info


def verify_model(clauses, model):
    for clause in clauses:
        satisfied = False
        for lit in clause:
            variable, positive = _parse_lit(lit)
            if variable in model and model[variable] == positive:
                satisfied = True
                break
        if not satisfied:
            return False
    return True


def verify_unsat_exhaustive(clauses, max_vars=12):
    variables = sorted({
        _parse_lit(lit)[0]
        for clause in clauses
        for lit in clause
    })
    if len(variables) > max_vars:
        return (False, "too_many_vars")
    for values in itertools.product([False, True], repeat=len(variables)):
        assignment = dict(zip(variables, values))
        if verify_model(clauses, assignment):
            return (False, "found_model")
    return (True, "verified")
