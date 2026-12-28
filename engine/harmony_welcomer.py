import json, pathlib, re, time

ROOT = pathlib.Path(__file__).resolve().parent.parent

def harmonize_all():
    js_files = sorted(p.name for p in ROOT.glob("*.js"))
    py_files = sorted(p.name for p in (ROOT / "engine").glob("*.py"))

    idx_path = ROOT / "index.html"
    if idx_path.exists():
        html = idx_path.read_text(encoding="utf-8")
        gen_m = re.search(r"\?v=(\d+)", html)
        ver = gen_m.group(1) if gen_m else str(int(time.time()))
        for js in js_files:
            if js not in html and "</body>" in html:
                tag = f'<script src="{js}?v={ver}" defer></script>\n</body>'
                html = html.replace("</body>", tag, 1)
        idx_path.write_text(html, encoding="utf-8")

    roles = {}
    for js in js_files:
        if "bridge" in js: roles[js] = "Motor Conversacional SALVAVIDAS (8-Gen Hybrid)"
        elif "telemetry" in js: roles[js] = "Consola Toroidal 9 Nodos (Alt+Shift+D)"
        elif "sentinel" in js: roles[js] = "Guardian de Integridad y Genesis Root"
        elif "ui" in js: roles[js] = "Interfaz Soberana y Voz Formantica (Alt+Shift+V)"
        elif "workbench" in js: roles[js] = "Mesa de Trabajo Split-Canvas"
        else: roles[js] = "Modulo Simbiotico Activo"

    manifest = {
        "protocol": "AN01-HARMONY-WELCOMER-v1",
        "updated_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "engine_active": "SALVAVIDAS v1.0 (8-Gen Hybrid)",
        "js_modules_count": len(js_files),
        "py_agents_count": len(py_files),
        "js_roles": roles,
        "status": "HARMONIZED_100"
    }
    (ROOT / "mesh_harmony_manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"HARMONY_WELCOMER_OK: {len(js_files)} JS + {len(py_files)} PY armonizados (SALVAVIDAS conectado)")

if __name__ == "__main__":
    harmonize_all()
