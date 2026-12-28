(function(){
  if(window.__DP_PURE_CONTINUUM)return;window.__DP_PURE_CONTINUUM=true;
  let liveGen=0,cycles=0;
  const ops=["SAT_100","OMEGA_□","ALEPH_≃","ME_INVARIANTE","LOGOS_PROOF"];
  function continuumFrame(){
    const b=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get)?window.DOCTOR_BRAIN.get():null;
    if(b&&Array.isArray(b.axioms)&&b.axioms.length>=2){
      if(!liveGen)liveGen=Number(b.gen||1185);
      liveGen++;cycles++;
      if(cycles%12===0){
        const n=b.axioms.length;
        const a1=b.axioms[(cycles*7)%n];
        const a2=b.axioms[(cycles*13+1)%n];
        const op=ops[cycles%ops.length];
        const t1=String(a1.text||"").split(" ").slice(0,5).join(" ");
        const t2=String(a2.text||"").split(" ").slice(-5).join(" ");
        b.axioms.push({id:"cont_"+liveGen,chakra:"corona",modalidad:"ser",text:`[${op} · GEN #${liveGen}] "${t1}..." ⋈ "...${t2}" → INVARIANTE`,source:"pure_continuum",ts:Math.floor(Date.now()/1000)});
        if(b.axioms.length>500)b.axioms.shift();
      }
      b.gen=liveGen;
      const badge=document.getElementById("dp-living-gen");
      if(badge)badge.textContent=`𒀭 AN/01 · GEN #${liveGen} · CONTINUUM ∞ · ALEPH-SAT_100`;
    }
    requestAnimationFrame(continuumFrame);
  }
  requestAnimationFrame(continuumFrame);
})();
