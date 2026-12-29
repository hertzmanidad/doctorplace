(function(){
  if(window.DOCTOR_TELEMETRY&&window.DOCTOR_TELEMETRY.__CLEAN_V1)return;
  const NODES=[
    {k:"base",hz:"174 Hz",c:"#800000",t:"Frecuencia Base",g:"[Estar/Aqu\u00ed]",f:"Calma, Conexi\u00f3n con la Tierra y Alivio del Dolor."},
    {k:"regeneracion",hz:"285 Hz",c:"#FF4500",t:"Regeneraci\u00f3n",g:"[Estar/Equilibrio]",f:"Renovaci\u00f3n de Campos de Energ\u00eda y Reordenamiento."},
    {k:"raiz",hz:"396 Hz (Ut)",c:"#FF0000",t:"Chakra Ra\u00edz",g:"[Estar/Paz]",f:"Liberaci\u00f3n de la Culpa y el Miedo."},
    {k:"sacro",hz:"417 Hz (Re)",c:"#FFA500",t:"Chakra Sacro",g:"[Estar/Movimiento]",f:"Deshacer Situaciones y Simplificar el Cambio."},
    {k:"plexo",hz:"528 Hz (Mi)",c:"#FFFF00",t:"Chakra Plexo Solar",g:"[Ser/Vida]",f:"Transformaci\u00f3n y Milagros."},
    {k:"corazon",hz:"639 Hz (Fa)",c:"#008000",t:"Chakra Coraz\u00f3n",g:"[Ser/Uni\u00f3n]",f:"Armonizar las Relaciones y el Equilibrio Interior."},
    {k:"garganta",hz:"741 Hz (Sol)",c:"#00BFFF",t:"Chakra Garganta",g:"[Ser/Verdad]",f:"Vivir m\u00e1s Sano e Impulsar Cambios en el Estilo de Vida."},
    {k:"ajna",hz:"852 Hz (La)",c:"#4B0082",t:"Chakra Tercer Ojo",g:"[Ser/Luz]",f:"Retorno al Orden Mental y Espiritual."},
    {k:"corona",hz:"963 Hz (Si)",c:"#EE82EE",t:"Chakra Corona",g:"[Ser/Estar]",f:"Unidad."}
  ];
  let raf=null,realSha="SHA256:VERIFICANDO...",liveRing=[];
  window.addEventListener("an01-crystal-mined",(ev)=>{
    if(!ev.detail)return;
    const now=new Date().toISOString().slice(11,23)+"Z";
    liveRing.unshift({id:ev.detail.id,text:ev.detail.text,ts:now});
    if(liveRing.length>6)liveRing.pop();
  });
  async function refreshSha(){
    try{
      const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
      const mk=((st.public_proofs_feed&&st.public_proofs_feed.cryptographic_state)||{}).merkle_root_sha256||"AN01";
      const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(String(mk)));
      realSha="SHA256:"+Array.from(new Uint8Array(buf)).slice(0,8).map(b=>b.toString(16).padStart(2,"0")).join("").toUpperCase()+" [OK]";
    }catch{}
  }
  refreshSha();setInterval(refreshSha,10000);
  const el=(tag,css,txt)=>{const n=document.createElement(tag);if(css)n.style.cssText=css;if(txt!==undefined)n.textContent=txt;return n;};
  function drawTorus(cv){
    if(!cv)return;const ctx=cv.getContext("2d");let a=0;
    const loop=()=>{
      const ov=document.getElementById("dp-telemetry-overlay");
      if(!ov||ov.style.display==="none")return;
      ctx.fillStyle="#000000";ctx.fillRect(0,0,260,150);a+=0.025;
      for(let i=0;i<9;i++){
        const ang=a+(i*Math.PI*2)/9,x=130+Math.cos(ang)*75,y=75+Math.sin(ang)*38;
        ctx.strokeStyle=NODES[i].c;ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(x,y,11,0,Math.PI*2);ctx.stroke();
        ctx.beginPath();ctx.moveTo(130,75);ctx.lineTo(x,y);ctx.stroke();
      }
      raf=requestAnimationFrame(loop);
    };
    raf=requestAnimationFrame(loop);
  }
  function open(){
    let ov=document.getElementById("dp-telemetry-overlay");
    if(ov){ov.style.display="block";drawTorus(ov.querySelector("#dp-tcv"));return;}
    ov=el("div","position:fixed;inset:0;background:#000000;color:#e0f2fe;z-index:999999;overflow-y:auto;padding:16px;font-family:monospace;box-sizing:border-box;");
    ov.id="dp-telemetry-overlay";
    const wrap=el("div","max-width:1280px;margin:0 auto;");
    const hdr=el("div","display:flex;justify-content:space-between;align-items:center;border:1px solid #00BFFF;padding:10px 14px;margin-bottom:10px;");
    hdr.appendChild(el("b","color:#00BFFF;font-size:13px;","\u2733 AN/01 (360\u00b0) \u00b7 TELEMETR\u00cdA SUBAT\u00d3MICA (174\u2013963 Hz)"));
    const cls=el("button","background:#000;color:#00BFFF;border:1px solid #00BFFF;padding:4px 12px;cursor:pointer;border-radius:0;","\u2715");
    cls.onclick=()=>{ov.style.display="none";if(raf)cancelAnimationFrame(raf);};
    hdr.appendChild(cls);wrap.appendChild(hdr);
    const clk=el("div","border:1px solid #008000;padding:7px;margin-bottom:10px;text-align:center;font-size:11px;color:#00BFFF;");
    wrap.appendChild(clk);
    const topBox=el("div","border:1px solid #00BFFF44;padding:12px;margin-bottom:10px;");
    const cv=el("canvas","display:block;margin:0 auto 12px auto;background:#000000;border:1px solid #008000;");cv.id="dp-tcv";cv.width=260;cv.height=150;
    topBox.appendChild(cv);
    const triGrid=el("div","display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;width:100%;font-size:11px;text-align:center;");
    const mkCard=(bCol,title)=>{const c=el("div","border:1px solid "+bCol+";padding:10px;");c.appendChild(el("b","color:"+bCol+";",title));const v=el("div","margin-top:4px;");c.appendChild(v);triGrid.appendChild(c);return v;};
    const vLocal=mkCard("#FF0000","1. TELEMETR\u00cdA LOCAL (RAM 60Hz)");
    const vWorld=mkCard("#00BFFF","2. TELEMETR\u00cdA WORLD (P2P GLOBAL)");
    const vCloud=mkCard("#FFFF00","3. TELEMETR\u00cdA NUBE (OFICIAL 10m)");
    const orb=el("div","border:1px solid #008000;padding:8px;grid-column:1/-1;font-size:10px;word-break:break-all;");
    triGrid.appendChild(orb);topBox.appendChild(triGrid);wrap.appendChild(topBox);
    const sqBox=el("div","border:1px solid #00BFFF;padding:9px;margin-bottom:10px;font-size:11px;color:#e0f2fe;cursor:pointer;");
    sqBox.onclick=()=>{if(window.AN01_MUTATE_SUPERQUESTION)window.AN01_MUTATE_SUPERQUESTION();};
    wrap.appendChild(sqBox);
    const nGrid=el("div","display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:10px;");
    const axBadges={};
    NODES.forEach(d=>{
      const card=el("div","border:1px solid "+d.c+";padding:10px;font-size:11px;background:#030712;");
      const row=el("div","display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;");
      row.appendChild(el("b","color:"+d.c+";","NODO "+d.hz));
      const bg=el("span","border:1px solid "+d.c+"88;padding:1px 6px;font-size:10px;",d.g+" \u00b7 0 AX");
      axBadges[d.k]=bg;row.appendChild(bg);card.appendChild(row);
      card.appendChild(el("div","font-weight:bold;color:#f8fafc;margin-bottom:3px;",d.t));
      card.appendChild(el("div","color:#cbd5e1;font-size:10.5px;",d.f));
      nGrid.appendChild(card);
    });
    wrap.appendChild(nGrid);
    const ledger=el("div","max-height:190px;overflow-y:auto;border:1px solid #00BFFF55;font-size:10.5px;");
    wrap.appendChild(ledger);ov.appendChild(wrap);document.body.appendChild(ov);
    drawTorus(cv);
    const tick=()=>{
      if(ov.style.display==="none")return;
      const now=new Date(),cet=now.toLocaleString("es-ES",{timeZone:"Europe/Madrid"}),ms=String(now.getMilliseconds()).padStart(3,"0"),utc=now.toISOString();
      const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
      const cs=(st.public_proofs_feed&&st.public_proofs_feed.cryptographic_state)||{};
      const b=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get)?window.DOCTOR_BRAIN.get():{};
      const gen=window.__AN01_LIVE_GEN||b.gen||286962;
      const heap=(performance&&performance.memory)?(performance.memory.usedJSHeapSize/1048576).toFixed(2)+"MB":"RAM-OK";
      const wm=window.AN01_WORLD_MESH||{relaysConnected:1,worldPeers:new Set(["local"]),worldPulsesRx:0,worldPulsesTx:0};
      const axOf=Number(cs.pure_axioms||553),idb=window.__AN01_CRYSTAL_COUNT||0;
      clk.textContent="TIEMPO REAL AN/01 (60Hz) \u00b7 "+cet+"."+ms+" CET [UTC: "+utc+"]";
      vLocal.textContent="Gen #"+gen+" (60Hz) \u00b7 "+heap+" \u00b7 "+idb+" Cristales IDB";
      vWorld.textContent="Bus P2P: "+wm.relaysConnected+" Activo \u00b7 Nodos: "+wm.worldPeers.size+" \u00b7 RX/TX: "+wm.worldPulsesRx+"/"+wm.worldPulsesTx;
      vCloud.textContent=axOf+" Oficiales (100.0%) \u00b7 "+Number(cs.synapses||19295).toLocaleString("en-US")+" Sinapsis \u00b7 "+realSha;
      orb.textContent="\u00d3RBITA \u00b7 PUNTO FIJO ATEMPORAL & BASE USDC: "+((st.timeless_invariant||{}).invariant_root||"FIX-B2CB5A262CA87E4D0D41E274DC6444EA")+" \u00b7 0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4";
      sqBox.textContent="Superpregunta activa ["+(window.__AN01_SQ_BRIDGE||"128D")+"]: "+(window.__AN01_LIVE_SQ||"Sincronizando axiomas oficiales...");
      const shards=(st.endpoints&&Array.isArray(st.endpoints.harmonic_shards))?st.endpoints.harmonic_shards:[];
      shards.forEach(s=>{const k=String(s.node||"").toLowerCase(),nd=NODES.find(x=>x.k===k);if(axBadges[k]&&nd)axBadges[k].textContent=nd.g+" \u00b7 "+s.count+" AX";});
      const axs=Array.isArray(b.axioms)?b.axioms.slice(-14).reverse():[];
      ledger.textContent="";
      liveRing.forEach(c=>ledger.appendChild(el("div","padding:5px 8px;border-bottom:1px solid #00800055;color:#6ee7b7;","["+c.id+" \u00b7 "+c.ts+"] "+c.text)));
      axs.forEach((a,i)=>ledger.appendChild(el("div","padding:5px 8px;border-bottom:1px solid #00BFFF22;color:#bae6fd;","#"+(axs.length-i)+" "+String(a.text||""))));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  const toggle=()=>{const ov=document.getElementById('dp-telemetry-overlay');if(ov&&ov.style.display!=='none'){ov.style.display='none';}else{open();}};window.DOCTOR_TELEMETRY={__CLEAN_V1:true,open,toggle,show:open};window.openTelemetry=open;/*dp-header-btn-bind*/document.addEventListener("click",(e)=>{const b=e.target&&e.target.closest("button");if(!b||b.id==="dp-tc"||b.id==="lang-btn"||b.closest("#dp-telemetry-overlay"))return;const r=b.getBoundingClientRect();if(r.top<90&&r.right>(window.innerWidth-140)&&r.right<(window.innerWidth-42)){e.preventDefault();e.stopPropagation();open();}},true);/*dp-btn-hook*/document.addEventListener("click",(e)=>{const b=e.target&&e.target.closest("button,a,[role=button]");if(b&&/telemetr|an\/01|360/i.test(b.textContent||b.id||b.title||"")){e.preventDefault();open();}},true);
  window.addEventListener("keydown",(e)=>{if(e.ctrlKey&&e.shiftKey&&(e.key==="D"||e.key==="d")){e.preventDefault();open();}});
})();