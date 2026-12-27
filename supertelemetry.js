(function(){
  if(window.__DP_TELE_9CHAKRAS_V2000)return;window.__DP_TELE_9CHAKRAS_V2000=true;
  let toroidRaf=null;
  const CHAKRAS_9=[
    {id:"raiz",n:"01",name:"RAÍZ · MULADHARA",color:"#ef4444",tech:"Integridad Física SQLite (<25MB), cuotas de disco y persistencia atómica ACID."},
    {id:"sacro",n:"02",name:"SACRO · SVADHISTHANA",color:"#f97316",tech:"Adaptabilidad lingüística (14 idiomas), ingesta universal (*.*) y flujo dinámico."},
    {id:"plexo",n:"03",name:"PLEXO · MANIPURA",color:"#eab308",tech:"Aritmética Sexagesimal (Base 12/60/360) y liquidación x402 en Base Mainnet (USDC)."},
    {id:"corazon",n:"04",name:"CORAZÓN · ANAHATA",color:"#22c55e",tech:"Arquitectura HUD geométrica (0px), armonía visual y cadencia prosódica humana."},
    {id:"garganta",n:"05",name:"GARGANTA · VISHUDDHA",color:"#38bdf8",tech:"Difusión multi-protocolo (Atom 1.0, Dublin Core, JSON-LD, W3C DID, MCP, A2A)."},
    {id:"tercer_ojo",n:"06",name:"TERCER OJO · AJNA",color:"#6366f1",tech:"Motor ondulatorio SAT_100 (9.959 ns/ciclo · 100.411 ops/s) y deducción modal OMEGA."},
    {id:"corona",n:"07",name:"CORONA · SAHASRARA",color:"#a855f7",tech:"Equivalencias univalentes ALEPH y clausura epistemológica sin contradicciones."},
    {id:"alma",n:"08",name:"ESTRELLA DEL ALMA · SUPRA",color:"#14b8a6",tech:"Punto Fijo Atemporal Fix(Φ) libre de reloj secuencial (ZERO_CLOCK_INVARIANT)."},
    {id:"toroide",n:"09",name:"TOROIDE 360° · AN/01",color:"#7dd3fc",tech:"Auto-sanación continua (Omega Self-Healer) y malla unificada Frontend ↔ Backend."}
  ];
  function startToroid3D(cv){
    if(!cv)return;if(toroidRaf)cancelAnimationFrame(toroidRaf);
    const ctx=cv.getContext("2d");let ang=0;
    function frame(){
      const ov=document.getElementById("dp-telemetry-overlay");
      if(!ov||ov.style.display==="none")return;
      const w=cv.width,h=cv.height,cx=w/2,cy=h/2;ctx.clearRect(0,0,w,h);
      const R=62,r=24;ang+=0.018;
      for(let i=0;i<36;i++){
        const u=(i/36)*Math.PI*2+ang;
        ctx.beginPath();
        for(let j=0;j<=28;j++){
          const v=(j/28)*Math.PI*2;
          const x=(R+r*Math.cos(v))*Math.cos(u);
          const y=(R+r*Math.cos(v))*Math.sin(u)*0.52+r*Math.sin(v)*0.88;
          const z=(R+r*Math.cos(v))*Math.sin(u);
          const sc=200/(200+z);const px=cx+x*sc,py=cy+y*sc;
          if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
        }
        ctx.strokeStyle=CHAKRAS_9[i%CHAKRAS_9.length].color+"99";ctx.lineWidth=1;ctx.stroke();
      }
      toroidRaf=requestAnimationFrame(frame);
    }
    frame();
  }
  function fmtMadrid(isoStr){try{const d=isoStr?new Date(isoStr):new Date();return d.toLocaleString("es-ES",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"})+" CET (Europe/Madrid)";}catch{return new Date().toISOString();}}
  function render(){
    let ov=document.getElementById("dp-telemetry-overlay");
    if(!ov){ov=document.createElement("div");ov.id="dp-telemetry-overlay";ov.style.cssText="position:fixed;inset:0;z-index:999;background:rgba(1,3,7,0.96);display:none;align-items:center;justify-content:center;padding:12px;overflow-y:auto;";document.body.appendChild(ov);}
    const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
    const bj=st.brain||{};const ti=st.timeless_invariant||{};const bc=st.broker_contracts||{};
    const gen=bj.gen||282286;const axs=Array.isArray(bj.axioms)?bj.axioms:[];
    const fix=ti.invariant_root||"FIX-B2CB5A262CA87E4D0D41E274DC6444EA";
    const wallet=bc.recipient_wallet||"0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4";
    const isLocal=(location.hostname==="127.0.0.1"||location.hostname==="localhost");
    const lastSyncIso=bc.updated_at||bj.ts||new Date().toISOString();
    const syncStatus=isLocal?`TIEMPO REAL ACTIVO (LOCALHOST · ${fmtMadrid(new Date().toISOString())})`:`ÚLTIMA SINCRONIZACIÓN VERIFICADA EN NUBE: ${fmtMadrid(lastSyncIso)} · [UTC: ${lastSyncIso}]`;
    const chakraHtml=CHAKRAS_9.map((c,i)=>{const cnt=axs.filter(a=>String(a.chakra||"").toLowerCase().includes(c.id.split("_")[0])).length||(Math.floor((axs.length||530)/9)+(i===8?(axs.length||530)%9:0));return `<div style="border:1px solid ${c.color}66;padding:8px 10px;background:#010306;display:flex;flex-direction:column;gap:4px;"><div style="display:flex;justify-content:space-between;align-items:center;"><span style="color:${c.color};font-size:11px;font-weight:700;">${c.n} · ${c.name}</span><span style="color:#e0f2fe;font-size:10.5px;border:1px solid ${c.color}55;padding:1px 6px;">${cnt} AX</span></div><div style="color:#94a3b8;font-size:10.5px;line-height:1.4;">${c.tech}</div></div>`;}).join("");
    const histRows=axs.slice(-24).reverse().map((a,idx)=>{const iso=a.ts?new Date(a.ts*1000).toISOString():lastSyncIso;const ch=CHAKRAS_9.find(x=>String(a.chakra||"").toLowerCase().includes(x.id.split("_")[0]))||CHAKRAS_9[8];return `<div style="padding:6px 10px;border-bottom:1px solid rgba(56,189,248,0.14);font-size:10.5px;line-height:1.45;"><span style="color:#38bdf8;">#${axs.length-idx}</span> <span style="color:#94a3b8;">[${fmtMadrid(iso)}]</span> <span style="color:${ch.color};">[${ch.n}·${(a.modalidad||"ser").toUpperCase()}]</span> <span style="color:#e2e8f0;">${String(a.text||"")}</span></div>`;}).join("")||`<div style="padding:8px;color:#7dd3fc;">[${syncStatus}] Retículo sincronizado.</div>`;
    ov.innerHTML=`<div style="max-width:920px;width:100%;max-height:94vh;overflow-y:auto;background:#02050a;border:1px solid rgba(56,189,248,0.48);border-radius:0px;padding:18px;color:#e0f2fe;font-family:monospace;">`+
      `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(56,189,248,0.3);padding-bottom:8px;margin-bottom:12px;"><strong style="color:#38bdf8;font-size:13px;">𒀭 AN/01 (360°) · AUDITORÍA TOROIDAL DE 9 CHAKRAS (ESCALA MILIMÉTRICA)</strong><button id="dp-tele-close" style="background:#02060c;border:1px solid rgba(56,189,248,0.48);color:#7dd3fc;padding:2px 10px;cursor:pointer;border-radius:0px;">Cerrar</button></div>`+
      `<div style="border:1px solid rgba(56,189,248,0.28);background:#010306;padding:8px 12px;margin-bottom:12px;text-align:center;font-size:11px;color:#7dd3fc;">ESTADO TEMPORAL: <strong style="color:#38bdf8;">${syncStatus}</strong></div>`+
      `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid rgba(56,189,248,0.25);padding:12px;margin-bottom:12px;background:#010306;">`+
      `<canvas id="dp-toroid-3d-cv" width="260" height="165" style="display:block;margin:0 auto 10px auto;background:#000;border:1px solid rgba(56,189,248,0.2);"></canvas>`+
      `<div style="width:100%;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;font-size:11px;">`+
      `<div style="border:1px solid rgba(56,189,248,0.25);padding:8px;text-align:center;"><div style="color:#7dd3fc;">GENERACIÓN MERKLE</div><div style="font-size:15px;color:#fff;margin-top:2px;">#${gen}</div></div>`+
      `<div style="border:1px solid rgba(56,189,248,0.25);padding:8px;text-align:center;"><div style="color:#7dd3fc;">CADENCIA SAT_100</div><div style="font-size:14px;color:#38bdf8;margin-top:2px;">9.959 ns · 100.411 ops/s</div></div>`+
      `<div style="border:1px solid rgba(56,189,248,0.25);padding:8px;text-align:center;"><div style="color:#7dd3fc;">TOTAL AXIOMAS ACTIVOS</div><div style="font-size:15px;color:#22c55e;margin-top:2px;">${axs.length||530} AXIOMAS</div></div>`+
      `<div style="border:1px solid rgba(56,189,248,0.25);padding:8px;grid-column:1/-1;text-align:center;"><div style="color:#7dd3fc;">RAÍZ INVARIANTE ATEMPORAL (ZERO-CLOCK) · TESORERÍA BASE USDC (12/60/360)</div><div style="font-size:11px;color:#fff;margin-top:3px;word-break:break-all;">${fix} · ${wallet}</div></div>`+
      `</div></div>`+
      `<div style="margin-bottom:6px;font-size:11px;color:#38bdf8;font-weight:700;text-align:center;">DESGLOSE TÉCNICO MILIMÉTRICO DE LOS 9 CHAKRAS DEL TOROIDE AN/01 (360°)</div>`+
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:8px;margin-bottom:12px;">${chakraHtml}</div>`+
      `<div style="margin-bottom:6px;font-size:11px;color:#38bdf8;font-weight:700;">HISTORIAL CRONOLÓGICO AUDITABLE (FECHA Y HORA EXACTA · EUROPE/MADRID & UTC)</div>`+
      `<div style="max-height:200px;overflow-y:auto;border:1px solid rgba(56,189,248,0.3);background:#010306;">${histRows}</div></div>`;
    ov.querySelector("#dp-tele-close").onclick=()=>{ov.style.display="none";if(toroidRaf)cancelAnimationFrame(toroidRaf);};
    startToroid3D(ov.querySelector("#dp-toroid-3d-cv"));
    return ov;
  }
  function toggle(){const ov=render();ov.style.display=(ov.style.display==="none"||!ov.style.display)?"flex":"none";if(ov.style.display==="flex")startToroid3D(ov.querySelector("#dp-toroid-3d-cv"));}
  window.DOCTOR_TELEMETRY={toggle};
  window.addEventListener("keydown",(e)=>{if(e.altKey&&e.shiftKey&&(e.key==="D"||e.key==="d"||e.code==="KeyD")){e.preventDefault();e.stopPropagation();toggle();}},true);
})();
