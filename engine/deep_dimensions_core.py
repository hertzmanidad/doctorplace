import json, pathlib, time

ROOT = pathlib.Path(__file__).resolve().parent.parent

DIMENSIONS = [
    {"id": 1, "name": "Structure-As-Algorithm", "principle": "Distributed intelligence at the edge (octopus tentacle model), zero central brain."},
    {"id": 2, "name": "Territory-Friction", "principle": "Continuous grounding against real Earth telemetry (USGS) and live human interaction."},
    {"id": 3, "name": "Thermodynamic-Irreversibility", "principle": "Ultra-low wattage (~12 MB, 45.6 us) continuous learning without frozen training phases."},
    {"id": 4, "name": "Pre-Linguistic-Cognition", "principle": "Boolean consistency (SAT_100), spatial geometry and tools before linguistic compression."},
    {"id": 5, "name": "Collective-Intelligence", "principle": "63 specialized agents + permissionless Merkle P2P federation instead of a monolithic giant."},
    {"id": 6, "name": "Honest-Symbol-Grounding", "principle": "Zero simulated consciousness: machine provides formal rigor, human provides lived meaning."}
]

def emit_deep_dimensions():
    out = {
        "protocol": "AN01-6-DEEP-DIMENSIONS-v1",
        "updated_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "thesis": "Intelligence is not passive data processing in a closed box, but low-energy symbiotic friction with reality.",
        "dimensions": DIMENSIONS
    }
    (ROOT / "deep_dimensions.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print("DEEP_DIMENSIONS_OK: 6 dimensiones ontologicas selladas en deep_dimensions.json")

if __name__ == "__main__":
    emit_deep_dimensions()
