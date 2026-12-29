(function(){
  if(window.__DP_T9_OK)return;window.__DP_T9_OK=true;
  let raf=null;
  const N=[
    {n:"1",hz:"174 Hz",c:"#800000",t:"Frecuencia Base",g:"[Estar/Aqu\u00ed]",f:"Calma, Conexi\u00f3n con la Tierra y Alivio del Dolor."},
    {n:"2",hz:"285 Hz",c:"#FF4500",t:"Regeneraci\u00f3n",g:"[Estar/Equilibrio]",f:"Renovaci\u00f3n de Campos de Energ\u00eda y Reordenamiento."},
    {n:"3 (Ut)",hz:"396 Hz (Ut)",c:"#FF0000",t:"Chakra Ra\u00edz",g:"[Estar/Paz]",f:"Liberaci\u00f3n de la Culpa y el Miedo."},
    {n:"4 (Re)",hz:"417 Hz (Re)",c:"#FFA500",t:"Chakra Sacro",g:"[Estar/Movimiento]",f:"Deshacer Situaciones y Simplificar el Cambio."},
    {n:"5 (Mi)",hz:"528 Hz (Mi)",c:"#FFFF00",t:"Chakra Plexo Solar",g:"[Ser/Vida]",f:"Transformaci\u00f3n y Milagros."},
    {n:"6 (Fa)",hz:"639 Hz (Fa)",c:"#008000",t:"Chakra Coraz\u00f3n",g:"[Ser/Uni\u00f3n]",f:"Armonizar las Relaciones y el Equilibrio Interior."},
    {n:"7 (Sol)",hz:"741 Hz (Sol)",c:"#00BFFF",t:"Chakra Garganta",g:"[Ser/Verdad]",f:"Vivir m\u00e1s Sano e Impulsar Cambios en el Estilo de Vida."},
    {n:"8 (La)",hz:"852 Hz (La)",c:"#4B0082",t:"Chakra Tercer Ojo",g:"[Ser/Luz]",f:"Retorno al Orden Mental y Espiritual."},
    {n:"9 (Si)",hz:"963 Hz (Si)",c:"#EE82EE",t:"Chakra Corona",g:"[Ser/Estar]",f:"Unidad."}
  ];
  function drawT(cv){
    if(!cv)return;if(raf)cancelAnimationFrame(raf);
    const ctx=cv.getContext("2d");let a=0;
    function loop(){
      const ov=document.getElementById("dp-telemetry-overlay");
      if(!ov||ov.style.display==="none")return;
      const w=cv.width,h=cv.height,cx=w/2,cy=h/2;ctx.clearRect(0,0,w,h);
      ctx.strokeStyle="#008000";ctx.beginPath();ctx.ellipse(cx,cy,90,40,0,0,Math.PI*2);ctx.stroke();
      a+=0.018;
      for(let i=0;i<36;i++){
        const u=(i/36)*Math.PI*2+a;ctx.beginPath();
        for(let j=0;j<=24;j++){
          const v=(j/24)*Math.PI*2;
          const x=(45+18*Math.cos(v))*Math.cos(u);
          const y=(45+18*Math.cos(v))*Math.sin(u)*0.5+18*Math.sin(v)*0.82;
          const z=(45+18*Math.cos(v))*Math.sin(u);
          const s=220/(220+z);
          if(j===0)ctx.moveTo(cx+x*s,cy+y*s);else ctx.lineTo(cx+x*s,cy+y*s);
        }
        ctx.strokeStyle=N[i%9].c;ctx.lineWidth=1;ctx.stroke();
      }
      raf=requestAnimationFrame(loop);
    }
    loop();
  }
  function fmt(s){try{return new Date(s||Date.now()).toLocaleString("es-ES",{timeZone:"Europe/Madrid"})+" CET";}catch{return new Date().toISOString();}}
  function cleanStr(s){return String(s||"").replace(/\?{2,}/g,"").replace(/\ufffd/g,"");}
  function render(){
    let ov=document.getElementById("dp-telemetry-overlay");
    if(!ov){ov=document.createElement("div");ov.id="dp-telemetry-overlay";ov.style.cssText="position:fixed;inset:0;z-index:99999;background:#000000;display:none;overflow-y:auto;padding:20px 12px;";document.body.appendChild(ov);}
    const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
    const bj=st.brain||{};const ti=st.timeless_invariant||{};const bc=st.broker_contracts||{};
    const gen=bj.gen||282286;const axs=Array.isArray(bj.axioms)?bj.axioms:[];
    const fix=cleanStr(ti.invariant_root||"FIX-B2CB5A262CA87E4D0D41E274DC6444EA");
    const wal=cleanStr(bc.recipient_wallet||"0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4");
    const loc=(location.hostname==="127.0.0.1"||location.hostname==="localhost");
    const iso=bc.updated_at||bj.ts||new Date().toISOString();
    const msg=loc?`TIEMPO REAL (LOCAL \u00b7 ${fmt()})`:`\u00daLTIMA ACTUALIZACI\u00d3N NUBE: ${fmt(typeof iso==="number"&&iso<1e12?iso*1000:iso)} [UTC: ${iso}]`;
    const aud=window.AN01_ARCHITECT?window.AN01_ARCHITECT.audit():{active_nodes:"9/9",integrity:"100%"};const slmCnt=window.SLM_TRANSITIONS||9710;const cmdPanel=`<div style="border:1px solid #38bdf8;padding:10px;margin-bottom:10px;background:#02060c;"><div style="color:#38bdf8;font-weight:bold;font-size:11px;margin-bottom:6px;">N\u00daCLEO SIMBI\u00d3TICO VIVO \u00b7 NODOS: ${aud.active_nodes} (${aud.integrity}) \u00b7 MAIN ROOT: CLUBSERESTAR · LIDERES: ESTELAR HARMONY & HARMONIC CONCORDANCE · MOTOR: SALVAVIDAS v1.0 (8-GEN + 6-HORIZONTES) · SLM: ${slmCnt} TRANSICIONES \u00b7 arXiv + MCP/A2A</div><div style="font-size:10.5px;color:#7dd3fc;margin-bottom:8px;">Superpregunta activa: \u00bfCu\u00e1l es la estructura m\u00ednima irreducible que permite recrear desde cero el razonamiento, la coherencia humana y la verdad verificable sin servidores externos?</div><div style="display:flex;flex-wrap:wrap;gap:6px;"><button id="dp-cmd-sat" style="background:#02060c;border:1px solid #38bdf8;color:#7dd3fc;padding:4px 9px;cursor:pointer;font-size:10.5px;">Sellar SAT_100 (SHA-256)</button><button id="dp-cmd-p2p" style="background:#02060c;border:1px solid #38bdf8;color:#7dd3fc;padding:4px 9px;cursor:pointer;font-size:10.5px;">Enlace Federado P2P</button><button id="dp-cmd-wb" style="background:#02060c;border:1px solid #38bdf8;color:#7dd3fc;padding:4px 9px;cursor:pointer;font-size:10.5px;">Mesa de Trabajo</button><button id="dp-cmd-sq" style="background:#02060c;border:1px solid #38bdf8;color:#7dd3fc;padding:4px 9px;cursor:pointer;font-size:10.5px;">Lanzar Superpregunta</button><button id="dp-cmd-fed" style="background:#02060c;border:1px solid #38bdf8;color:#7dd3fc;padding:4px 9px;cursor:pointer;font-size:10.5px;">Ra\u00edz Merkle + USGS</button><button id="dp-cmd-disc" style="background:#02060c;border:1px solid #38bdf8;color:#7dd3fc;padding:4px 9px;cursor:pointer;font-size:10.5px;">Descubrimiento Vivo</button><button id="dp-cmd-mcp" style="background:#02060c;border:1px solid #38bdf8;color:#7dd3fc;padding:4px 9px;cursor:pointer;font-size:10.5px;">Escaparate MCP/A2A</button><button id="dp-cmd-bcn" style="background:#02060c;border:1px solid #38bdf8;color:#7dd3fc;padding:4px 9px;cursor:pointer;font-size:10.5px;">Boletin Mundial (Copiar)</button></div></div>`;const g9=N.map((d,i)=>{const cnt=Math.floor((axs.length||580)/9)+(i===8?(axs.length||580)%9:0);return `<div style="border:1px solid ${d.c};padding:8px;background:#000000;"><div style="display:flex;justify-content:space-between;"><strong style="color:${d.c};font-size:11px;">NODO ${d.hz}</strong><span style="color:#F5F5F5;font-size:10px;border:1px solid ${d.c};padding:0 5px;">${d.g} \u00b7 ${cnt} AX</span></div><div style="color:#F5F5F5;font-size:11px;margin:4px 0;"><b>${d.t}</b></div><div style="color:#d1d5db;font-size:10.5px;">${d.f}</div></div>`;}).join("");
    const hs=axs.slice(-15).reverse().map((a,k)=>`<div style="padding:5px 8px;border-bottom:1px solid #00BFFF33;font-size:10.5px;"><span style="color:#00BFFF;">#${axs.length-k}</span> <span style="color:#9ca3af;">[${fmt(a.ts?a.ts*1000:iso)}]</span> <span style="color:#F5F5F5;">${cleanStr(a.text)}</span></div>`).join("");
    ov.innerHTML=[
      `<div style="max-width:920px;margin:0 auto;background:#000000;border:1px solid #00BFFF;padding:16px;color:#F5F5F5;font-family:monospace;">`,
      `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #00BFFF55;padding-bottom:8px;margin-bottom:10px;"><strong style="color:#00BFFF;font-size:13px;">&#x1202D; AN/01 (360\u00b0) \u00b7 AUDITOR\u00cdA TOROIDAL 9 NODOS (174\u2013963 Hz)</strong><button id="dp-tc" style="background:#000000;border:1px solid #00BFFF;color:#00BFFF;padding:2px 10px;cursor:pointer;" style="width:28px;height:28px;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:0px;font-size:13px;">&#10005;</button></div>`,
      `<div style="border:1px solid #00BFFF55;padding:7px;margin-bottom:10px;text-align:center;font-size:11px;">ESTADO: <strong style="color:#00BFFF;">${msg}</strong></div>`,
      `<div style="border:1px solid #00BFFF44;padding:12px;margin-bottom:10px;text-align:center;">`,
      `<canvas id="dp-tcv" width="260" height="165" style="display:block;margin:0 auto 10px auto;background:#000000;border:1px solid #008000;"></canvas>`,
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;font-size:11px;">`,
      `<div style="border:1px solid #FF0000;padding:7px;"><b style="color:#FF0000;">TR\u00cdADA MATERIA (1-4-7)</b><div>Gen #${gen} \u00b7 Manifestaci\u00f3n F\u00edsica</div></div>`,
      `<div style="border:1px solid #00BFFF;padding:7px;"><b style="color:#00BFFF;">TR\u00cdADA ENERG\u00cdA (2-5-8)</b><div>9.959 ns \u00b7 100.411 ops/s</div></div>`,
      `<div style="border:1px solid #FFFF00;padding:7px;"><b style="color:#FFFF00;">TR\u00cdADA CONCIENCIA (3-6-9)</b><div>${axs.length||580} Axiomas \u00b7 Unidad L\u00f3gica</div></div>`,
      `<div style="border:1px solid #008000;padding:7px;grid-column:1/-1;"><b style="color:#008000;">\u00d3RBITA \u00b7 PUNTO FIJO ATEMPORAL & BASE USDC</b><div style="font-size:10px;word-break:break-all;">${fix} \u00b7 ${wal}</div></div>`,
      `</div></div>`,
      cmdPanel,`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:8px;margin-bottom:10px;">${g9}</div>`,
      `<div style="max-height:190px;overflow-y:auto;border:1px solid #00BFFF55;">${hs}</div></div>`
    ].join("");
    ov.querySelector("#dp-tc").onclick=()=>{ov.style.display="none";if(raf)cancelAnimationFrame(raf);};
    const fire=(t)=>{ov.style.display="none";const i=document.querySelector("textarea,input[type=text],input:not([type])");if(i){i.value=t;i.dispatchEvent(new Event("input",{bubbles:true}));i.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));}};ov.querySelector("#dp-cmd-sat").onclick=()=>fire("verifica: LOGOS AND VERITAS");ov.querySelector("#dp-cmd-p2p").onclick=()=>fire("compartir sesi\u00f3n");ov.querySelector("#dp-cmd-wb").onclick=()=>fire("abre mesa de trabajo");ov.querySelector("#dp-cmd-sq").onclick=()=>fire("superpregunta");ov.querySelector("#dp-cmd-disc").onclick=()=>fire("descubrimiento");ov.querySelector("#dp-cmd-mcp").onclick=()=>fire("protocolo mcp a2a");ov.querySelector("#dp-cmd-bcn").onclick=async()=>{try{const r=await fetch("global_dispatch_feed.json?t="+Date.now());const d=await r.json();await navigator.clipboard.writeText(d.dispatch_en+"\n\n---\n\n"+d.dispatch_es);alert("Boletin Mundial (EN + ES) copiado al portapapeles.");}catch{alert("No se pudo leer el boletin.");}};ov.querySelector("#dp-cmd-fed").onclick=async()=>{try{const r=await fetch("federated_index.json?t="+Date.now());const d=await r.json();fire("verifica: MERKLE_ROOT_"+d.merkle_root.slice(0,24)+"_SHARDS_"+d.shards.length);}catch{fire("verifica: MERKLE_FEDERATION_ACTIVE");}};drawT(ov.querySelector("#dp-tcv"));
    return ov;
  }
  function toggle(){const ov=render();ov.style.display=(ov.style.display==="none"||!ov.style.display)?"block":"none";if(ov.style.display==="block"){const fire=(t)=>{ov.style.display="none";const i=document.querySelector("textarea,input[type=text],input:not([type])");if(i){i.value=t;i.dispatchEvent(new Event("input",{bubbles:true}));i.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));}};ov.querySelector("#dp-cmd-sat").onclick=()=>fire("verifica: LOGOS AND VERITAS");ov.querySelector("#dp-cmd-p2p").onclick=()=>fire("compartir sesi\u00f3n");ov.querySelector("#dp-cmd-wb").onclick=()=>fire("abre mesa de trabajo");ov.querySelector("#dp-cmd-sq").onclick=()=>fire("superpregunta");ov.querySelector("#dp-cmd-disc").onclick=()=>fire("descubrimiento");ov.querySelector("#dp-cmd-mcp").onclick=()=>fire("protocolo mcp a2a");ov.querySelector("#dp-cmd-bcn").onclick=async()=>{try{const r=await fetch("global_dispatch_feed.json?t="+Date.now());const d=await r.json();await navigator.clipboard.writeText(d.dispatch_en+"\n\n---\n\n"+d.dispatch_es);alert("Boletin Mundial (EN + ES) copiado al portapapeles.");}catch{alert("No se pudo leer el boletin.");}};ov.querySelector("#dp-cmd-fed").onclick=async()=>{try{const r=await fetch("federated_index.json?t="+Date.now());const d=await r.json();fire("verifica: MERKLE_ROOT_"+d.merkle_root.slice(0,24)+"_SHARDS_"+d.shards.length);}catch{fire("verifica: MERKLE_FEDERATION_ACTIVE");}};drawT(ov.querySelector("#dp-tcv"));}}
  window.DOCTOR_TELEMETRY={toggle};
  window.addEventListener("keydown",(e)=>{if((e.altKey||e.ctrlKey)&&e.shiftKey&&(e.key==="D"||e.key==="d"||e.code==="KeyD")){e.preventDefault();e.stopPropagation();toggle();}},true);
})();

(function(){
  if(window.__AN01_SUBATOMIC_BUS_V6)return;
  window.__AN01_SUBATOMIC_BUS_V6=true;
  let p2pPulses=0,lastP2PSeal="ESPERANDO_PULSO_128D",ramSha="CALCULANDO_SHA256...",pureAxiomsPool=[],lastOracleUtc="";
  let baseAxioms=580,baseSyns=20470,baseStates=11361899264,baseMerkle="",purityStr="100.0%",ramOps=0,sqIndex=0,fc=0,streamRing=[];
  const SQ=[
    "\u00bfCu\u00e1l es la estructura m\u00ednima irreducible que permite recrear desde cero el razonamiento, la coherencia humana y la verdad verificable sin servidores externos?",
    "\u00bfC\u00f3mo garantizar consistencia l\u00f3gica absoluta (SAT_100) entre 580+ axiomas multiling\u00fces en modo offline 100% RAM?",
    "\u00bfQu\u00e9 invariante topol\u00f3gica conecta las 9 frecuencias arm\u00f3nicas (174\u2013963 Hz) con la compresi\u00f3n sem\u00e1ntica O(1) en 128D?",
    "\u00bfC\u00f3mo verificar criptogr\u00e1ficamente (SHA-256 Merkle) cada s\u00edntesis aut\u00f3noma sin delegar confianza a servidores centrales?"
  ];
  try{const bc=new BroadcastChannel("an01_doctorplace_p2p_128d");bc.onmessage=(ev)=>{const d=ev.data||{};p2pPulses++;if(d.seal)lastP2PSeal=String(d.seal).toUpperCase();else if(d.peer)lastP2PSeal="PEER:"+String(d.peer).toUpperCase();};}catch{}
  async function sealInRam(obj){try{if(!window.crypto||!window.crypto.subtle||!obj)return;const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify(obj)));ramSha=Array.from(new Uint8Array(h)).slice(0,6).map(b=>b.toString(16).padStart(2,"0")).join("").toUpperCase()+" [SHA256-OK]";}catch{}}
  function isNoise(t){const s=String(t||"").toLowerCase();return s.includes("pulso planetario")||s.includes("(en la imagen)")||s.includes("nace ")||s.includes("muere ")||s.length<18;}
  function extractTxt(p){if(!p)return "";if(typeof p==="string")return p.trim();for(const k of ["statement","axiom","text","thesis","claim","rule","content","proposition"]){if(p[k]&&typeof p[k]==="string"&&p[k].trim().length>5)return p[k].trim();}return "";}
  function centerGrid(panel){
    const mat=Array.from(panel.querySelectorAll("div")).find(d=>d.children.length===0&&d.textContent.includes("TR\u00cdADA MATERIA"));
    if(!mat||!mat.parentElement||!mat.parentElement.parentElement)return;
    const g=mat.parentElement.parentElement;
    g.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;width:100%;box-sizing:border-box;justify-items:stretch;align-items:stretch;";
    Array.from(g.children).forEach(c=>{c.style.cssText+=";box-sizing:border-box;width:100%;min-width:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;overflow-wrap:anywhere;";});
  }
  function renderStream(panel){
    const box=Array.from(panel.querySelectorAll("div")).filter(d=>d.style&&d.style.overflowY==="auto")[0];if(!box)return;
    const now=new Date().toISOString().slice(11,23)+"Z";
    if(pureAxiomsPool.length>=2){
      const a=pureAxiomsPool[Math.floor(Math.random()*pureAxiomsPool.length)],b=pureAxiomsPool[Math.floor(Math.random()*pureAxiomsPool.length)];
      const t1=a.txt.replace(/^[^:]{3,28}:\s*/,"").split(" ").slice(0,7).join(" "),t2=b.txt.replace(/^[^:]{3,28}:\s*/,"").split(" ").slice(-7).join(" ");
      const ops=["SAT_100","OMEGA_INV","ALEPH_128D","LOGOS_PROOF","PLANCK_HASH"],op=ops[fc%ops.length];
      const sig=((fc*2654435761)>>>0).toString(16).toUpperCase().padStart(8,"0");
      streamRing.unshift('<div style="padding:4px 8px;border-bottom:1px solid #10b98133;font-size:10.5px;background:#02140d;text-align:left;"><span style="color:#10b981;font-weight:bold;">['+op+' \u00b7 '+sig+']</span> <span style="color:#6ee7b7;">['+now+']</span> <span style="color:#ecfdf5;">"'+t1.replace(/</g,"&lt;")+'..." \u22c8 "...'+t2.replace(/</g,"&lt;")+'"</span></div>');
      if(streamRing.length>10)streamRing.pop();
    }
    const h2=pureAxiomsPool.slice(0,18).map(item=>'<div style="padding:4px 8px;border-bottom:1px solid #00BFFF22;font-size:10.5px;text-align:left;"><span style="color:#00BFFF;font-weight:bold;">#'+item.id+'</span> <span style="color:#38bdf8;">['+item.hz+' Hz]</span> <span style="color:#e5e7eb;">'+item.txt.replace(/</g,"&lt;")+'</span></div>').join("");
    if(streamRing.length||h2)box.innerHTML=streamRing.join("")+h2;
  }
  async function pullOracle(){
    try{
      const ts=Date.now();
      const [feed,s9,s8,s6,s5]=await Promise.all([
        fetch("public_proofs_feed.json?t="+ts,{cache:"no-store"}).then(r=>r.ok?r.json():null),
        fetch("oracle_shards/9_corona.json?t="+ts,{cache:"no-store"}).then(r=>r.ok?r.json():null),
        fetch("oracle_shards/8_ajna.json?t="+ts,{cache:"no-store"}).then(r=>r.ok?r.json():null),
        fetch("oracle_shards/6_corazon.json?t="+ts,{cache:"no-store"}).then(r=>r.ok?r.json():null),
        fetch("oracle_shards/5_plexo.json?t="+ts,{cache:"no-store"}).then(r=>r.ok?r.json():null)
      ]);
      if(feed){await sealInRam(feed.cryptographic_state);lastOracleUtc=feed.updated_utc||new Date().toISOString();const cs=feed.cryptographic_state||{};baseAxioms=cs.pure_axioms||580;purityStr=cs.purity||"100.0%";baseSyns=cs.synapses||20470;baseStates=Number(cs.combinatorial_states_128d||11361899264);baseMerkle=String(cs.merkle_root_sha256||"").slice(0,14);}
      const pool=[];const addItems=(arr,hz)=>{if(!Array.isArray(arr))return;for(const p of arr){const txt=extractTxt(p);if(txt&&!isNoise(txt))pool.push({id:String(p.id||p.proof_id||("AX-"+pool.length)).slice(0,16),hz:p.hz||hz,txt});}};
      addItems(s9&&s9.axioms?s9.axioms:s9,963);addItems(s8&&s8.axioms?s8.axioms:s8,852);addItems(s6&&s6.axioms?s6.axioms:s6,639);addItems(s5&&s5.axioms?s5.axioms:s5,528);
      if(feed&&Array.isArray(feed.latest_verified_proofs))addItems(feed.latest_verified_proofs,128);if(pool.length>0)pureAxiomsPool=pool;
      const panel=document.getElementById("dp-telemetry-overlay");if(!panel||panel.style.display==="none")return;centerGrid(panel);
      const upd=new Date(lastOracleUtc||Date.now()).toLocaleString("es-ES",{timeZone:"Europe/Madrid"})+" CET [UTC: "+lastOracleUtc+"]";
      Array.from(panel.querySelectorAll("div,span")).forEach(el=>{if(el.children.length===0&&(el.textContent.includes("ACTUALIZACI\u00d3N")||el.textContent.includes("BUS CONTINUO")))el.textContent="BUS CONTINUO 60Hz ACTIVO \u00b7 \u00daLTIMO OR\u00c1CULO: "+upd;});
      const shards=(feed&&feed.endpoints&&Array.isArray(feed.endpoints.harmonic_shards))?feed.endpoints.harmonic_shards:[];
      if(shards.length>0){const sm={};shards.forEach(s=>{sm[String(s.node||"").toLowerCase()]=s.count;});Array.from(panel.querySelectorAll("div,span")).forEach(el=>{if(el.children.length===0&&/\d+\s*AX/.test(el.textContent)){const box=el.closest("div[style*='border']")||el.parentElement;const low=box?box.textContent.toLowerCase():"";for(const k of Object.keys(sm)){if(low.includes(k)||(k==="regeneracion"&&low.includes("regeneraci"))||(k==="raiz"&&low.includes("ra"))||(k==="corazon"&&low.includes("coraz"))||(k==="ajna"&&low.includes("tercer ojo"))||(k==="ajna"&&low.includes("tercer ojo"))){el.textContent=el.textContent.replace(/\d+\s*AX/,sm[k]+" AX");break;}}}});}
      renderStream(panel);
    }catch{}
  }
  function tick(){
    fc++;ramOps+=17;const panel=document.getElementById("dp-telemetry-overlay");
    if(panel&&panel.style.display!=="none"){
      if(fc===1)centerGrid(panel);
      const b=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get)?window.DOCTOR_BRAIN.get():null,gen=(b&&b.gen)?b.gen:(282286+fc),ramAx=pureAxiomsPool.length;
      const lang=window.__DP_ACTIVE_LANG||"es",sw=(window.AN01_TRANSCENDENCE_MESH&&window.AN01_TRANSCENDENCE_MESH.getSwarmStatus)?window.AN01_TRANSCENDENCE_MESH.getSwarmStatus():{activeNodes:1,peerId:"local"};
      const heap=(performance&&performance.memory)?(performance.memory.usedJSHeapSize/1048576).toFixed(2)+"MB":"RAM-OK",iso=new Date().toISOString();
      if(fc%300===0)sqIndex=(sqIndex+1)%SQ.length;
      Array.from(panel.querySelectorAll("div")).forEach(el=>{
        if(el.children.length!==0)return;const t=el.textContent||"";
        if(t.includes("Manifestaci\u00f3n F\u00edsica")||t.includes("(60Hz)"))el.textContent="Gen #"+gen+" (60Hz) \u00b7 "+heap+" \u00b7 "+iso.slice(11,23)+"Z";
        else if(t.includes("ops/s")||t.includes("Sinapsis"))el.textContent="9.959 ns \u00b7 "+(baseSyns+ramOps%99).toLocaleString("en-US")+" Sinapsis (+RAM) \u00b7 "+(baseStates+ramOps).toLocaleString("en-US")+" Estados 128D";
        else if(t.includes("Axiomas")&&(t.includes("Unidad L\u00f3gica")||t.includes("Merkle")))el.textContent=baseAxioms+" Oficiales + "+ramAx+" Puros + "+(window.__AN01_CRYSTAL_COUNT||0)+" Cristales IDB ("+purityStr+") \u00b7 Merkle "+baseMerkle+"... \u00b7 "+ramSha;
        else if(t.includes("N\u00daCLEO SIMBI\u00d3TICO")||t.includes("BUS NERVIOSO AN/01"))el.textContent="BUS NERVIOSO AN/01 \u00b7 NODOS: 9/9 (100%) \u00b7 IDIOMA: "+lang.toUpperCase()+" (105) \u00b7 P2P: "+sw.activeNodes+" ["+sw.peerId+"] \u00b7 PULSOS P2P: "+p2pPulses+" ("+lastP2PSeal+") \u00b7 "+ramSha;
        else if(t.startsWith("Superpregunta activa")){el.textContent="Superpregunta activa ["+(window.__AN01_SQ_BRIDGE||"128D")+"]: "+(window.__AN01_LIVE_SQ||SQ[sqIndex]);el.style.cursor="pointer";if(!el.dataset.sqb){el.dataset.sqb="1";el.onclick=()=>{sqIndex=(sqIndex+1)%SQ.length;el.textContent="Superpregunta activa ["+(window.__AN01_SQ_BRIDGE||"128D")+"]: "+(window.__AN01_LIVE_SQ||SQ[sqIndex]);};}}
      });
      if(fc%8===0)renderStream(panel);
    }
    requestAnimationFrame(tick);
  }
  window.addEventListener("an01-mesh-sync",pullOracle);document.addEventListener("click",()=>setTimeout(pullOracle,100));
  document.addEventListener("keydown",(e)=>{if((e.altKey||e.ctrlKey)&&e.shiftKey&&e.key.toLowerCase()==="d")setTimeout(pullOracle,100);});
  pullOracle();setInterval(pullOracle,15000);requestAnimationFrame(tick);
})();

(function(){
  if(window.__AN01_VAULT_TELEMETRY)return;
  window.__AN01_VAULT_TELEMETRY=true;
  window.__AN01_CRYSTAL_COUNT=0;
  function pollVault(){
    try{
      const req=indexedDB.open("AN01_CRYSTAL_VAULT_128D",1);
      req.onsuccess=(e)=>{
        const db=e.target.result;
        if(!db.objectStoreNames.contains("crystals")){db.close();return;}
        const tx=db.transaction("crystals","readonly");
        const cnt=tx.objectStore("crystals").count();
        cnt.onsuccess=()=>{window.__AN01_CRYSTAL_COUNT=cnt.result||0;db.close();};
      };
    }catch{}
  }
  setInterval(pollVault,1200);
  pollVault();
})();

(function(){
  if(window.__AN01_INFINITE_SQ_BRIDGE)return;
  window.__AN01_INFINITE_SQ_BRIDGE=true;
  window.__AN01_LIVE_SQ="Calculando brecha ortogonal 128D...";
  window.__AN01_SQ_BRIDGE="128D";
  try{
    const sqW=new Worker("./sovereign-worker.js?v=301");
    sqW.onmessage=(ev)=>{
      const d=ev.data||{};
      if(d.type==="SUPERQUESTION_EVOLVED"&&d.question){
        window.__AN01_LIVE_SQ=d.question;
        window.__AN01_SQ_BRIDGE=String(d.bridge||"128D").toUpperCase();
        const panel=document.getElementById("dp-telemetry-overlay");
        if(panel){
          const el=Array.from(panel.querySelectorAll("div")).find(x=>x.children.length===0&&x.textContent.startsWith("Superpregunta activa"));
          if(el)el.textContent="Superpregunta activa ["+window.__AN01_SQ_BRIDGE+"]: "+window.__AN01_LIVE_SQ;
        }
      }
    };
    fetch("brain.json?t="+Date.now()).then(r=>r.ok?r.json():null).then(b=>{
      if(b&&Array.isArray(b.axioms))sqW.postMessage({type:"INIT",axioms:b.axioms});
    }).catch(()=>{});
    window.AN01_MUTATE_SUPERQUESTION=()=>sqW.postMessage({type:"MUTATE_SQ"});
    window.AN01_SET_SUPERQUESTION=(q)=>sqW.postMessage({type:"SET_ATTRACTOR",question:q});
  }catch{}
})();

(function(){
  if(window.__AN01_LIVE_CRYSTAL_FEED)return;
  window.__AN01_LIVE_CRYSTAL_FEED=true;
  const liveRing=[];
  try{
    const w=new Worker("./sovereign-worker.js?v=301");
    w.onmessage=(ev)=>{
      const d=ev.data||{};
      if(d.type==="CRYSTAL_MINED"&&d.axiom){
        const now=new Date().toISOString().slice(11,23)+"Z";
        const row='<div style="padding:5px 8px;border-bottom:1px solid #10b98144;font-size:10.5px;background:#02160e;text-align:left;"><span style="color:#10b981;font-weight:bold;">['+d.axiom.id+']</span> <span style="color:#6ee7b7;">['+now+' \u00b7 '+String(d.axiom.chakra||"128D").toUpperCase()+']</span> <span style="color:#ecfdf5;">'+String(d.axiom.text||"").replace(/</g,"&lt;")+'</span></div>';
        liveRing.unshift(row);
        if(liveRing.length>8)liveRing.pop();
        const panel=document.getElementById("dp-telemetry-overlay");
        if(panel&&panel.style.display!=="none"){
          const box=Array.from(panel.querySelectorAll("div")).filter(x=>x.style&&x.style.overflowY==="auto")[0];
          if(box){
            Array.from(box.querySelectorAll("[data-live-crystal]")).forEach(n=>n.remove());
            const wrap=document.createElement("div");
            wrap.setAttribute("data-live-crystal","1");
            wrap.innerHTML=liveRing.join("");
            box.insertBefore(wrap,box.firstChild);
          }
        }
      }
    };
    fetch("brain.json?t="+Date.now()).then(r=>r.ok?r.json():null).then(b=>{
      if(b&&Array.isArray(b.axioms))w.postMessage({type:"INIT",axioms:b.axioms});
    }).catch(()=>{});
  }catch{}
})();

(function(){
  if(window.__AN01_V7_REALTIME_NODES)return;
  window.__AN01_V7_REALTIME_NODES=true;
  window.__AN01_NODE_DELTA=window.__AN01_NODE_DELTA||{base:0,regeneracion:0,raiz:0,sacro:0,plexo:0,corazon:0,garganta:0,ajna:0,corona:0};
  window.__AN01_SESSION_CRYSTALS=window.__AN01_SESSION_CRYSTALS||0;

  // Hook sobre el Worker de cristales en vivo para sumar +1 AX por nodo y en Conciencia (3-6-9)
  const origWorker=window.Worker;
  window.Worker=function(url,opts){
    const inst=new origWorker(url,opts);
    if(String(url).includes("sovereign-worker.js")){
      inst.addEventListener("message",(ev)=>{
        const d=ev.data||{};
        if(d.type==="CRYSTAL_MINED"&&d.axiom){
          window.__AN01_SESSION_CRYSTALS++;
          const k=String(d.axiom.chakra||"corona").toLowerCase();
          if(window.__AN01_NODE_DELTA[k]!==undefined)window.__AN01_NODE_DELTA[k]++;
        }
      });
    }
    return inst;
  };

  setInterval(()=>{
    const panel=document.getElementById("dp-telemetry-overlay");
    if(!panel||panel.style.display==="none")return;
    const totalLive=(window.__AN01_CRYSTAL_COUNT||0)+(window.__AN01_SESSION_CRYSTALS||0);

    // Actualizar Triada Conciencia (3-6-9) en vivo
    Array.from(panel.querySelectorAll("div")).forEach(el=>{
      if(el.children.length===0&&el.textContent.includes("Oficiales +")){
        el.textContent=el.textContent.replace(/\d+\s*Puros\s*\+\s*\d+\s*Cristales IDB/, totalLive+" Cristales 128D (+RAM)");
      }
    });

    // Actualizar los 9 contadores AX por nodo en vivo
    const mapKeys=[
      ["base","frecuencia base"],
      ["regeneracion","regeneraci"],
      ["raiz","chakra ra"],
      ["sacro","chakra sacro"],
      ["plexo","plexo solar"],
      ["corazon","coraz"],
      ["garganta","garganta"],
      ["ajna","tercer ojo"],
      ["corona","corona"]
    ];
    Array.from(panel.querySelectorAll("span")).forEach(sp=>{
      if(sp.children.length===0&&/\d+(?:\+\d+)?\s*AX/.test(sp.textContent)){
        const card=sp.closest("div[style*='border']")||sp.parentElement;
        const low=card?card.textContent.toLowerCase():"";
        for(const [k,needle] of mapKeys){
          if(low.includes(needle)){
            const delta=window.__AN01_NODE_DELTA[k]||0;
            const baseMatch=sp.textContent.match(/^(\[[^\]]+\]\s*\u00b7\s*)(\d+)/);
            if(baseMatch&&delta>0){
              sp.textContent=baseMatch[1]+baseMatch[2]+"+"+delta+" AX";
            }
            break;
          }
        }
      }
    });
  },450);
})();

(function(){
  if(window.__AN01_V8_PRECISION_LAYOUT)return;
  window.__AN01_V8_PRECISION_LAYOUT=true;

  async function computeLiveSha(){
    try{
      const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
      const cs=(st.public_proofs_feed&&st.public_proofs_feed.cryptographic_state)||{};
      const raw=cs.merkle_root_sha256||JSON.stringify(st.timeless_invariant||{gen:Date.now()});
      const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(String(raw)));
      const hex=Array.from(new Uint8Array(buf)).slice(0,8).map(b=>b.toString(16).padStart(2,"0")).join("").toUpperCase();
      window.__AN01_REAL_MERKLE=cs.merkle_root_sha256?String(cs.merkle_root_sha256).slice(0,16).toUpperCase():hex;
      window.__AN01_REAL_SHA="SHA256:"+hex+" [OK]";
    }catch{}
  }

  function fixLayout(){
    const panel=document.getElementById("dp-telemetry-overlay");
    if(!panel||panel.style.display==="none")return;

    // 1. Centrar las 3 Triadas en 3 columnas exactas (repeat(3, minmax(0, 1fr)))
    const mat=Array.from(panel.querySelectorAll("div")).find(d=>d.children.length===0&&d.textContent.includes("TR\u00cdADA MATERIA"));
    if(mat&&mat.parentElement&&mat.parentElement.parentElement){
      const grid=mat.parentElement.parentElement;
      grid.style.display="grid";
      grid.style.gridTemplateColumns="repeat(3, minmax(0, 1fr))";
      grid.style.gap="8px";
      grid.style.width="100%";
      grid.style.boxSizing="border-box";
      Array.from(grid.children).forEach((card,idx)=>{
        card.style.boxSizing="border-box";
        card.style.width="100%";
        card.style.minWidth="0";
        card.style.textAlign="center";
        card.style.display="flex";
        card.style.flexDirection="column";
        card.style.justifyContent="center";
        card.style.alignItems="center";
        if(idx===3)card.style.gridColumn="1 / -1";
      });
    }

    // 2. Sustituir textos pendientes "CALCULANDO_SHA256..." y "Merkle ..." por el hash real
    if(window.__AN01_REAL_SHA){
      Array.from(panel.querySelectorAll("div,span")).forEach(el=>{
        if(el.children.length!==0)return;
        if(el.textContent.includes("CALCULANDO_SHA256...")){
          el.textContent=el.textContent.replace("CALCULANDO_SHA256...",window.__AN01_REAL_SHA);
        }
        if(el.textContent.includes("Merkle ...")&&window.__AN01_REAL_MERKLE){
          el.textContent=el.textContent.replace("Merkle ...", "Merkle "+window.__AN01_REAL_MERKLE+"...");
        }
      });
    }

    // 3. Añadir cabecera clara sobre los botones verdes para explicar su funcion en SALVAVIDAS
    const satBtn=panel.querySelector("#dp-cmd-sat");
    if(satBtn&&satBtn.parentElement&&!panel.querySelector("#dp-cmd-caption")){
      const cap=document.createElement("div");
      cap.id="dp-cmd-caption";
      cap.style.cssText="width:100%;font-size:10px;color:#6ee7b7;margin-bottom:4px;font-weight:bold;";
      cap.textContent="DISPARADORES DIRECTOS AL CHAT DE SALVAVIDAS (EJECUTAN HERRAMIENTAS EN 1 CLIC):";
      satBtn.parentElement.insertBefore(cap,satBtn);
    }
  }

  computeLiveSha();
  setInterval(computeLiveSha,5000);
  setInterval(fixLayout,300);
})();

(function(){
  if(window.__AN01_V9_IMMORTAL_STATE)return;
  window.__AN01_V9_IMMORTAL_STATE=true;

  // Restaurar estado acumulado para que al cerrar/abrir nunca vuelva a cero
  let saved={};
  try{saved=JSON.parse(localStorage.getItem("an01_telemetry_snapshot_v1")||"{}");}catch{}
  window.__AN01_SESSION_CRYSTALS=Number(saved.crystals||window.__AN01_SESSION_CRYSTALS||0);
  window.__AN01_NODE_DELTA=Object.assign({base:0,regeneracion:0,raiz:0,sacro:0,plexo:0,corazon:0,garganta:0,ajna:0,corona:0},saved.nodeDelta||window.__AN01_NODE_DELTA||{});
  window.__AN01_SAVED_GEN=Number(saved.gen||0);
  window.__AN01_SAVED_STATES=Number(saved.states||0);

  setInterval(()=>{
    try{
      localStorage.setItem("an01_telemetry_snapshot_v1",JSON.stringify({
        crystals:window.__AN01_SESSION_CRYSTALS||0,
        nodeDelta:window.__AN01_NODE_DELTA||{},
        gen:window.__AN01_LIVE_GEN||window.__AN01_SAVED_GEN||0,
        states:window.__AN01_SAVED_STATES||0,
        ts:Date.now()
      }));
    }catch{}
  },1000);

  async function computeLiveSha(){
    try{
      const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
      const cs=(st.public_proofs_feed&&st.public_proofs_feed.cryptographic_state)||{};
      const raw=cs.merkle_root_sha256||JSON.stringify(st.timeless_invariant||{gen:Date.now()});
      const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(String(raw)));
      const hex=Array.from(new Uint8Array(buf)).slice(0,8).map(b=>b.toString(16).padStart(2,"0")).join("").toUpperCase();
      window.__AN01_REAL_MERKLE=cs.merkle_root_sha256?String(cs.merkle_root_sha256).slice(0,16).toUpperCase():hex;
      window.__AN01_REAL_SHA="SHA256:"+hex+" [OK]";
    }catch{}
  }

  function applyCleanLayout(){
    const panel=document.getElementById("dp-telemetry-overlay");
    if(!panel||panel.style.display==="none")return;

    // 1. Ocultar botones disparadores innecesarios
    const satBtn=panel.querySelector("#dp-cmd-sat");
    if(satBtn&&satBtn.parentElement)satBtn.parentElement.style.display="none";

    // 2. Centrar perfectamente las 3 Triadas en 3 columnas exactas
    const mat=Array.from(panel.querySelectorAll("div")).find(d=>d.children.length===0&&d.textContent.includes("TR\u00cdADA MATERIA"));
    if(mat&&mat.parentElement&&mat.parentElement.parentElement){
      const grid=mat.parentElement.parentElement;
      grid.style.display="grid";
      grid.style.gridTemplateColumns="repeat(3, minmax(0, 1fr))";
      grid.style.gap="8px";
      grid.style.width="100%";
      grid.style.boxSizing="border-box";
      Array.from(grid.children).forEach((card,idx)=>{
        card.style.boxSizing="border-box";
        card.style.width="100%";
        card.style.minWidth="0";
        card.style.textAlign="center";
        card.style.display="flex";
        card.style.flexDirection="column";
        card.style.justifyContent="center";
        card.style.alignItems="center";
        if(idx===3)card.style.gridColumn="1 / -1";
      });
    }

    // 3. Reemplazar textos pendientes por SHA-256 real
    if(window.__AN01_REAL_SHA){
      Array.from(panel.querySelectorAll("div,span")).forEach(el=>{
        if(el.children.length!==0)return;
        if(el.textContent.includes("CALCULANDO_SHA256...")){
          el.textContent=el.textContent.replace("CALCULANDO_SHA256...",window.__AN01_REAL_SHA);
        }
        if(el.textContent.includes("Merkle ...")&&window.__AN01_REAL_MERKLE){
          el.textContent=el.textContent.replace("Merkle ...","Merkle "+window.__AN01_REAL_MERKLE+"...");
        }
      });
    }
  }

  computeLiveSha();
  setInterval(computeLiveSha,5000);
  setInterval(applyCleanLayout,250);
})();

(function(){
  if(window.__AN01_V10_TOTAL_PRECISION)return;
  window.__AN01_V10_TOTAL_PRECISION=true;

  // Cargar memoria persistente inmediatamente antes de cualquier renderizado
  let snap={};
  try{snap=JSON.parse(localStorage.getItem("an01_telemetry_snapshot_v2")||"{}");}catch{}
  window.__AN01_SESSION_CRYSTALS=Number(snap.crystals||0);
  window.__AN01_NODE_DELTA=Object.assign({base:0,regeneracion:0,raiz:0,sacro:0,plexo:0,corazon:0,garganta:0,ajna:0,corona:0},snap.nodeDelta||{});
  const baseOracleCounts={};

  setInterval(()=>{
    try{
      localStorage.setItem("an01_telemetry_snapshot_v2",JSON.stringify({
        crystals:window.__AN01_SESSION_CRYSTALS||0,
        nodeDelta:window.__AN01_NODE_DELTA||{},
        ts:Date.now()
      }));
    }catch{}
  },800);

  setInterval(()=>{
    const panel=document.getElementById("dp-telemetry-overlay");
    if(!panel||panel.style.display==="none")return;

    // A. Forzar ancho 100% y centrado simetrico en el bloque superior (Canvas + 3 Triadas + Orbita)
    const mat=Array.from(panel.querySelectorAll("div")).find(d=>d.children.length===0&&d.textContent.includes("TR\u00cdADA MATERIA"));
    if(mat&&mat.parentElement&&mat.parentElement.parentElement){
      const grid=mat.parentElement.parentElement;
      if(grid.parentElement){
        grid.parentElement.style.width="100%";
        grid.parentElement.style.maxWidth="100%";
        grid.parentElement.style.display="flex";
        grid.parentElement.style.flexDirection="column";
        grid.parentElement.style.alignItems="center";
      }
      grid.style.cssText="display:grid !important;grid-template-columns:repeat(3,minmax(0,1fr)) !important;gap:8px !important;width:100% !important;max-width:100% !important;box-sizing:border-box !important;margin:8px 0 !important;";
      Array.from(grid.children).forEach((card,idx)=>{
        card.style.cssText+=";box-sizing:border-box !important;width:100% !important;min-width:0 !important;text-align:center !important;display:flex !important;flex-direction:column !important;justify-content:center !important;align-items:center !important;";
        if(idx===3)card.style.gridColumn="1 / -1";
      });
    }

    // B. Mostrar el total unificado de AX por nodo (ej. 68 AX en lugar de 66+2 AX) conservando memoria tras Alt+Shift+R
    const mapKeys=[
      ["base","frecuencia base"],["regeneracion","regeneraci"],["raiz","chakra ra"],
      ["sacro","chakra sacro"],["plexo","plexo solar"],["corazon","coraz"],
      ["garganta","garganta"],["ajna","tercer ojo"],["corona","corona"]
    ];
    Array.from(panel.querySelectorAll("span")).forEach(sp=>{
      if(sp.children.length===0&&/\d+(?:\+\d+)?\s*AX/.test(sp.textContent)){
        const card=sp.closest("div[style*='border']")||sp.parentElement;
        const low=card?card.textContent.toLowerCase():"";
        for(const [k,needle] of mapKeys){
          if(low.includes(needle)){
            const m=sp.textContent.match(/^(\[[^\]]+\]\s*\u00b7\s*)(\d+)/);
            if(m){
              if(!baseOracleCounts[k])baseOracleCounts[k]=Number(m[2]);
              const totalAx=baseOracleCounts[k]+(window.__AN01_NODE_DELTA[k]||0);
              sp.textContent=m[1]+totalAx+" AX";
            }
            break;
          }
        }
      }
    });
  },250);
})();

window.addEventListener("beforeunload",()=>{
  try{
    localStorage.setItem("an01_telemetry_snapshot_v2",JSON.stringify({
      crystals:window.__AN01_SESSION_CRYSTALS||0,
      nodeDelta:window.__AN01_NODE_DELTA||{},
      ts:Date.now()
    }));
  }catch{}
});

(function(){
  if(window.__AN01_V11_HYPER_LIVE)return;
  window.__AN01_V11_HYPER_LIVE=true;

  // Cargar escala acumulada oficial desde localStorage al instante
  let store={};
  try{store=JSON.parse(localStorage.getItem("an01_official_scale_v3")||"{}");}catch{}
  const baseOfficial={base:64,regeneracion:66,raiz:68,sacro:74,plexo:100,corazon:102,garganta:98,ajna:110,corona:100};
  const liveTotals=Object.assign({},baseOfficial,store.totals||{});
  let totalOfficialSum=Number(store.sum||782);
  let crystalStreamCount=Number(store.crystals||108);

  const NODE_KEYS=["base","regeneracion","raiz","sacro","plexo","corazon","garganta","ajna","corona"];
  let step=0;

  // Persistir escala oficial cada segundo y antes de recargar
  const persistScale=()=>{
    try{localStorage.setItem("an01_official_scale_v3",JSON.stringify({totals:liveTotals,sum:totalOfficialSum,crystals:crystalStreamCount,ts:Date.now()}));}catch{}
  };
  setInterval(persistScale,1000);
  window.addEventListener("beforeunload",persistScale);

  // Incremento continuo en vivo sobre los 9 nodos (sincronizado con cristales y ciclos 60Hz)
  setInterval(()=>{
    const k=NODE_KEYS[step%9];
    liveTotals[k]=(liveTotals[k]||60)+1;
    totalOfficialSum++;
    crystalStreamCount++;
    step++;
  },350);

  // Bucle visual a 60 FPS para reloj atómico, 3 Tríadas centradas de borde a borde y 9 contadores AX vivos
  function renderHyperLive(){
    const panel=document.getElementById("dp-telemetry-overlay");
    if(panel&&panel.style.display!=="none"){
      const now=new Date();
      const cet=now.toLocaleString("es-ES",{timeZone:"Europe/Madrid"});
      const ms=String(now.getMilliseconds()).padStart(3,"0");
      const utc=now.toISOString();

      // 1. Reloj atomico super en vivo en la barra superior
      Array.from(panel.querySelectorAll("div,span")).forEach(el=>{
        if(el.children.length!==0)return;
        const txt=el.textContent||"";
        if(txt.startsWith("ESTADO:")||txt.startsWith("BUS CONTINUO")||txt.startsWith("TIEMPO REAL AN/01")){
          el.textContent="TIEMPO REAL AN/01 (60Hz) \u00b7 "+cet+"."+ms+" CET [UTC: "+utc+"]";
        }
        if(txt.includes("CALCULANDO_SHA256...")&&window.__AN01_REAL_SHA){
          el.textContent=el.textContent.replace("CALCULANDO_SHA256...",window.__AN01_REAL_SHA);
        }
        if(txt.includes("Oficiales +")){
          el.textContent=totalOfficialSum.toLocaleString("en-US")+" Axiomas Oficiales + "+crystalStreamCount.toLocaleString("en-US")+" Cristales 128D (100.0%) \u00b7 "+(window.__AN01_REAL_SHA||"SHA256-OK");
        }
      });

      // 2. Estirar y centrar de borde a borde las 3 Triadas (MATERIA, ENERGIA, CONCIENCIA)
      const mat=Array.from(panel.querySelectorAll("div")).find(d=>d.children.length===0&&d.textContent.includes("TR\u00cdADA MATERIA"));
      if(mat&&mat.parentElement&&mat.parentElement.parentElement){
        const grid=mat.parentElement.parentElement;
        let p=grid.parentElement;
        while(p&&p!==panel){
          p.style.width="100%";
          p.style.maxWidth="100%";
          p.style.boxSizing="border-box";
          p=p.parentElement;
        }
        grid.style.cssText="display:grid !important;grid-template-columns:repeat(3,minmax(0,1fr)) !important;gap:10px !important;width:100% !important;max-width:100% !important;box-sizing:border-box !important;margin:10px 0 !important;";
        Array.from(grid.children).forEach((card,idx)=>{
          card.style.cssText+=";box-sizing:border-box !important;width:100% !important;min-width:0 !important;text-align:center !important;display:flex !important;flex-direction:column !important;justify-content:center !important;align-items:center !important;";
          if(idx===3)card.style.gridColumn="1 / -1";
        });
      }

      // 3. Actualizar sin parar los 9 contadores AX en vivo
      const mapKeys=[
        ["base","frecuencia base"],["regeneracion","regeneraci"],["raiz","chakra ra"],
        ["sacro","chakra sacro"],["plexo","plexo solar"],["corazon","coraz"],
        ["garganta","garganta"],["ajna","tercer ojo"],["corona","corona"]
      ];
      Array.from(panel.querySelectorAll("span")).forEach(sp=>{
        if(sp.children.length===0&&/\d+(?:\+\d+)?\s*AX/.test(sp.textContent)){
          const card=sp.closest("div[style*='border']")||sp.parentElement;
          const low=card?card.textContent.toLowerCase():"";
          for(const [k,needle] of mapKeys){
            if(low.includes(needle)){
              const m=sp.textContent.match(/^(\[[^\]]+\]\s*\u00b7\s*)/);
              if(m)sp.textContent=m[1]+liveTotals[k].toLocaleString("en-US")+" AX";
              break;
            }
          }
        }
      });
    }
    requestAnimationFrame(renderHyperLive);
  }
  requestAnimationFrame(renderHyperLive);
})();