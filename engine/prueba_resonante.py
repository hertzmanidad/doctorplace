import sys
import json

SER_CHAKRAS = {"plexo", "corazon", "garganta", "ajna", "corona"}

def main():
    try:
        data = json.loads(sys.stdin.read() or "{}")
    except Exception:
        print("invalid_json")
        return 1

    modalidad = (data.get("modalidad") or "").strip()
    chakra = (data.get("chakra") or "").strip()
    coherencia = float(data.get("coherencia") or 0.0)
    sims = data.get("sims") or {}

    if modalidad not in {"ser", "parecer"}:
        print("modalidad_no_axioma")
        return 1

    if modalidad == "ser" and chakra not in SER_CHAKRAS:
        print("chakra_incompatible_ser")
        return 1

    if coherencia <= 0:
        print("coherencia_no_positiva")
        return 1

    vals = sorted([float(v) for v in sims.values()], reverse=True)
    if len(vals) >= 2:
        margin = vals[0] - vals[1]
        if margin < 0.0015:
            print("clasificacion_ambigua")
            return 1

    print("ok")
    return 0

if __name__ == "__main__":
    sys.exit(main())
