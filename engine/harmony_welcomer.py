import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent

def verify_welcome():
    idx = ROOT / "index.html"
    if not idx.exists():
        print("HARMONY_GUARDIAN_WARN: index.html no encontrado")
        return
    html = idx.read_text(encoding="utf-8")
    vital_ids = ["chat-header", "messages", "input-row", "ta", "send-btn"]
    ok = all(vid in html for vid in vital_ids)
    status = "100% OPERATIVO" if ok else "REVISION REQUERIDA"
    print(f"HARMONY_GUARDIAN_OK: Nodos vitales de interfaz {status}")

if __name__ == "__main__":
    verify_welcome()
