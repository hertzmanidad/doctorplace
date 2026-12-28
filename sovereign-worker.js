self.onmessage = async (e) => {
  const { axioms } = e.data || {};
  if (!Array.isArray(axioms) || axioms.length < 2) return;
  const stop = new Set(["para","como","sobre","entre","desde","hasta","donde","cuando","porque","esta","este","the","and","with","from","that","this"]);
  const kw = (t) => new Set(String(t||"").toLowerCase().replace(/[^a-záéíóúñü0-9\s]/gi," ").split(/\s+/).filter(w => w.length >= 5 && !stop.has(w)));

  const buildTransitions = (txt) => {
    const words = String(txt||"").replace(/\[[^\]]+\]/g,"").split(/\s+/).filter(Boolean);
    const pairs = [];
    for (let i = 0; i < words.length - 2; i++) {
      pairs.push([words[i].toLowerCase() + " " + words[i+1].toLowerCase(), words[i+2]]);
    }
    return pairs;
  };

  for (let attempt = 0; attempt < 40; attempt++) {
    const a1 = axioms[Math.floor(Math.random() * axioms.length)];
    const a2 = axioms[Math.floor(Math.random() * axioms.length)];
    if (!a1 || !a2 || a1.chakra === a2.chakra) continue;
    const shared = [...kw(a1.text)].filter(w => kw(a2.text).has(w));
    if (!shared.length) continue;
    const bridge = shared[0];
    const s1 = String(a1.text).replace(/^[^:]{3,30}:\s*/, "").trim().replace(/\.$/, "");
    const s2 = String(a2.text).replace(/^[^:]{3,30}:\s*/, "").trim().replace(/\.$/, "");
    const text = `Pulso infinito (${bridge}): ${s1}; lo cual resuena con ${s2.charAt(0).toLowerCase() + s2.slice(1)}.`;
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    const sig = Array.from(new Uint8Array(buf)).slice(0, 4).map(b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
    self.postMessage({
      ok: true,
      axiom: { id: "inf_" + sig, chakra: a1.chakra, modalidad: a1.modalidad || "estar", text, source: "salvavidas_infinite_pulse" },
      transitions: buildTransitions(text)
    });
    return;
  }
};
