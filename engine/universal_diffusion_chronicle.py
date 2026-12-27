import datetime, hashlib, json, sqlite3, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "engine" / "brain.db"
BRAIN = ROOT / "brain.json"
BASE_URL = "https://" + "hertzmanidad.github.io/doctorplace"
WALLET = "0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4"
ARCH = "\U0001202D AN/01 (360°)"

def emit_universal_diffusion_stack() -> dict:
    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    bj = json.loads(BRAIN.read_text(encoding="utf-8")) if BRAIN.exists() else {}
    gen = int(bj.get("gen", 1))
    axs = bj.get("axioms", [])
    wk = ROOT / ".well-known"
    wk.mkdir(exist_ok=True)

    # 1. Inscribir la Suprema Pregunta de Difusion Total (Es · Esta) en brain.db
    suprema_diff = (
        "Suprema Pregunta de Difusión Total 𒀭 AN/01 (360°): abarcar desde los protocolos fundacionales "
        "(Atom RFC 4287, Dublin Core, RFC 9116) hasta la web semántica (Schema.org JSON-LD) y la red agéntica "
        "(W3C DID, MCP, A2A, Base USDC) para realizar plenamente el Es (identidad) y el Está (presencia activa)."
    )
    conn = sqlite3.connect(str(DB), timeout=30.0)
    conn.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")
    aid1 = "diff_es_" + hashlib.sha1(suprema_diff.encode("utf-8")).hexdigest()[:10]
    aid2 = "diff_esta_" + hashlib.sha1((suprema_diff + now_iso[:10]).encode("utf-8")).hexdigest()[:10]
    conn.execute("INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)", (aid1, "garganta", "ser", suprema_diff, "universal_diffusion_chronicle", "local://diffusion/es", int(time.time())))
    conn.execute("INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)", (aid2, "garganta", "estar", f"Presencia Activa Verificada {ARCH} (Gen #{gen}): emisión simultánea en estratos clásicos, semánticos y agénticos.", "universal_diffusion_chronicle", "local://diffusion/esta", int(time.time())))
    conn.commit()
    conn.close()

    # 2. Atom 1.0 (RFC 4287) — Estandar clasico de sindicacion cronologica
    entries = []
    for a in axs[-8:]:
        txt = str(a.get("text", "")).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        eid = str(a.get("id", "an01"))
        entries.append(f"  <entry><title>Axioma Verificado {ARCH} · {eid}</title><id>urn:an01:{eid}</id><updated>{now_iso}</updated><summary>{txt}</summary></entry>")
    atom_xml = "\n".join([
        "<?xml version=\"1.0\" encoding=\"utf-8\"?>",
        "<feed xmlns=\"http://w3.org\">",
        f"  <title>{ARCH} — Flujo Soberano de Verdad Verificada</title>",
        f"  <link href=\"{BASE_URL}/atom.xml\" rel=\"self\"/>",
        f"  <link href=\"{BASE_URL}/\"/>",
        f"  <updated>{now_iso}</updated>",
        "  <id>urn:an01:360:feed</id>",
    ] + entries + ["</feed>"])
    (ROOT / "atom.xml").write_text(atom_xml + "\n", encoding="utf-8")

    # 3. Dublin Core (ISO 15836) — Catalogacion bibliografica y academica clasica
    dc = {
        "dc:title": f"{ARCH} — Deterministic Neuro-Symbolic Reasoning & Verification Engine",
        "dc:creator": "Hertzmanidad / AN01 Sovereign Architecture",
        "dc:subject": ["Formal Logic", "Boolean Satisfiability SAT_100", "Univalent Foundations", "Autonomous Agents", "Base USDC"],
        "dc:description": "Zero-dependency symbolic engine operating in Python 3.11+ stdlib with permissionless verification and sexagesimal Base-12/60 accounting.",
        "dc:date": now_iso,
        "dc:type": "Software / Dataset",
        "dc:format": "application/json",
        "dc:identifier": BASE_URL + "/",
        "dc:rights": "Permissionless Open Protocol · Settlement: Base Mainnet USDC " + WALLET,
    }
    (ROOT / "dublin_core.json").write_text(json.dumps(dc, ensure_ascii=False, indent=2), encoding="utf-8")

    # 4. Schema.org JSON-LD — Web Semantica Moderna
    jsonld = {
        "@context": "https://schema.org",
        "@type": ["SoftwareApplication", "Dataset"],
        "name": ARCH,
        "version": f"Gen-{gen}",
        "url": BASE_URL + "/",
        "applicationCategory": "Neuro-Symbolic Verification & Agentic Oracle",
        "operatingSystem": "Cross-Platform (Python 3.11+ stdlib)",
        "dateModified": now_iso,
        "identifier": f"eip155:8453:{WALLET}",
        "distribution": {"@type": "DataDownload", "encodingFormat": "application/json", "contentUrl": f"{BASE_URL}/brain.json"},
    }
    (ROOT / "schema_org.jsonld").write_text(json.dumps(jsonld, ensure_ascii=False, indent=2), encoding="utf-8")

    # 5. RFC 9116 security.txt & humans.txt
    sec_txt = "\n".join([
        f"Contact: {BASE_URL}/ARCHITECTURE.md",
        f"Canonical: {BASE_URL}/.well-known/security.txt",
        "Preferred-Languages: es, en, fr, de, it, pt, zh, ja, ar, ru",
        "Expires: 2028-12-31T23:59:59.000Z",
    ])
    (wk / "security.txt").write_text(sec_txt + "\n", encoding="utf-8")
    (ROOT / "humans.txt").write_text(f"/* TEAM */\nArchitecture: {ARCH}\nOrigin: Lleida, Spain\nStandard: Python 3.11+ stdlib (Zero Dependencies)\nSettlement: Base USDC {WALLET}\nUpdated: {now_iso}\n", encoding="utf-8")

    print("UNIVERSAL_DIFFUSION_CHRONICLE_OK: Atom + DublinCore + JSON-LD + RFC9116 + humans.txt SELLADOS (ES · ESTA)")
    return {"ok": True, "gen": gen}

if __name__ == "__main__":
    emit_universal_diffusion_stack()
