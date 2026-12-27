import json, random, re
from collections import defaultdict
from pathlib import Path

class SovereignSLM:
    """Motor de Lenguaje Soberano propio de AN/01 (360) entrenado exclusivamente con sus axiomas."""
    def __init__(self, brain_path="brain.json"):
        self.brain_path = Path(brain_path)
        self.chain = defaultdict(list)
        self.axioms = []
        self.train()

    def train(self):
        if not self.brain_path.exists():
            return
        data = json.loads(self.brain_path.read_text(encoding="utf-8"))
        self.axioms = [re.sub(r"^\[[^\]]+\]\s*", "", str(a.get("text", ""))) for a in data.get("axioms", []) if a.get("text")]
        for ax in self.axioms:
            words = ax.split()
            for i in range(len(words) - 2):
                self.chain[(words[i].lower(), words[i+1].lower())].append(words[i+2])

    def synthesize(self, query: str, history=None) -> str:
        q_words = [w.lower() for w in re.findall(r"[a-zA-Z\u00C0-\u024F]{4,}", query)]
        matched = [ax for ax in self.axioms if any(w in ax.lower() for w in q_words)]
        if matched:
            base = matched[-1]
            tokens = base.split()
            if len(tokens) >= 4:
                out = tokens[:min(18, len(tokens))]
                for _ in range(28):
                    key = (out[-2].lower(), out[-1].lower())
                    if key in self.chain:
                        out.append(random.choice(self.chain[key]))
                    else:
                        break
                return " ".join(out)
            return base
        return random.choice(self.axioms) if self.axioms else "N?cleo soberano activo."

if __name__ == "__main__":
    slm = SovereignSLM()
    print(f"AN01-SLM entrenado con {len(slm.axioms)} axiomas y {len(slm.chain)} transiciones propias.")
