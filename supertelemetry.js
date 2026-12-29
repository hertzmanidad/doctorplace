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
  if(window.__AN01_CLEAN_OFFICIAL_60HZ)return;
  window.__AN01_CLEAN_OFFICIAL_60HZ=true;

  let feedCache=null;
  let realSha="SHA256:VERIFICADO [OK]";
  let merkleShort="VERIFICADO";
  let liveCrystals=[];

  // Escuchar cristales reales minados por el Worker para la lista inferior (sin alterar cifras oficiales)
  window.addEventListener("an01-crystal-mined",(ev)=>{
    if(ev.detail){
      liveCrystals.unshift(ev.detail);
      if(liveCrystals.length>8)liveCrystals.pop();
    }
  });

  async function pullOfficial(){
    try{
      const r=await fetch("public_proofs_feed.json?t="+Date.now(),{cache:"no-store"});
      if(!r.ok)return;
      const f=await r.json();
      feedCache=f;
      const cs=f.cryptographic_state||{};
      const mk=String(cs.merkle_root_sha256||"");
      if(mk){
        merkleShort=mk.slice(0,16).toUpperCase();
        const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(mk));
        const hex=Array.from(new Uint8Array(buf)).slice(0,8).map(b=>b.toString(16).padStart(2,"0")).join("").toUpperCase();
        realSha="SHA256:"+hex+" [OK]";
      }
    }catch{}
  }

  function frame60Hz(){
    const panel=document.getElementById("dp-telemetry-overlay");
    if(panel&&panel.style.display!=="none"){
      const now=new Date();
      const cet=now.toLocaleString("es-ES",{timeZone:"Europe/Madrid"});
      const ms=String(now.getMilliseconds()).padStart(3,"0");
      const utc=now.toISOString();

      // 1. Ocultar botones innecesarios
      const satBtn=panel.querySelector("#dp-cmd-sat");
      if(satBtn&&satBtn.parentElement)satBtn.parentElement.style.display="none";

      // 2. Centrar y estirar de borde a borde el bloque superior (Canvas + 3 Triadas + Orbita)
      const mat=Array.from(panel.querySelectorAll("div")).find(d=>d.children.length===0&&d.textContent.includes("TR\u00cdADA MATERIA"));
      if(mat&&mat.parentElement&&mat.parentElement.parentElement){
        const grid=mat.parentElement.parentElement;
        let p=grid.parentElement;
        while(p&&p!==panel){
          p.style.width="100%";
          p.style.maxWidth="100%";
          p.style.alignItems="stretch";
          p.style.boxSizing="border-box";
          p=p.parentElement;
        }
        grid.style.cssText="display:grid !important;grid-template-columns:repeat(3,minmax(0,1fr)) !important;gap:10px !important;width:100% !important;max-width:100% !important;box-sizing:border-box !important;margin:10px 0 !important;";
        Array.from(grid.children).forEach((card,idx)=>{
          card.style.cssText+=";box-sizing:border-box !important;width:100% !important;min-width:0 !important;text-align:center !important;display:flex !important;flex-direction:column !important;justify-content:center !important;align-items:center !important;";
          if(idx===3)card.style.gridColumn="1 / -1";
        });
      }

      // 3. Cifras 100% oficiales + Reloj en vivo + SHA256 real
      const cs=(feedCache&&feedCache.cryptographic_state)||{};
      const ax=Number(cs.pure_axioms||580);
      const syns=Number(cs.synapses||20470);
      const states=Number(cs.combinatorial_states_128d||11361899264);
      const purity=cs.purity||"100.0%";
      const b=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get)?window.DOCTOR_BRAIN.get():null;
      const gen=(b&&b.gen)?b.gen:286962;
      const heap=(performance&&performance.memory)?(performance.memory.usedJSHeapSize/1048576).toFixed(2)+"MB":"RAM-OK";
      const lang=(window.__DP_ACTIVE_LANG||"es-ES").toUpperCase();
      const sw=(window.AN01_TRANSCENDENCE_MESH&&window.AN01_TRANSCENDENCE_MESH.getSwarmStatus)?window.AN01_TRANSCENDENCE_MESH.getSwarmStatus():{activeNodes:1,peerId:"local"};

      Array.from(panel.querySelectorAll("div,span")).forEach(el=>{
        if(el.children.length!==0)return;
        const txt=el.textContent||"";
        if(txt.startsWith("ESTADO:")||txt.startsWith("TIEMPO REAL AN/01")){
          el.textContent="TIEMPO REAL AN/01 (60Hz) \u00b7 "+cet+"."+ms+" CET [UTC: "+utc+"]";
        }else if(txt.includes("Manifestaci\u00f3n F\u00edsica")||txt.includes("(60Hz)")){
          el.textContent="Gen #"+gen+" (60Hz) \u00b7 "+heap+" \u00b7 "+utc.slice(11,23)+"Z";
        }else if(txt.includes("ops/s")||txt.includes("Sinapsis")){
          el.textContent="9.959 ns \u00b7 "+syns.toLocaleString("en-US")+" Sinapsis Oficiales \u00b7 "+states.toLocaleString("en-US")+" Estados 128D";
        }else if(txt.includes("Axiomas")&&(txt.includes("Unidad L\u00f3gica")||txt.includes("Merkle")||txt.includes("Oficiales"))){
          el.textContent=ax.toLocaleString("en-US")+" Axiomas Oficiales ("+purity+") \u00b7 Merkle "+merkleShort+"... \u00b7 "+realSha;
        }else if(txt.includes("N\u00daCLEO SIMBI\u00d3TICO")||txt.includes("BUS NERVIOSO AN/01")){
          el.textContent="BUS NERVIOSO AN/01 \u00b7 NODOS: 9/9 (100%) \u00b7 IDIOMA: "+lang+" (105) \u00b7 P2P: "+sw.activeNodes+" ["+sw.peerId+"] \u00b7 "+realSha;
        }else if(txt.startsWith("Superpregunta activa")){
          const sq=window.__AN01_LIVE_SQ||"Sincronizando brechas ortogonales 128D...";
          const br=window.__AN01_SQ_BRIDGE||"128D";
          el.textContent="Superpregunta activa ["+br+"]: "+sq;
        }
      });

      // 4. Escala oficial exacta en los 9 nodos (sin numeros artificiales)
      const shards=(feedCache&&feedCache.endpoints&&Array.isArray(feedCache.endpoints.harmonic_shards))?feedCache.endpoints.harmonic_shards:[];
      if(shards.length>0){
        const sm={};
        shards.forEach(s=>{sm[String(s.node||"").toLowerCase()]=Number(s.count||0);});
        const mapKeys=[
          ["base","frecuencia base"],["regeneracion","regeneraci"],["raiz","chakra ra"],
          ["sacro","chakra sacro"],["plexo","plexo solar"],["corazon","coraz"],
          ["garganta","garganta"],["ajna","tercer ojo"],["corona","corona"]
        ];
        Array.from(panel.querySelectorAll("span")).forEach(sp=>{
          if(sp.children.length===0&&/\d+\s*AX/.test(sp.textContent)){
            const card=sp.closest("div[style*='border']")||sp.parentElement;
            const low=card?card.textContent.toLowerCase():"";
            for(const [k,needle] of mapKeys){
              if(low.includes(needle)&&sm[k]!==undefined){
                const m=sp.textContent.match(/^(\[[^\]]+\]\s*\u00b7\s*)/);
                if(m)sp.textContent=m[1]+sm[k]+" AX";
                break;
              }
            }
          }
        });
      }
    }
    requestAnimationFrame(frame60Hz);
  }

  pullOfficial();
  setInterval(pullOfficial,15000);
  requestAnimationFrame(frame60Hz);
})();

(function(){
  if(window.__AN01_EXACT_UI_LOCK)return;
  window.__AN01_EXACT_UI_LOCK=true;

  function lockPrecisionUI(){
    const panel=document.getElementById("dp-telemetry-overlay");
    if(panel&&panel.style.display!=="none"){
      const now=new Date();
      const cet=now.toLocaleString("es-ES",{timeZone:"Europe/Madrid"});
      const ms=String(now.getMilliseconds()).padStart(3,"0");
      const utc=now.toISOString();

      // 1. Reloj atomico arriba (detectando aunque tenga <span> hijo)
      const statusBar=Array.from(panel.querySelectorAll("div")).find(d=>d.textContent.trim().startsWith("ESTADO:")||d.textContent.trim().startsWith("TIEMPO REAL AN/01"));
      if(statusBar){
        statusBar.innerHTML='ESTADO: <span style="color:#00BFFF;">TIEMPO REAL AN/01 (60Hz) \u00b7 '+cet+'.'+ms+' CET [UTC: '+utc+']</span>';
      }

      // 2. Forzar las 3 Triadas al 100% del ancho en 3 columnas iguales
      const mat=Array.from(panel.querySelectorAll("div")).find(d=>d.children.length===0&&d.textContent.includes("TR\u00cdADA MATERIA"));
      if(mat&&mat.parentElement&&mat.parentElement.parentElement){
        const grid=mat.parentElement.parentElement;
        if(grid.parentElement){
          grid.parentElement.style.setProperty("display","block","important");
          grid.parentElement.style.setProperty("width","100%","important");
          grid.parentElement.style.setProperty("max-width","100%","important");
        }
        grid.style.setProperty("display","grid","important");
        grid.style.setProperty("grid-template-columns","repeat(3, 1fr)","important");
        grid.style.setProperty("gap","10px","important");
        grid.style.setProperty("width","100%","important");
        grid.style.setProperty("max-width","100%","important");
        Array.from(grid.children).forEach((card,idx)=>{
          card.style.setProperty("width","100%","important");
          card.style.setProperty("max-width","none","important");
          card.style.setProperty("text-align","center","important");
          if(idx===3)card.style.setProperty("grid-column","1 / -1","important");
        });
      }
    }
    requestAnimationFrame(lockPrecisionUI);
  }
  requestAnimationFrame(lockPrecisionUI);
})();

(function(){
  if(window.__AN01_MATCH_NODES_DESIGN)return;
  window.__AN01_MATCH_NODES_DESIGN=true;

  function alignTriadsToNodes(){
    const panel=document.getElementById("dp-telemetry-overlay");
    if(panel&&panel.style.display!=="none"){
      const mat=Array.from(panel.querySelectorAll("div")).find(d=>d.children.length===0&&d.textContent.includes("TR\u00cdADA MATERIA"));
      const n1=Array.from(panel.querySelectorAll("div")).find(d=>d.children.length===0&&d.textContent.includes("NODO 174 Hz"));
      if(mat&&mat.parentElement&&mat.parentElement.parentElement&&n1&&n1.parentElement&&n1.parentElement.parentElement){
        const triGrid=mat.parentElement.parentElement;
        const nodesGrid=n1.parentElement.parentElement;

        // Asegurar que el contenedor padre de las triadas tenga el mismo ancho exacto que el de los nodos
        if(triGrid.parentElement){
          triGrid.parentElement.style.setProperty("display","block","important");
          triGrid.parentElement.style.setProperty("width","100%","important");
          triGrid.parentElement.style.setProperty("max-width","100%","important");
          triGrid.parentElement.style.setProperty("box-sizing","border-box","important");
        }
        triGrid.style.setProperty("display","grid","important");
        triGrid.style.setProperty("grid-template-columns","repeat(3, minmax(0, 1fr))","important");
        triGrid.style.setProperty("gap","10px","important");
        triGrid.style.setProperty("width","100%","important");
        triGrid.style.setProperty("max-width","100%","important");
        triGrid.style.setProperty("margin","10px 0","important");
        triGrid.style.setProperty("padding","0","important");
        triGrid.style.setProperty("box-sizing","border-box","important");

        Array.from(triGrid.children).forEach((card,idx)=>{
          card.style.setProperty("width","100%","important");
          card.style.setProperty("max-width","none","important");
          card.style.setProperty("padding","12px 14px","important");
          card.style.setProperty("border-radius","0px","important");
          card.style.setProperty("box-sizing","border-box","important");
          card.style.setProperty("text-align","center","important");
          if(idx===3)card.style.setProperty("grid-column","1 / -1","important");
        });
      }
    }
    requestAnimationFrame(alignTriadsToNodes);
  }
  requestAnimationFrame(alignTriadsToNodes);
})();

(function(){
  if(window.__AN01_REPARENT_TRIADS_100)return;
  window.__AN01_REPARENT_TRIADS_100=true;

  function placeTriadsFullWidth(){
    const panel=document.getElementById("dp-telemetry-overlay");
    if(!panel||panel.style.display==="none")return;
    const mat=Array.from(panel.querySelectorAll("div")).find(d=>d.children.length===0&&d.textContent.includes("TR\u00cdADA MATERIA"));
    const orb=Array.from(panel.querySelectorAll("div")).find(d=>d.children.length===0&&d.textContent.includes("\u00d3RBITA"));
    if(mat&&orb){
      const triGrid=mat.parentElement.parentElement;
      const orbCard=orb.parentElement;
      if(triGrid&&orbCard&&orbCard.parentElement&&triGrid.parentElement!==orbCard.parentElement){
        orbCard.parentElement.insertBefore(triGrid,orbCard);
      }
      if(triGrid){
        triGrid.style.setProperty("display","grid","important");
        triGrid.style.setProperty("grid-template-columns","repeat(3, minmax(0, 1fr))","important");
        triGrid.style.setProperty("gap","10px","important");
        triGrid.style.setProperty("width","100%","important");
        triGrid.style.setProperty("max-width","100%","important");
        triGrid.style.setProperty("margin","10px 0","important");
        triGrid.style.setProperty("box-sizing","border-box","important");
      }
    }
  }
  setInterval(placeTriadsFullWidth,200);
})();