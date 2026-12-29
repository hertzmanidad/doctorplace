let axiomsPool = [];
let crystalCount = 0;
let exploredStates = 0;
let dbInstance = null;
let activeSuperQuestion = "¿Cómo replicar el razonamiento en cadena y la fluidez humana de los grandes modelos sin centros de datos mediante descomposición agéntica en 3 fases y proyección 128D?";
let attractorVec = null;

function openCrystalDB() {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open("AN01_CRYSTAL_VAULT_128D", 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains("crystals")) db.createObjectStore("crystals", { keyPath: "id" });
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
    for (let i = 0; i < w.length; i++) { h ^= w.charCodeAt(i); h = Math.imul(h, 16777619); }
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
  if (!a || !b) return 0;
  let s = 0;
  for (let i = 0; i < 128; i++) s += a[i] * b[i];
  return s;
}

const NODE_LABELS = {
  base: "174 Hz (Frecuencia Base)",
  regeneracion: "285 Hz (Regeneraci\u00f3n)",
  raiz: "396 Hz Ut (Chakra Ra\u00edz)",
  sacro: "417 Hz Re (Chakra Sacro)",
  plexo: "528 Hz Mi (Chakra Plexo Solar)",
  corazon: "639 Hz Fa (Chakra Coraz\u00f3n)",
  garganta: "741 Hz Sol (Chakra Garganta)",
  ajna: "852 Hz La (Chakra Tercer Ojo)",
  corona: "963 Hz Si (Chakra Corona)"
};

const STOP_WORDS = new Set(["para","como","sobre","entre","desde","hasta","donde","cuando","porque","esta","este","estos","estas","tambien","llamada","estudio","diversas","mediante","mismo","trata","mostrar","nueva","forma","incluir","nociones","otras","aplicacion","tecnicas","desarrollo","investigacion","jugado","papel","crucial","fundamentos","the","and","with","from","that","this","study","using","based","which","their","these","into","through","between","principal","despues","antes","durante","siempre","nunca","todas","todos","puede","pueden","siendo","traves","partir","dentro","fuera","mayor","menor","nivel","estado","punto","parte","orden","campo","vista"]);
const extractConcepts = (t) => String(t||"").replace(/^[^:]{3,35}:\s*/,"").toLowerCase().replace(/[^a-záéíóúñü\s]/gi," ").split(/\s+/).filter(w => w.length >= 7 && !STOP_WORDS.has(w));

const TEMPLATES = [
  (c1, c2, n1, n2) => `\u00bfQu\u00e9 invariante formal unifica "${c1}" en ${n1} con "${c2}" en ${n2} bajo consistencia SAT_100?`,
  (c1, c2, n1, n2) => `\u00bfC\u00f3mo emerge una estructura irreducible al proyectar "${c1}" (${n1}) sobre "${c2}" (${n2}) en 128D?`,
  (c1, c2, n1, n2) => `\u00bfQu\u00e9 ley de conservaci\u00f3n gobierna la transici\u00f3n entre "${c1}" en ${n1} y "${c2}" en ${n2} sin entrop\u00eda?`,
  (c1, c2, n1, n2) => `\u00bfDe qu\u00e9 manera la simetr\u00eda de "${c1}" (${n1}) resuelve los l\u00edmites formales de "${c2}" (${n2})?`
];

function synthesizeFrontierSuperQuestion() {
  if (axiomsPool.length < 4) return;
  for (let t = 0; t < 25; t++) {
    const a1 = axiomsPool[Math.floor(Math.random() * axiomsPool.length)];
    const a2 = axiomsPool[Math.floor(Math.random() * axiomsPool.length)];
    if (!a1 || !a2 || a1.chakra === a2.chakra) continue;
    const gap = dot128(a1.vec, a2.vec);
    if (gap < 0.05 || gap > 0.45) continue;
    const s1 = String(a1.text || "").replace(/^[^:]{3,35}:\s*/, "").trim().replace(/\.$/, "");
    const s2 = String(a2.text || "").replace(/^[^:]{3,35}:\s*/, "").trim().replace(/\.$/, "");
    if (s1.length < 30 || s2.length < 30 || s1 === s2) continue;
    const k1 = String(a1.chakra || "base").toLowerCase();
    const k2 = String(a2.chakra || "corona").toLowerCase();
    const n1 = NODE_LABELS[k1] || k1;
    const n2 = NODE_LABELS[k2] || k2;
    activeSuperQuestion = `\u00bfC\u00f3mo se unifican bajo consistencia SAT_100 "${s1.slice(0, 95)}..." [${n1}] y "${s2.slice(0, 95)}..." [${n2}]?`;
    attractorVec = embed128(activeSuperQuestion);
    self.postMessage({ type: "SUPERQUESTION_EVOLVED", question: activeSuperQuestion, bridge: `${n1} \u22c8 ${n2}`, gap: Number(gap.toFixed(3)) });
    return;
  }
}

async function mineQuantumCrystal() {
  if (axiomsPool.length < 4) return;
  exploredStates += 128;
  const a1 = axiomsPool[Math.floor(Math.random() * axiomsPool.length)];
  const a2 = axiomsPool[Math.floor(Math.random() * axiomsPool.length)];
  if (!a1 || !a2 || a1.chakra === a2.chakra) return;

  const res128 = dot128(a1.vec, a2.vec);
  if (res128 < 0.08 || res128 > 0.88) return;

  const s1 = String(a1.text).replace(/^[^:]{3,30}:\s*/, "").trim().replace(/\.$/, "");
  const s2 = String(a2.text).replace(/^[^:]{3,30}:\s*/, "").trim().replace(/\.$/, "");
  const text = `Cristal 128D (r=${res128.toFixed(3)}): ${s1}; converge con ${s2.charAt(0).toLowerCase() + s2.slice(1)}.`;

  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  const sig = Array.from(new Uint8Array(buf)).slice(0, 6).map(b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  const crystal = { id: "cry_" + sig, chakra: a1.chakra, resonance: Number(res128.toFixed(4)), text, ts: Date.now() };
  saveCrystal(crystal);
  self.postMessage({ ok: true, type: "CRYSTAL_MINED", axiom: crystal, stats: { crystals: crystalCount, explored: exploredStates } });
}

setInterval(mineQuantumCrystal, 180);
setInterval(synthesizeFrontierSuperQuestion, 6000);

self.onmessage = async (e) => {
  const d = e.data || {};
  if (d.type === "INIT" && Array.isArray(d.axioms)) {
    await openCrystalDB();
    axiomsPool = d.axioms.filter(a => a && a.text && a.text.length > 25).map(a => ({ ...a, vec: embed128(a.text) }));
    synthesizeFrontierSuperQuestion();
    await mineQuantumCrystal();
    return;
  }
  if (d.type === "SET_ATTRACTOR" && d.question) {
    activeSuperQuestion = String(d.question).trim();
    attractorVec = embed128(activeSuperQuestion);
    self.postMessage({ type: "SUPERQUESTION_EVOLVED", question: activeSuperQuestion, bridge: "SALVAVIDAS_128D", gap: 1.0 });
    await mineQuantumCrystal();
    return;
  }
  if (d.type === "MUTATE_SQ") {
    synthesizeFrontierSuperQuestion();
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
      synthesizeFrontierSuperQuestion();
    }
    await mineQuantumCrystal();
  }
};