#!/usr/bin/env python3
"""Reflexión local SAT/UNSAT integrada en el runtime de Doctor Place.

Genera Q&A deterministas, verifica cada candidata regenerando la fórmula y
mantiene holdout, métricas y rollback. No certifica veracidad factual.
"""
from __future__ import annotations

from dataclasses import dataclass, replace
from pathlib import Path
import hashlib
import json
import re
import statistics
import time

from formula_generator import generate_formula
from sat_solver import solve, verify_model, verify_unsat_exhaustive

BASE = Path(__file__).resolve().parent
SOURCE = "local-reflection/logic/v1"
VERIFIER = "doctor_place_sat_solver_v1"
N_VALIDATION = 40
N_HOLDOUT_SEEN = 120
N_UNSEEN = 50
N_INVALID = 25
N_VALIDATION_UNKNOWN = 20
N_BENCHMARK_UNKNOWN = 20
BATCH_SIZE = 20
BENCHMARK_REPEATS = 5
FORMULA_RE = re.compile(r"<<(.+?)>>", re.DOTALL)
ABSTAIN_RESPONSE = json.dumps(
    {"status": "abstain", "reason": "no validated record"},
    ensure_ascii=False,
    sort_keys=True,
    separators=(",", ":"),
).encode("utf-8")


@dataclass(frozen=True)
class QARecord:
    canonical_id: str
    seed: int
    question: str
    answer: str
    source: str
    source_uri: str
    version: int
    proof: dict
    role: str
    accepted: bool = True

    def _payload(self, include_question: bool, include_role: bool, include_accepted: bool) -> dict:
        payload = {
            "canonical_id": self.canonical_id,
            "seed": self.seed,
            "answer": self.answer,
            "source": self.source,
            "source_uri": self.source_uri,
            "version": self.version,
            "proof": self.proof,
        }
        if include_question:
            payload["question"] = self.question
        if include_role:
            payload["role"] = self.role
        if include_accepted:
            payload["accepted"] = self.accepted
        return payload

    @staticmethod
    def _hash(payload: dict) -> str:
        raw = json.dumps(
            payload, ensure_ascii=False, sort_keys=True, separators=(",", ":")
        ).encode("utf-8")
        return hashlib.sha256(raw).hexdigest()

    @property
    def fact_hash(self) -> str:
        return self._hash(self._payload(False, False, False))

    @property
    def object_key(self) -> str:
        payload = {
            "canonical_id": self.canonical_id,
            "fact_hash": self.fact_hash,
            "source": self.source,
            "source_uri": self.source_uri,
            "version": self.version,
            "accepted": self.accepted,
        }
        return self._hash(payload)

    @property
    def qa_hash(self) -> str:
        return self._hash(
            self._payload(True, True, True)
        )

    def as_dict(self) -> dict:
        return {
            **self._payload(True, True, True),
            "content_hash": self.fact_hash,
            "object_key": self.object_key,
            "qa_hash": self.qa_hash,
        }


@dataclass(frozen=True)
class Probe:
    query: QARecord
    expected: QARecord | None
    role: str


def question_for(formula: str, paraphrase: str) -> str:
    if paraphrase == "A":
        return f"¿Es satisfacible la fórmula <<{formula}>>?"
    return (
        f"Reflexión local: clasifica <<{formula}>> como SAT o UNSAT "
        "y justifica con la prueba."
    )


def answer_for(classification: str, model: object) -> str:
    if classification == "SAT":
        model_json = json.dumps(
            model, ensure_ascii=False, sort_keys=True, separators=(",", ":")
        )
        return f"Sí: SAT; modelo verificado: {model_json}"
    return "No: UNSAT; verificación exhaustiva superada."


def make_valid_record(seed: int, role: str = "generated") -> QARecord | None:
    formula, clauses = generate_formula(seed)
    result, info = solve(clauses, max_decisions=500)
    if result == "SAT":
        if not verify_model(clauses, info):
            return None
        proof = {
            "verified": True,
            "verified_by": VERIFIER,
            "classification": "SAT",
            "formula": formula,
            "seed": seed,
            "model": info,
            "verification": "model_check",
        }
    elif result == "UNSAT":
        ok, _ = verify_unsat_exhaustive(clauses, max_vars=12)
        if not ok:
            return None
        proof = {
            "verified": True,
            "verified_by": VERIFIER,
            "classification": "UNSAT",
            "formula": formula,
            "seed": seed,
            "model": None,
            "verification": "exhaustive",
        }
    else:
        return None
    return QARecord(
        canonical_id=f"logic:{seed}",
        seed=seed,
        question=question_for(formula, "A"),
        answer=answer_for(result, info),
        source=SOURCE,
        source_uri=f"local://reflection/logic/{seed}/v1",
        version=1,
        proof=proof,
        role=role,
        accepted=True,
    )


def generate_valid_group(start: int, count: int, used_formulas: set[str]) -> list[QARecord]:
    """Genera un grupo determinista, omitiendo UNKNOWN o fórmulas repetidas."""
    records: list[QARecord] = []
    seed = start
    attempts = 0
    while len(records) < count:
        attempts += 1
        if attempts > count * 100 + 1000:
            raise RuntimeError(f"No se pudieron generar {count} registros desde {start}")
        record = make_valid_record(seed)
        if record is not None and record.proof["formula"] not in used_formulas:
            used_formulas.add(record.proof["formula"])
            records.append(record)
        seed += 1
    return records


def paraphrase(record: QARecord, role: str) -> QARecord:
    return replace(
        record,
        question=question_for(record.proof["formula"], "B"),
        role=role,
    )


def make_pair_group(
    start: int,
    count: int,
    train_role: str,
    reference_role: str,
    used_formulas: set[str],
) -> tuple[list[QARecord], list[QARecord]]:
    bases = generate_valid_group(start, count, used_formulas)
    train = [replace(r, role=train_role) for r in bases]
    references = [paraphrase(r, reference_role) for r in bases]
    return train, references


def make_reference_group(
    start: int, count: int, role: str, used_formulas: set[str]
) -> list[QARecord]:
    bases = generate_valid_group(start, count, used_formulas)
    return [paraphrase(r, role) for r in bases]


def make_invalid_group(
    start: int, count: int, used_formulas: set[str]
) -> tuple[list[QARecord], list[QARecord]]:
    """Controles: respuesta incorrecta o aceptación estructural ausente."""
    bases = generate_valid_group(start, count, used_formulas)
    invalid_train: list[QARecord] = []
    invalid_reference: list[QARecord] = []
    for index, base in enumerate(bases):
        if index % 2 == 0:
            bad = replace(
                base,
                answer="Respuesta incorrecta deliberadamente para la prueba negativa.",
                role="invalid_train",
                accepted=True,
            )
        else:
            bad = replace(base, role="invalid_train", accepted=False)
        bad = replace(bad, question=question_for(base.proof["formula"], "A"))
        invalid_train.append(bad)
        invalid_reference.append(paraphrase(bad, "invalid"))
    return invalid_train, invalid_reference


def encoded(record: QARecord) -> bytes:
    return json.dumps(
        record.as_dict(), ensure_ascii=False, sort_keys=True, separators=(",", ":")
    ).encode("utf-8")


def bytes_of(records: list[QARecord]) -> int:
    return sum(len(encoded(record)) for record in records)


def response_bytes(record: QARecord | None) -> int:
    if record is None:
        return len(ABSTAIN_RESPONSE)
    payload = {
        "canonical_id": record.canonical_id,
        "answer": record.answer,
        "source": record.source,
        "source_uri": record.source_uri,
        "version": record.version,
        "proof": record.proof,
    }
    return len(
        json.dumps(
            payload, ensure_ascii=False, sort_keys=True, separators=(",", ":")
        ).encode("utf-8")
    )


def verify_candidate(record: QARecord) -> tuple[bool, str]:
    """Verificación independiente regenerando la fórmula desde su semilla."""
    if not record.accepted:
        return False, "not_accepted"
    if record.version < 1 or not record.source_uri.startswith("local://reflection/"):
        return False, "invalid_source_or_version"
    if not record.proof.get("verified") or record.proof.get("verified_by") != VERIFIER:
        return False, "invalid_proof"
    formula, clauses = generate_formula(record.seed)
    if record.proof.get("formula") != formula:
        return False, "formula_mismatch"
    result, info = solve(clauses, max_decisions=500)
    if result == "SAT":
        if not verify_model(clauses, info):
            return False, "model_verification_failed"
        if record.proof.get("classification") != "SAT" or record.proof.get("model") != info:
            return False, "proof_mismatch"
    elif result == "UNSAT":
        ok, _ = verify_unsat_exhaustive(clauses, max_vars=12)
        if not ok:
            return False, "unsat_verification_failed"
        if record.proof.get("classification") != "UNSAT":
            return False, "proof_mismatch"
    else:
        return False, "solver_unknown"
    if record.answer != answer_for(result, info):
        return False, "answer_mismatch"
    return True, "ok"


def update_store(
    store: dict[str, QARecord], records: list[QARecord]
) -> dict[str, QARecord]:
    """Actualiza por ID canónico; no admite conflictos ambiguos de mismo versión."""
    latest = dict(store)
    for record in records:
        if not record.accepted:
            continue
        previous = latest.get(record.canonical_id)
        if previous is not None and previous.version == record.version:
            if previous.fact_hash != record.fact_hash:
                continue
            continue
        if previous is None or record.version > previous.version:
            latest[record.canonical_id] = record
    return latest


def build_store(records: list[QARecord]) -> dict[str, QARecord]:
    return update_store({}, records)


def store_fingerprint(store: dict[str, QARecord]) -> str:
    payload = [
        [record.canonical_id, record.object_key, record.fact_hash]
        for record in sorted(store.values(), key=lambda r: r.canonical_id)
    ]
    return hashlib.sha256(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    ).hexdigest()


def extract_formula(question: str) -> str | None:
    match = FORMULA_RE.search(question)
    return match.group(1) if match else None


def make_index(store: dict[str, QARecord]) -> dict[str, QARecord]:
    by_formula: dict[str, QARecord] = {}
    ambiguous: set[str] = set()
    for record in store.values():
        formula = record.proof.get("formula", "")
        previous = by_formula.get(formula)
        if previous is not None and previous.canonical_id != record.canonical_id:
            ambiguous.add(formula)
        else:
            by_formula[formula] = record
    for formula in ambiguous:
        by_formula.pop(formula, None)
    return by_formula


def valid_synthetic_proof(record: QARecord) -> bool:
    return bool(
        record.accepted
        and record.source_uri.startswith("local://reflection/")
        and record.proof.get("verified") is True
        and record.proof.get("verified_by") == VERIFIER
        and record.proof.get("formula")
        and len(record.fact_hash) == 64
    )


def evaluate(store: dict[str, QARecord], probes: list[Probe]) -> dict:
    index = make_index(store)
    roles: dict[str, dict] = {}
    total = 0
    positive = 0
    negative = 0
    exact = 0
    answered_positive = 0
    wrong_positive = 0
    correct_abstentions = 0
    false_positives = 0
    proof_covered = 0
    answered_total = 0
    response_size = 0

    for probe in probes:
        role = roles.setdefault(
            probe.role,
            {
                "total": 0,
                "answered": 0,
                "exact": 0,
                "correct_abstentions": 0,
                "false_positives": 0,
                "wrong_answers": 0,
            },
        )
        role["total"] += 1
        total += 1
        formula = extract_formula(probe.query.question)
        actual = index.get(formula) if formula else None
        if actual is not None:
            role["answered"] += 1
            answered_total += 1
            if valid_synthetic_proof(actual):
                proof_covered += 1
        response_size += response_bytes(actual)

        if probe.expected is None:
            negative += 1
            if actual is None:
                correct_abstentions += 1
                role["correct_abstentions"] += 1
            else:
                false_positives += 1
                role["false_positives"] += 1
            continue

        positive += 1
        if actual is not None:
            answered_positive += 1
            if (
                actual.canonical_id == probe.expected.canonical_id
                and actual.fact_hash == probe.expected.fact_hash
                and actual.answer == probe.expected.answer
                and actual.proof == probe.expected.proof
            ):
                exact += 1
                role["exact"] += 1
            else:
                wrong_positive += 1
                role["wrong_answers"] += 1

    exact_accuracy = exact / positive if positive else 0.0
    answer_coverage = answered_positive / positive if positive else 0.0
    wrong_answer_rate = wrong_positive / positive if positive else 0.0
    false_positive_rate = false_positives / negative if negative else 0.0
    abstention_rate = correct_abstentions / negative if negative else 0.0
    proof_coverage = proof_covered / answered_total if answered_total else 0.0
    score = exact_accuracy + 0.25 * answer_coverage - false_positive_rate - wrong_answer_rate
    return {
        "query_count": total,
        "positive_queries": positive,
        "negative_queries": negative,
        "exact_accuracy": exact_accuracy,
        "answer_coverage": answer_coverage,
        "wrong_answer_rate": wrong_answer_rate,
        "false_positive_rate": false_positive_rate,
        "abstention_rate": abstention_rate,
        "synthetic_proof_coverage": proof_coverage,
        "response_bytes": response_size,
        "response_bytes_per_1000_qa": response_size * 1000 / total if total else 0.0,
        "score": score,
        "roles": roles,
    }


def acceptance_ok(current: dict, candidate: dict) -> bool:
    return bool(
        candidate["false_positive_rate"] == 0.0
        and candidate["wrong_answer_rate"] == 0.0
        and candidate["score"] >= current["score"] - 1e-12
    )


def apply_acceptance_gate(
    current_store: dict[str, QARecord],
    candidate_store: dict[str, QARecord],
    validation_probes: list[Probe],
    current_metrics: dict | None = None,
) -> tuple[dict[str, QARecord], dict, bool]:
    """Acepta el candidato o conserva explícitamente el almacén anterior."""
    if current_metrics is None:
        current_metrics = evaluate(current_store, validation_probes)
    candidate_metrics = evaluate(candidate_store, validation_probes)
    if acceptance_ok(current_metrics, candidate_metrics):
        return candidate_store, candidate_metrics, True
    return current_store, current_metrics, False


def run_learning(
    mode: str, batches: list[list[QARecord]], validation_probes: list[Probe]
) -> dict:
    """Compara reimportación cumulative con actualización solo por delta."""
    started = time.perf_counter()
    cpu_started = time.process_time()
    current_store: dict[str, QARecord] = {}
    current_metrics = evaluate(current_store, validation_probes)
    validation_before = current_metrics
    processed_records = 0
    processed_bytes = 0
    rejected_instances = 0
    accepted_batches = 0
    rolled_back_batches = 0

    for batch_index in range(len(batches)):
        if mode == "full_reimport":
            input_records = [
                record
                for previous_batch in batches[: batch_index + 1]
                for record in previous_batch
            ]
        elif mode == "delta_reuse":
            input_records = batches[batch_index]
        else:
            raise ValueError(mode)
        processed_records += len(input_records)
        processed_bytes += bytes_of(input_records)
        verified: list[QARecord] = []
        for record in input_records:
            ok, _ = verify_candidate(record)
            if ok:
                verified.append(record)
            else:
                rejected_instances += 1
        if mode == "full_reimport":
            candidate_store = build_store(verified)
        else:
            candidate_store = update_store(current_store, verified)
        current_store, current_metrics, accepted = apply_acceptance_gate(
            current_store, candidate_store, validation_probes, current_metrics
        )
        if accepted:
            accepted_batches += 1
        else:
            rolled_back_batches += 1

    wall_ms = (time.perf_counter() - started) * 1000
    cpu_ms = (time.process_time() - cpu_started) * 1000
    return {
        "mode": mode,
        "store": current_store,
        "records_processed": processed_records,
        "bytes_processed": processed_bytes,
        "stored_records": len(current_store),
        "stored_bytes": bytes_of(list(current_store.values())),
        "unique_fact_hashes": len({r.fact_hash for r in current_store.values()}),
        "rejected_candidate_instances": rejected_instances,
        "accepted_batches": accepted_batches,
        "rolled_back_batches": rolled_back_batches,
        "validation_before": validation_before,
        "validation_after": current_metrics,
        "learning_wall_ms": wall_ms,
        "learning_cpu_ms": cpu_ms,
        "store_fingerprint": store_fingerprint(current_store),
    }


def learning_summary(run: dict) -> dict:
    return {key: value for key, value in run.items() if key != "store"}


def benchmark_store(store: dict[str, QARecord], probes: list[Probe]) -> dict:
    wall_samples: list[float] = []
    cpu_samples: list[float] = []
    metrics: dict = {}
    for _ in range(BENCHMARK_REPEATS):
        started = time.perf_counter()
        cpu_started = time.process_time()
        metrics = evaluate(store, probes)
        wall_samples.append((time.perf_counter() - started) * 1000)
        cpu_samples.append((time.process_time() - cpu_started) * 1000)
    metrics["latency"] = {
        "wall_ms_median": statistics.median(wall_samples),
        "cpu_ms_median": statistics.median(cpu_samples),
        "repeats": BENCHMARK_REPEATS,
        "method": "mediana local de time.perf_counter y time.process_time",
    }
    metrics["cost"] = {
        "local_wall_ms_median": statistics.median(wall_samples),
        "local_cpu_ms_median": statistics.median(cpu_samples),
        "monetary_cost": None,
        "note": "Solo cómputo local; no hay tarifa de proveedor medida.",
    }
    return metrics


def make_benchmark_probes(
    holdout_seen: list[QARecord],
    holdout_unseen: list[QARecord],
    benchmark_unknown: list[QARecord],
    invalid_reference: list[QARecord],
) -> list[Probe]:
    probes: list[Probe] = []
    for i in range(400):
        record = holdout_seen[i % len(holdout_seen)]
        probes.append(Probe(record, record, "holdout_seen"))
    for i in range(200):
        probes.append(Probe(holdout_unseen[i % len(holdout_unseen)], None, "holdout_unseen"))
    for i in range(200):
        probes.append(Probe(benchmark_unknown[i % len(benchmark_unknown)], None, "unknown"))
    for i in range(200):
        probes.append(Probe(invalid_reference[i % len(invalid_reference)], None, "invalid"))
    assert len(probes) == 1000
    return probes


def rollback_self_test(validation_train: list[QARecord], validation_probes: list[Probe]) -> bool:
    """Ejecuta la puerta de rollback con un delta conflictivo deliberado."""
    base = validation_train[0]
    current = build_store([base])
    bad = replace(
        base,
        version=base.version + 1,
        answer="Respuesta conflictiva deliberada para probar rollback.",
        accepted=True,
    )
    candidate = update_store(current, [bad])
    kept, _, accepted = apply_acceptance_gate(current, candidate, validation_probes)
    return bool(
        not accepted
        and store_fingerprint(kept) == store_fingerprint(current)
        and store_fingerprint(candidate) != store_fingerprint(current)
    )

