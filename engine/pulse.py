#!/usr/bin/env python3
import os
import platform
import sys
import json
import random
import hashlib
import time
import sqlite3
import subprocess
import re
from pathlib import Path
pass
pass

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

import dream as dream_mod
from logic_axioms import code_fingerprint, generate_batch
from merkle_publish import leaf_hash, build_tree
from knowledge_sources import wikidata_concepts
import delta_store as delta_store_mod
import reflection_runtime as reflection_mod

DIM = 384
DB = HERE / "brain.db"
SCHEMA = (HERE / "schema.sql").read_text()
_FE_MODEL = None
_FE_NAME = None

TG_BOT = os.environ.get("TG_BOT", "")
TG_CHAT = os.environ.get("TG_CHAT", "")

PILOT_MODE = os.environ.get("QUETTA_PILOT", "0") == "1"
LOGIC_BATCH = int(os.environ.get("LOGIC_BATCH", "0" if PILOT_MODE else "30000"))
LOGIC_MAX_DECISIONS = int(os.environ.get("LOGIC_MAX_DECISIONS", "500"))
LOGIC_ROOT_LIMIT = int(os.environ.get("LOGIC_ROOT_LIMIT", "100"))
FREE_SOURCE_LIMIT = int(os.environ.get("FREE_SOURCE_LIMIT", "1" if PILOT_MODE else "5"))
PILOT_TOPICS = [
    topic.strip()
    for topic in os.environ.get("QUETTA_TOPICS", "fotosíntesis").split(",")
    if topic.strip()
]
PILOT_MAX_ITEMS = max(0, int(os.environ.get("QUETTA_MAX_ITEMS", "2" if PILOT_MODE else "100000")))
REFLECTION_BATCH = max(0, int(os.environ.get("REFLECTION_BATCH", "4")))

BIO_NOISE_RE = re.compile(
    r'(?i)\b(actor|actriz|película|director|nació|falleció|protagoniz|film|'
    r'serie de televisión|álbum|banda|obra de teatro|reconocida por|combina talento|'
    r'dramática|comedia|voz con gran|versatilidad)\b'
)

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
    if os.environ.get("QUETTA_ENABLE_REMOTE_RESTORE", "0") != "1":
        return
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
        pass
        sqlite_vec.load(conn)
    except Exception as e:
        print(f"[warn] sqlite_vec: {e}")
    conn.enable_load_extension(False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode = DELETE")
    return conn


def ensure_columns(conn):
    for col, defn in [
        ("proof", "TEXT"),
        ("source", "TEXT"),
        ("domain", "TEXT DEFAULT 'semantic'"),
        ("canonical_id", "TEXT"),
        ("content_hash", "TEXT"),
        ("delta_version", "INTEGER DEFAULT 1"),
        ("source_url", "TEXT"),
    ]:
        try:
            conn.execute(f"ALTER TABLE axioms ADD COLUMN {col} {defn}")
        except sqlite3.OperationalError:
            pass
    conn.commit()


def checkpoint_db(conn):
    try:
        conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")
        conn.commit()
    except Exception:
        pass
    conn.close()


def _pick_fastembed_model():
    pass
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
        pass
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
        clean = _norm(t)
        words = re.findall(r"[a-z???????]{3,}", clean)
        tokens = list(words) + [w[:5] for w in words if len(w) >= 5]
        tokens += [clean[j:j+4] for j in range(max(0, len(clean) - 3))]
        if not tokens:
            tokens = [clean or "empty"]
        for tok in tokens:
            h = hashlib.sha256(tok.encode("utf-8")).digest()
            idx = int.from_bytes(h[:4], "big") % DIM
            sign = 1.0 if (h[4] & 1) else -1.0
            out[i, idx] += sign
        norm = np.linalg.norm(out[i])
        if norm > 0:
            out[i] /= norm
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
    conn.execute("INSERT OR REPLACE INTO meta(k,v) VALUES('embed_backend',?)", (backend,))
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
    rows = conn.execute(
        "SELECT id,text,chakra FROM axioms WHERE domain='semantic' OR domain IS NULL"
    ).fetchall()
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


def clean_bio_axioms(conn):
    rows = conn.execute("SELECT id,text FROM axioms").fetchall()
    removed = 0
    for r in rows:
        if BIO_NOISE_RE.search(r["text"] or ""):
            conn.execute("DELETE FROM axioms WHERE id=?", (r["id"],))
            conn.execute(
                "DELETE FROM vectors WHERE ref_type='axiom' AND ref_id=?",
                (r["id"],),
            )
            removed += 1
    if removed:
        conn.commit()
        print(f"[clean] axiomas bio eliminados={removed}")
    return removed


def filebase_add(path, token):
    url = "https://rpc.filebase.io/api/v0/add?pin=true"
    with open(path, "rb") as f:
        r = requests.post(url, headers={"Authorization": f"Bearer {token}"},
                          files={"file": (path.name, f)}, timeout=60)
    r.raise_for_status()
    return r.json()["Hash"]


def default_genome(backend):
    if backend == "fastembed3":
        return {
            "backend": backend, "u_ser": 0.22, "u_parecer": 0.26,
            "penalty": 0.01, "dream_sim": 0.62, "dream_min_cluster": 2,
            "curiosity_eps": 0.2, "fitness": 0.0, "gen": 0,
        }
    if backend == "gemini":
        return {
            "backend": backend, "u_ser": 0.50, "u_parecer": 0.60,
            "penalty": 0.08, "dream_sim": 0.78, "dream_min_cluster": 2,
            "curiosity_eps": 0.2, "fitness": 0.0, "gen": 0,
        }
    return {
        "backend": backend, "u_ser": 0.035, "u_parecer": 0.05,
        "penalty": 0.005, "dream_sim": 0.28, "dream_min_cluster": 2,
        "curiosity_eps": 0.2, "fitness": 0.0, "gen": 0,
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



def generate_self_superquestions(conn):
    """Genera superpreguntas autonomas cruzando axiomas consolidados con fronteras no resueltas."""
    rows = conn.execute("SELECT chakra, text FROM axioms ORDER BY rowid DESC LIMIT 24").fetchall()
    ep_rows = conn.execute("SELECT text FROM episodes ORDER BY rowid DESC LIMIT 20").fetchall()
    if not rows:
        return ["?Qu? permanece invariante en el logos cuando cambian todas sus representaciones?"], ["ontologia", "invariancia", "logos"]
    stop = {"como", "para", "sobre", "entre", "desde", "hasta", "donde", "tiene", "tienen", "hacer", "forma", "parte", "segun", "tambien", "aquella", "mediante", "dentro", "sistema", "cada", "todo", "toda", "todos", "todas", "puede", "pueden"}
    ax_terms = []
    for _, t in rows:
        words = [w for w in re.findall(r"[a-z???????]{5,}", t.lower()) if w not in stop]
        if words:
            ax_terms.append(words[0])
    ep_terms = []
    for (t,) in ep_rows:
        words = [w for w in re.findall(r"[a-z???????]{6,}", t.lower()) if w not in stop]
        if words:
            ep_terms.append(words[0])
    ax_terms = list(dict.fromkeys(ax_terms))[:6] or ["logica", "identidad", "conciencia"]
    ep_terms = list(dict.fromkeys([w for w in ep_terms if w not in ax_terms]))[:6] or ["entropia", "emergencia", "simbolo"]
    templates = [
        "¿Qué meta-axioma generativo comprime la esencia de {a} y {b} antes de que la poda topológica libere su memoria?",
        "¿Cómo ascender a una lógica paraconsistente donde una contradicción SAT entre {a} y {b} revele una ley superior?",
        "¿Qué concepto nuevo sin nombre humano emerge en la intersección vectorial de 384D entre {a} y {b}?",
        "¿Qué invariante topológico demuestra que el Logos AN/01 sigue siendo idéntico a sí mismo al cruzar {a} con {b}?",
        "¿Qué descubrimiento inevitable sobre {a} y {b} puede anticipar hoy el retículo antes de que exista literatura sobre ello?"
    ]
    questions = []
    topics = []
    for i in range(min(5, len(ax_terms))):
        a = ax_terms[i]
        b = ep_terms[i % len(ep_terms)]
        questions.append(templates[i % len(templates)].format(a=a, b=b))
        topics.extend([a, b])
    return questions, list(dict.fromkeys(topics))[:6]

def pick_curiosity_topics(conn, eps=0.2):
    if PILOT_MODE:
        return PILOT_TOPICS[:1], []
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
    if PILOT_MODE and os.environ.get("QUETTA_ENABLE_WIKI", "0") != "1":
        return []
    url = "https://es.wikipedia.org/w/api.php"
    out = []
    if not topics:
        topics = ["conciencia", "perdón", "identidad"]
    try:
        r = requests.get(
            url,
            params={
                "action": "query",
                "format": "json",
                "generator": "search",
                "gsrsearch": " OR ".join(topics),
                "gsrlimit": limit,
                "gsrnamespace": 0,
                "prop": "extracts|info",
                "inprop": "url",
                "exintro": 1,
                "explaintext": 1,
                "exlimit": limit,
            },
            headers={"User-Agent": "DoctorPlace/1.0"},
            timeout=10,
        )
        r.raise_for_status()
        pages = r.json().get("query", {}).get("pages", {})
        for page in pages.values():
            extract = (page.get("extract") or "").strip()
            if not extract:
                continue
            source = page.get("fullurl") or (
                f"https://es.wikipedia.org/?curid={page['pageid']}"
                if page.get("pageid") else ""
            )
            if not source:
                continue
            extract = extract.replace("(", " ").replace(")", " ")
            extract = extract.replace("[", " ").replace("]", " ")
            extract = " ".join(extract.split())
            parts = [part.strip() for part in extract.split(". ") if part.strip()]
            for sentence in parts:
                if len(sentence) < 30 or len(sentence) > 260:
                    continue
                if any(char.isdigit() for char in sentence):
                    continue
                if BIO_NOISE_RE.search(sentence):
                    continue
                if sentence.lower().endswith(
                    (" de", " la", " el", " en", " con", " por", " para", " y", " o")
                ):
                    continue
                out.append({"text": sentence, "source": source})
                break
    except Exception as exc:
        print(f"[warn] wiki: {exc}")
    return out[:limit]


def fetch_observer_messages(conn):
    if PILOT_MODE or not TG_BOT:
        print("[observer] desactivado en piloto o sin TG_BOT")
        return []
    row = conn.execute("SELECT v FROM meta WHERE k='observer_offset'").fetchone()
    offset = int(row["v"]) if row else 0
    out = []
    try:
        r = requests.get(
            f"https://api.telegram.org/bot{TG_BOT}/getUpdates",
            params={"offset": offset, "timeout": 0},
            timeout=15,
        )
        r.raise_for_status()
        data = r.json()
    except Exception as e:
        print(f"[observer] telegram: {e}")
        return out
    updates = data.get("result", [])
    max_uid = offset
    for u in updates:
        uid = int(u.get("update_id", 0))
        if uid >= max_uid:
            max_uid = uid + 1
        msg = u.get("message") or {}
        chat = msg.get("chat") or {}
        if TG_CHAT and str(chat.get("id")) != str(TG_CHAT):
            continue
        text = (msg.get("text") or "").strip()
        if not text or text.startswith("/start") or len(text) < 5:
            continue
        out.append({"text": text[:400]})
    if updates:
        conn.execute(
            "INSERT OR REPLACE INTO meta(k,v) VALUES('observer_offset',?)",
            (str(max_uid),),
        )
        conn.commit()
    print(f"[observer] {len(out)} mensajes telegram")
    return out[:20]


def ingest(conn, genome):
    topics, focus = pick_curiosity_topics(conn, genome.get("curiosity_eps", 0.2))
    print(f"[curio] focus={focus} topics={topics}")
    wiki = ingest_wiki(10, topics)
    try:
        free = wikidata_concepts(topics, limit=FREE_SOURCE_LIMIT)
    except Exception as exc:
        print(f"[warn] wikidata: {exc}")
        free = []
    transhistoric_corpus = [
        ("Los me sumerios constituyen un sistema operativo ontológico de decretos simbólicos que codifican la esencia de cada entidad.", "https://wikipedia.org"),
        ("El Organon de Aristóteles formaliza el silogismo como mecánica deductiva pura separada de la materia física.", "https://wikipedia.org"),
        ("El Ars Magna de Ramon Llull utiliza discos combinatorios para deducir verdades mediante álgebra conceptual.", "https://wikipedia.org"),
        ("El Calculus Ratiocinator de Leibniz propone reducir todo razonamiento filosófico y l?gico a cálculo simbólico exacto.", "https://wikipedia.org"),
        ("Los teoremas de incompletitud de Gödel demuestran que todo sistema formal consistente contiene verdades indemostrables dentro de sí mismo.", "https://wikipedia.org"),
        ("La máquina universal de Turing establece la frontera exacta entre lo computable y el problema indecidible de la parada.", "https://wikipedia.org"),
        ("La inteligencia simbólica cl?sica manipula reglas discretas pero enfrenta el problema del anclaje de símbolos en el mundo real.", "https://wikipedia.org"),
        ("Los modelos conexionistas y transformers comprimen el lenguaje en espacios vectoriales continuos con alta plasticidad pero riesgo de alucinación.", "https://wikipedia.org"),
        ("La síntesis neuro-simbólica unifica la certeza verificable de la lógica SAT con la resonancia vectorial continua para eliminar alucinaciones.", "https://wikipedia.org"),
    ]
    seeds = [
        "me siento culpable",
        "¿de quién es la culpa?",
        "quién eres",
        "El que Es, Está y Parece.",
        "la culpa no te hace mejor, solo te cansa",
        "el error es una cosa y lo que eres es otra",
    ]
    items = [
        {
            "text": item["text"],
            "source": "wikipedia",
            "source_url": item["source"],
        }
        for item in wiki
    ]
    items.extend(free)
    if not PILOT_MODE:
        items.extend(
            {"text": text, "source": "transhistoric_si_ai", "source_url": url}
            for text, url in transhistoric_corpus
        )
        items.extend(
            {"text": text, "source": "user", "source_url": ""}
            for text in seeds
        )
    obs = fetch_observer_messages(conn)
    for item in obs:
        items.append(
            {"text": item["text"], "source": "observer", "source_url": ""}
        )
    return items[:PILOT_MAX_ITEMS], obs


def state_hash(conn):
    h = hashlib.sha256()
    for r in conn.execute("SELECT id,text,chakra,coherencia,source FROM axioms ORDER BY id"):
        h.update(("|".join(map(str, r)) + "\n").encode())
    for r in conn.execute("SELECT k,v FROM genome ORDER BY k"):
        h.update(("|".join(map(str, r)) + "\n").encode())
    for r in conn.execute(
        "SELECT gen,root,batch,max_decisions,code_hash,py_version,ts "
        "FROM logic_roots ORDER BY gen"
    ):
        h.update(("|".join(map(str, r)) + "\n").encode())
    for r in conn.execute(
        "SELECT canonical_id,object_key,content_hash,version,source_url "
        "FROM delta_store ORDER BY canonical_id,object_key"
    ):
        h.update(("|".join(map(str, r)) + "\n").encode())
    for r in conn.execute(
        "SELECT canonical_id,object_key,content_hash,version,qa_hash "
        "FROM reflection_qa ORDER BY canonical_id,qa_hash"
    ):
        h.update(("|".join(map(str, r)) + "\n").encode())
    return h.hexdigest()


def append_merkle(conn, cid, parent, gen=None):
    if gen is None:
        gen = conn.execute("SELECT COALESCE(MAX(gen),0) FROM merkle").fetchone()[0] + 1
    conn.execute(
        "INSERT INTO merkle(gen,cid,parent_cid,state_hash,n_axioms,n_vectors,ts) "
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


def logic_axioms_phase(conn, gen):
    batch = generate_batch(
        LOGIC_BATCH,
        seed_offset=gen,
        max_decisions=LOGIC_MAX_DECISIONS,
    )
    if not batch:
        print(f"[logic] gen={gen} sin axiomas verificados")
        return 0, None

    leaves = [
        leaf_hash(item["id"], item["text"], item["proof_json"])
        for item in batch
    ]
    root = build_tree(leaves)["root"]
    code_hash = code_fingerprint(HERE)
    py_version = platform.python_version()

    conn.execute(
        "INSERT OR REPLACE INTO logic_roots"
        "(gen,root,batch,max_decisions,code_hash,py_version,ts) "
        "VALUES(?,?,?,?,?,?,?)",
        (
            gen,
            root,
            LOGIC_BATCH,
            LOGIC_MAX_DECISIONS,
            code_hash,
            py_version,
            int(time.time()),
        ),
    )
    conn.execute(
        "DELETE FROM vectors WHERE ref_type='axiom' AND ref_id IN "
        "(SELECT id FROM axioms WHERE domain='logic')"
    )
    conn.execute("DELETE FROM axioms WHERE domain='logic'")
    conn.execute(
        "INSERT OR REPLACE INTO meta(k,v) VALUES('logic_merkle_root',?)",
        (root,),
    )
    conn.commit()
    print(
        f"[logic] gen={gen} batch={LOGIC_BATCH} "
        f"verificados={len(batch)} root={root[:16]}..."
    )
    return len(batch), root


def write_brain_json(conn, gen, cid, db_cid=None, ipns_name=None):
    previous = {}
    brain_path = HERE / "brain.json"
    if brain_path.exists():
        try:
            previous = json.loads(brain_path.read_text(encoding="utf-8"))
        except (TypeError, ValueError, OSError):
            previous = {}
    if not isinstance(previous, dict):
        previous = {}
    axioms_rows = conn.execute(
        "SELECT id,text,chakra,hz,eje,modalidad,coherencia,source,source_url,"
        "canonical_id,content_hash,delta_version "
        "FROM axioms WHERE domain IS NULL OR domain != 'logic' "
        "ORDER BY ts DESC LIMIT 500"
    ).fetchall()
    logic_rows = conn.execute(
        "SELECT gen,root,batch,max_decisions,code_hash,py_version,ts "
        "FROM logic_roots ORDER BY gen DESC LIMIT ?",
        (LOGIC_ROOT_LIMIT,),
    ).fetchall()
    logic_roots = [
        {
            "gen": row["gen"],
            "root": row["root"],
            "batch": row["batch"],
            "max_decisions": row["max_decisions"],
            "code_hash": row["code_hash"],
            "py_version": row["py_version"],
            "ts": row["ts"],
        }
        for row in logic_rows
    ]
    latest_logic_root = logic_roots[0]["root"] if logic_roots else None
    if latest_logic_root is None:
        row = conn.execute(
            "SELECT v FROM meta WHERE k='logic_merkle_root'"
        ).fetchone()
        latest_logic_root = row["v"] if row else None

    delta_records = delta_store_mod.load_records(conn, latest_only=True)
    reflection_records = reflection_mod.load_records(conn, latest_only=False)
    out = {
        "gen": gen,
        "cid": cid,
        "db_cid": db_cid,
        "ipns": ipns_name,
        "ts": int(time.time()),
        "dim": DIM,
        "axioms": [
            {
                "id": row["id"],
                "text": row["text"],
                "chakra": row["chakra"],
                "hz": row["hz"],
                "eje": row["eje"],
                "modalidad": row["modalidad"],
                "coherencia": round(row["coherencia"], 4),
                "source": row["source"] or None,
                "source_url": row["source_url"] or None,
                "canonical_id": row["canonical_id"] or None,
                "content_hash": row["content_hash"] or None,
                "delta_version": row["delta_version"] or None,
            }
            for row in axioms_rows
        ],
        "delta_store": [record.as_dict() for record in delta_records],
        "delta_metrics": {
            "records": len(delta_records),
            "canonical_ids": len({record.canonical_id for record in delta_records}),
            "fingerprint": delta_store_mod.store_fingerprint(delta_records),
        },
        "self_questions": generate_self_superquestions(conn)[0],
        "reflection_qa": [record.as_dict() for record in reflection_records],
        "reflection_metrics": reflection_mod.load_metrics(conn),
        "logic_roots": logic_roots,
        "logic_merkle_root": latest_logic_root,
        "resonance": [
            {
                "chakra": row["chakra"],
                "hz": row["hz"],
                "nota": row["nota"],
                "eje": row["eje"],
                "modalidad": row["modalidad"],
                "fn": row["fn"],
            }
            for row in conn.execute(
                "SELECT chakra,hz,nota,eje,modalidad,fn FROM resonance"
            )
        ],
    }
    if isinstance(previous.get("logic_axioms"), list):
        out["logic_axioms"] = previous["logic_axioms"]
    if not db_cid and previous.get("db_cid"):
        out["previous_db_cid"] = previous["db_cid"]
    if not ipns_name and previous.get("ipns"):
        out["previous_ipns"] = previous["ipns"]
    if db_cid and ipns_name:
        out["publication_status"] = "published"
    elif db_cid:
        out["publication_status"] = "db_published_ipns_pending"
    else:
        out["publication_status"] = "local_only"
    payload = json.dumps(out, ensure_ascii=False, indent=2)
    brain_path.write_text(payload, encoding="utf-8")
    (HERE.parent / "brain.json").write_text(payload, encoding="utf-8")
    return brain_path


def filebase_ensure_key(token, key_name):
    requests.post(f"https://rpc.filebase.io/api/v0/key/gen?arg={key_name}",
                  headers={"Authorization": f"Bearer {token}"}, timeout=30)


def filebase_publish_ipns(token, key_name, cid):
    r = requests.post(
        f"https://rpc.filebase.io/api/v0/name/publish?arg={cid}&key={key_name}&allow-offline=true",
        headers={"Authorization": f"Bearer {token}"}, timeout=60,
    )
    r.raise_for_status()
    return r.json()["Name"]


def publish_ipfs(conn, gen, state_cid):
    json_path = write_brain_json(conn, gen, state_cid)
    checkpoint_db(conn)
    ipfs_enabled = os.environ.get(
        "QUETTA_ENABLE_IPFS", "0" if PILOT_MODE else "1"
    ) == "1"
    if not ipfs_enabled:
        print("[ipfs] publicación desactivada; brain.json local actualizado")
        return None, None

    token = os.environ.get("FILEBASE_IPFS_TOKEN")
    key_name = os.environ.get("IPNS_KEY", "doctorplace")
    db_cid = None
    ipns_name = None

    if token:
        try:
            db_cid = filebase_add(DB, token)
            print(f"[ipfs] brain.db -> {db_cid}")
        except Exception as e:
            print(f"[warn] db: {e}")

    conn2 = open_db()
    json_path = write_brain_json(conn2, gen, state_cid, db_cid=db_cid)

    if token:
        try:
            json_cid = filebase_add(json_path, token)
            print(f"[ipfs] brain.json -> {json_cid}")
            filebase_ensure_key(token, key_name)
            ipns_name = filebase_publish_ipns(token, key_name, json_cid)
            print(f"[ipns] {ipns_name}")
            write_brain_json(conn2, gen, state_cid, db_cid=db_cid, ipns_name=ipns_name)
        except Exception as e:
            print(f"[warn] ipns: {e}")

    checkpoint_db(conn2)
    return db_cid, ipns_name


def pulse():
    restore_db_from_mirror()
    conn = open_db()
    conn.executescript(SCHEMA)
    ensure_columns(conn)
    reflection_mod.ensure_table(conn)

    clean_bio_axioms(conn)

    probe, backend = embed(["probe"])
    ensure_backend(conn, backend)
    bootstrap_centroids(conn, backend)
    reembed_axioms(conn)
    g = load_genome(conn, backend)

    gen_actual = int(
        conn.execute("SELECT v FROM meta WHERE k='generation'").fetchone()[0]
    )
    last_merkle = conn.execute(
        "SELECT COALESCE(MAX(gen),0) FROM merkle"
    ).fetchone()[0]
    gen = max(gen_actual, last_merkle) + 1

    logic_generated, _ = logic_axioms_phase(conn, gen)

    items, obs = ingest(conn, g)
    delta_candidates = [delta_store_mod.DeltaRecord.from_item(it) for it in items]
    if items:
        vecs, _ = embed([it["text"] for it in items])
    else:
        vecs = np.zeros((0, DIM), dtype=np.float32)
    centroids = load_centroids(conn)

    existing_ids = {r["id"] for r in conn.execute("SELECT id FROM axioms")}
    existing_ep = {r["id"] for r in conn.execute("SELECT id FROM episodes")}
    existing_ser = [r["text"] for r in conn.execute(
        "SELECT text FROM axioms WHERE modalidad='ser' AND (domain IS NULL OR domain != 'logic')"
    )]

    val, desc = [], []
    accepted_delta_records = []
    for index, (it, vec) in enumerate(zip(items, vecs)):
        delta = delta_candidates[index]
        delta_ok, delta_reason = delta_store_mod.validate_record(delta)
        if not delta_ok:
            desc.append((it["text"], it.get("source", ""), None, 0.0, f"delta:{delta_reason}"))
            continue
        aid = hashlib.sha1(it["text"].encode()).hexdigest()[:16]
        if aid in existing_ids or aid in existing_ep:
            desc.append((it["text"], it["source"], None, 0.0, "exists"))
            continue
        ax = classify(vec, centroids)
        ax["text"] = it["text"]
        ax["source"] = it["source"]
        ax["source_url"] = it.get("source_url", "")
        ax["id"] = aid

        if BIO_NOISE_RE.search(it["text"]):
            desc.append((it["text"], it["source"], ax["chakra"], ax["coherencia"], "bio_noise"))
            continue
        if is_duplicate(conn, vec):
            desc.append((it["text"], it["source"], ax["chakra"], ax["coherencia"], "duplicate"))
            continue
        ok, motivo = gate(ax, g)
        if not ok:
            desc.append((it["text"], it["source"], ax["chakra"], ax["coherencia"], motivo))
            continue
        ok_sb, sb_motivo = sandbox(ax, existing_ser)
        if not ok_sb:
            desc.append((it["text"], it["source"], ax["chakra"], ax["coherencia"], f"sandbox:{sb_motivo}"))
            continue
        val.append((it, ax, vec, delta))

    for it, ax, vec, delta in val:
        conn.execute(
            "INSERT OR REPLACE INTO axioms"
            "(id,text,chakra,hz,eje,modalidad,coherencia,gen,ts,domain,source,"
            "canonical_id,content_hash,delta_version,source_url,proof) "
            "VALUES(?,?,?,?,?,?,?,?,?,'semantic',?,?,?,?,?,?)",
            (
                ax["id"], it["text"], ax["chakra"], ax["hz"], ax["eje"],
                ax["modalidad"], ax["coherencia"], gen, int(time.time()),
                it.get("source_url", ""), delta.canonical_id, delta.content_hash,
                delta.version, it.get("source_url", ""),
                delta_store_mod.canonical_json(delta.proof),
            ),
        )
        conn.execute(
            "INSERT INTO vectors(embedding,ref_type,ref_id,chakra) VALUES(?,?,?,?)",
            (vec.tobytes(), "axiom", ax["id"], ax["chakra"]),
        )
        existing_ids.add(ax["id"])
        accepted_delta_records.append(delta)
        if ax["modalidad"] == "ser":
            existing_ser.append(it["text"])

    delta_store_mod.sync_records(conn, accepted_delta_records)

    for text, source, chakra, coh, motivo in desc:
        aid = hashlib.sha1(text.encode()).hexdigest()[:16]
        conn.execute(
            "INSERT OR REPLACE INTO episodes(id,text,source,chakra,coherencia,consumed,ts) "
            "VALUES(?,?,?,?,?,0,?)",
            (aid, text, source, chakra or "ajna", float(coh or 0.0), int(time.time())),
        )
        if motivo != "exists":
            v_ep, _ = embed([text])
            conn.execute(
                "INSERT INTO vectors(embedding,ref_type,ref_id,chakra) VALUES(?,?,?,?)",
                (v_ep[0].tobytes(), "episode", aid, chakra or "ajna"),
            )
            existing_ep.add(aid)
    conn.commit()

    reflection_result = None
    if REFLECTION_BATCH:
        try:
            reflection_result = reflection_mod.reflection_phase(
                conn, gen, REFLECTION_BATCH
            )
        except Exception as exc:
            reflection_result = {
                "accepted": False,
                "rolled_back": True,
                "error": f"{type(exc).__name__}: {exc}",
            }
            print(f"[reflection] warn: {exc}")
        conn.commit()

    dreamed = []
    if os.environ.get("QUETTA_ENABLE_DREAM", "0") == "1":
        dreamed = dream_mod.dream_cycle(
            conn, centroids, g, gate, sandbox, existing_ser, existing_ids
        )
    for ax, vec_bytes in dreamed:
        conn.execute(
            "INSERT OR REPLACE INTO axioms"
            "(id,text,chakra,hz,eje,modalidad,coherencia,gen,ts,domain,source) "
            "VALUES(?,?,?,?,?,?,?,?,?,'semantic',?)",
            (
                ax["id"], ax["text"], ax["chakra"], ax["hz"], ax["eje"],
                ax["modalidad"], ax["coherencia"], gen, int(time.time()),
                ax.get("source_url", ""),
            ),
        )
        conn.execute(
            "INSERT INTO vectors(embedding,ref_type,ref_id,chakra) VALUES(?,?,?,?)",
            (vec_bytes, "axiom", ax["id"], ax["chakra"]),
        )
    conn.commit()

    fitness = (len(val) + len(dreamed)) / max(1, len(items))
    if os.environ.get("QUETTA_ENABLE_EVOLUTION", "0") == "1":
        g = evolve_genome(conn, g, fitness)

    cid = state_hash(conn)[:32]
    parent = conn.execute("SELECT cid FROM merkle ORDER BY gen DESC LIMIT 1").fetchone()
    gen = append_merkle(conn, cid, parent["cid"] if parent else None, gen=gen)
    publish_ipfs(conn, gen, cid)

    print(
        f"[pulse] backend={backend} gen={gen} logic={logic_generated} "
        f"val={len(val)} dream={len(dreamed)} desc={len(desc)} "
        f"fitness={fitness:.2f} observer={len(obs)} "
        f"reflection={reflection_result.get('accepted') if reflection_result else 'disabled'}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(pulse())
