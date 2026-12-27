import sys
import json
import re

def tokens(text):
    return set(re.findall(r'[a-záéíóúñü]{4,}', text.lower()))

def has_negation(text):
    return bool(re.search(r'\b(no|nunca|jamás|nadie|nada|sin)\b', text.lower()))

def main():
    try:
        data = json.loads(sys.stdin.read() or "{}")
    except Exception:
        print("invalid_json")
        return 1

    text = (data.get("text") or "").strip()
    modalidad = (data.get("modalidad") or "").strip()
    existing_ser = data.get("existing_ser") or []

    if text.count("(") != text.count(")"):
        print("unbalanced_parens")
        return 1

    if text.count('"') % 2 != 0:
        print("unbalanced_quotes")
        return 1

    t_tokens = tokens(text)
    if len(t_tokens) < 2:
        print("too_few_tokens")
        return 1

    if modalidad == "ser":
        neg_t = has_negation(text)
        for ex in existing_ser:
            if not isinstance(ex, str):
                continue
            e_tokens = tokens(ex)
            if not e_tokens:
                continue
            inter = len(t_tokens & e_tokens)
            union = len(t_tokens | e_tokens) or 1
            jaccard = inter / union
            if jaccard >= 0.65 and (neg_t != has_negation(ex)):
                print("contradiction")
                return 1

    print("ok")
    return 0

if __name__ == "__main__":
    sys.exit(main())
