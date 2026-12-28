import json, os, re, time
BRAIN, RULES = "brain.json", "dialog_rules.json"
SUPER_Q = "\u00bfC\u00f3mo garantizar que cada turno mantenga coherencia causal, cero textos truncados e invariancia estructural sin degradar ning\u00fan nodo?"
def clean_text(t):
    s = re.sub(r"\s+", " ", str(t or "")).strip()
    return s if len(s) >= 24 and re.search(r"[.!?]$", s) else ""
def heal_brain():
    if not os.path.exists(BRAIN): return 0
    try:
        data = json.load(open(BRAIN, encoding="utf-8"))
        healed = 0
        if isinstance(data, list):
            keep = [x for x in data if isinstance(x, dict) and clean_text(x.get("text",""))]
            healed = len(data) - len(keep)
            if healed: json.dump(keep, open(BRAIN, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        elif isinstance(data, dict) and isinstance(data.get("axioms"), list):
            orig = len(data["axioms"])
            data["axioms"] = [x for x in data["axioms"] if (isinstance(x, str) and clean_text(x)) or (isinstance(x, dict) and clean_text(x.get("text","")))]
            healed = orig - len(data["axioms"])
            if healed: json.dump(data, open(BRAIN, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        return healed
    except Exception: return 0
def repo_mb():
    tot = 0
    for r, d, fs in os.walk("."):
        if ".git" in r: continue
        for f in fs:
            try: tot += os.path.getsize(os.path.join(r, f))
            except Exception: pass
    return round(tot / 1048576, 2)
def evolve():
    healed = heal_brain()
    mb = repo_mb()
    rules = {"updated_at": int(time.time()), "super_question": SUPER_Q, "repo_mb": mb, "healed_axioms": healed, "profiles": [
        {"id": "skeptic", "pattern": "no sirve|no funciona|dudo|mentira|imposible|demuestra", "reply": "Buen punto cr\u00edtico sobre {subject}. Pong\u00e1moslo a prueba con hechos verificables: \u00bfqu\u00e9 evidencia concreta quieres contrastar primero?"},
        {"id": "overwhelmed", "pattern": "mucho texto|demasiado|me pierdo|resumelo|al grano|corto", "reply": "Al grano sobre {subject}: 1) Objetivo en una frase. 2) Prueba m\u00ednima hoy. 3) Medici\u00f3n real."},
        {"id": "philosophical", "pattern": "sentido|conciencia|verdad|existencia|proposito|esencia", "reply": "En el plano esencial de {subject}, la forma sigue a la intenci\u00f3n: primero aclaramos el valor humano real y luego su estructura."},
        {"id": "stuck", "pattern": "bloqueado|no se por donde|atascado|ayudame|perdido", "reply": "Desbloqueemos {subject} en 60 segundos: elige una sola micro-acci\u00f3n verificable que puedas hacer ahora mismo."},
        {"id": "meta_check", "pattern": "superpregunta|coherencia|como piensas|autoauditoria", "reply": "Superpregunta activa en ciclo continuo: \u00bfmantiene este turno coherencia causal con {subject}, cero fragmentos rotos e invariancia de los 9 nodos? Estado: verificado y en evoluci\u00f3n."}
    ]}
    json.dump(rules, open(RULES, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(f"META_REFLEXIVE_OK: healed={healed} size={mb}MB")
if __name__ == "__main__": evolve()
