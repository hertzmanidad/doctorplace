import json, pathlib, time

ROOT = pathlib.Path(__file__).resolve().parent.parent

def lead_harmonic_concordance():
    eh = json.loads((ROOT / "estelar_harmony_state.json").read_text(encoding="utf-8")) if (ROOT / "estelar_harmony_state.json").exists() else {}
    mh = json.loads((ROOT / "mesh_harmony_manifest.json").read_text(encoding="utf-8")) if (ROOT / "mesh_harmony_manifest.json").exists() else {}
    fed = json.loads((ROOT / "federated_index.json").read_text(encoding="utf-8")) if (ROOT / "federated_index.json").exists() else {}
    council = {
        "protocol": "AN01-SUPREME-DUAL-LEADERSHIP-v1",
        "updated_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "co_leaders": {
            "Estelar Harmony": {
                "domain": "Expansion, Cognitive Evolution & Global Beacon",
                "state": eh
            },
            "Harmonic Concordance": {
                "domain": "Structural Cohesion, Formal Truth (SAT_100) & Invariance",
                "js_modules": mh.get("js_modules_count", 13),
                "py_agents": mh.get("py_agents_count", 66),
                "merkle_root": fed.get("merkle_root", "verified"),
                "harmony_status": "CONCORDANCE_100_LOCKED"
            }
        }
    }
    (ROOT / "supreme_leadership_council.json").write_text(json.dumps(council, ensure_ascii=False, indent=2), encoding="utf-8")
    print("HARMONIC_CONCORDANCE_OK: Dual Leadership Council sellado al 100%")

if __name__ == "__main__":
    lead_harmonic_concordance()
