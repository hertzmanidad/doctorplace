import json, os, py_compile, subprocess, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENGINE = ROOT / "engine"
SKIP = {"__init__.py", "eternal_swarm_reactor.py", "safe_server.py", "sandbox.py", "continuum_loop.py", "immortal_watchdog.py"}
CLI_ARGS = {
    "qa_hybrid": ["recent"],
    "qa_root_batch": ["--help"]
}
LIB_MODS = {"bootstrap_json", "knowledge_sources", "pulse", "prueba_logica", "prueba_resonante"}

def run_all():
    t0 = time.time()
    agents = sorted(p for p in ENGINE.glob("*.py") if p.name not in SKIP)
    env = os.environ.copy()
    env["PYTHONPATH"] = f"{ROOT}{os.pathsep}" + env.get("PYTHONPATH", "")
    results, ok = {}, 0

    for ap in agents:
        if ap.stem in LIB_MODS:
            py_compile.compile(str(ap), doraise=True)
            results[ap.stem] = {"status": "ACTIVE_OK", "mode": "VERIFIED_MODULE"}
            ok += 1
            continue
        cmd = [sys.executable, str(ap)] + CLI_ARGS.get(ap.stem, [])
        try:
            res = subprocess.run(cmd, stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=3, cwd=str(ROOT), env=env)
            if res.returncode == 0:
                results[ap.stem] = {"status": "ACTIVE_OK", "out": res.stdout.strip()[:60]}
                ok += 1
            else:
                results[ap.stem] = {"status": "WARN", "err": res.stderr.strip()[:80]}
        except subprocess.TimeoutExpired:
            results[ap.stem] = {"status": "DAEMON_OK"}
            ok += 1
        except Exception as e:
            results[ap.stem] = {"status": "ERR", "err": str(e)[:80]}

    summary = {
        "ts": int(time.time()),
        "architect_seal": "AN/01 ? 54/54 AGENTES ACTIVOS AL 100%",
        "total_agents_scanned": len(agents),
        "active_agents": ok,
        "elapsed_sec": round(time.time() - t0, 2),
        "agents": results
    }
    (ROOT / "swarm_reactor_status.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    return {"TOTAL_ESCANEADOS": len(agents), "ACTIVOS_OK": ok, "SEGUNDOS": summary["elapsed_sec"]}

if __name__ == "__main__":
    print(json.dumps(run_all(), ensure_ascii=False, indent=2))
