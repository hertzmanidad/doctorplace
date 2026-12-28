import pathlib, sqlite3, json, re, math

ROOT = pathlib.Path(__file__).resolve().parent.parent
FREQS = [174.0, 285.0, 396.0, 417.0, 528.0, 639.0, 741.0, 852.0, 963.0]

def encode_holo_128(text: str) -> list:
    vec = [0.0] * 128
    for i, ch in enumerate(text):
        c = ord(ch)
        for d in range(64):
            f = FREQS[d % 9]
            phase = (c * f * 0.001745329) + (i * 0.1963495) + (d * 0.0981747)
            vec[d * 2] += math.cos(phase)
            vec[d * 2 + 1] += math.sin(phase)
    norm = math.sqrt(sum(v * v for v in vec)) or 1.0
    return [round(v / norm, 6) for v in vec]

def train_sovereign_slm():
    db_p = ROOT / "engine" / "brain.db"
    axioms = []
    if db_p.exists():
        conn = sqlite3.connect(str(db_p))
        axioms = [r[0] for r in conn.execute("SELECT text FROM axioms WHERE length(text) > 25").fetchall()]
        conn.close()

    extra_texts = []
    for jname in ["frontier_horizons.json", "agent_dialogues.json"]:
        jp = ROOT / jname
        if jp.exists():
            try:
                data = json.loads(jp.read_text(encoding="utf-8"))
                extra_texts.append(json.dumps(data, ensure_ascii=False)[:12000])
            except Exception:
                pass

    code_snips = []
    for pyf in sorted((ROOT / "engine").glob("*.py"))[:50]:
        txt = pyf.read_text(encoding="utf-8", errors="ignore")
        code_snips.extend(re.findall(r"def\s+[a-zA-Z0-9_]+\([^)]*\):", txt)[:6])

    chain_2 = {}
    chain_3 = {}
    tensor_128 = [0.0] * 128
    pat = re.compile(r"\[[^\]]+\]|\b(SAT_100|SELF-[A-Z0-9]+|OMEGA-[A-Z0-9]+|ALEPH-[A-Z0-9]+)\b")

    for idx, block in enumerate(axioms + extra_texts):
        clean = pat.sub("", str(block)).strip()
        if idx < len(axioms) and len(clean) > 20:
            v = encode_holo_128(clean)
            for k in range(128):
                tensor_128[k] += v[k]
        words = [w for w in clean.split() if len(w) > 0]
        for i in range(len(words) - 2):
            k2 = f"{words[i].lower()} {words[i+1].lower()}"
            nxt2 = words[i+2]
            l2 = chain_2.setdefault(k2, [])
            if nxt2 not in l2 and len(l2) < 8:
                l2.append(nxt2)
        for i in range(len(words) - 3):
            k3 = f"{words[i].lower()} {words[i+1].lower()} {words[i+2].lower()}"
            nxt3 = words[i+3]
            l3 = chain_3.setdefault(k3, [])
            if nxt3 not in l3 and len(l3) < 6:
                l3.append(nxt3)

    t_norm = math.sqrt(sum(v * v for v in tensor_128)) or 1.0
    tensor_128 = [round(v / t_norm, 6) for v in tensor_128]
    t2 = sum(len(v) for v in chain_2.values())
    t3 = sum(len(v) for v in chain_3.values())
    combinatorial_space = (len(chain_2) + 1) * (len(chain_3) + 1) * 128

    slm_data = {
        "engine": "SALVAVIDAS-HOLO-SLM-128D",
        "transitions": t2 + t3,
        "bigram_transitions": t2,
        "trigram_transitions": t3,
        "combinatorial_states": combinatorial_space,
        "axioms": len(axioms),
        "code_patterns": len(code_snips),
        "holo_tensor_128d": tensor_128,
        "chain": chain_2,
        "trigrams": chain_3,
        "learned_signatures": code_snips[:100]
    }
    (ROOT / "slm_weights.json").write_text(json.dumps(slm_data, ensure_ascii=False), encoding="utf-8")
    g_py = ROOT / "engine" / ".golden_code" / "sovereign_slm.py"
    if g_py.exists():
        g_py.write_text(pathlib.Path(__file__).read_text(encoding="utf-8"), encoding="utf-8")
    print(f"SALVAVIDAS_HOLO_128D_OK | Sinapsis={t2+t3} (2-ord={t2}, 3-ord={t3}) | EstadosCombinatorios={combinatorial_space:,}")
    return slm_data

if __name__ == "__main__":
    train_sovereign_slm()
