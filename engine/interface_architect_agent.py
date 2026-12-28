import json, hashlib, sqlite3, pathlib, re
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent

def evolve_sovereign_interface():
    hp = ROOT / "index.html"
    checks = []
    if hp.exists():
        html = hp.read_text(encoding="utf-8")
        scripts = re.findall(r'<script[^>]+src=["\']([^"\'?]+)', html)
        missing = [s for s in scripts if not s.startswith("http") and not (ROOT / s).exists()]
        csp_ok = ("media-src" in html) and ("img-src" in html) and (html.count("img-src") == 1)
        checks.append(("index.html", True))
        checks.append(("scripts_linked", len(missing) == 0))
        checks.append(("csp_integrity", csp_ok))
        h = hashlib.sha256(hp.read_bytes()).hexdigest()[:12].upper()
    else:
        checks.append(("index.html", False))
        h = "000000000000"

    passed = sum(1 for _, ok in checks if ok)
    health_pct = round((passed / len(checks)) * 100, 1)
    seal = f"UI-{h}"

    manifest = {
        "ui_seal": seal,
        "role": "ARCHITECTURE_GUARDIAN",
        "health": f"{health_pct}%",
        "checks": dict(checks),
        "updated_utc": datetime.now(timezone.utc).isoformat()
    }
    (ROOT / "ui_evolution_manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

    db = ROOT / "engine" / "brain.db"
    if db.exists():
        try:
            conn = sqlite3.connect(str(db))
            cols = [r[1] for r in conn.execute("PRAGMA table_info(axioms)").fetchall()]
            if len(cols) >= 4:
                conn.execute(
                    f"INSERT OR IGNORE INTO axioms({cols[0]}, {cols[1]}, {cols[2]}, {cols[3]}) VALUES (?, ?, ?, ?)",
                    (seal, "AJNA", "SER", f"Guardian de Arquitectura verificado al {health_pct}%.")
                )
            conn.commit()
            conn.close()
        except Exception:
            pass

    print(f"INTERFACE_GUARDIAN_OK: {seal} · SALUD ARQUITECTURA: {health_pct}%")
    return manifest

if __name__ == "__main__":
    evolve_sovereign_interface()
