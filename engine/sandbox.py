import sys
import json
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent

def run_sub(script, payload):
    try:
        r = subprocess.run(
            [sys.executable, str(HERE / script)],
            input=json.dumps(payload),
            capture_output=True, text=True, timeout=2,
        )
        if r.returncode != 0:
            return False, (r.stdout or r.stderr or script).strip()
        return True, "ok"
    except Exception as e:
        return False, str(e)

def main():
    try:
        data = json.loads(sys.stdin.read() or "{}")
    except Exception:
        print("invalid_input")
        return 1

    text = (data.get("text") or "").strip()
    words = text.split()

    if len(text) < 5 or len(text) > 1000:
        print("length")
        return 1

    if len(words) < 2:
        print("too_few_words")
        return 1

    if re.search(r'(?i)\b(ignore|prompt|hack|drop|delete|system)\b', text):
        print("forbidden")
        return 1

    if not re.search(r'[a-záéíóúñü]{3,}', text.lower()):
        print("no_words")
        return 1

    if re.search(r'(?i)\b(de|la|el|en|con|por|para|y|o|que|un|una)$', text.strip()):
        print("truncated")
        return 1

    if re.search(r'\b\d{3,4}\b', text):
        print("date_or_number")
        return 1

    ok, msg = run_sub("prueba_logica.py", data)
    if not ok:
        print(f"logica:{msg}")
        return 1

    ok, msg = run_sub("prueba_resonante.py", data)
    if not ok:
        print(f"resonante:{msg}")
        return 1

    print("ok")
    return 0

if __name__ == "__main__":
    sys.exit(main())
