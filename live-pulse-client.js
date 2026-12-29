(function(){
  if(window.__DP_PURE_CONTINUUM)return;window.__DP_PURE_CONTINUUM=true;
  let liveGen=0,cycles=0;
  const ops=["SAT_100","OMEGA_\u25a1","ALEPH_\u2243","ME_INVARIANTE","LOGOS_PROOF"];
  function continuumFrame(){
    const b=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get)?window.DOCTOR_BRAIN.get():null;
    if(b&&Array.isArray(b.axioms)&&b.axioms.length>=2){
      if(!liveGen)liveGen=Number(b.gen||282302);
      liveGen++;cycles++;
      if(cycles%12===0){
        const n=b.axioms.length;
        const a1=b.axioms[(cycles*7)%n];
        const a2=b.axioms[(cycles*13+1)%n];
        const op=ops[cycles%ops.length];
        const t1=String(a1.text||"").split(" ").slice(0,5).join(" ");
        const t2=String(a2.text||"").split(" ").slice(-5).join(" ");
        b.axioms.push({id:"cont_"+liveGen,chakra:a1.chakra||"corona",modalidad:"ser",text:"["+op+" \u00b7 GEN #"+liveGen+"] \""+t1+"...\" \u22c8 \"..."+t2+"\" \u2192 INVARIANTE",source:"pure_continuum",ts:Math.floor(Date.now()/1000)});
        if(b.axioms.length>600)b.axioms.shift();
      }
      b.gen=liveGen;
      window.__AN01_LIVE_GEN=liveGen;
      const badge=document.getElementById("dp-living-gen");
      if(badge)badge.textContent="\ud832\udc2d AN/01 \u00b7 GEN #"+liveGen+" \u00b7 CONTINUUM \u221e \u00b7 ALEPH-SAT_100";
    }
    requestAnimationFrame(continuumFrame);
  }
  requestAnimationFrame(continuumFrame);
})();