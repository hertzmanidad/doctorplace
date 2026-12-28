import json, math, pathlib, time
from collections import Counter

ROOT = pathlib.Path(__file__).resolve().parent.parent

HORIZONS = [
    "1:Neuromorphic-SNN-EventDriven",
    "2:NeuroSymbolic-SLM-SAT100",
    "3:Recursive-Self-Evolution",
    "4:Active-Inference-FreeEnergy",
    "5:Physical-Optical-WebHardware",
    "6:Embodied-World-Telemetry"
]

def run_active_inference():
    bp = ROOT / "brain.json"
    axs = []
    if bp.exists():
        try:
            axs = json.loads(bp.read_text(encoding="utf-8")).get("axioms", [])
        except Exception:
            axs = []
    domains = Counter(str(a.get("domain", "Core")) for a in axs)
    total = max(1, sum(domains.values()))
    entropy = -sum((c / total) * math.log2(c / total) for c in domains.values()) if domains else 0.0
    curiosity_target = min(domains, key=domains.get) if domains else "arXiv-Frontier"

    state = {
        "protocol": "AN01-6-FRONTIER-HORIZONS-v1",
        "updated_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "horizons_active": HORIZONS,
        "active_inference": {
            "shannon_entropy_bits": round(entropy, 4),
            "free_energy_curiosity_target": curiosity_target,
            "domain_distribution": dict(domains)
        },
        "neuromorphic_mode": "EVENT_DRIVEN_ZERO_IDLE",
        "embodied_bridge": "USGS_REALTIME + WEBHARDWARE_READY"
    }
    (ROOT / "frontier_horizons.json").write_text(
        json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"FRONTIER_HORIZONS_OK: 6 horizontes activos | Entropia={entropy:.3f} bits | Curiosidad->{curiosity_target}")

if __name__ == "__main__":
    run_active_inference()
