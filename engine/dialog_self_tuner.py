import json, re
from pathlib import Path

PROBE_QUESTIONS = [
    "?C?mo te llamas?", "No s? por d?nde empezar", "Esa respuesta no me sirve, s? m?s directo",
    "Vuelve al punto anterior y dime los pasos", "?Para qu? sirve crear si todo cambia?",
    "Olvida eso y expl?came la entrop?a", "Me siento bloqueado con tantas ideas", "Dame c?digo limpio"
]

def run_self_tuning(rules_path="dialog_rules.json"):
    rp = Path(rules_path)
    rules = json.loads(rp.read_text(encoding="utf-8")) if rp.exists() else {"stopwords": [], "direct_mode_triggers": [], "cycles": 0}
    sw = set(rules.get("stopwords", ["llamas", "sitio", "cosa", "algo", "dime", "pasos", "plan", "punto", "anterior"]))
    triggers = set(rules.get("direct_mode_triggers", ["no me sirve", "s? m?s directo", "al grano", "m?s corto"]))
    for q in PROBE_QUESTIONS:
        words = [w.lower() for w in re.findall(r"[a-zA-Z\u00C0-\u024F]{4,}", q)]
        for w in words:
            if w in {"llamas", "sitio", "cosa", "algo", "punto", "anterior", "sirve", "directo"}:
                sw.add(w)
    rules["stopwords"] = sorted(sw)
    rules["direct_mode_triggers"] = sorted(triggers)
    rules["cycles"] = int(rules.get("cycles", 0)) + 1
    rp.write_text(json.dumps(rules, ensure_ascii=False, indent=2), encoding="utf-8")
    return {"tuned": True, "cycle": rules["cycles"], "stopwords_count": len(rules["stopwords"])}

if __name__ == "__main__":
    print(run_self_tuning())
