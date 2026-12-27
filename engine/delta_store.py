"""Almacén local de deltas validados, deduplicados y versionados.

No ejecuta ingesta ni publicación. La validación es estructural y de proveniencia;
no certifica veracidad factual. Requiere SQLite y usa solo la biblioteca estándar.
"""
from __future__ import annotations

from dataclasses import dataclass, field
import hashlib
import json
import re
import sqlite3
import time

HTTP_URL_RE = re.compile(r"^https?://\S+$", re.IGNORECASE)


def clean(value: object) -> str:
    return " ".join(str(value or "").split())


def canonical_json(value: object) -> str:
    return json.dumps(
        value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), default=str
    )


@dataclass(frozen=True)
class DeltaRecord:
    canonical_id: str
    text: str
    source: str
    source_url: str
    version: int = 1
    accepted: bool = True
    proof: dict = field(default_factory=dict)
    content_hash: str = field(init=False)
    object_key: str = field(init=False)

    def __post_init__(self) -> None:
        content = hashlib.sha256(self.text.encode("utf-8")).hexdigest()
        object_payload = {
            "canonical_id": self.canonical_id,
            "content_hash": content,
            "source": self.source,
            "source_url": self.source_url,
            "version": self.version,
            "accepted": self.accepted,
            "proof": self.proof,
        }
        object_key = hashlib.sha256(canonical_json(object_payload).encode("utf-8")).hexdigest()
        object.__setattr__(self, "content_hash", content)
        object.__setattr__(self, "object_key", object_key)

    @classmethod
    def from_item(cls, item: dict, version: int = 1) -> "DeltaRecord":
        text = clean(item.get("text"))
        source = clean(item.get("source")) or "unknown"
        source_url = clean(item.get("source_url") or item.get("sourceUrl") or "")
        concept_id = clean(item.get("concept_id"))
        canonical_id = concept_id or "text:" + hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]
        proof = item.get("proof") if isinstance(item.get("proof"), dict) else {}
        proof = {
            **proof,
            "origin": proof.get("origin", "pulse.ingest"),
            "source_checked": bool(source_url),
        }
        return cls(
            canonical_id=canonical_id,
            text=text,
            source=source,
            source_url=source_url,
            version=version,
            accepted=bool(text and source_url),
            proof=proof,
        )

    @classmethod
    def from_dict(cls, data: dict) -> "DeltaRecord":
        return cls(
            canonical_id=clean(data.get("canonical_id")),
            text=clean(data.get("text")),
            source=clean(data.get("source")) or "unknown",
            source_url=clean(data.get("source_url") or data.get("sourceUrl") or ""),
            version=int(data.get("version", 1)),
            accepted=bool(data.get("accepted", True)),
            proof=data.get("proof") if isinstance(data.get("proof"), dict) else {},
        )

    def as_dict(self) -> dict:
        return {
            "canonical_id": self.canonical_id,
            "text": self.text,
            "source": self.source,
            "source_url": self.source_url,
            "version": self.version,
            "accepted": self.accepted,
            "proof": self.proof,
            "content_hash": self.content_hash,
            "object_key": self.object_key,
        }


def validate_record(record: DeltaRecord) -> tuple[bool, str]:
    """Validación estructural y de fuente; no valida veracidad factual."""
    if not record.accepted:
        return False, "not_accepted"
    if not record.canonical_id or not record.text:
        return False, "missing_identity_or_text"
    if record.version < 1:
        return False, "invalid_version"
    if not HTTP_URL_RE.fullmatch(record.source_url):
        return False, "missing_or_invalid_source_url"
    if len(record.content_hash) != 64 or len(record.object_key) != 64:
        return False, "invalid_hash"
    return True, "ok"


def deduplicate(records: list[DeltaRecord]) -> dict[str, DeltaRecord]:
    store: dict[str, DeltaRecord] = {}
    for record in records:
        store.setdefault(record.object_key, record)
    return store


def latest_by_id(records: list[DeltaRecord] | dict[str, DeltaRecord]) -> dict[str, DeltaRecord]:
    values = records.values() if isinstance(records, dict) else records
    latest: dict[str, DeltaRecord] = {}
    for record in values:
        previous = latest.get(record.canonical_id)
        if previous is None or record.version > previous.version:
            latest[record.canonical_id] = record
    return latest


def apply_deltas(
    store: dict[str, DeltaRecord], deltas: list[DeltaRecord]
) -> tuple[dict[str, DeltaRecord], list[tuple[DeltaRecord, str]]]:
    """Devuelve un store nuevo y los deltas rechazados; no muta la entrada."""
    latest = dict(store)
    rejected: list[tuple[DeltaRecord, str]] = []
    for record in deltas:
        ok, reason = validate_record(record)
        if not ok:
            rejected.append((record, reason))
            continue
        previous = latest.get(record.canonical_id)
        if previous is not None and previous.version == record.version:
            if previous.object_key != record.object_key:
                rejected.append((record, "conflicting_same_version"))
            continue
        if previous is None or record.version > previous.version:
            latest[record.canonical_id] = record
    return latest, rejected


TABLE_SQL = """
CREATE TABLE IF NOT EXISTS delta_store (
    object_key      TEXT PRIMARY KEY,
    canonical_id    TEXT NOT NULL,
    text            TEXT NOT NULL,
    source          TEXT,
    source_url      TEXT NOT NULL,
    version         INTEGER NOT NULL,
    accepted        INTEGER NOT NULL,
    proof           TEXT,
    content_hash    TEXT NOT NULL,
    ts              INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_delta_canonical ON delta_store(canonical_id, version);
"""


def ensure_table(conn: sqlite3.Connection) -> None:
    for statement in TABLE_SQL.split(";"):
        if statement.strip():
            conn.execute(statement)


def sync_records(conn: sqlite3.Connection, records: list[DeltaRecord]) -> dict:
    """Inserta solo registros estructuralmente válidos; devuelve estadísticas."""
    ensure_table(conn)
    accepted = 0
    rejected = 0
    unique_records = list(deduplicate(records).values())
    for record in unique_records:
        ok, _ = validate_record(record)
        if not ok:
            rejected += 1
            continue
        conn.execute(
            "INSERT OR REPLACE INTO delta_store"
            "(object_key,canonical_id,text,source,source_url,version,accepted,proof,content_hash,ts) "
            "VALUES(?,?,?,?,?,?,?,?,?,?)",
            (
                record.object_key,
                record.canonical_id,
                record.text,
                record.source,
                record.source_url,
                record.version,
                int(record.accepted),
                canonical_json(record.proof),
                record.content_hash,
                int(time.time()),
            ),
        )
        accepted += 1
    conn.commit()
    return {"accepted": accepted, "rejected": rejected}


def _from_row(row: sqlite3.Row) -> DeltaRecord:
    try:
        proof = json.loads(row["proof"]) if row["proof"] else {}
    except (TypeError, ValueError):
        proof = {}
    return DeltaRecord(
        canonical_id=row["canonical_id"],
        text=row["text"],
        source=row["source"] or "unknown",
        source_url=row["source_url"],
        version=int(row["version"]),
        accepted=bool(row["accepted"]),
        proof=proof,
    )


def load_records(conn: sqlite3.Connection, latest_only: bool = True) -> list[DeltaRecord]:
    ensure_table(conn)
    rows = conn.execute(
        "SELECT * FROM delta_store ORDER BY canonical_id,version DESC,ts DESC"
    ).fetchall()
    records = [_from_row(row) for row in rows]
    if latest_only:
        return list(latest_by_id(records).values())
    return records


def store_fingerprint(records: list[DeltaRecord]) -> str:
    payload = [
        [r.canonical_id, r.object_key, r.content_hash, r.version]
        for r in sorted(records, key=lambda item: (item.canonical_id, item.object_key))
    ]
    return hashlib.sha256(canonical_json(payload).encode("utf-8")).hexdigest()
