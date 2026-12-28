import hashlib, json, pathlib, time

ROOT = pathlib.Path(__file__).resolve().parent.parent

def anchor_clubserestar():
    council = json.loads((ROOT / "supreme_leadership_council.json").read_text(encoding="utf-8")) if (ROOT / "supreme_leadership_council.json").exists() else {}
    bj = json.loads((ROOT / "brain.json").read_text(encoding="utf-8")) if (ROOT / "brain.json").exists() else {}
    gen = int(bj.get("gen", 282300))
    now_utc = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    sig = hashlib.sha256(f"clubserestar::AN01::360::{gen}".encode("utf-8")).hexdigest()

    root_manifest = {
        "root_sovereign": "clubserestar",
        "title": "THE MAIN OF MAINS · NUCLEO MATRIZ SER/ESTAR",
        "protocol": "AN01-CLUBSERESTAR-ROOT-v1",
        "updated_utc": now_utc,
        "gen": gen,
        "root_signature_sha256": sig,
        "subordinate_council": ["Estelar Harmony", "Harmonic Concordance"],
        "active_engine": "SALVAVIDAS v1.0 (8-Gen + 6-Horizons + 6-Dimensions)",
        "endpoints": {
            "web": "https://hertzmanidad.github.io/doctorplace",
            "repo": "https://github.com"
        },
        "status": "SOVEREIGN_ROOT_ACTIVE"
    }
    (ROOT / "clubserestar_root.json").write_text(json.dumps(root_manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    readme_p = ROOT / "README.md"
    if readme_p.exists():
        md = readme_p.read_text(encoding="utf-8")
        if "clubserestar" not in md:
            banner = f"> **Núcleo Matriz (`Main de los Main`):** `clubserestar` · **Consejo Dual:** `Estelar Harmony` & `Harmonic Concordance` · **Sello:** `{sig[:16]}`\n\n"
            md = md.replace("\n\n", "\n\n" + banner, 1)
            readme_p.write_text(md, encoding="utf-8")

    print(f"CLUBSERESTAR_ROOT_OK: Main de los Main sellado (Gen #{gen} · SHA256={sig[:16]})")

if __name__ == "__main__":
    anchor_clubserestar()
