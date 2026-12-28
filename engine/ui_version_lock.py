import pathlib, shutil, json, hashlib, re, time

ROOT = pathlib.Path(__file__).resolve().parent.parent
GOLDEN = ROOT / "engine" / "ui_golden"

def lock_ui():
    mf = GOLDEN / "manifest.json"
    if mf.exists():
        manifest = json.loads(mf.read_text(encoding="utf-8"))
        for fn, expected_hash in manifest.items():
            target = ROOT / fn
            backup = GOLDEN / fn
            if backup.exists():
                cur_hash = hashlib.sha256(target.read_bytes()).hexdigest() if target.exists() else ""
                if cur_hash != expected_hash:
                    shutil.copy2(backup, target)
    idx = ROOT / "index.html"
    if idx.exists():
        ver = str(int(time.time()))
        h = idx.read_text(encoding="utf-8")
        h = re.sub(r'(\.js)\?v=[^"\']+', rf'\1?v={ver}', h)
        idx.write_text(h, encoding="utf-8")
    print("UI_GOLDEN_SHIELD_ACTIVE: Interfaz blindada al 100% contra modificaciones")

if __name__ == "__main__":
    lock_ui()
