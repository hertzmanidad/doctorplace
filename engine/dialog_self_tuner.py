import json, os, re, time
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
