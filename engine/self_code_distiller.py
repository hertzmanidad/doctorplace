import os, glob, json, sqlite3, hashlib, math, re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DB_PATH = os.path.join(ROOT, "engine", "brain.db")

def embed_128(text: str):
    v = [0.0] * 128
    for tok in re.findall(r"[a-z0-9]{3,}", text.lower()):
        h = hashlib.blake2b(tok.encode("utf-8"), digest_size=16).digest()
        for i in range(128):
            v[i] += 1.0 if ((h[i >> 3] >> (i & 7)) & 1) else -1.0
    norm = math.sqrt(sum(x * x for x in v)) or 1.0
    return [x / norm for x in v]

def dot128(a, b):
    return sum(x * y for x, y in zip(a, b))

def audit_js_hygiene():
    issues = []
    for path in sorted(glob.glob(os.path.join(ROOT, "*.js"))):
        name = os.path.basename(path)
        raw = open(path, "rb").read()
        if raw.startswith(b"\xef\xbb\xbf"):
            raw = raw[3:]
            open(path, "wb").write(raw)
        txt = raw.decode("utf-8", errors="replace")
        if "\ufffd" in txt:
            issues.append(f"{name}:utf8_replacement_char")
    return issues

def distill_brain_orthogonally():
    if not os.path.exists(DB_PATH):
        return 0, 0
    conn = sqlite3.connect(DB_PATH)
    rows = conn.execute("SELECT rowid, id, text FROM axioms ORDER BY rowid ASC").fetchall()
    kept_vecs = []
    to_delete = []
    for rowid, ax_id, text in rows:
        t = str(text or "").strip()
        if len(t) < 25 or "pulso planetario" in t.lower() or "(en la imagen)" in t.lower():
            to_delete.append((rowid,))
            continue
        vec = embed_128(t)
        if any(dot128(vec, kv) > 0.88 for kv in kept_vecs):
            to_delete.append((rowid,))
            continue
        kept_vecs.append(vec)
    if to_delete:
        conn.executemany("DELETE FROM axioms WHERE rowid = ?", to_delete)
        conn.commit()
    total = conn.execute("SELECT COUNT(*) FROM axioms").fetchone()[0]
    conn.close()
    return total, len(to_delete)

if __name__ == "__main__":
    js_issues = audit_js_hygiene()
    total_ax, pruned = distill_brain_orthogonally()
    report = {
        "module": "SELF_CODE_DISTILLER_128D",
        "js_hygiene_issues": js_issues,
        "orthogonal_axioms_kept": total_ax,
        "redundant_pruned": pruned,
        "order_status": "SUPER_CLEAN_100%" if not js_issues else "NEEDS_REVIEW"
    }
    print("SELF_CODE_DISTILLER_OK:", json.dumps(report, ensure_ascii=False))