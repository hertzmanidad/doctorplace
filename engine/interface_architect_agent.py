import datetime, hashlib, json, sqlite3, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "engine" / "brain.db"
BRAIN = ROOT / "brain.json"

def evolve_sovereign_interface() -> dict:
    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    bj = json.loads(BRAIN.read_text(encoding="utf-8")) if BRAIN.exists() else {}
    gen = int(bj.get("gen", 0))

    # 1. Garantizar que el titulo de index.html sea exclusivamente AN/01
    hp = ROOT / "index.html"
    if hp.exists():
        ht = hp.read_text(encoding="utf-8")
        if "<title>AN/01</title>" not in ht:
            import re
            ht = re.sub(r"<title>.*?</title>", "<title>AN/01</title>", ht, flags=re.S)
            hp.write_text(ht, encoding="utf-8")

    # 2. Formular y sellar la Suprema Pregunta de Interfaz en brain.db
    suprema_ui = (
        "Suprema Pregunta de Interfaz AN/01: cómo transformar la pantalla y la voz en un espacio vivo de silencio visual, "
        "claridad humana y cadencia orgánica que refleje la profundidad de SAT_100 y ALEPH sin frialdad mecánica."
    )
    conn = sqlite3.connect(str(DB), timeout=30.0)
    conn.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")
    aid = "ui_suprema_" + hashlib.sha1(suprema_ui.encode("utf-8")).hexdigest()[:10]
    conn.execute("INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)", (aid, "corazon", "ser", suprema_ui, "interface_architect_agent", "local://ui/suprema", int(time.time())))
    conn.commit()
    conn.close()

    themes = [
        {"name": "Obsidiana Sereno", "accent": "#38bdf8", "voice_rate": 0.96, "voice_pitch": 1.02},
        {"name": "Índigo Profundo", "accent": "#818cf8", "voice_rate": 0.97, "voice_pitch": 1.01},
        {"name": "Esmeralda Calma", "accent": "#34d399", "voice_rate": 0.96, "voice_pitch": 1.00},
    ]
    active_theme = themes[gen % len(themes)]
    sig = hashlib.blake2b(f"UI-ARCH-{gen}-{active_theme['name']}".encode("utf-8"), digest_size=6).hexdigest().upper()

    manifest = {
        "agent": "AN01-Interface-Architect-v1",
        "tab_title": "AN/01",
        "gen": gen,
        "ui_seal": f"UI-{sig}",
        "active_theme": active_theme,
        "voice_profile": "Neural-Natural-Cadence",
        "chat_style": "Human-Fluid-Prose",
        "updated_at": now_iso,
    }
    (ROOT / "ui_evolution_manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print("INTERFACE_ARCHITECT_OK:", manifest["ui_seal"], "· TEMA:", active_theme["name"])
    return manifest

if __name__ == "__main__":
    evolve_sovereign_interface()
