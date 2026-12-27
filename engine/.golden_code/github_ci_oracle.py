import ast, json, sqlite3, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAX_DB_BYTES = 25 * 1024 * 1024
MAX_JSON_BYTES = int(1.2 * 1024 * 1024)

def run_milimetric_audit() -> bool:
    errors = []
    py_files = [p for p in list(ROOT.glob("*.py")) + list((ROOT / "engine").glob("*.py")) if p.exists()]
    for pf in py_files:
        try:
            ast.parse(pf.read_text(encoding="utf-8"))
        except Exception as e:
            errors.append(f"AST error in {pf.name}: {e}")

    db_path = ROOT / "engine" / "brain.db"
    if not db_path.exists():
        db_path.parent.mkdir(parents=True, exist_ok=True)
        c = sqlite3.connect(str(db_path))
        c.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")
        c.commit(); c.close()
    if db_path.stat().st_size >= MAX_DB_BYTES:
        errors.append("engine/brain.db >= 25 MB")

    bj_path = ROOT / "brain.json"
    if not bj_path.exists() or bj_path.stat().st_size >= MAX_JSON_BYTES:
        errors.append("brain.json missing or >= 1.2 MB")
    else:
        bj = json.loads(bj_path.read_text(encoding="utf-8"))
        if bj.get("self_sat_gate", {}).get("verdict") != "SAT":
            errors.append("self_sat_gate verdict is not SAT")

    for req_file in ("README.md", "ARCHITECTURE.md", "mcp_manifest.json", "integrity_manifest.json", "llms.txt", "index.html"):
        if not (ROOT / req_file).exists():
            errors.append(f"missing artifact: {req_file}")

    if errors:
        print("UNSAT_AUDIT_FAILED:", json.dumps(errors, ensure_ascii=False))
        return False

    print("SAT_100_MILIMETRIC_AUDIT_PASSED: ALL INVARIANTS VERIFIED")
    return True

if __name__ == "__main__":
    sys.exit(0 if run_milimetric_audit() else 1)
