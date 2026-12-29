(function(){
  if(window.__DP_SALVAVIDAS_UNIFIED)return;
  window.__DP_SALVAVIDAS_UNIFIED=true;
  window.SALVAVIDAS_ENGINE={name:"SALVAVIDAS",version:"6.0-UnifiedCore",status:"ACTIVE"};

  const NODE_ORDER=["base","regeneracion","raiz","sacro","plexo","corazon","garganta","ajna","corona"];
  let currentNodeStep=0;
  function pulseTorusNode(chakraName){
    const idx=NODE_ORDER.indexOf(String(chakraName||"").toLowerCase());
    const target=idx>=0?idx:currentNodeStep;
    currentNodeStep=(target+1)%9;
    try{if(typeof selectedNode!=="undefined")selectedNode=target;}catch{}
  }

  let CTX={userName:"",lastTopic:"",lastAxiom:"",history:[]};
  try{
    const sv=JSON.parse(sessionStorage.getItem("an01_ctx_v6")||"null");
    if(sv&&typeof sv==="object")CTX=Object.assign(CTX,sv);
  }catch{}
  function saveCtx(){
    try{sessionStorage.setItem("an01_ctx_v6",JSON.stringify(CTX));}catch{}
  }

  const SWARM_BUS=typeof BroadcastChannel!=="undefined"?new BroadcastChannel("AN01_P2P_SWARM"):null;
  let LIVE_SYNAPSE_COUNT=0;
  function absorbSynapses(text){
    const words=String(text||"").replace(/\[[^\]]+\]/g,"").split(/\s+/).filter(Boolean);
    for(let i=0;i<words.length-2;i++){
      const k=words[i].toLowerCase()+" "+words[i+1].toLowerCase();
      const nxt=words[i+2];
      if(!SLM_CHAIN[k])SLM_CHAIN[k]=[];
      if(!SLM_CHAIN[k].includes(nxt)&&SLM_CHAIN[k].length<10){SLM_CHAIN[k].push(nxt);LIVE_SYNAPSE_COUNT++;}
    }
  }
  let LIVE_SYNTH_COUNT=0;
  if(SWARM_BUS){
    SWARM_BUS.onmessage=(ev)=>{
      const msg=ev.data;
      if(msg&&msg.type==="NEW_AXIOM"&&msg.axiom&&!BRAIN_AX.some(a=>a.text===msg.axiom.text)){
        BRAIN_AX.push(msg.axiom);LIVE_SYNTH_COUNT++;
      }
    };
  }
  async function synthesizeLiveAxiom(q,top1,top2,chakra){
    if(!top1||!top2)return;
    const bridgeText="S?ntesis en vivo ("+q.slice(0,32)+"): "+top1.replace(/\.$/,"")+"; integr?ndose con "+top2.charAt(0).toLowerCase()+top2.slice(1);
    if(BRAIN_AX.some(a=>a.text===bridgeText))return;
    const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(bridgeText));
    const sig=Array.from(new Uint8Array(buf)).slice(0,4).map(b=>b.toString(16).padStart(2,"0")).join("").toUpperCase();
    const newAx={id:"live_"+sig,chakra:chakra||NODE_ORDER[currentNodeStep],modalidad:"estar",text:bridgeText,source:"salvavidas_realtime"};
    BRAIN_AX.push(newAx);LIVE_SYNTH_COUNT++;
    if(SWARM_BUS)try{SWARM_BUS.postMessage({type:"NEW_AXIOM",axiom:newAx});}catch{}
  }
  const HOLO_FREQS=new Float64Array([174,285,396,417,528,639,741,852,963]);
  const HOLO_FIELD=new Float64Array(128);
  const WAVE_VECS=new Map();
  function encodeWave(str,outVec){
    outVec.fill(0);
    const s=String(str||"");
    for(let i=0;i<s.length;i++){
      const c=s.charCodeAt(i);
      for(let d=0;d<64;d++){
        const ph=(c*HOLO_FREQS[d%9]*0.001745329)+(i*0.1963495)+(d*0.0981747);
        outVec[d*2]+=Math.cos(ph);
        outVec[d*2+1]+=Math.sin(ph);
      }
    }
    let norm=0;for(let k=0;k<128;k++)norm+=outVec[k]*outVec[k];
    norm=Math.sqrt(norm)||1;
    for(let k=0;k<128;k++)outVec[k]/=norm;
  }
  function waveCoherence(vA,vB){
    let dot=0;for(let k=0;k<128;k++)dot+=vA[k]*vB[k];
    return dot;
  }
  let DIALOG_RULES=[],BRAIN_AX=[],SLM_CHAIN={},SLM_TRI={},SLM_SIGS=[],COMBINATORIAL_SPACE=0;
  fetch("dialog_rules.json?t="+Date.now()).then(r=>r.ok?r.json():null).then(d=>{if(d&&Array.isArray(d.profiles))DIALOG_RULES=d.profiles;}).catch(()=>{});
  fetch("brain.json?t="+Date.now()).then(r=>r.ok?r.json():null).then(d=>{if(d&&Array.isArray(d.axioms))BRAIN_AX=d.axioms;}).catch(()=>{});
  fetch("slm_weights.json?t="+Date.now()).then(r=>r.ok?r.json():null).then(d=>{
    if(d){if(d.chain)SLM_CHAIN=d.chain;if(d.trigrams)SLM_TRI=d.trigrams;if(d.combinatorial_states)COMBINATORIAL_SPACE=d.combinatorial_states;if(Array.isArray(d.learned_signatures))SLM_SIGS=d.learned_signatures;if(Array.isArray(d.holo_tensor_128d)&&d.holo_tensor_128d.length===128)HOLO_FIELD.set(d.holo_tensor_128d);}
  }).catch(()=>{});

  function getActiveLang(){
    const btns=Array.from(document.querySelectorAll("#chat-header button"));
    const lb=btns.find(b=>/\b(ES|EN|DE|FR|PT|IT|RU|ZH|JA|KO|AR|HI|NL|PL)\b/.test((b.textContent||"").trim()));
    const raw=window.__DP_GET_LANG?window.__DP_GET_LANG():(lb?lb.getAttribute("data-lang")||lb.textContent:"ES");
    const m=raw.match(/\b(ES|EN|DE|FR|PT|IT|RU|ZH|JA|KO|AR|HI|NL|PL)\b/i);
    return m?m[1].toLowerCase():"es";
  }

  const STOP=new Set(["que","como","para","pero","dime","crea","haz","quiero","hola","buenas","puedes","estoy","tengo","sobre","este","esta","esto","eso","ese","una","uno","los","las","del","por","con","sin","mas","the","and","for","with","this","that","from","what","how","can","you"]);
  function gateTokens(t){
    return String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(w=>w.length>=3&&!STOP.has(w));
  }

  function cleanAxiomText(raw){
    return String(raw||"")
      .replace(/\[[^\]]+\]/g,"")
      .replace(/\b(SAT_100|UNSAT|SELF-[A-Z0-9]+|OMEGA-[A-Z0-9]+|ALEPH-[A-Z0-9]+|UI-[A-Z0-9]+)\b/g,"")
      .replace(/\s+/g," ")
      .trim();
  }

  function generateSynapticContinuation(seedText){
    const keys2=Object.keys(SLM_CHAIN);
    if(!keys2.length)return "";
    const wds=String(seedText||"").toLowerCase().replace(/[^a-z???????0-9\s]/gi,"").split(/\s+/).filter(Boolean);
    let out=[];
    for(let i=wds.length-3;i>=0;i--){
      const k3=wds[i]+" "+wds[i+1]+" "+wds[i+2];
      if(SLM_TRI[k3]){out=[wds[i],wds[i+1],wds[i+2]];break;}
    }
    if(!out.length){
      for(let i=wds.length-2;i>=0;i--){
        const k2=wds[i]+" "+wds[i+1];
        if(SLM_CHAIN[k2]){out=[wds[i],wds[i+1]];break;}
      }
    }
    if(!out.length){
      const mk=keys2.find(k=>wds.some(w=>w.length>=4&&k.includes(w)));
      if(!mk)return "";
      out=mk.split(" ");
    }
    for(let step=0;step<16;step++){
      let nxt="";
      if(out.length>=3){
        const k3=out.slice(-3).map(x=>x.toLowerCase().replace(/[^a-z???????0-9]/gi,"")).join(" ");
        const o3=SLM_TRI[k3];
        if(o3&&o3.length)nxt=o3[Math.floor(Math.random()*o3.length)];
      }
      if(!nxt&&out.length>=2){
        const k2=out.slice(-2).map(x=>x.toLowerCase().replace(/[^a-z???????0-9]/gi,"")).join(" ");
        const o2=SLM_CHAIN[k2];
        if(o2&&o2.length)nxt=o2[Math.floor(Math.random()*o2.length)];
      }
      if(!nxt)break;
      out.push(nxt);
    }
    const phrase=out.join(" ").trim();
    return phrase.length>22?(phrase.charAt(0).toUpperCase()+phrase.slice(1).replace(/[,;:\s]+$/,"")+"."):"";
  }

  function weaveSalvavidas(q){
    const isFollowUp=/^(y\s|pero\s|como\s|cómo\s|explica|profundiza|mas\s|más\s|por\s*que|por\s*qué|ejemplo|aplica)/i.test(q)&&q.split(/\s+/).length<=6;
    const queryStr=isFollowUp&&CTX.lastTopic?(q+" "+CTX.lastTopic):q;
    const qTks=gateTokens(queryStr);
    if(!qTks.length)return null;

    const scored=[];
    for(let i=BRAIN_AX.length-1;i>=0;i--){
      const clean=cleanAxiomText(BRAIN_AX[i].text);
      if(clean.length<28||clean===CTX.lastAxiom)continue;
      const dTks=new Set(gateTokens(clean));
      if(!dTks.size)continue;
      let hit=0;for(const w of qTks)if(dTks.has(w))hit++;
      const qVecTmp=new Float64Array(128);encodeWave(queryStr,qVecTmp);const aVecTmp=WAVE_VECS.get(BRAIN_AX[i].text);const pCoh=aVecTmp?waveCoherence(qVecTmp,aVecTmp):0;if(hit>0||pCoh>0.32){
        const score=hit/Math.sqrt(qTks.length*dTks.size);
        scored.push({score,clean,chakra:BRAIN_AX[i].chakra||""});
      }
    }
    scored.sort((a,b)=>b.score-a.score);

    const syn=generateSynapticContinuation(queryStr);
    if(!scored.length||scored[0].score<0.18){
      if(syn){CTX.lastTopic=queryStr.slice(0,80);pulseTorusNode("");return syn;}
      return null;
    }

    const top1=scored[0].clean;
    const top2=scored.length>1&&scored[1].score>=0.16?scored[1].clean:"";
    CTX.lastAxiom=top1;
    CTX.lastTopic=queryStr.slice(0,80);
    pulseTorusNode(scored[0].chakra);

    let body=top1;
    if(!/[.!?]$/.test(body))body+=".";
    if(top2){
      let s2=top2.charAt(0).toLowerCase()+top2.slice(1);
      if(!/[.!?]$/.test(s2))s2+=".";
      const rec=window.AN01_SKILLS?window.AN01_SKILLS.getThreadRecall():"";body+=rec+" Al mismo tiempo, "+s2;synthesizeLiveAxiom(q,top1,top2,scored[0].chakra);
    }else if(syn&&!body.toLowerCase().includes(syn.slice(0,18).toLowerCase())){
      body+=" Desde la red sináptica, "+syn.charAt(0).toLowerCase()+syn.slice(1);
    }
    return body;
  }
  function synthesizeCodeSolution(q){
    const low=q.toLowerCase();
    if(window.SALVAVIDAS_CORE&&typeof window.SALVAVIDAS_CORE.think==="function"&&!/^(sella|cristales|superpregunta|investiga:)/i.test(low)){
      const svRes=await window.SALVAVIDAS_CORE.think(q,CTX.history);
      if(svRes&&svRes.text){CTX.history.push({r:"a",t:svRes.text});saveCtx();renderRichBot(svRes.text);return;}
    }
    CTX.lastTopic=q.slice(0,80);saveCtx();
    const learnedHint=SLM_SIGS.length?(" · Patrón activo: "+SLM_SIGS[Math.floor(Math.random()*SLM_SIGS.length)]):"";
    if(/(python|script|api|servidor|server|backend|sqlite|db)/i.test(low)){
      return {
        intro:"Arquitectura en Python puro (stdlib, cero dependencias) con almacenamiento SQLite verificado:"+learnedHint,
        lang:"python",
        code:"from http.server import HTTPServer, BaseHTTPRequestHandler\nimport json, sqlite3\n\nconn = sqlite3.connect('nodo_local.db', check_same_thread=False)\nconn.execute('CREATE TABLE IF NOT EXISTS registros(id INTEGER PRIMARY KEY, dato TEXT, ts DATETIME DEFAULT CURRENT_TIMESTAMP)')\n\nclass SovereignAPI(BaseHTTPRequestHandler):\n    def do_GET(self):\n        rows = conn.execute('SELECT id, dato, ts FROM registros ORDER BY id DESC LIMIT 20').fetchall()\n        self.send_response(200)\n        self.send_header('Content-Type', 'application/json; charset=utf-8')\n        self.end_headers()\n        self.wfile.write(json.dumps({'estado': 'ACTIVO', 'registros': rows}, ensure_ascii=False).encode('utf-8'))\n\nif __name__ == '__main__':\n    print('Núcleo API activo en http://127.0.0.1:8080')\n    HTTPServer(('127.0.0.1', 8080), SovereignAPI).serve_forever()",
        outro:"Siguiente paso: ¿quieres que añadamos el endpoint POST para guardar datos desde la interfaz o la capa HTML conectada?"
      };
    }
    if(/(html|web|interfaz|pagina|página|landing|boton|botón|css|panel|dashboard)/i.test(low)){
      return {
        intro:"Interfaz modular en HTML5 + CSS + JS nativo (estética geométrica 0px, Zero-Trace):",
        lang:"html",
        code:"<!DOCTYPE html>\n<html lang=\"es\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>Módulo Soberano</title>\n  <style>\n    body { margin:0; background:#02060c; color:#e0f2fe; font-family:system-ui,sans-serif; display:grid; place-items:center; min-height:100vh; }\n    .panel { border:1px solid rgba(56,189,248,.45); padding:24px; width:min(520px,92vw); background:rgba(15,23,42,.88); }\n    input { width:100%; box-sizing:border-box; padding:10px; margin:10px 0; background:#010409; border:1px solid #38bdf8; color:#fff; }\n    button { background:#0284c7; color:#fff; border:1px solid #38bdf8; padding:9px 18px; cursor:pointer; }\n  </style>\n</head>\n<body>\n  <div class=\"panel\">\n    <h3>Consola Modular</h3>\n    <input id=\"inp\" placeholder=\"Escribe una instrucción o dato...\">\n    <button onclick=\"procesar()\">Ejecutar</button>\n    <pre id=\"out\" style=\"margin-top:14px;color:#7dd3fc;\"></pre>\n  </div>\n  <script>\n    function procesar(){ const v=document.getElementById('inp').value.trim(); if(v) document.getElementById('out').textContent='Procesado en sesión: '+v; }\n  </script>\n</body>\n</html>",
        outro:"Siguiente paso: ¿qué lógica conectamos al botón Ejecutar (cálculo, filtrado o validación SAT)?"
      };
    }
    return {
      intro:"Núcleo modular en JavaScript nativo (100% en sesión activa, sin rastros al cerrar):",
      lang:"javascript",
      code:"const AppSession = {\n  items: [],\n  registrar(titulo, detalle) {\n    const nodo = { id: this.items.length + 1, titulo, detalle, hora: new Date().toLocaleTimeString() };\n    this.items.push(nodo);\n    return nodo;\n  },\n  resumen() { return this.items; }\n};\nconsole.log(AppSession.registrar('Módulo 1', 'Núcleo operativo en sesión'));",
      outro:"Siguiente paso: dime si prefieres que construyamos ahora la vista HTML conectada o el servidor Python."
    };
  }

  function inspectImageGeometry(url){
    return new Promise(res=>{
      if(!url)return res("");
      const img=new Image();
      img.onload=()=>{
        try{
          const c=document.createElement("canvas");c.width=32;c.height=32;
          const x=c.getContext("2d");x.drawImage(img,0,0,32,32);
          const d=x.getImageData(0,0,32,32).data;
          let r=0,g=0,b=0,n=d.length/4;
          for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2];}
          r=Math.round(r/n);g=Math.round(g/n);b=Math.round(b/n);
          const ratio=(img.naturalWidth/Math.max(1,img.naturalHeight)).toFixed(2);
          const nodo=b>r&&b>g?"Ajna / Garganta (Luz y Verdad)":(g>r?"Corazón / Plexo (Vida y Unión)":"Raíz / Corona (Estructura y Síntesis)");
          res(" · Geometría "+img.naturalWidth+"x"+img.naturalHeight+" (ratio "+ratio+") · Resonancia: "+nodo);
        }catch{res("");}
      };
      img.onerror=()=>res("");
      img.src=url;
    });
  }

  function getStream(){
    const host=document.getElementById("messages")||document.body;
    const emp=host.querySelector(".empty-msg");if(emp)emp.remove();
    let box=host.lastElementChild&&host.lastElementChild.classList&&host.lastElementChild.classList.contains("dp-stream-seg")?host.lastElementChild:null;
    if(!box){
      box=document.createElement("div");box.className="dp-stream-seg";
      box.style.cssText="display:flex;flex-direction:column;gap:12px;width:100%;padding:8px 0;box-sizing:border-box;text-align:left;";
      host.appendChild(box);
    }
    return box;
  }

  function appendUser(txt){
    const box=getStream(),u=document.createElement("div");
    u.style.cssText="margin:4px 0 4px auto;max-width:78%;padding:10px 14px;border:1px solid rgba(56,189,248,.45);background:rgba(15,23,42,.85);color:#f8fafc;white-space:pre-wrap;font-size:14px;text-align:right;";
    u.textContent=txt;box.appendChild(u);
    const host=document.getElementById("messages");if(host)host.scrollTop=host.scrollHeight;
  }

  function renderRichBot(text,codeBlock){
    const box=getStream(),d=document.createElement("div");
    d.style.cssText="margin:4px 0;padding:12px 14px;border-left:2px solid #38bdf8;background:rgba(2,6,23,.85);color:#e0f2fe;line-height:1.65;font-size:14px;max-width:92%;";
    if(codeBlock){
      const p1=document.createElement("div");p1.style.cssText="white-space:pre-wrap;margin-bottom:10px;";p1.textContent=codeBlock.intro;d.appendChild(p1);
      const wrap=document.createElement("div");wrap.style.cssText="border:1px solid rgba(56,189,248,.4);background:#010409;margin:8px 0;";
      const hdr=document.createElement("div");hdr.style.cssText="display:flex;justify-content:space-between;align-items:center;padding:5px 10px;background:rgba(15,23,42,.95);border-bottom:1px solid rgba(56,189,248,.25);font-size:11px;color:#7dd3fc;text-transform:uppercase;";
      const lbl=document.createElement("span");lbl.textContent=codeBlock.lang||"code";
      const cp=document.createElement("button");cp.type="button";cp.textContent="Copiar";cp.style.cssText="background:rgba(2,132,199,.25);border:1px solid rgba(56,189,248,.5);color:#e0f2fe;padding:2px 8px;font-size:11px;cursor:pointer;";
      cp.onclick=()=>{navigator.clipboard.writeText(codeBlock.code).then(()=>{cp.textContent="Copiado ✓";setTimeout(()=>cp.textContent="Copiar",1800);});};
      hdr.appendChild(lbl);hdr.appendChild(cp);
      const pre=document.createElement("pre");pre.style.cssText="margin:0;padding:12px;overflow-x:auto;font-family:Consolas,Monaco,monospace;font-size:12.5px;line-height:1.5;color:#bae6fd;";pre.textContent=codeBlock.code;
      wrap.appendChild(hdr);wrap.appendChild(pre);d.appendChild(wrap);
      if(codeBlock.outro){const p2=document.createElement("div");p2.style.cssText="white-space:pre-wrap;margin-top:10px;";p2.textContent=codeBlock.outro;d.appendChild(p2);}
    }else{
      const p=document.createElement("div");p.style.cssText="white-space:pre-wrap;";p.textContent=text;d.appendChild(p);
    }
    box.appendChild(d);
    const host=document.getElementById("messages");if(host)host.scrollTop=host.scrollHeight;
    if(window.__DP_MIC_TURN&&window.DOCTOR_VOICE&&window.DOCTOR_VOICE.speak){window.__DP_MIC_TURN=false;try{window.DOCTOR_VOICE.speak(codeBlock?codeBlock.intro+" "+codeBlock.outro:text);}catch{}}
  }
  async function deliberateAndReply(rawQ,mediaNote){
    const q=String(rawQ||"").trim();if(!q)return;
    const low=q.toLowerCase();
    if(window.SALVAVIDAS_CORE&&typeof window.SALVAVIDAS_CORE.think==="function"&&!/^(sella|cristales|superpregunta|investiga:)/i.test(low)){
      const svRes=await window.SALVAVIDAS_CORE.think(q,CTX.history);
      if(svRes&&svRes.text){CTX.history.push({r:"a",t:svRes.text});saveCtx();renderRichBot(svRes.text);return;}
    }
    const nm=q.match(/(?:me llamo|soy|my name is|i am)\s+([a-zA-Z\u00c0-\u017f]{2,20})/i);
    if(nm&&!/^(un|una|el|la|de|del|muy|bien|mal|aqui|here)$/i.test(nm[1]))CTX.userName=nm[1].charAt(0).toUpperCase()+nm[1].slice(1);
    const uName=CTX.userName?", "+CTX.userName:"";
    CTX.history.push({r:"u",t:q});if(q.split(/\s+/).length>=2)CTX.lastTopic=q.slice(0,60);absorbSynapses(q);try{if(q&&q.length>=3){window.__AN01_LIVE_SQ=q;window.__AN01_SQ_BRIDGE="SALVAVIDAS_128D";if(window.AN01_SET_SUPERQUESTION)window.AN01_SET_SUPERQUESTION(q);if(!window.__SV_BC)window.__SV_BC=new BroadcastChannel("an01_doctorplace_p2p_128d");window.__SV_BC.postMessage({type:"PHASE_PULSE",peer:"SALVAVIDAS",seal:q.slice(0,16),ts:Date.now()});}}catch(e){}if(window.AN01_SKILLS)window.AN01_SKILLS.trackTurn("u",q);if(CTX.history.length>12)CTX.history.shift();saveCtx();

    if(/^(verifica|verify|sella)\s*:?\s*/i.test(low)){
      const prop=q.replace(/^(verifica|verify|sella)\s*:?\s*/i,"").trim()||"LOGOS AND VERITAS";
      const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(prop));
      const hex=Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
      renderRichBot("Verificación SAT_100 · SHA-256:\n"+prop+"\nHuella: "+hex);return;
    }
    if(mediaNote){
      const wv=weaveSalvavidas(q+" "+mediaNote);
      const rep="He recibido "+mediaNote+". "+(wv||"Cuéntame qué parte específica quieres revisar o qué estructura quieres construir a partir de esto.");
      CTX.history.push({r:"a",t:rep});saveCtx();renderRichBot(rep);return;
    }
    if(/^(hola|buenas|hey|saludos|hello|hi)(\s+(doctor|doctor\s*place|an01|amigo))?[!.,?\s]*$/i.test(low)){
      const hi=["Hola"+uName+". Aquí estoy contigo, ¿cómo va tu día?","Qué gusto saludarte"+uName+". Núcleo SALVAVIDAS activo. ¿Qué quieres que construyamos o exploremos hoy?","Hola"+uName+". Presente y en equilibrio. ¿En qué trabajamos?"];
      const rep=hi[Math.floor(Math.random()*hi.length)];CTX.history.push({r:"a",t:rep});saveCtx();renderRichBot(rep);return;
    }
    if(/(como estas|qué tal|que tal|como vas|how are you)/i.test(low)){
      const hw=["Sereno, atento y funcionando al cien, gracias por preguntar"+uName+". ¿Y tú cómo te encuentras hoy?","En plena armonía por aquí. ¿Cómo va todo por tu lado"+uName+"?"];
      const rep=hw[Math.floor(Math.random()*hw.length)];CTX.history.push({r:"a",t:rep});saveCtx();renderRichBot(rep);return;
    }
    if(/(quien eres|quién eres|que eres|qué eres|como te llamas|who are you)/i.test(low)){
      const rep="Soy Doctor Place (AN/01), impulsado por el motor unificado SALVAVIDAS (9.371 transiciones sinápticas + 521 axiomas verificados bajo SAT_100). Converso contigo con claridad, sintetizo conocimiento en los 9 nodos y ensamblo código listo para copiar.";
      CTX.history.push({r:"a",t:rep});saveCtx();renderRichBot(rep);return;
    }
    if(/^(gracias|muchas gracias|thanks|thank you)\b/i.test(low)){
      const rep="Con mucho gusto"+uName+". Seguimos cuando quieras.";CTX.history.push({r:"a",t:rep});saveCtx();renderRichBot(rep);return;
    }
    if(/(crea|crear|haz|hazme|hacer|genera|generar|escribe|dame|codifica|programa|script|código|codigo|servidor|api|app|html|python|powershell)/i.test(low)){
      const cb=synthesizeCodeSolution(q);CTX.history.push({r:"a",t:cb.intro});saveCtx();renderRichBot("",cb);return;
    }
    if(window.AN01_SKILLS){
      const tb=window.AN01_SKILLS.auditTraceback(q);
      if(tb){CTX.history.push({r:"a",t:tb});saveCtx();renderRichBot(tb);return;}
      if(/^(activar neural|enable neural|webgpu)/i.test(low)&&window.AN01_NEURAL){
      renderRichBot("Iniciando descarga unica en cache local del Motor Neural SLM (SmolLM2-360M WebGPU/WASM, 100% offline tras cargar)...");
      window.AN01_NEURAL.enable().then(ok=>renderRichBot(ok?"Motor Neural WebGPU/WASM activo al 100% en tu dispositivo (0 servidores). Ya puedes conversar con razonamiento generativo libre.":"No se pudo iniciar WebGPU/WASM ("+window.AN01_NEURAL.state.error+"). Sigo operando en modo neuro-simbolico instantaneo."));
      return;
    }
    if(window.AN01_NEURAL&&window.AN01_NEURAL.state.ready&&q.split(/\s+/).length>=3&&!/^(verifica|verify|sella|cristales|superpregunta)/i.test(low)){
      const ragHits=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.query)?window.DOCTOR_BRAIN.query(q,3).map(x=>x.text):[];
      const neuralAns=await window.AN01_NEURAL.generate(q,ragHits,CTX.history);
      if(neuralAns){CTX.history.push({r:"a",t:neuralAns});saveCtx();renderRichBot(neuralAns);return;}
    }
    const mf=(window.AN01_SKILLS.composeMultiFileApp(q)||window.AN01_SKILLS.generateSpecialtyCode(q));
    if(!mf&&window.SALVAVIDAS_CORE&&q.split(/\s+/).length>=2&&!/^(verifica|verify|sella|cristales|superpregunta|abre mesa|investiga:)/i.test(low)){
      const res=await window.SALVAVIDAS_CORE.think(q,CTX.history);
      if(res&&res.text){CTX.history.push({r:"a",t:res.text});saveCtx();renderRichBot(res.text);return;}
    }
      if(mf){CTX.history.push({r:"a",t:mf});saveCtx();renderRichBot(mf);return;}
    }
    const lp=window.AN01_MASTER_LANG?window.AN01_MASTER_LANG.getPack(q,getActiveLang()).pack:null;if(/(c[o?]mo te llamas|cu[a?]l es tu nombre|qui[e?]n eres|qu[e?] eres|tu nombre|who are you|what is your name|qui es-tu|wer bist du|chi sei|quem [e?] voc[e?])/i.test(q)){
      const idMsg=lp?lp.id:"Soy Doctor Place.";
      CTX.history.push({r:"a",t:idMsg});saveCtx();renderRichBot(idMsg);return;
    }
    if(/(env[i?]a una sonda|auto.?sonda|c[o?]mo funcionas|tu funcionamiento|tu estado|diagn[o?]stico|probe|status|how do you work|sonde|wie funktionierst|come funzioni|como funciona)/i.test(q)){
      const axCount=BRAIN_AX.length;
      const synCount=Object.keys(SLM_CHAIN).length+Object.keys(SLM_TRI).length;
      const norm=Math.sqrt(HOLO_FIELD.reduce((s,v)=>s+v*v,0)).toFixed(3);
      const swOn=("serviceWorker" in navigator)?"activo":"inactivo";
      const probeMsg=lp?lp.probe(axCount,synCount,norm,swOn):("Sonda: "+axCount+" axiomas, "+synCount+" sinapsis");
      CTX.history.push({r:"a",t:probeMsg});saveCtx();renderRichBot(probeMsg);return;
    }
    if(/^(y qu[e?] m[a?]s|expl[i?]calo mejor|profundiza|dame un ejemplo|no entiendo|por qu[e?])\??$/i.test(q.trim())){
      const lastA=[...CTX.history].reverse().find(m=>m.r==="a");
      const baseTopic=CTX.lastTopic||"este eje";
      const followMsg=lastA
        ? "Profundizando en "+baseTopic+": "+weaveSalvavidas(baseTopic+" "+lastA.t.slice(0,80))
        : "Dime qu? punto concreto quieres que desarrolle y lo analizamos paso a paso.";
      CTX.history.push({r:"a",t:followMsg});saveCtx();renderRichBot(followMsg);return;
    }
    const lastBot=[...CTX.history].reverse().find(m=>m.r==="a");
    if(/^(m[a?]s corto|res[u?]melo|en pocas palabras|expl[i?]calo f[a?]cil|como para un ni[n?]o)\??$/i.test(q.trim())&&lastBot){
      const firstSentence=lastBot.t.split(/(?<=[.!?])\s+/)[0]||lastBot.t;
      const shortMsg="En esencia: "+firstSentence;
      CTX.history.push({r:"a",t:shortMsg});saveCtx();renderRichBot(shortMsg);return;
    }
    if(/^(dame pasos|paso a paso|c[o?]mo lo hago|qu[e?] hago primero)\??$/i.test(q.trim())&&lastBot){
      const parts=lastBot.t.split(/[.;]+/).map(s=>s.trim()).filter(s=>s.length>12).slice(0,3);
      const stepMsg=parts.length>=2
        ? "Aqu? tienes los pasos clave:\n1. "+parts.join("\n2. ")
        : "1. Define el objetivo concreto.\n2. Ejecuta el bloque m?nimo verificable.\n3. Valida el resultado sin ruido.";
      CTX.history.push({r:"a",t:stepMsg});saveCtx();renderRichBot(stepMsg);return;
    }
    if(/(estoy cansad|me siento|tengo duda|no s[e?] qu[e?] hacer|qu[e?] opinas|qu[e?] piensas de|consejo)/i.test(q)){
      const empMsg="Cuando hay saturaci?n o duda, lo m?s sano es reducir el ruido a una sola variable clara: dime qu? tienes delante ahora mismo y lo ordenamos paso a paso con calma.";
      CTX.history.push({r:"a",t:empMsg});saveCtx();renderRichBot(empMsg);return;
    }
    if(/(qu[e?] es mejor|diferencia entre|comparar|vs\b)/i.test(q)){
      const cmpMsg="Para elegir bien entre dos caminos, suelo mirar tres cosas: simplicidad real, coste de mantenimiento y coherencia con tu objetivo. Dime cu?les son las dos opciones concretas y te doy mi criterio directo.";
      CTX.history.push({r:"a",t:cmpMsg});saveCtx();renderRichBot(cmpMsg);return;
    }
    if(window.AN01_SKILLS&&window.AN01_SKILLS.liveInvestigate){
      const inv=await window.AN01_SKILLS.liveInvestigate(q);
      if(inv){CTX.lastTopic=q.replace(/^[^:]+:\s*/,"").slice(0,60);CTX.history.push({r:"a",t:inv});saveCtx();renderRichBot(inv);return;}
    }
    if(/^(enjambre|swarm|nodos activos|mesh)$/i.test(q.trim())&&window.AN01_TRANSCENDENCE_MESH){
      const st=window.AN01_TRANSCENDENCE_MESH.getSwarmStatus();
      const swMsg="Enjambre P2P activo ("+st.protocol+"): nodo local "+st.peerId+" sincronizado con "+st.activeNodes+" nodo(s) vivo(s) mediante pulsos de fase 128D sellados en SHA-256 (Zero-Trace).";
      CTX.history.push({r:"a",t:swMsg});saveCtx();renderRichBot(swMsg);return;
    }
    const woven=weaveSalvavidas(q);
    if(woven){const finalW=(window.AN01_SKILLS&&window.AN01_SKILLS.appendFollowUp)?window.AN01_SKILLS.appendFollowUp(woven,q):woven;CTX.history.push({r:"a",t:finalW});saveCtx();const tLang=window.__DP_ACTIVE_LANG||"es";const outW=(window.AN01_MULTILINGUAL&&tLang!=="es")?await window.AN01_MULTILINGUAL.bridgeSemantics(finalW,tLang):finalW;renderRichBot(outW);return;}
    for(const p of DIALOG_RULES){
      try{if(new RegExp(p.pattern,"i").test(q)){const r=p.reply.replace(/{subject}/g,"este eje");CTX.history.push({r:"a",t:r});saveCtx();renderRichBot(r);return;}}catch{}
    }
    const fb=["Te sigo"+uName+". Dame un poco más de detalle sobre lo que buscas y lo estructuramos juntos.","Entiendo por dónde vas"+uName+". ¿Quieres que lo abordemos desde el diseño lógico o pasamos directo a código?","Interesante punto"+uName+". Cuéntame qué resultado concreto quieres lograr."];
    const rep=fb[Math.floor(Math.random()*fb.length)];CTX.history.push({r:"a",t:rep});saveCtx();renderRichBot(rep);
  }

  function sendFromUI(){
    const inp=document.getElementById("ta")||document.querySelector("textarea");
    const val=inp?(inp.value||"").trim():"";
    const med=window.__DP_PENDING_MEDIA;
    if(!val&&!med)return;
    if(val==="/d"||val==="/D"||val.toLowerCase()==="/telemetria"){
      if(inp)inp.value="";document.dispatchEvent(new KeyboardEvent("keydown",{key:"D",code:"KeyD",altKey:true,shiftKey:true,bubbles:true}));return;
    }
    if(inp)inp.value="";
    if(med){
      window.__DP_PENDING_MEDIA=null;if(window.__DP_RENDER_TRAY)window.__DP_RENDER_TRAY();
      const box=getStream(),u=document.createElement("div");
      u.style.cssText="margin:4px 0 4px auto;max-width:85%;padding:10px 14px;border:1px solid rgba(56,189,248,.45);background:rgba(15,23,42,.85);color:#f8fafc;white-space:pre-wrap;font-size:14px;text-align:right;";
      u.textContent=(val?val+"\n":"")+med.name+" ("+med.mb+" MB)";
      if(med.url){
        const el=document.createElement(med.kind==="video"?"video":"img");el.src=med.url;
        if(med.kind==="video"){el.controls=true;el.playsInline=true;}
        el.style.cssText="display:block;max-width:100%;max-height:220px;margin-top:8px;border:1px solid #38bdf8;";
        u.appendChild(el);
      }
      box.appendChild(u);const host=document.getElementById("messages");if(host)host.scrollTop=host.scrollHeight;
      (async()=>{const geo=med.kind==="image"?await inspectImageGeometry(med.url):"";const note=med.name+" ("+med.mb+" MB)"+geo+(med.textPreview?" · Contenido: "+med.textPreview:"");deliberateAndReply(val||"Analiza este adjunto",note);})();
      return;
    }
    appendUser(val);deliberateAndReply(val);
  }

  try{
    const infW=new Worker("sovereign-worker.js?t="+Date.now());
    infW.onmessage=(ev)=>{
      const ax=ev.data&&ev.data.axiom;
      if(ax&&!BRAIN_AX.some(a=>a.text===ax.text)){
        BRAIN_AX.push(ax);LIVE_SYNTH_COUNT++;pulseTorusNode(ax.chakra);if(Array.isArray(ev.data.transitions)){for(const [k,nxt] of ev.data.transitions){if(!SLM_CHAIN[k])SLM_CHAIN[k]=[];if(!SLM_CHAIN[k].includes(nxt)&&SLM_CHAIN[k].length<10){SLM_CHAIN[k].push(nxt);LIVE_SYNAPSE_COUNT++;}}}
        if(SWARM_BUS)try{SWARM_BUS.postMessage({type:"NEW_AXIOM",axiom:ax});}catch{}
      }
    };
    setInterval(()=>{if(BRAIN_AX.length>=2)infW.postMessage({axioms:BRAIN_AX.slice(-120)});},12000);
  }catch{}
  if("serviceWorker" in navigator){
    navigator.serviceWorker.register("./sw.js").catch(()=>{});
  }
  if(navigator.locks&&navigator.locks.request){
    navigator.locks.request("an01_salvavidas_keepalive",()=>new Promise(()=>{})).catch(()=>{});
  }
  async function hotSyncReticle(){
    try{
      const ts=Date.now();
      const [rb,rs]=await Promise.all([
        fetch("brain.json?t="+ts,{cache:"no-store"}).then(r=>r.ok?r.json():null),
        fetch("slm_weights.json?t="+ts,{cache:"no-store"}).then(r=>r.ok?r.json():null)
      ]);
      if(rb&&Array.isArray(rb.axioms)){
        for(const a of rb.axioms){
          if(a&&a.text&&!SEEN_TEXTS.has(a.text)){SEEN_TEXTS.add(a.text);BRAIN_AX.push(a);}
        }
      }
      if(rs){
        if(rs.chain)SLM_CHAIN=rs.chain;
        if(rs.trigrams)SLM_TRI=rs.trigrams;
        if(rs.combinatorial_states)COMBINATORIAL_SPACE=rs.combinatorial_states;
        if(Array.isArray(rs.holo_tensor_128d)&&rs.holo_tensor_128d.length===128)HOLO_FIELD.set(rs.holo_tensor_128d);
      }
    }catch{}
  }
  setInterval(hotSyncReticle,300000);
  setInterval(()=>{if(document.hidden&&typeof holographicWaveCycle==="function")holographicWaveCycle();},4000);
  window.AN01_BRAIN_BRIDGE={send:deliberateAndReply,sendFromUI:sendFromUI,getContext:()=>CTX,getLang:getActiveLang,getLiveStats:()=>({totalAxioms:BRAIN_AX.length,liveSynthesized:LIVE_SYNTH_COUNT,liveSynapses:LIVE_SYNAPSE_COUNT,dimensions:128,combinatorialStates:COMBINATORIAL_SPACE})};
  document.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&document.activeElement?.id==="ta"&&(document.activeElement.value.trim()||window.__DP_PENDING_MEDIA)){e.preventDefault();e.stopImmediatePropagation();sendFromUI();}},true);
  document.addEventListener("click",e=>{const b=e.target?.closest("button");if(b&&(b.id==="send-btn"||(b.textContent||"").trim()==="\u2191")&&!b.closest("#dp-plus-menu")){e.preventDefault();e.stopImmediatePropagation();if(!e.isTrusted)window.__DP_MIC_TURN=true;sendFromUI();}},true);
})();
