<<<<<<< HEAD
﻿import json, os, re, time
BRAIN = "brain.json"
RULES = "dialog_rules.json"
def heal_brain():
    if not os.path.exists(BRAIN): return 0
    try:
        data = json.load(open(BRAIN, encoding="utf-8"))
        if isinstance(data, list):
            clean = [x for x in data if isinstance(x, dict) and len(str(x.get("text","")).strip()) >= 24 and re.search(r"[.!?]$", str(x.get("text","")).strip())]
            if len(clean) != len(data): json.dump(clean, open(BRAIN, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
            return len(data) - len(clean)
    except Exception: pass
    return 0
def evolve_rules():
    base = {"updated_at": int(time.time()), "version": "2.0-adaptive", "profiles": [
        {"id": "skeptic", "pattern": "no sirve|no funciona|dudo|mentira|imposible|demuestra", "reply": "Buen punto cr\u00edtico. Pong\u00e1moslo a prueba con hechos verificables sobre {subject}: \u00bfqu\u00e9 evidencia concreta necesitar\u00edas ver primero?"},
        {"id": "overwhelmed", "pattern": "mucho texto|demasiado|me pierdo|resumelo|al grano|corto", "reply": "Al grano sobre {subject}: 1) Define el objetivo en una frase. 2) Haz la prueba m\u00ednima hoy. 3) Mide el resultado real."},
        {"id": "philosophical", "pattern": "sentido|conciencia|verdad|existencia|proposito|esencia", "reply": "En el plano esencial de {subject}, la forma sigue a la intenci\u00f3n: primero aclaramos qu\u00e9 valor humano real aporta y luego dise\u00f1amos su estructura."},
        {"id": "stuck", "pattern": "bloqueado|no se por donde|atascado|ayudame|perdido", "reply": "Desbloqueemos {subject} en 60 segundos: elige solo una micro-acci\u00f3n de 5 minutos que puedas completar ahora mismo sin depender de nadie."}
    ]}
    json.dump(base, open(RULES, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
if __name__ == "__main__":
    healed = heal_brain()
    evolve_rules()
    print(f"DIALOG_SELF_TUNER_OK: healed={healed} rules={RULES}")
=======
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
>>>>>>> d33da0a (fix(json): restore empty json and sync live dialog bridge)
