import json, random, re
from collections import defaultdict
from pathlib import Path

class SovereignSLM:
    def __init__(self, brain_path="brain.json"):
        self.brain_path = Path(brain_path)
        self.chain = defaultdict(list)
        self.axioms = []
        self.train()

    def clean(self, t):
        s = re.sub(r"\s+", " ", re.sub(r"^\[[^\]]+\]\s*", "", str(t or ""))).strip()
        return s if len(s) >= 28 and re.search(r"[.!?]$", s) else ""

    def train(self):
        if not self.brain_path.exists(): return
        data = json.loads(self.brain_path.read_text(encoding="utf-8"))
        self.axioms = [self.clean(a.get("text", "")) for a in data.get("axioms", []) if self.clean(a.get("text", ""))]
        for ax in self.axioms:
            words = ax.split()
            for i in range(len(words) - 2):
                k = f"{words[i].lower()} {words[i+1].lower()}"
                if len(self.chain[k]) < 6 and words[i+2] not in self.chain[k]:
                    self.chain[k].append(words[i+2])

    def export_weights(self, out_path="slm_weights.json"):
        compact = {k: v for k, v in list(self.chain.items())[:2500]}
        Path(out_path).write_text(json.dumps({"transitions": len(self.chain), "axioms": len(self.axioms), "chain": compact}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

if __name__ == "__main__":
    slm = SovereignSLM()
    slm.export_weights()
    print(f"AN01-SLM entrenado con {len(slm.axioms)} axiomas y {len(slm.chain)} transiciones propias -> slm_weights.json")
