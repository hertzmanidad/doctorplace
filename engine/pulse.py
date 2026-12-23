#!/usr/bin/env python3
import os
import sys
import json
import random
import hashlib
import time
import sqlite3
import subprocess
from pathlib import Path
import numpy as np
import requests

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

import dream as dream_mod

DIM = 384
DB = HERE / "brain.db"
SCHEMA = (HERE / "schema.sql").read_text()
_FE_MODEL = None
_FE_NAME = None

TG_BOT = os.environ.get("TG_BOT", "")
TG_CHAT = os.environ.get("TG_CHAT", "")

PROTOTYPES = {
    "base": (174, None, "el", "estar", "Estar / Aquí", [
        "calma", "conexión con la tierra", "alivio del dolor",
        "aquí", "presencia", "tierra", "raíz",
    ]),
    "regen": (285, None, "el", "estar", "Estar / Equilibrio", [
        "regeneración", "renovación", "equilibrio", "reordenamiento",
        "respira", "me siento culpable",
    ]),
    "raiz": (396, "Ut", "el", "estar", "Estar / Paz", [
        "culpa", "miedo", "liberación", "paz", "error",
        "pecado", "no merezco", "imperdonable",
    ]),
    "sacro": (417, "Re", "el", "parecer", "Estar / Movimiento", [
        "cambio", "movimiento", "situación", "simplificar",
        "fluir", "empezar", "rumbo",
    ]),
    "plexo": (528, "Mi", "el", "ser", "Ser / Vida", [
        "transformación", "milagro", "vida", "reparación",
        "poder", "voluntad",
    ]),
    "corazon": (639, "Fa", "el", "ser", "Ser / Unión", [
        "relación", "armonía", "amor", "unión",
        "equilibrio interior", "compasión", "perdón",
    ]),
    "garganta": (741, "Sol", "el", "ser", "Ser / Verdad", [
        "verdad", "expresión", "vida sana", "comunicación",
        "palabra", "estilo de vida",
    ]),
    "ajna": (852, "La", "la", "ser", "Ser / Luz", [
        "quién eres", "el que es está y parece", "orden mental",
        "luz", "visión", "tercer ojo",
    ]),
    "corona": (963, "Si", "si", "ser", "Ser / Estar", [
        "unidad", "conexión superior", "de quién es la culpa",
        "nadie lleva cuentas", "ser",
    ]),
}

CHAKRA_TOPICS = {
    "base": ["tierra", "calma", "presencia", "raíz"],
    "regen": ["regeneración", "equilibrio", "renovación", "respiración"],
    "raiz": ["culpa", "miedo", "perdón", "paz", "liberación"],
    "sacro": ["cambio", "movimiento", "fluir", "creatividad"],
    "plexo": ["transformación", "voluntad", "vida", "poder interior"],
    "corazon": ["amor", "compasión", "armonía", "perdón", "unión"],
    "garganta": ["verdad", "expresión", "comunicación", "palabra"],
    "ajna": ["conciencia", "identidad", "visión", "mente", "sabiduría"],
    "corona": ["unidad", "existencia", "propósito", "silencio", "conciencia"],
}

SER_CHAKRAS = {"plexo", "corazon", "garganta", "ajna", "corona", "sacro"}


def restore_db_from_mirror():
    candidates = [HERE.parent / "brain.json", HERE / "brain.json"]
    meta = None
    for p in candidates:
        if p.exists():
            try:
                meta = json.loads(p.read_text())
                break
            except Exception:
                continue
    if not meta:
        return
    cid = meta.get("db_cid")
    if not cid:
        return
    gateways = [
        f"https://ipfs.filebase.io/ipfs/{cid}",
        f"https://{cid}.ipfs.4everland.io/",
    ]
    for url in gateways:
        try:
            r = requests.get(url, timeout=30)
            r.raise_for_status()
            if r.content[:16] == b"SQLite format 3\x00":
                DB.write_bytes(r.content)
                print(f"[restore] brain.db <- {url}")
                return
        except Exception as e:
            print(f"[warn] restore {url}: {e}")


def open_db(path=DB):
    conn = sqlite3.connect(path)
    conn.enable_load_extension(True)
    try:
        __import__("sqlite_vec").load(conn)
    except Exception as e:
        print(f"[warn] sqlite_vec: {e}")
    conn.enable_load_extension(False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode = DELETE")
    return conn


def checkpoint_db(conn):
    try:
        conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")
        conn.commit()
    except Exception:
        pass
    conn.close()


def _pick_fastembed_model():
    from fastembed import TextEmbedding
    preferred = [
        "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2",
        "BAAI/bge-small-en-v1.5",
        "sentence-transformers/all-MiniLM-L6-v2",
    ]
    models = TextEmbedding.list_supported_models()
    supported = {m["model"] for m in models}
    for name in preferred:
        if name in supported:
            return name
    for m in models:
        if m.get("dim") == DIM:
            return m["model"]
    raise RuntimeError("no 384-dim fastembed model")


def _embed_fastembed(texts):
    global _FE_MODEL, _FE_NAME
    if _FE_MODEL is None:
        from fastembed import TextEmbedding
        _FE_NAME = _pick_fastembed_model()
        print(f"[boot] fastembed model = {_FE_NAME}")
        _FE_MODEL = TextEmbedding(model_name=_FE_NAME)
    arr = np.array(list(_FE_MODEL.embed(texts)), dtype=np.float32)
    norms = np.linalg.norm(arr, axis=1, keepdims=True)
    norms = np.where(norms == 0, 1.0, norms)
    return arr / norms


def _embed_gemini(texts):
    key = os.environ["GEMINI_API_KEY"]
    url = (
        "https://generativelanguage.googleapis.com/v1beta/"
        f"models/text-embedding-004:batchEmbedContents?key={key}"
    )
    body = {
        "requests": [
            {"model": "models/text-embedding-004",
             "content": {"parts": [{"text": t}]}}
            for t in texts
        ]
    }
    r = requests.post(url, json=body, timeout=30)
    r.raise_for_status()
    return np.array([e["values"] for e in r.json()["embeddings"]], dtype=np.float32)


def _norm(t):
    return t.lower().strip().rstrip(".!?¿¡").replace(",", "").replace("  ", " ")


def _embed_hash(texts):
    out = np.zeros((len(texts), DIM), dtype=np.float32)
    for i, t in enumerate(texts):
        seed = int.from_bytes(hashlib.sha256(_norm(t).encode()).digest()[:4], "big")
        v = np.random.default_rng(seed).standard_normal(DIM).astype(np.float32)
        out[i] = v / (np.linalg.norm(v) + 1e-9)
    return out


def embed(texts):
    try:
        return _embed_fastembed(texts), "fastembed3"
    except Exception as e:
        print(f"[warn] fastembed: {e}")
    if os.environ.get("GEMINI_API_KEY"):
        try:
            return _embed_gemini(texts), "gemini"
        except Exception as e:
            print(f"[warn] gemini: {e}")
    return _embed_hash(texts), "hash"


def cosine(a, b):
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))


def load_centroids(conn):
    out = {}
    for r in conn.execute("SELECT chakra,hz,eje,modalidad,centroid FROM resonance"):
        out[r["chakra"]] = {
            "hz": r["hz"],
            "eje": r["eje"],
            "modalidad": r["modalidad"],
            "vec": np.frombuffer(r["centroid"], dtype=np.float32).copy(),
        }
    return out


def classify(vec, centroids):
    sims = {ch: cosine(vec, c["vec"]) for ch, c in centroids.items()}
    best = max(sims, key=sims.get)
    c = centroids[best]
    return {
        "chakra": best,
        "hz": c["hz"],
        "eje": c["eje"],
        "modalidad": c["modalidad"],
        "coherencia": sims[best],
        "sims": sims,
    }


def ensure_backend(conn, backend):
    row = conn.execute("SELECT v FROM meta WHERE k='embed_backend'").fetchone()
    current = row["v"] if row else None
    if current == backend:
        return
    conn.execute("DELETE FROM resonance")
    conn.execute("DELETE FROM vectors")
    conn.execute("DELETE FROM genome WHERE k='params'")
    conn.execute(
        "INSERT OR REPLACE INTO meta(k,v) VALUES('embed_backend',?)",
        (backend,),
    )
    conn.commit()
    print(f"[boot] backend switch {current} -> {backend}")


def bootstrap_centroids(conn, backend="fastembed3"):
    n = conn.execute("SELECT COUNT(*) FROM resonance").fetchone()[0]
    if n == 9:
        return
    print(f"[boot] centroides embed={backend}")
    conn.execute("DELETE FROM resonance")
    for chakra, (hz, nota, eje, mod, fn, texts) in PROTOTYPES.items():
        vecs, _ = embed(texts)
        v = vecs.mean(axis=0)
        v /= np.linalg.norm(v) + 1e-9
        conn.execute(
            "INSERT INTO resonance(chakra,hz,nota,eje,modalidad,fn,centroid,ts) "
            "VALUES(?,?,?,?,?,?,?,?)",
            (chakra, hz, nota, eje, mod, fn,
             v.astype(np.float32).tobytes(), int(time.time())),
        )
    conn.commit()


def reembed_axioms(conn):
    rows = conn.execute("SELECT id,text,chakra FROM axioms").fetchall()
    if not rows:
        return
    vecs, _ = embed([r["text"] for r in rows])
    for r, v in zip(rows, vecs):
        conn.execute(
            "INSERT INTO vectors(embedding,ref_type,ref_id,chakra) VALUES(?,?,?,?)",
            (v.tobytes(), "axiom", r["id"], r["chakra"]),
        )
    conn.commit()
    print(f"[boot] reembed axioms={len(rows)}")


def default_genome(backend):
    if backend == "fastembed3":
        return {
            "backend": backend,
            "u_ser": 0.22,
            "u_parecer": 0.26,
            "penalty": 0.01,
            "dream_sim": 0.62,
            "dream_min_cluster": 2,
            "curiosity_eps": 0.2,
            "fitness": 0.0,
            "gen": 0,
        }
    if backend == "gemini":
        return {
            "backend": backend,
            "u_ser": 0.50,
            "u_parecer": 0.60,
            "penalty": 0.08,
            "dream_sim": 0.78,
            "dream_min_cluster": 2,
            "curiosity_eps": 0.2,
            "fitness": 0.0,
            "gen": 0,
        }
    return {
        "backend": backend,
        "u_ser": 0.025,
        "u_parecer": 0.035,
        "penalty": 0.005,
        "dream_sim": 0.75,
        "dream_min_cluster": 2,
        "curiosity_eps": 0.2,
        "fitness": 0.0,
        "gen": 0,
    }


def load_genome(conn, backend):
    row = conn.execute("SELECT v FROM genome WHERE k='params'").fetchone()
    if not row:
        return default_genome(backend)
    g = json.loads(row["v"])
    if g.get("backend") != backend:
        return default_genome(backend)
    g.setdefault("dream_sim", 0.62)
    g.setdefault("dream_min_cluster", 2)
    g.setdefault("curiosity_eps", 0.2)
    return g


def save_genome(conn, g):
    conn.execute(
        "INSERT OR REPLACE INTO genome(k,v,fitness,gen,ts) VALUES('params',?,?,?,?)",
        (json.dumps(g), g["fitness"], g["gen"], int(time.time())),
    )
    conn.commit()


def evolve_genome(conn, g, fitness):
    g = dict(g)
    g["gen"] += 1
    if fitness >= g["fitness"] or random.random() < 0.3:
        scale = 0.01 if g["backend"] == "fastembed3" else (
            0.01 if g["backend"] == "gemini" else 0.003
        )
        g["u_ser"] = max(0.12, min(0.75, g["u_ser"] + random.uniform(-scale, scale)))
        g["u_parecer"] = max(0.12, min(0.75, g["u_parecer"] + random.uniform(-scale, scale)))
        g["penalty"] = max(0.001, min(0.2, g["penalty"] + random.uniform(-scale / 2, scale / 2)))
        g["dream_sim"] = max(0.45, min(0.88, g["dream_sim"] + random.uniform(-scale / 2, scale / 2)))
        g["fitness"] = max(g["fitness"], fitness)
    save_genome(conn, g)
    return g


def gate(ax, g):
    m = ax["modalidad"]
    if m == "estar":
        return False, "estar"
    if m == "parecer":
        ax["coherencia"] -= g["penalty"]
        return ax["coherencia"] >= g["u_parecer"], f"parecer({ax['coherencia']:.3f})"
    if m == "ser":
        return ax["coherencia"] >= g["u_ser"], f"ser({ax['coherencia']:.3f})"
    return False, "?"


def sandbox(ax, existing_ser):
    payload = {
        "text": ax["text"],
        "modalidad": ax["modalidad"],
        "chakra": ax["chakra"],
        "coherencia": ax["coherencia"],
        "sims": ax.get("sims", {}),
        "existing_ser": existing_ser,
    }
    try:
        r = subprocess.run(
            [sys.executable, str(HERE / "sandbox.py")],
            input=json.dumps(payload),
            capture_output=True, text=True, timeout=4,
        )
        if r.returncode != 0:
            return False, (r.stdout or r.stderr or "sandbox").strip()
        return True, "ok"
    except Exception as e:
        return False, str(e)


def is_duplicate(conn, vec, threshold=0.96):
    row = conn.execute(
        "SELECT MIN(vec_distance_cosine(embedding, ?)) AS d FROM vectors WHERE ref_type='axiom'",
        (vec.tobytes(),),
    ).fetchone()
    if not row or row["d"] is None:
        return False
    return row["d"] < (1.0 - threshold)


def pick_curiosity_topics(conn, eps=0.2):
    counts = {ch: 0 for ch in PROTOTYPES}
    for r in conn.execute("SELECT chakra, COUNT(*) n FROM axioms GROUP BY chakra"):
        if r["chakra"] in counts:
            counts[r["chakra"]] = r["n"]

    candidates = [ch for ch in SER_CHAKRAS if ch in counts]
    ranked = sorted(candidates, key=lambda ch: counts[ch])
    focus = ranked[:3]

    topics = []
    for ch in focus:
        opts = CHAKRA_TOPICS.get(ch, [])
        if opts:
            topics.append(random.choice(opts))

    all_pool = [t for ch in SER_CHAKRAS for t in CHAKRA_TOPICS.get(ch, [])]
    if random.random() < eps and all_pool:
        topics.append(random.choice(all_pool))

    return list(dict.fromkeys(topics)), focus


def ingest_wiki(limit, topics):
    url = "https://es.wikipedia.org/w/api.php"
    out = []
    if not topics:
        topics = ["conciencia", "perdón", "identidad"]
    try:
        r = requests.get(
            url,
            params={
                "action": "query", "format": "json",
                "generator": "search",
                "gsrsearch": " OR ".join(topics),
                "gsrlimit": limit, "gsrnamespace": 0,
                "prop": "extracts", "exintro": 1, "explaintext": 1, "exlimit": limit,
            },
            headers={"User-Agent": "DoctorPlace/1.0"},
            timeout=10,
        )
        r.raise_for_status()
        pages = r.json().get("query", {}).get("pages", {})
        for p in pages.values():
            ext = (p.get("extract") or "").strip()
            if not ext:
                continue
            ext = ext.replace("(", " "
