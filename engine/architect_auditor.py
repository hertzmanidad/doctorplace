import json, py_compile, re, shutil, subprocess, time
from pathlib import Path

def heal_js_strings(jf: Path):
    lines = jf.read_text(encoding="utf-8", errors="replace").splitlines()
    merged, buf, in_str = [], "", False
    for ln in lines:
        dq = len(re.findall(r'(?<!\\)"', ln))
        if not in_str:
            if dq % 2 == 1:
                in_str, buf = True, ln
            else:
                merged.append(ln)
        else:
            buf += "\\n" + ln
            if dq % 2 == 1:
                in_str = False
                merged.append(buf)
                buf = ""
    if buf:
        merged.append(buf)
    jf.write_text("\n".join(merged) + "\n", encoding="utf-8")

def audit_architecture():
    js_files = sorted(Path(".").glob("*.js"))
    py_files = sorted(Path("engine").glob("*.py"))
    issues, healed = [], []
    node_bin = shutil.which("node")

    for jf in js_files:
        if node_bin:
            res = subprocess.run([node_bin, "--check", str(jf)], capture_output=True, text=True)
            if res.returncode != 0:
                heal_js_strings(jf)
                res2 = subprocess.run([node_bin, "--check", str(jf)], capture_output=True, text=True)
                if res2.returncode == 0:
                    healed.append(jf.name)
                else:
                    issues.append(f"JS SyntaxError en {jf.name}: {res2.stderr.strip()[:120]}")

    for pf in py_files:
        try:
            py_compile.compile(str(pf), doraise=True)
        except Exception as e:
            issues.append(f"PY SyntaxError en {pf.name}: {e}")

    report = {
        "ts": int(time.time()),
        "architect_seal": "AN/01 ? GRAN ARQUITECTO AUTO-SANADOR",
        "status": "NOMINAL_100" if not issues else "ALERT",
        "auto_healed_js": healed,
        "issues": issues
    }
    Path("architect_integrity.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    return report

if __name__ == "__main__":
    print(json.dumps(audit_architecture(), ensure_ascii=False))
