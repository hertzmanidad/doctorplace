PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = OFF;

CREATE TABLE IF NOT EXISTS meta (
    k TEXT PRIMARY KEY,
    v TEXT NOT NULL
);

INSERT OR IGNORE INTO meta(k,v) VALUES
    ('dim','384'),
    ('generation','0'),
    ('ipns_key',''),
    ('last_pulse','');

INSERT OR REPLACE INTO meta(k,v) VALUES('schema','3');

CREATE TABLE IF NOT EXISTS genome (
    k TEXT PRIMARY KEY,
    v TEXT NOT NULL,
    fitness REAL DEFAULT 0,
    gen INTEGER DEFAULT 0,
    ts INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS resonance (
    chakra    TEXT PRIMARY KEY,
    hz        INTEGER NOT NULL,
    nota      TEXT,
    eje       TEXT NOT NULL,
    modalidad TEXT NOT NULL,
    fn        TEXT,
    centroid  BLOB NOT NULL,
    ts        INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS axioms (
    id         TEXT PRIMARY KEY,
    text       TEXT NOT NULL,
    chakra     TEXT NOT NULL,
    hz         INTEGER NOT NULL,
    eje        TEXT NOT NULL,
    modalidad  TEXT NOT NULL,
    coherencia REAL NOT NULL,
    cid        TEXT,
    gen        INTEGER NOT NULL,
    ts         INTEGER NOT NULL,
    proof      TEXT,
    source     TEXT,
    domain     TEXT DEFAULT 'semantic',
    canonical_id TEXT,
    content_hash TEXT,
    delta_version INTEGER DEFAULT 1,
    source_url TEXT
);

CREATE TABLE IF NOT EXISTS episodes (
    id        TEXT PRIMARY KEY,
    text      TEXT NOT NULL,
    source    TEXT,
    chakra    TEXT,
    coherencia REAL,
    consumed  INTEGER DEFAULT 0,
    ts        INTEGER NOT NULL
);

CREATE VIRTUAL TABLE IF NOT EXISTS vectors USING vec0(
    embedding float[384],
    ref_type  TEXT,
    ref_id    TEXT,
    chakra    TEXT
);

CREATE TABLE IF NOT EXISTS merkle (
    gen        INTEGER PRIMARY KEY,
    cid        TEXT NOT NULL,
    parent_cid TEXT,
    state_hash TEXT NOT NULL,
    n_axioms   INTEGER,
    n_vectors  INTEGER,
    ts         INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS logic_roots (
    gen          INTEGER PRIMARY KEY,
    root         TEXT NOT NULL,
    batch        INTEGER NOT NULL,
    max_decisions INTEGER NOT NULL,
    code_hash    TEXT NOT NULL,
    py_version   TEXT NOT NULL,
    ts           INTEGER NOT NULL
);

-- Manifiestos root-only para Q&A locales; nunca guardan texto de preguntas.
CREATE TABLE IF NOT EXISTS qa_roots (
    batch_id    TEXT PRIMARY KEY,
    root        TEXT NOT NULL,
    payload     TEXT NOT NULL,
    created_ts  INTEGER NOT NULL
);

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

CREATE TABLE IF NOT EXISTS reflection_qa (
    qa_hash      TEXT PRIMARY KEY,
    canonical_id TEXT NOT NULL,
    seed         INTEGER NOT NULL,
    question     TEXT NOT NULL,
    answer       TEXT NOT NULL,
    source       TEXT NOT NULL,
    source_uri   TEXT NOT NULL,
    version      INTEGER NOT NULL,
    proof        TEXT NOT NULL,
    role         TEXT NOT NULL,
    accepted     INTEGER NOT NULL,
    content_hash TEXT NOT NULL,
    object_key   TEXT NOT NULL,
    ts           INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_reflection_canonical
    ON reflection_qa(canonical_id, version);
