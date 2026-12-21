#!/usr/bin/env python3
import os
import sys
import hashlib
import time
import sqlite3
from pathlib import Path
import numpy as np
import requests

DIM = 384
DB = Path(__file__).with_name("brain.db")
SCHEMA = Path(__file__).with_name("schema.sql").read_text()
HAS_CRSQLITE = False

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


def open_db(path=DB):
    global HAS_CRSQLITE
    conn = sqlite3.connect(path)
    conn.enable_load_extension(True)

    try:
        __import__("sqlite_vec").load(conn)
    except Exception as e:
        print(f"[warn] sqlite_vec: {e}")

    HAS_CRSQLITE = False
    for candidate in (
        Path(__file__).with_name("crsqlite"),
        Path(__file__).with_name("crsqlite.so"),
    ):
        try:
            conn.load_extension(str(candidate))
            HAS_CRSQLITE = True
            break
        except Exception:
            continue

    if not HAS_CRSQLITE:
        print("[warn] crsqlite no disponible — continuando sin CRR")

    conn.enable_load_extension(False)
    conn.row_factory = sqlite3.Row
    return conn


def embed(texts):
    if os.environ.get("GEMINI_API_KEY"):
        try:
            return _embed_gemini(texts), "gemini"
        except Exception as e:
            print(f"[warn] gemini: {e}")
    return _embed_hash(texts), "hash"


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
        seed = int.from_bytes(
            hashlib.sha256(_norm(t).encode()).digest()[:4], "big"
        )
        v = np.random.default_rng(seed).standard_normal(DIM).astype(np.float32)
        out[i] = v / (np.linalg.norm(v) + 1e-9)
    return out


def cosine(a, b):
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))


def load_centroids(conn):
    out = {}
    for r in conn.execute(
        "SELECT chakra,hz,eje,modalidad,centroid FROM resonance"
    ):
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


def bootstrap_centroids(conn, backend="gemini"):
    n = conn.execute("SELECT COUNT(*) FROM resonance").fetchone()[0]
    if n == 9:
        return
    print(f"[boot] inicializando 9 centroides (embed={backend})…")
    conn.execute("DELETE FROM resonance")
    for chakra, (hz, nota, eje, mod, fn, texts) in PROTOTYPES.items():
        vecs, _ = embed(texts)
        v = vecs.mean(axis=0)
        v /= np.linalg.norm(v) + 1e-9
        conn.execute(
            "INSERT INTO resonance"
            "(chakra,hz,nota,eje,modalidad,fn,centroid,ts) "
            "VALUES(?,?,?,?,?,?,?,?)",
            (chakra, hz, nota, eje, mod, fn,
             v.astype(np.float32).tobytes(), int(time.time())),
        )
    conn.commit()


def gate(ax, backend):
    u_ser, u_parecer, pen = (
        (0.55, 0.65, 0.10) if backend == "gemini" else (0.30, 0.40, 0.08)
    )
    m = ax["modalidad"]
    if m == "estar":
        return False, "estar→episódico"
    if m == "parecer":
        ax["coherencia"] -= pen
        return ax["coherencia"] >= u_parecer, f"parecer({ax['coherencia']:.2f})"
    if m == "ser":
        return ax["coherencia"] >= u_ser, f"ser({ax['coherencia']:.2f})"
    return False, "?"


def sandbox(ax):
    return True


def state_hash(conn):
    h = hashlib.sha256()
    for r in conn.execute(
        "SELECT id,text,chakra,coherencia FROM axioms ORDER BY id"
    ):
        h.update(("|".join(map(str, r)) + "\n").encode())
    for r in conn.execute("SELECT k,v FROM genome ORDER BY k"):
        h.update(("|".join(map(str, r)) + "\n").encode())
    return h.hexdigest()


def append_merkle(conn, cid, parent):
    gen = conn.execute("SELECT COALESCE(MAX(gen),0) FROM merkle").fetchone()[0] + 1
    conn.execute(
        "INSERT INTO merkle"
        "(gen,cid,parent_cid,state_hash,n_axioms,n_vectors,ts) "
        "VALUES(?,?,?,?,?,?,?)",
        (
            gen,
            cid,
            parent,
            state_hash(conn),
            conn.execute("SELECT COUNT(*) FROM axioms").fetchone()[0],
            conn.execute("SELECT COUNT(*) FROM vectors").fetchone()[0],
            int(time.time()),
        ),
    )
    conn.execute("UPDATE meta SET v=? WHERE k='generation'", (str(gen),))
    conn.commit()
    return gen


def ingest(conn):
    seeds = [
        ("me siento culpable", "user"),
        ("¿de quién es la culpa?", "user"),
        ("quién eres", "user"),
        ("El que Es, Está y Parece.", "user"),
        ("la culpa no te hace mejor, solo te cansa", "user"),
        ("el error es una cosa y lo que eres es otra", "user"),
    ]
    return [{"text": t, "source": s} for t, s in seeds]


def write_brain_json(conn, gen, cid, db_cid=None, ipns_name=None):
    import json as _json
    out = {
        "gen": gen,
        "cid": cid,
        "db_cid": db_cid,
        "ipns": ipns_name,
        "ts": int(time.time()),
        "dim": DIM,
        "axioms": [
            {"id": r["id"], "text": r["text"], "chakra": r["chakra"],
             "hz": r["hz"], "eje": r["eje"], "modalidad": r["modalidad"],
             "coherencia": round(r["coherencia"], 4)}
            for r in conn.execute(
                "SELECT id,text,chakra,hz,eje,modalidad,coherencia "
                "FROM axioms ORDER BY ts DESC LIMIT 500"
            )
        ],
        "resonance": [
            {"chakra": r["chakra"], "hz": r["hz"], "nota": r["nota"],
             "eje": r["eje"], "modalidad": r["modalidad"], "fn": r["fn"]}
            for r in conn.execute(
                "SELECT chakra,hz,nota,eje,modalidad,fn FROM resonance"
            )
        ],
    }
    payload = _json.dumps(out, ensure_ascii=False, indent=2)
    p_engine = Path(__file__).with_name("brain.json")
    p_root = Path(__file__).parent.parent / "brain.json"
    p_engine.write_text(payload)
    try:
        p_root.write_text(payload)
    except Exception:
        pass
    print(f"[pulse] brain.json: {len(out['axioms'])} axioms, "
          f"{len(out['resonance'])} centroides")
    return p_engine


def filebase_add(path, token):
    url = "https://rpc.filebase.io/api/v0/add?pin=true"
    headers = {"Authorization": f"Bearer {token}"}
    with open(path, "rb") as f:
        r = requests.post(
            url,
            headers=headers,
            files={"file": (path.name, f)},
            timeout=60,
        )
    r.raise_for_status()
    return r.json()["Hash"]


def filebase_ensure_key(token, key_name):
    url = f"https://rpc.filebase.io/api/v0/key/gen?arg={key_name}"
    headers = {"Authorization": f"Bearer {token}"}
    requests.post(url, headers=headers, timeout=30)


def filebase_publish_ipns(token, key_name, cid):
    url = (
        "https://rpc.filebase.io/api/v0/name/publish"
        f"?arg={cid}&key={key_name}&allow-offline=true"
    )
    headers = {"Authorization": f"Bearer {token}"}
    r = requests.post(url, headers=headers, timeout=60)
    r.raise_for_status()
    return r.json()["Name"]


def publish_ipfs(conn, gen, state_cid):
    token = os.environ.get("FILEBASE_IPFS_TOKEN")
    key_name = os.environ.get("IPNS_KEY", "doctorplace")

    db_cid = None
    ipns_name = None

    if token:
        try:
            db_cid = filebase_add(DB, token)
            print(f"[ipfs] brain.db pin -> {db_cid}")
        except Exception as e:
            print(f"[warn] filebase db: {e}")
    else:
        print("[ipfs] sin FILEBASE_IPFS_TOKEN — pin omitido")

    json_path = write_brain_json(
        conn, gen, state_cid, db_cid=db_cid, ipns_name=None
    )

    if token:
        try:
            json_cid = filebase_add(json_path, token)
            print(f"[ipfs] brain.json pin -> {json_cid}")
            filebase_ensure_key(token, key_name)
            ipns_name = filebase_publish_ipns(token, key_name, json_cid)
            print(f"[ipns] {key_name} -> /ipfs/{json_cid}")
            print(f"[ipns] name = {ipns_name}")
            write_brain_json(
                conn, gen, state_cid, db_cid=db_cid, ipns_name=ipns_name
            )
        except Exception as e:
            print(f"[warn] filebase ipns: {e}")

    return db_cid, ipns_name


def pulse():
    conn = open_db()
    schema_sql = SCHEMA
    if not HAS_CRSQLITE:
        schema_sql = "\n".join(
            line for line in SCHEMA.splitlines()
            if "crsql_as_crr" not in line
        )
    conn.executescript(schema_sql)

    probe, backend = embed(["probe"])
    bootstrap_centroids(conn, backend)

    items = ingest(conn)
    vecs, _ = embed([it["text"] for it in items])
    centroids = load_centroids(conn)

    val, desc = [], []
    for it, vec in zip(items, vecs):
        ax = classify(vec, centroids)
        ax["text"] = it["text"]
        ax["source"] = it["source"]
        ok, motivo = gate(ax, backend)
        if not ok or not sandbox(ax):
            desc.append((it["text"][:42], motivo))
            conn.execute(
                "INSERT OR REPLACE INTO episodes"
                "(id,text,source,chakra,coherencia,ts) "
                "VALUES(?,?,?,?,?,?)",
                (
                    hashlib.sha1(it["text"].encode()).hexdigest()[:16],
                    it["text"],
                    it["source"],
                    ax["chakra"],
                    ax["coherencia"],
                    int(time.time()),
                ),
            )
            continue
        val.append((it, ax, vec))

    gen_actual = int(
        conn.execute("SELECT v FROM meta WHERE k='generation'").fetchone()[0]
    )
    for it, ax, vec in val:
        aid = hashlib.sha1(it["text"].encode()).hexdigest()[:16]
        conn.execute(
            "INSERT OR REPLACE INTO axioms"
            "(id,text,chakra,hz,eje,modalidad,coherencia,gen,ts) "
            "VALUES(?,?,?,?,?,?,?,?,?)",
            (
                aid,
                it["text"],
                ax["chakra"],
                ax["hz"],
                ax["eje"],
                ax["modalidad"],
                ax["coherencia"],
                gen_actual,
                int(time.time()),
            ),
        )
        conn.execute(
            "INSERT INTO vectors(embedding,ref_type,ref_id,chakra) VALUES(?,?,?,?)",
            (vec.tobytes(), "axiom", aid, ax["chakra"]),
        )
    conn.commit()

    cid = state_hash(conn)[:32]
    parent = conn.execute(
        "SELECT cid FROM merkle ORDER BY gen DESC LIMIT 1"
    ).fetchone()
    gen = append_merkle(conn, cid, parent["cid"] if parent else None)

    publish_ipfs(conn, gen, cid)

    print(f"[pulse] backend={backend} gen={gen} cid={cid}")
    print(f"[pulse] validados={len(val)} descartados={len(desc)}")
    for text, motivo in desc:
        print(f"   ↓ {text!r:45s} {motivo}")
    print("[distribución axioms]")
    for r in conn.execute(
        "SELECT chakra,hz,modalidad,COUNT(*) n FROM axioms "
        "GROUP BY 1,2,3 ORDER BY 2"
    ):
        print(f"   {r['chakra']:9s} {r['hz']:3d}Hz  {r['modalidad']:7s}  {r['n']}")
    return 0


if __name__ == "__main__":
    sys.exit(pulse())
