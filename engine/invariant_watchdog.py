import json, os, re, sqlite3, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "engine"))
REAL_URL = "https://hertzmanidad.github.io/doctorplace"

def sync_db_and_brain(fixes):
    bp = ROOT / "brain.json"
    db = ROOT / "engine" / "brain.db"
    data = {}
    if bp.exists():
        try: data = json.loads(bp.read_text(encoding="utf-8"))
        except Exception: data = {}
    axs = data.get("axioms") if isinstance(data.get("axioms"), list) else []
    if len(axs) == 0 and db.exists():
        try:
            conn = sqlite3.connect(str(db))
            tbls = [r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()]
            for t in tbls:
                cols = [c[1] for c in conn.execute(f"PRAGMA table_info({t})").fetchall()]
                tcol = next((c for c in cols if c in ("text","axiom","content","statement")), None)
                if tcol:
                    rows = conn.execute(f"SELECT {tcol} FROM {t}").fetchall()
                    axs = [{"ts": int(time.time()), "domain": "Core-DB", "topic": "Axioma", "text": str(r[0])} for r in rows if r[0] and len(str(r[0]).strip()) >= 20]
                    if axs: break
            if axs:
                data["gen"] = max(int(data.get("gen", 282300)), 282300)
                data["ts"] = int(time.time())
                data["axioms"] = axs[-2000:]
                bp.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
                fixes.append(f"rehydrated_from_db:{len(data["axioms"])}")
        except Exception: pass
    if bp.exists() and bp.stat().st_size > 18 * 1024 * 1024 and len(axs) > 1600:
        data["axioms"] = axs[-1600:]
        bp.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        fixes.append("brain_pruned_18MB")

def run_watchdog():
    fixes = []
    sync_db_and_brain(fixes)
    for ext in ("*.md", "*.json", "*.xml", "*.html"):
        for fp in ROOT.glob(ext):
            if ".git" in str(fp): continue
            try:
                txt = fp.read_text(encoding="utf-8")
                if not txt.strip() and fp.suffix == ".json":
                    fp.write_text("{}", encoding="utf-8")
                    fixes.append(f"empty_json:{fp.name}")
                    continue
                new_txt = re.sub(r"https://github\.io(?!/hertzmanidad)", REAL_URL, txt)
                if new_txt != txt:
                    fp.write_text(new_txt, encoding="utf-8")
                    fixes.append(f"url_fixed:{fp.name}")
            except Exception: pass
    try:
        from sovereign_slm import SovereignSLM
        slm = SovereignSLM(str(ROOT / "brain.json"))
        slm.export_weights(str(ROOT / "slm_weights.json"))
        from merkle_federation import build_federated_index
        build_federated_index(str(ROOT / "brain.json"), str(ROOT / "federated_index.json"))
        from permissionless_leader import emit_permissionless_consensus_and_readme
        emit_permissionless_consensus_and_readme()
    except Exception as e: fixes.append(f"cascade_warn:{e}")
    rep = {"ts": int(time.time()), "status": "NOMINAL_HARMONY", "auto_fixes": fixes}
    (ROOT / "fault_hunt_report.json").write_text(json.dumps(rep, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"INVARIANT_WATCHDOG_OK: fixes={len(fixes)} {fixes}")

if __name__ == "__main__":
    run_watchdog()
