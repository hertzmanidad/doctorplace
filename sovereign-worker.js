const INDEX = new Map(); let distilledCount = 0; let axioms = [];
function clean(s){ return String(s||"").replace(/^\[[^\]]+\]\s*/,"").replace(/[\u22c8\u21d2\u2200]|INVARIANTE|SAT_100|OMEGA|ALEPH/g,"").replace(/\s+/g," ").trim(); }
function indexText(txt){
  const c = clean(txt); if(c.length < 35) return;
  const ws = c.toLowerCase().replace(/[\u00bf?\u00a1!.,;:()"]/g," ").split(/\s+/).filter(w=>w.length>=4);
  for(const w of ws){ if(!INDEX.has(w)) INDEX.set(w, []); const arr = INDEX.get(w); if(arr.length < 12 && !arr.includes(c)) arr.push(c); }
}
self.onmessage = (e) => {
  const msg = e.data || {};
  if(msg.type === "INIT" && Array.isArray(msg.axioms)){
    axioms = msg.axioms; axioms.forEach(a => indexText(a.text));
    self.postMessage({type:"STATS", count:distilledCount, keys:INDEX.size});
  } else if(msg.type === "QUERY"){
    const ws = String(msg.q||"").toLowerCase().replace(/[\u00bf?\u00a1!.,;:()"]/g," ").split(/\s+/).filter(w=>w.length>=4);
    let best = "", bestScore = 0;
    for(const w of ws){ const hits = INDEX.get(w) || []; for(const h of hits){ let sc = 0; for(const w2 of ws) if(h.toLowerCase().includes(w2)) sc += w2.length; if(sc > bestScore){ bestScore = sc; best = h; } } }
    self.postMessage({type:"RESULT", id:msg.id, answer:bestScore>=5?best:""});
  }
};
setInterval(() => {
  if(axioms.length < 2) return;
  const a = clean(axioms[Math.floor(Math.random()*axioms.length)].text);
  const b = clean(axioms[Math.floor(Math.random()*axioms.length)].text);
  if(a.length > 30 && b.length > 30 && a !== b){
    const s1 = a.split(/(?<=[.!?])\s+/)[0] || "";
    const s2 = b.split(/(?<=[.!?])\s+/)[0] || "";
    if(s1 && s2){ indexText(`${s1} En conexi\u00f3n directa: ${s2}`); distilledCount++; }
  }
}, 50);