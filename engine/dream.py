import hashlib
import numpy as np

SER_CHAKRAS = {"plexo", "corazon", "garganta", "ajna", "corona"}

def cosine(a, b):
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))

def classify_sims(vec, centroids):
    sims = {ch: cosine(vec, c["vec"]) for ch, c in centroids.items()}
    best = max(sims, key=sims.get)
    c = centroids[best]
    return best, sims, c

def dream_cycle(conn, centroids, genome, gate_fn, sandbox_fn, existing_ser, existing_ids):
    rows = conn.execute(
        "SELECT e.id, e.text, e.source, e.chakra, e.coherencia, v.embedding "
        "FROM episodes e "
        "JOIN vectors v ON v.ref_type='episode' AND v.ref_id=e.id "
        "WHERE e.consumed=0 "
        "ORDER BY e.ts DESC LIMIT 200"
    ).fetchall()

    if not rows:
        return []

    by_chakra = {}
    for r in rows:
        ch = r["chakra"] or "ajna"
        if ch not in centroids:
            ch = "ajna"
        by_chakra.setdefault(ch, []).append(r)

    min_cluster = int(genome.get("dream_min_cluster", 2))
    dream_sim = float(genome.get("dream_sim", 0.62))
    synthesized = []

    for chakra, group in by_chakra.items():
        if len(group) < min_cluster:
            continue

        vecs = np.array(
            [np.frombuffer(g["embedding"], dtype=np.float32) for g in group],
            dtype=np.float32,
        )
        norms = np.linalg.norm(vecs, axis=1, keepdims=True)
        norms = np.where(norms == 0, 1.0, norms)
        vecs = vecs / norms

        sim_matrix = vecs @ vecs.T
        n = len(group)
        best_idx = -1
        best_mean = -1.0

        for i in range(n):
            others = [sim_matrix[i, j] for j in range(n) if j != i]
            mean_sim = float(np.mean(others)) if others else 0.0
            if mean_sim > best_mean:
                best_mean = mean_sim
                best_idx = i

        if best_idx < 0 or best_mean < dream_sim:
            for g in group:
                conn.execute("UPDATE episodes SET consumed=1 WHERE id=?", (g["id"],))
            continue

        medoid = group[best_idx]
        text = medoid["text"].strip()
        aid = hashlib.sha1(text.encode()).hexdigest()[:16]

        if aid in existing_ids:
            for g in group:
                conn.execute("UPDATE episodes SET consumed=1 WHERE id=?", (g["id"],))
            continue

        vec = vecs[best_idx]
        ch_best, sims, c_info = classify_sims(vec, centroids)
        modalidad = "ser" if chakra in SER_CHAKRAS else "parecer"
        coherencia = float(sims[chakra])

        ax = {
            "id": aid,
            "text": text,
            "source": "dream",
            "chakra": chakra,
            "hz": c_info["hz"],
            "eje": c_info["eje"],
            "modalidad": modalidad,
            "coherencia": coherencia,
            "sims": sims,
        }

        ok_gate, _ = gate_fn(ax, genome)
        ok_sb = False
        if ok_gate:
            ok_sb, _ = sandbox_fn(ax, existing_ser)

        if ok_gate and ok_sb:
            synthesized.append((ax, vec.tobytes()))
            existing_ids.add(aid)
            if modalidad == "ser":
                existing_ser.append(text)

        for g in group:
            conn.execute("UPDATE episodes SET consumed=1 WHERE id=?", (g["id"],))

    conn.execute(
        "DELETE FROM vectors WHERE ref_type='episode' AND ref_id IN "
        "(SELECT id FROM episodes WHERE consumed=1)"
    )
    conn.commit()
    return synthesized
