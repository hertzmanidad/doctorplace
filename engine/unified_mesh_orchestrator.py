import datetime, hashlib, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "engine"))

REQUIRED_SCRIPTS = ["brain-bridge.js", "sovereign-ui.js", "supertelemetry.js", "universal-attach.js", "live-pulse-client.js"]

def unify_all_agents() -> dict:
    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    bj_path = ROOT / "brain.json"
    bj = json.loads(bj_path.read_text(encoding="utf-8")) if bj_path.exists() else {}
    gen = int(bj.get("gen", 1))

    # 1. Invocar al Gran Arquitecto y al Agente de Interfaz en secuencia cooperativa
    try:
        from grand_architect import run_grand_architect_cycle
        run_grand_architect_cycle()
    except Exception:
        pass

    from interface_architect_agent import evolve_sovereign_interface
    ui_state = evolve_sovereign_interface()

    # 2. Auditar y auto-reparar conexiones entre index.html, scripts JS y safe_server.py
    hp = ROOT / "index.html"
    srv = ROOT / "safe_server.py"
    repairs = []
    if hp.exists():
        ht = hp.read_text(encoding="utf-8")
        if "<title>AN/01</title>" not in ht:
            ht = re.sub(r"<title>.*?</title>", "<title>AN/01</title>", ht, flags=re.S)
            repairs.append("title_fixed_AN01")
        for sc in REQUIRED_SCRIPTS:
            if (ROOT / sc).exists() and sc not in ht:
                ht = ht.replace("</body>", f"<script src=\"./{sc}?v={gen}\"></script>\n</body>", 1)
                repairs.append(f"linked_{sc}")
        ht = re.sub(r"(\.js)(\?v=\d+)?([\"\x27])", rf"\1?v={gen}\3", ht)
        hp.write_text(ht, encoding="utf-8")

    # 3. Verificar que cada ruta /_... llamada desde el frontend exista en safe_server.py
    srv_txt = srv.read_text(encoding="utf-8") if srv.exists() else ""
    js_routes = set()
    for sc in REQUIRED_SCRIPTS:
        sp = ROOT / sc
        if sp.exists():
            js_routes.update(re.findall(r"[\"\\x27](/_[a-zA-Z0-9_]+)[\"\\x27]", sp.read_text(encoding="utf-8")))
    missing_routes = [r for r in sorted(js_routes) if r not in srv_txt]

    sig = hashlib.blake2b(f"UNIFIED-{gen}-{len(repairs)}-{len(missing_routes)}".encode("utf-8"), digest_size=6).hexdigest().upper()
    mesh_report = {
        "protocol": "AN01-Unified-Triad-Mesh-v1",
        "agents_linked": ["GrandArchitect", "BackendSAT100_Aleph", "PolyglotGuard", "InterfaceArchitect"],
        "gen": gen,
        "mesh_seal": f"MESH-{sig}",
        "frontend_repairs": repairs,
        "verified_api_routes": sorted(js_routes),
        "missing_api_routes": missing_routes,
        "ui_theme": ui_state.get("active_theme", {}),
        "updated_at": now_iso,
    }
    (ROOT / "unified_mesh_status.json").write_text(json.dumps(mesh_report, ensure_ascii=False, indent=2), encoding="utf-8")
    print("UNIFIED_MESH_OK:", mesh_report["mesh_seal"], "| REPARACIONES:", len(repairs), "| RUTAS API VERIFICADAS:", len(js_routes))
    return mesh_report

if __name__ == "__main__":
    unify_all_agents()
