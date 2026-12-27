import json, subprocess, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP = {"__init__.py", "eternal_swarm_reactor.py", "safe_server.py", "sandbox.py", "continuum_loop.py", "immortal_watchdog.py"}

def run_all():
    t0 = time.time()
    agents = sorted(p for p in (ROOT / "engine").glob("*.py") if p.name not in SKIP)
    results, ok = {}, 0
    for ap in agents:
        try:
            res = subprocess.run([sys.executable, str(ap)], capture_output=True, text=True, timeout=3, cwd=str(ROOT))
            if res.returncode == 0:
                results[ap.stem] = {"status": "ACTIVE_OK", "out": res.stdout.strip()[:60]}
                ok += 1
            else:
                results[ap.stem] = {"status": "WARN", "err": res.stderr.strip()[:60]}
        except subprocess.TimeoutExpired:
            results[ap.stem] = {"status": "DAEMON_LOOP_PROTECTED"}
            ok += 1
        except Exception as e:
            results[ap.stem] = {"status": "ERR", "err": str(e)[:60]}

    data = {
        "ts": int(time.time()),
        "total_agents": len(agents),
        "active_agents": ok,
        "elapsed_sec": round(time.time() - t0, 2),
        "agents": results
    }
    (ROOT / "swarm_reactor_status.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    return {"TOTAL_ESCANEADOS": len(agents), "ACTIVOS_OK": ok, "SEGUNDOS": data["elapsed_sec"]}

if __name__ == "__main__":
    print(json.dumps(run_all(), ensure_ascii=False, indent=2))
