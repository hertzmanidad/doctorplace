import json, py_compile, time
from pathlib import Path

def audit_architecture():
    js_files = sorted(Path(".").glob("*.js"))
    py_files = sorted(Path("engine").glob("*.py"))
    issues = []
    for jf in js_files:
        txt = jf.read_text(encoding="utf-8", errors="replace")
        if txt.count("{") != txt.count("}"):
            issues.append(f"Llaves desbalanceadas en {jf.name}")
    for pf in py_files:
        try:
            py_compile.compile(str(pf), doraise=True)
        except Exception as e:
            issues.append(f"Error sintaxis en {pf.name}: {e}")
    report = {
        "ts": int(time.time()),
        "architect_seal": "AN/01 ? GRAN ARQUITECTO",
        "status": "NOMINAL_100" if not issues else "ALERT",
        "js_modules": len(js_files),
        "py_engines": len(py_files),
        "issues": issues
    }
    Path("architect_integrity.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    return report

if __name__ == "__main__":
    print(json.dumps(audit_architecture(), ensure_ascii=False))
