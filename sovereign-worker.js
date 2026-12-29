let axiomsPool = [];
let crystalCount = 0;
let exploredStates = 0;
let dbInstance = null;

function openCrystalDB() {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open("AN01_CRYSTAL_VAULT_128D", 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains("crystals")) {
          db.createObjectStore("crystals", { keyPath: "id" });
        }
      };
      req.onsuccess = (e) => { dbInstance = e.target.result; resolve(dbInstance); };
      req.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
}

function saveCrystal(record) {
  if (!dbInstance) return;
  try {
    const tx = dbInstance.transaction("crystals", "readwrite");
    tx.objectStore("crystals").put(record);
    crystalCount++;
  } catch {}
}

function embed128(text) {
  const v = new Float32Array(128);
  const words = String(text || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(w => w.length >= 3);
  for (const w of words) {
    let h = 2166136261;
    for (let i = 0; i < w.length; i++) {
      h ^= w.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    for (let b = 0; b < 128; b++) {
      const bit = ((h >>> (b % 32)) ^ (b * 2654435761)) & 1;
      v[b] += bit ? 1.0 : -1.0;
    }
  }
  let norm = 0;
  for (let i = 0; i < 128; i++) norm += v[i] * v[i];
  norm = Math.sqrt(norm) || 1.0;
  for (let i = 0; i < 128; i++) v[i] /= norm;
  return v;
}

function dot128(a, b) {
  let s = 0;
  for (let i = 0; i < 128; i++) s += a[i] * b[i];
  return s;
}

const stop = new Set(["para","como","sobre","entre","desde","hasta","donde","cuando","porque","esta","este","the","and","with","from","that","this"]);
const kw = (t) => new Set(String(t||"").toLowerCase().replace(/[^a-záéíóúñü0-9\s]/gi," ").split(/\s+/).filter(w => w.length >= 5 && !stop.has(w)));

async function mineQuantumCrystal() {
  if (axiomsPool.length < 4) return;
  exploredStates += 128;
  const a1 = axiomsPool[Math.floor(Math.random() * axiomsPool.length)];
  const a2 = axiomsPool[Math.floor(Math.random() * axiomsPool.length)];
  if (!a1 || !a2 || a1.chakra === a2.chakra) return;

  const res128 = dot128(a1.vec, a2.vec);
  if (res128 < 0.12 || res128 > 0.85) return;

  const shared = [...kw(a1.text)].filter(w => kw(a2.text).has(w));
  const bridge = shared.length ? shared[0] : "invariante_128d";
  const s1 = String(a1.text).replace(/^[^:]{3,30}:\s*/, "").trim().replace(/\.$/, "");
  const s2 = String(a2.text).replace(/^[^:]{3,30}:\s*/, "").trim().replace(/\.$/, "");
  const text = `Cristal 128D (${bridge} | r=${res128.toFixed(3)}): ${s1}; converge con ${s2.charAt(0).toLowerCase() + s2.slice(1)}.`;

  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  const sig = Array.from(new Uint8Array(buf)).slice(0, 6).map(b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  const crystal = { id: "cry_" + sig, chakra: a1.chakra, resonance: Number(res128.toFixed(4)), text, ts: Date.now() };
  saveCrystal(crystal);
  self.postMessage({ ok: true, type: "CRYSTAL_MINED", axiom: crystal, stats: { crystals: crystalCount, explored: exploredStates } });
}

setInterval(mineQuantumCrystal, 450);

self.onmessage = async (e) => {
  const d = e.data || {};
  if (d.type === "INIT" && Array.isArray(d.axioms)) {
    await openCrystalDB();
    axiomsPool = d.axioms.filter(a => a && a.text && a.text.length > 25).map(a => ({ ...a, vec: embed128(a.text) }));
    return;
  }
  if (d.type === "QUERY" && d.q) {
    const qv = embed128(d.q);
    let best = null, bestScore = -1;
    for (const a of axiomsPool) {
      const sc = dot128(qv, a.vec);
      if (sc > bestScore) { bestScore = sc; best = a; }
    }
    self.postMessage({ type: "RESULT", id: d.id, answer: best ? best.text : "", score: bestScore });
    return;
  }
  if (Array.isArray(d.axioms)) {
    if (!dbInstance) await openCrystalDB();
    if (axiomsPool.length === 0) {
      axiomsPool = d.axioms.filter(a => a && a.text).map(a => ({ ...a, vec: embed128(a.text) }));
    }
    await mineQuantumCrystal();
  }
};