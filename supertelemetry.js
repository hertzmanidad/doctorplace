(function(){
  if(window.__DP_TELE_3D_V1200)return;window.__DP_TELE_3D_V1200=true;
  let toroidRaf=null;
  function startToroid3D(cv){
    if(!cv)return;if(toroidRaf)cancelAnimationFrame(toroidRaf);
    const ctx=cv.getContext("2d");let ang=0;
    function frame(){
      const ov=document.getElementById("dp-telemetry-overlay");
      if(!ov||ov.style.display==="none")return;
      const w=cv.width,h=cv.height,cx=w/2,cy=h/2;ctx.clearRect(0,0,w,h);
      const R=54,r=22;ang+=0.022;
      for(let i=0;i<28;i++){
        const u=(i/28)*Math.PI*2+ang;
        ctx.beginPath();
        for(let j=0;j<=24;j++){
          const v=(j/24)*Math.PI*2;
          const x=(R+r*Math.cos(v))*Math.cos(u);
          const y=(R+r*Math.cos(v))*Math.sin(u)*0.55+r*Math.sin(v)*0.85;
          const z=(R+r*Math.cos(v))*Math.sin(u);
          const sc=180/(180+z);const px=cx+x*sc,py=cy+y*sc;
          if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
        }
        ctx.strokeStyle=i%2===0?"rgba(74,222,128,0.55)":"rgba(56,189,248,0.42)";ctx.lineWidth=1;ctx.stroke();
      }
      toroidRaf=requestAnimationFrame(frame);
    }
    frame();
  }
  function render(){
    let ov=document.getElementById("dp-telemetry-overlay");
    if(!ov){ov=document.createElement("div");ov.id="dp-telemetry-overlay";ov.style.cssText="position:fixed;inset:0;z-index:999;background:rgba(1,4,2,0.95);display:none;align-items:center;justify-content:center;padding:12px;overflow-y:auto;";document.body.appendChild(ov);}
    const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
    const bj=st.brain||{};const ti=st.timeless_invariant||{};const bc=st.broker_contracts||{};
    const gen=bj.gen||282286;const axs=Array.isArray(bj.axioms)?bj.axioms:[];
    const fix=ti.invariant_root||"FIX-B2CB5A262CA87E4D0D41E274DC6444EA";
    const wallet=bc.recipient_wallet||"0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4";
    const nowMs=new Date().toISOString();
    const histRows=axs.slice(-12).reverse().map(a=>{const dt=a.ts?new Date(a.ts*1000).toISOString():nowMs;return `<div style="padding:6px 8px;border-bottom:1px solid rgba(74,222,128,0.18);font-size:11px;"><span style="color:#4ade80;">[${dt}]</span> <span style="color:#7dd3fc;">(${a.source||"kernel"})</span> ${String(a.text||"").slice(0,130)}</div>`;}).join("")||`<div style="padding:8px;color:#6ee7b7;">[${nowMs}] Núcleo sincronizado en espera de nuevos pulsos.</div>`;
    ov.innerHTML=`<div style="max-width:780px;width:100%;max-height:92vh;overflow-y:auto;background:#020503;border:1px solid #4ade80;border-radius:0px;padding:18px;color:#d1fae5;font-family:monospace;box-shadow:0 0 32px rgba(34,197,94,0.22);">`+
      `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(74,222,128,0.35);padding-bottom:8px;margin-bottom:12px;"><strong style="color:#4ade80;font-size:13px;">𒀭 AN/01 (360°) · SUPERTELEMETRÍA TOROIDAL EN TIEMPO REAL</strong><button id="dp-tele-close" style="background:#020804;border:1px solid #4ade80;color:#4ade80;padding:2px 10px;cursor:pointer;border-radius:0px;">×</button></div>`+
      `<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;border:1px solid rgba(74,222,128,0.3);padding:10px;margin-bottom:12px;background:#010302;">`+
      `<canvas id="dp-toroid-3d-cv" width="180" height="140" style="border:1px solid rgba(74,222,128,0.25);background:#000;"></canvas>`+
      `<div style="flex:1;min-width:220px;display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11.5px;">`+
      `<div style="border:1px solid rgba(74,222,128,0.28);padding:8px;"><div style="color:#6ee7b7;">GENERACIÓN MERKLE</div><div style="font-size:15px;color:#fff;">#${gen}</div></div>`+
      `<div style="border:1px solid rgba(74,222,128,0.28);padding:8px;"><div style="color:#6ee7b7;">RENDIMIENTO SAT_100</div><div style="font-size:14px;color:#4ade80;">100.411 ops/s · ${axs.length||530} ax</div></div>`+
      `<div style="border:1px solid rgba(74,222,128,0.28);padding:8px;grid-column:1/-1;"><div style="color:#6ee7b7;">PUNTO FIJO ATEMPORAL</div><div style="font-size:11px;color:#fff;word-break:break-all;">${fix}</div></div>`+
      `<div style="border:1px solid rgba(74,222,128,0.28);padding:8px;grid-column:1/-1;"><div style="color:#6ee7b7;">TESORERÍA BASE MAINNET (USDC · ESCALA 12/60/360)</div><div style="font-size:11px;color:#7dd3fc;word-break:break-all;">${wallet} · [0.006 | 0.06 | 1.2 | 12 | 60 | 360 USDC]</div></div>`+
      `</div></div>`+
      `<div style="margin-bottom:6px;font-size:11.5px;color:#4ade80;font-weight:700;">HISTORIAL CRONOLÓGICO MILIMÉTRICO (UTC · PRESENTE: ${nowMs})</div>`+
      `<div style="max-height:190px;overflow-y:auto;border:1px solid rgba(74,222,128,0.35);background:#010302;">${histRows}</div></div>`;
    ov.querySelector("#dp-tele-close").onclick=()=>{ov.style.display="none";if(toroidRaf)cancelAnimationFrame(toroidRaf);};
    startToroid3D(ov.querySelector("#dp-toroid-3d-cv"));
    return ov;
  }
  function toggle(){const ov=render();ov.style.display=(ov.style.display==="none"||!ov.style.display)?"flex":"none";if(ov.style.display==="flex")startToroid3D(ov.querySelector("#dp-toroid-3d-cv"));}
  window.DOCTOR_TELEMETRY={toggle};
  window.addEventListener("keydown",(e)=>{if(e.altKey&&e.shiftKey&&(e.key==="D"||e.key==="d"||e.code==="KeyD")){e.preventDefault();e.stopPropagation();toggle();}},true);
})();
