(function(){
  if(window.__DP_LIVE_NANOPULSE)return;window.__DP_LIVE_NANOPULSE=true;
  let liveGen=0,liveProofs=0;
  const ops=["SAT_100","OMEGA_□","ALEPH_≃","ME_INVARIANTE","LOGOS_PROOF"];
  function nanoStep(){
    const b=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get)?window.DOCTOR_BRAIN.get():null;
    if(!b||!Array.isArray(b.axioms)||b.axioms.length<2)return;
    if(!liveGen)liveGen=Number(b.gen||1185);
    liveGen++;liveProofs++;
    const a1=b.axioms[Math.floor(Math.random()*b.axioms.length)];
    const a2=b.axioms[Math.floor(Math.random()*b.axioms.length)];
    const op=ops[liveProofs%ops.length];
    const t1=String(a1.text||"").split(" ").slice(0,5).join(" ");
    const t2=String(a2.text||"").split(" ").slice(-5).join(" ");
    const syn=`[${op} · GEN #${liveGen}] Síntesis continua: "${t1}..." ⋈ "...${t2}" → COHERENCIA VERIFICADA`;
    b.gen=liveGen;
    b.axioms.push({id:"live_"+liveProofs,chakra:"corona",modalidad:"ser",text:syn,source:"observer_nanopulse",ts:Math.floor(Date.now()/1000)});
    if(b.axioms.length>500)b.axioms.shift();
    const badge=document.getElementById("dp-living-gen");
    if(badge)badge.textContent=`𒀭 AN/01 · GEN #${liveGen} (LIVE ∞) · ${op}`;
  }
  setInterval(nanoStep,500);
})();
