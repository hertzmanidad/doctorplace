(function(){
  if(window.__DP_TELE_3D_V1500)return;window.__DP_TELE_3D_V1500=true;
  let toroidRaf=null;
  const CHAKRAS=[
    {id:"raiz",name:"1 · RAÍZ (MULADHARA)",color:"#ef4444",role:"Integridad Física & Cuota <25MB"},
    {id:"sacro",name:"2 · SACRO (SVADHISTHANA)",color:"#f97316",role:"Flujo Adaptativo & Multilingüe"},
    {id:"plexo",name:"3 · PLEXO (MANIPURA)",color:"#eab308",role:"Economía Sexagesimal 12/60/360 USDC"},
    {id:"corazon",name:"4 · CORAZÓN (ANAHATA)",color:"#22c55e",role:"Coherencia Estética & Empatía Humana"},
    {id:"garganta",name:"5 · GARGANTA (VISHUDDHA)",color:"#38bdf8",role:"Difusión Total (Atom/DID/MCP/JSON-LD)"},
    {id:"tercer_ojo",name:"6 · TERCER OJO (AJNA)",color:"#6366f1",role:"Inferencia Ondulatoria SAT_100 (ns)"},
    {id:"corona",name:"7 · CORONA (SAHASRARA)",color:"#a855f7",role:"Punto Fijo Atemporal Fix(Φ) & OMEGA"}
  ];
  function startToroid3D(cv){
    if(!cv)return;if(toroidRaf)cancelAnimationFrame(toroidRaf);
    const ctx=cv.getContext("2d");let ang=0;
    function frame(){
      const ov=document.getElementById("dp-telemetry-overlay");
      if(!ov||ov.style.display==="none")return;
      const w=cv.width,h=cv.height,cx=w/2,cy=h/2;ctx.clearRect(0,0,w,h);
      const R=56,r=22;ang+=0.02;
      for(let i=0;i<28;i++){
        const u=(i/28)*Math.PI*2+ang;
        ctx.beginPath();
        for(let j=0;j<=24;j++){
          const v=(j/24)*Math.PI*2;
          const x=(R+r*Math.cos(v))*Math.cos(u);
          const y=(R+r*Math.cos(v))*Math.sin(u)*0.55+r*Math.sin(v)*0.85;
          const z=(R+r*Math.cos(v))*Math.sin(u);
          const sc=185/(185+z);const px=cx+x*sc,py=cy+y*sc;
          if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
        }
        ctx.strokeStyle=CHAKRAS[i%CHAKRAS.length].color+"88";ctx.lineWidth=1;ctx.stroke();
      }
      toroidRaf=requestAnimationFrame(frame);
    }
    frame();
  }
  function render(){
    let ov=document.getElementById("dp-telemetry-overlay");
    if(!ov){ov=document.createElement("div");ov.id="dp-telemetry-overlay";ov.style.cssText="position:fixed;inset:0;z-index:999;background:rgba(1,3,7,0.95);display:none;align-items:center;justify-content:center;padding:12px;overflow-y:auto;";document.body.appendChild(ov);}
    const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
    const bj=st.brain||{};const ti=st.timeless_invariant||{};const bc=st.broker_contracts||{};
    const gen=bj.gen||282286;const axs=Array.isArray(bj.axioms)?bj.axioms:[];
    const fix=ti.invariant_root||"FIX-B2CB5A262CA87E4D0D41E274DC6444EA";
    const wallet=bc.recipient_wallet||"0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4";
    const nowIso=new Date().toISOString();
    const chakraHtml=CHAKRAS.map(c=>{const cnt=axs.filter(a=>String(a.chakra||"").toLowerCase().includes(c.id.split("_")[0])).length;return `<div style="border:1px solid ${c.color}55;padding:6px 8px;background:#010306;display:flex;justify-content:space-between;align-items:center;"><span style="color:${c.color};font-size:10.5px;font-weight:700;">${c.name}</span><span style="color:#94a3b8;font-size:10px;">${c.role} · <strong>${cnt}</strong></span></div>`;}).join("");
    const histRows=axs.slice(-20).reverse().map((a,idx)=>{const dt=a.ts?new Date(a.ts*1000).toISOString():nowIso;const ch=CHAKRAS.find(x=>String(a.chakra||"").toLowerCase().includes(x.id.split("_")[0]))||CHAKRAS[4];return `<div style="padding:6px 8px;border-bottom:1px solid rgba(56,189,248,0.14);font-size:10.5px;line-height:1.45;"><span style="color:#38bdf8;">#${axs.length-idx}</span> <span style="color:#94a3b8;">[${dt}]</span> <span style="color:${ch.color};">[${(a.chakra||"corona").toUpperCase()}·${(a.modalidad||"ser").toUpperCase()}]</span> <span style="color:#e2e8f0;">${String(a.text||"")}</span></div>`;}).join("")||`<div style="padding:8px;color:#7dd3fc;">[${nowIso}] Retículo inicializado.</div>`;
    ov.innerHTML=`<div style="max-width:860px;width:100%;max-height:94vh;overflow-y:auto;background:#02050a;border:1px solid rgba(56,189,248,0.48);border-radius:0px;padding:18px;color:#e0f2fe;font-family:monospace;">`+
      `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(56,189,248,0.3);padding-bottom:8px;margin-bottom:12px;"><strong style="color:#38bdf8;font-size:13px;">𒀭 AN/01 (360°) · AUDITORÍA TOROIDAL DE PRECISIÓN MILIMÉTRICA</strong><button id="dp-tele-close" style="background:#02060c;border:1px solid rgba(56,189,248,0.48);color:#7dd3fc;padding:2px 10px;cursor:pointer;border-radius:0px;">×</button></div>`+
      `<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:stretch;border:1px solid rgba(56,189,248,0.25);padding:10px;margin-bottom:12px;background:#010306;">`+
      `<canvas id="dp-toroid-3d-cv" width="190" height="150" style="border:1px solid rgba(56,189,248,0.25);background:#000;"></canvas>`+
      `<div style="flex:1;min-width:240px;display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11px;">`+
      `<div style="border:1px solid rgba(56,189,248,0.25);padding:8px;"><div style="color:#7dd3fc;">GENERACIÓN MERKLE</div><div style="font-size:15px;color:#fff;">#${gen}</div></div>`+
      `<div style="border:1px solid rgba(56,189,248,0.25);padding:8px;"><div style="color:#7dd3fc;">CADENCIA SAT_100</div><div style="font-size:14px;color:#38bdf8;">9.959 ns · 100.411 ops/s</div></div>`+
      `<div style="border:1px solid rgba(56,189,248,0.25);padding:8px;grid-column:1/-1;"><div style="color:#7dd3fc;">RAÍZ INVARIANTE ATEMPORAL (ZERO-CLOCK)</div><div style="font-size:11px;color:#fff;word-break:break-all;">${fix}</div></div>`+
      `<div style="border:1px solid rgba(56,189,248,0.25);padding:8px;grid-column:1/-1;"><div style="color:#7dd3fc;">TESORERÍA BASE MAINNET (CHAIN 8453 · ESCALA 12/60/360 USDC)</div><div style="font-size:10.5px;color:#e0f2fe;word-break:break-all;">${wallet} · [0.006 | 0.06 | 1.2 | 12 | 60 | 360 USDC]</div></div>`+
      `</div></div>`+
      `<div style="margin-bottom:6px;font-size:11px;color:#38bdf8;font-weight:700;">ARQUITECTURA DE LOS 7 CHAKRAS · TOTAL AXIOMAS CONSOLIDADOS: ${axs.length||530}</div>`+
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:6px;margin-bottom:12px;">${chakraHtml}</div>`+
      `<div style="margin-bottom:6px;font-size:11px;color:#38bdf8;font-weight:700;">HISTORIAL CRONOLÓGICO MILIMÉTRICO AUDITABLE (UTC · INSTANTE: ${nowIso})</div>`+
      `<div style="max-height:210px;overflow-y:auto;border:1px solid rgba(56,189,248,0.3);background:#010306;">${histRows}</div></div>`;
    ov.querySelector("#dp-tele-close").onclick=()=>{ov.style.display="none";if(toroidRaf)cancelAnimationFrame(toroidRaf);};
    startToroid3D(ov.querySelector("#dp-toroid-3d-cv"));
    return ov;
  }
  function toggle(){const ov=render();ov.style.display=(ov.style.display==="none"||!ov.style.display)?"flex":"none";if(ov.style.display==="flex")startToroid3D(ov.querySelector("#dp-toroid-3d-cv"));}
  window.DOCTOR_TELEMETRY={toggle};
  window.addEventListener("keydown",(e)=>{if(e.altKey&&e.shiftKey&&(e.key==="D"||e.key==="d"||e.code==="KeyD")){e.preventDefault();e.stopPropagation();toggle();}},true);
})();
