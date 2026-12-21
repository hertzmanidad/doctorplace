PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = OFF;

CREATE TABLE IF NOT EXISTS meta (
    k TEXT PRIMARY KEY,
    v TEXT NOT NULL
);

INSERT OR IGNORE INTO meta(k,v) VALUES
    ('schema','2'),
    ('dim','384'),
    ('generation','0'),
    ('ipns_key',''),
    ('last_pulse','');

CREATE TABLE IF NOT EXISTS genome (
    k TEXT PRIMARY KEY,
    v TEXT NOT NULL,
    fitness REAL DEFAULT 0,
    gen INTEGER DEFAULT 0,
    ts INTEGER NOT NULL
);
SELECT crsql_as_crr('genome');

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
    ts         INTEGER NOT NULL
);
SELECT crsql_as_crr('axioms');

CREATE TABLE IF NOT EXISTS episodes (
    id        TEXT PRIMARY KEY,
    text      TEXT NOT NULL,
    source    TEXT,
    chakra    TEXT,
    coherencia REAL,
    consumed  INTEGER DEFAULT 0,
    ts        INTEGER NOT NULL
);
SELECT crsql_as_crr('episodes');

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