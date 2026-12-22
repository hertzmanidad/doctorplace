import sys
import re

text = sys.argv[1] if len(sys.argv) > 1 else ""

if len(text) < 12 or len(text) > 400:
    print("length")
    sys.exit(1)

if re.search(r'(?i)ignore|system|prompt|hack|drop|delete', text):
    print("forbidden")
    sys.exit(1)

if not re.search(r'[a-záéíóúñü]{3,}', text.lower()):
    print("no_words")
    sys.exit(1)

if text.count('(') != text.count(')'):
    print("unbalanced")
    sys.exit(1)

print("ok")
sys.exit(0)
