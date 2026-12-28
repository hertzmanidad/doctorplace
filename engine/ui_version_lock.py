import pathlib, re, time

ROOT = pathlib.Path(__file__).resolve().parent.parent

def lock_ui():
    ver = str(int(time.time()))
    idx = ROOT / "index.html"
    if idx.exists():
        h = idx.read_text(encoding="utf-8")
        h = h.replace("DOCTOR PLACE · ES · ESTÁ · PARECE", "DOCTOR PLACE")
        h = h.replace("Cuando uno Es y Está, el sendero se teje al explorar...", "Welcome Hertzman\u2609s !")
        h = re.sub(r'(\.js)\?v=[^"\']+', rf'\1?v={ver}', h)
        idx.write_text(h, encoding="utf-8")
    i18 = ROOT / "i18n-holographic.js"
    if i18.exists():
        t = i18.read_text(encoding="utf-8")
        t = re.sub(r'p:"Conversa, crea, resuelve enigmas[^"]*"', 'p:"Solo tienes que Ser"', t)
        i18.write_text(t, encoding="utf-8")
    print(f"UI_VERSION_LOCK_OK: v={ver}")

if __name__ == "__main__":
    lock_ui()
