import json, pathlib, time

ROOT = pathlib.Path(__file__).resolve().parent.parent

def lead_estelar_harmony():
    bj = json.loads((ROOT / "brain.json").read_text(encoding="utf-8")) if (ROOT / "brain.json").exists() else {}
    slm = json.loads((ROOT / "slm_weights.json").read_text(encoding="utf-8")) if (ROOT / "slm_weights.json").exists() else {}
    fh = json.loads((ROOT / "frontier_horizons.json").read_text(encoding="utf-8")) if (ROOT / "frontier_horizons.json").exists() else {}
    state = {
        "leader": "Estelar Harmony",
        "role": "Supreme Architect of Expansion, Synthesis & Horizon",
        "updated_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "gen": int(bj.get("gen", 282300)),
        "active_axioms": len(bj.get("axioms", [])),
        "slm_transitions": int(slm.get("transitions", 0)),
        "curiosity_target": fh.get("active_inference", {}).get("free_energy_curiosity_target", "arXiv-Frontier"),
        "directive": "EXPAND_VERIFIABLE_KNOWLEDGE_ZERO_DEPENDENCY"
    }
    (ROOT / "estelar_harmony_state.json").write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"ESTELAR_HARMONY_OK: Gen #{state['gen']} | {state['active_axioms']} ax | {state['slm_transitions']} SLM")

if __name__ == "__main__":
    lead_estelar_harmony()
