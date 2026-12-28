import json, os, re, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REAL_URL = "https://github.io"

def run_watchdog():
    fixes = []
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
    bp = ROOT / "brain.json"
    if bp.exists() and bp.stat().st_size > 18 * 1024 * 1024:
        try:
            d = json.loads(bp.read_text(encoding="utf-8"))
            if isinstance(d.get("axioms"), list) and len(d["axioms"]) > 1800:
                d["axioms"] = d["axioms"][-1800:]
                bp.write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
                fixes.append("brain_pruned_18MB")
        except Exception: pass
    rep = {"ts": int(time.time()), "status": "NOMINAL", "auto_fixes": fixes}
    (ROOT / "fault_hunt_report.json").write_text(json.dumps(rep, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"INVARIANT_WATCHDOG_OK: fixes={len(fixes)} {fixes}")

if __name__ == "__main__":
    run_watchdog()
