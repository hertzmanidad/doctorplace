from __future__ import annotations
from dataclasses import dataclass
from typing import FrozenSet, Tuple, Union


@dataclass(frozen=True, slots=True)
class Literal:
    var: int
    negated: bool = False

    def __post_init__(self) -> None:
        if self.var <= 0:
            raise ValueError("Invariante violada: variable <= 0")

    def negate(self) -> Literal:
        return Literal(self.var, not self.negated)


@dataclass(frozen=True, slots=True)
class ValidClause:
    literals: FrozenSet[Literal]

    @classmethod
    def build(cls, raw_literals: Tuple[Literal, ...]) -> Union[ValidClause, None]:
        if not raw_literals:
            raise ValueError("UNSAT estructural: clausula vacia irrepresentable")
        seen = {}
        for lit in raw_literals:
            if lit.var in seen and seen[lit.var] != lit.negated:
                return None
            seen[lit.var] = lit.negated
        return cls(frozenset(raw_literals))


@dataclass(frozen=True, slots=True)
class ValidCNF:
    clauses: Tuple[ValidClause, ...]

    @classmethod
    def from_raw(cls, raw_clauses: Tuple[Tuple[Literal, ...], ...]) -> ValidCNF:
        valid = []
        seen_hashes = set()
        for rc in raw_clauses:
            clause = ValidClause.build(rc)
            if clause is None:
                continue
            h = hash(clause.literals)
            if h not in seen_hashes:
                seen_hashes.add(h)
                valid.append(clause)
        if not valid:
            raise ValueError("Formula colapsada a tautologia trivial")
        return cls(tuple(valid))
