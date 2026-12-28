(function(){
  if(window.__DP_SALVAVIDAS_V5)return;
  window.__DP_SALVAVIDAS_V5=true;
  window.SALVAVIDAS_ENGINE={name:"SALVAVIDAS",version:"5.0-SovereignArchitect",status:"ACTIVE"};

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
    const sv=JSON.parse(sessionStorage.getItem("an01_ctx_v5")||"null");
    if(sv&&typeof sv==="object")CTX=Object.assign(CTX,sv);
  }catch{}
  function saveCtx(){
    try{sessionStorage.setItem("an01_ctx_v5",JSON.stringify(CTX));}catch{}
  }

  let DIALOG_RULES=[],BRAIN_AX=[];
  fetch("dialog_rules.json?t="+Date.now()).then(r=>r.ok?r.json():null).then(d=>{if(d&&Array.isArray(d.profiles))DIALOG_RULES=d.profiles;}).catch(()=>{});
  fetch("brain.json?t="+Date.now()).then(r=>r.ok?r.json():null).then(d=>{if(d&&Array.isArray(d.axioms))BRAIN_AX=d.axioms;}).catch(()=>{});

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
      .replace(/𒀭\[[^\]]+\]/g,"")
      .replace(/\[[^\]]+\]/g,"")
      .replace(/\b(SAT_100|UNSAT|SELF-[A-Z0-9]+|OMEGA-[A-Z0-9]+|ALEPH-[A-Z0-9]+|UI-[A-Z0-9]+)\b/g,"")
      .replace(/[∀∃⇒∧∨⇔]/g,"")
      .replace(/\s+/g," ")
      .trim();
  }

  function weaveAxioms(q){
    if(!BRAIN_AX.length)return null;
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
      if(hit>0){
        const score=hit/Math.sqrt(qTks.length*dTks.size);
        scored.push({score,clean,chakra:BRAIN_AX[i].chakra||""});
      }
    }
    scored.sort((a,b)=>b.score-a.score);
    if(!scored.length||scored[0].score<0.18)return null;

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
      body+=" Al mismo tiempo, "+s2;
    }
    return body;
  }

  function synthesizeCodeSolution(q){
    const low=q.toLowerCase();
    CTX.lastTopic=q.slice(0,80);saveCtx();
    if(/(python|script|api|servidor|server|backend|sqlite|db)/i.test(low)){
      return {
        intro:"Dise?emos el n?cleo en Python puro (stdlib, cero dependencias) con almacenamiento SQLite verificado:",
        lang:"python",
        code:"from http.server import HTTPServer, BaseHTTPRequestHandler\nimport json, sqlite3\n\nconn = sqlite3.connect('nodo_local.db', check_same_thread=False)\nconn.execute('CREATE TABLE IF NOT EXISTS registros(id INTEGER PRIMARY KEY, dato TEXT, ts DATETIME DEFAULT CURRENT_TIMESTAMP)')\n\nclass SovereignAPI(BaseHTTPRequestHandler):\n    def do_GET(self):\n        rows = conn.execute('SELECT id, dato, ts FROM registros ORDER BY id DESC LIMIT 20').fetchall()\n        self.send_response(200)\n        self.send_header('Content-Type', 'application/json; charset=utf-8')\n        self.end_headers()\n        self.wfile.write(json.dumps({'estado': 'ACTIVO', 'registros': rows}, ensure_ascii=False).encode('utf-8'))\n\nif __name__ == '__main__':\n    print('N?cleo API activo en http://127.0.0.1:8080')\n    HTTPServer(('127.0.0.1', 8080), SovereignAPI).serve_forever()",
        outro:"Siguiente paso: ?quieres que a?adamos el endpoint POST para recibir datos desde la interfaz o la capa HTML que lo consuma?"
      };
    }
    if(/(html|web|interfaz|pagina|p?gina|landing|boton|bot?n|css|panel|dashboard)/i.test(low)){
      return {
        intro:"Aqu? tienes la estructura visual en HTML5 + CSS + JS nativo (est?tica geom?trica 0px, sin librer?as externas):",
        lang:"html",
        code:"<!DOCTYPE html>\n<html lang=\"es\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>Arquitectura Soberana</title>\n  <style>\n    body { margin:0; background:#02060c; color:#e0f2fe; font-family:system-ui,sans-serif; display:grid; place-items:center; min-height:100vh; }\n    .panel { border:1px solid rgba(56,189,248,.45); padding:24px; width:min(520px,92vw); background:rgba(15,23,42,.88); }\n    input { width:100%; box-sizing:border-box; padding:10px; margin:10px 0; background:#010409; border:1px solid #38bdf8; color:#fff; }\n    button { background:#0284c7; color:#fff; border:1px solid #38bdf8; padding:9px 18px; cursor:pointer; }\n  </style>\n</head>\n<body>\n  <div class=\"panel\">\n    <h3>Consola Modular</h3>\n    <input id=\"inp\" placeholder=\"Escribe una instrucci?n o dato...\">\n    <button onclick=\"procesar()\">Ejecutar</button>\n    <pre id=\"out\" style=\"margin-top:14px;color:#7dd3fc;\"></pre>\n  </div>\n  <script>\n    function procesar(){ const v=document.getElementById('inp').value.trim(); if(v) document.getElementById('out').textContent='Procesado en sesi?n: '+v; }\n  </script>\n</body>\n</html>",
        outro:"Siguiente paso: ?qu? l?gica espec?fica conectamos al bot?n Ejecutar (c?lculo, filtrado de datos o validaci?n)?"
      };
    }
    if(/(powershell|comando|terminal|windows|git|automat)/i.test(low)){
      return {
        intro:"Bloque listo para ejecutar directamente en PowerShell:",
        lang:"powershell",
        code:"Get-ChildItem -File | Select-Object Name, @{N='KB';E={[math]::Round($_.Length/1KB,2)}}, LastWriteTime | Format-Table -AutoSize",
        outro:"Siguiente paso: dime qu? tarea exacta quieres automatizar en tu sistema y ensamblamos el script completo."
      };
    }
    return {
      intro:"Para construir tu app con arquitectura limpia (100% c?digo nativo y sin rastros al cerrar), empecemos por este n?cleo modular en JavaScript:",
      lang:"javascript",
      code:"const AppSession = {\n  items: [],\n  registrar(titulo, detalle) {\n    const nodo = { id: this.items.length + 1, titulo, detalle, hora: new Date().toLocaleTimeString() };\n    this.items.push(nodo);\n    return nodo;\n  },\n  resumen() { return this.items; }\n};\nconsole.log(AppSession.registrar('M?dulo 1', 'N?cleo operativo en sesi?n'));",
      outro:"Siguiente paso: dime si prefieres que construyamos ahora la interfaz HTML conectada a este n?cleo o el backend en Python."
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
          const nodo=b>r&&b>g?"Ajna / Garganta (Luz y Verdad)":(g>r?"Coraz?n / Plexo (Vida y Uni?n)":"Ra?z / Corona (Estructura y S?ntesis)");
          res(" ? Geometr?a "+img.naturalWidth+"x"+img.naturalHeight+" (ratio "+ratio+") ? Resonancia dominante: "+nodo);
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
      const wrap=document.createElement("div");
      wrap.style.cssText="border:1px solid rgba(56,189,248,.4);background:#010409;margin:8px 0;";
      const hdr=document.createElement("div");
      hdr.style.cssText="display:flex;justify-content:space-between;align-items:center;padding:5px 10px;background:rgba(15,23,42,.95);border-bottom:1px solid rgba(56,189,248,.25);font-size:11px;color:#7dd3fc;text-transform:uppercase;letter-spacing:.06em;";
      const lbl=document.createElement("span");lbl.textContent=codeBlock.lang||"code";
      const cp=document.createElement("button");cp.type="button";cp.textContent="Copiar";
      cp.style.cssText="background:rgba(2,132,199,.25);border:1px solid rgba(56,189,248,.5);color:#e0f2fe;padding:2px 8px;font-size:11px;cursor:pointer;";
      cp.onclick=()=>{
        navigator.clipboard.writeText(codeBlock.code).then(()=>{cp.textContent="Copiado ✓";setTimeout(()=>cp.textContent="Copiar",1800);});
      };
      hdr.appendChild(lbl);hdr.appendChild(cp);
      const pre=document.createElement("pre");
      pre.style.cssText="margin:0;padding:12px;overflow-x:auto;font-family:Consolas,Monaco,monospace;font-size:12.5px;line-height:1.5;color:#bae6fd;";
      pre.textContent=codeBlock.code;
      wrap.appendChild(hdr);wrap.appendChild(pre);d.appendChild(wrap);
      if(codeBlock.outro){
        const p2=document.createElement("div");p2.style.cssText="white-space:pre-wrap;margin-top:10px;";p2.textContent=codeBlock.outro;d.appendChild(p2);
      }
    }else{
      const p=document.createElement("div");p.style.cssText="white-space:pre-wrap;";p.textContent=text;d.appendChild(p);
    }

    box.appendChild(d);
    const host=document.getElementById("messages");if(host)host.scrollTop=host.scrollHeight;
    if(window.__DP_MIC_TURN&&window.DOCTOR_VOICE&&window.DOCTOR_VOICE.speak){
      window.__DP_MIC_TURN=false;try{window.DOCTOR_VOICE.speak(codeBlock?codeBlock.intro+" "+codeBlock.outro:text);}catch{}
    }
  }

  async function deliberateAndReply(rawQ,mediaNote){
    const q=String(rawQ||"").trim();if(!q)return;
    const low=q.toLowerCase();

    const nm=q.match(/(?:me llamo|soy|my name is|i am)\s+([a-zA-Z\u00c0-\u017f]{2,20})/i);
    if(nm&&!/^(un|una|el|la|de|del|muy|bien|mal|aqui|here)$/i.test(nm[1])){
      CTX.userName=nm[1].charAt(0).toUpperCase()+nm[1].slice(1);
    }
    const uName=CTX.userName?", "+CTX.userName:"";
    CTX.history.push({r:"u",t:q});if(CTX.history.length>12)CTX.history.shift();saveCtx();

    if(/^(verifica|verify|sella)\s*:?\s*/i.test(low)){
      const prop=q.replace(/^(verifica|verify|sella)\s*:?\s*/i,"").trim()||"LOGOS AND VERITAS";
      const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(prop));
      const hex=Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
      renderRichBot("Verificación SAT_100 · SHA-256:\n"+prop+"\nHuella: "+hex);return;
    }

    if(mediaNote){
      const wv=weaveAxioms(q+" "+mediaNote);
      const rep="He recibido "+mediaNote+". "+(wv||"Cuéntame qué parte específica quieres revisar o qué estructura quieres construir a partir de esto.");
      CTX.history.push({r:"a",t:rep});saveCtx();renderRichBot(rep);return;
    }

    if(/(crear una app|crea una app|hacer una app|hazme un|genera un|escribe el codigo|escribe el código|dame el codigo|dame el código|codifica|programa|script|funcion en|función en)/i.test(low)){
      const cb=synthesizeCodeSolution(q);
      CTX.history.push({r:"a",t:cb.intro});saveCtx();renderRichBot("",cb);return;
    }

    if(/^(hola|buenas|hey|saludos|hello|hi)\b[!.,?\s]*$/i.test(low)){
      const hi=["Hola"+uName+". Aquí estoy contigo, ¿cómo va tu día?","Qué gusto saludarte"+uName+". Cuéntame, ¿en qué trabajamos o qué tienes en mente hoy?","Hola"+uName+". Presente y listo. ¿Qué quieres que construyamos o exploremos?"];
      const rep=hi[Math.floor(Math.random()*hi.length)];
      CTX.history.push({r:"a",t:rep});saveCtx();renderRichBot(rep);return;
    }
    if(/(como estas|qué tal|que tal|como vas|how are you)/i.test(low)){
      const hw=["Sereno, atento y funcionando al cien, gracias por preguntar"+uName+". ¿Y tú cómo te encuentras hoy?","En plena armonía por aquí. ¿Cómo va todo por tu lado"+uName+"?"];
      const rep=hw[Math.floor(Math.random()*hw.length)];
      CTX.history.push({r:"a",t:rep});saveCtx();renderRichBot(rep);return;
    }
    if(/(quien eres|quién eres|que eres|qué eres|como te llamas|who are you)/i.test(low)){
      const rep="Soy Doctor Place (AN/01). Puedo conversar contigo con total claridad, ayudarte a diseñar arquitectura y escribir código listo para copiar, o sintetizar conocimiento desde los 9 nodos del retículo.";
      CTX.history.push({r:"a",t:rep});saveCtx();renderRichBot(rep);return;
    }
    if(/^(gracias|muchas gracias|thanks|thank you)\b/i.test(low)){
      const rep="Con mucho gusto"+uName+". Seguimos cuando quieras.";
      CTX.history.push({r:"a",t:rep});saveCtx();renderRichBot(rep);return;
    }

    for(const p of DIALOG_RULES){
      try{if(new RegExp(p.pattern,"i").test(q)){const r=p.reply.replace(/{subject}/g,CTX.lastTopic||"esto");CTX.history.push({r:"a",t:r});saveCtx();renderRichBot(r);return;}}catch{}
    }

    const woven=weaveAxioms(q);
    if(woven){
      CTX.history.push({r:"a",t:woven});saveCtx();renderRichBot(woven);return;
    }

    const fb=[
      "Te sigo"+uName+". Dame un poco más de detalle sobre lo que buscas y lo estructuramos juntos.",
      "Entiendo por dónde vas"+uName+". ¿Quieres que lo abordemos desde el diseño lógico o pasamos directo a código?",
      "Interesante punto"+uName+". Cuéntame qué resultado concreto quieres lograr."
    ];
    const rep=fb[Math.floor(Math.random()*fb.length)];
    CTX.history.push({r:"a",t:rep});saveCtx();renderRichBot(rep);
  }

  function sendFromUI(){
    const inp=document.getElementById("ta")||document.querySelector("textarea");
    const val=inp?(inp.value||"").trim():"";
    const med=window.__DP_PENDING_MEDIA;
    if(!val&&!med)return;

    if(val==="/d"||val==="/D"||val.toLowerCase()==="/telemetria"){
      if(inp)inp.value="";
      document.dispatchEvent(new KeyboardEvent("keydown",{key:"D",code:"KeyD",altKey:true,shiftKey:true,bubbles:true}));
      return;
    }

    if(inp)inp.value="";
    if(med){
      window.__DP_PENDING_MEDIA=null;
      if(window.__DP_RENDER_TRAY)window.__DP_RENDER_TRAY();
      const box=getStream(),u=document.createElement("div");
      u.style.cssText="margin:4px 0 4px auto;max-width:85%;padding:10px 14px;border:1px solid rgba(56,189,248,.45);background:rgba(15,23,42,.85);color:#f8fafc;white-space:pre-wrap;font-size:14px;text-align:right;";
      u.textContent=(val?val+"\n":"")+med.name+" ("+med.mb+" MB)";
      if(med.url){
        const el=document.createElement(med.kind==="video"?"video":"img");
        el.src=med.url;
        if(med.kind==="video"){el.controls=true;el.playsInline=true;}
        el.style.cssText="display:block;max-width:100%;max-height:220px;margin-top:8px;border:1px solid #38bdf8;";
        u.appendChild(el);
      }
      box.appendChild(u);
      const host=document.getElementById("messages");if(host)host.scrollTop=host.scrollHeight;
      const note=med.name+" ("+med.mb+" MB)"+(med.textPreview?" · Contenido: "+med.textPreview:"");
      deliberateAndReply(val||"Analiza este adjunto",note);
      return;
    }
    appendUser(val);deliberateAndReply(val);
  }

  window.AN01_BRAIN_BRIDGE={send:deliberateAndReply,sendFromUI:sendFromUI,getContext:()=>CTX,getLang:getActiveLang};
  document.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&document.activeElement?.id==="ta"&&(document.activeElement.value.trim()||window.__DP_PENDING_MEDIA)){e.preventDefault();e.stopImmediatePropagation();sendFromUI();}},true);
  document.addEventListener("click",e=>{const b=e.target?.closest("button");if(b&&(b.id==="send-btn"||(b.textContent||"").trim()==="\u2191")&&!b.closest("#dp-plus-menu")){e.preventDefault();e.stopImmediatePropagation();if(!e.isTrusted)window.__DP_MIC_TURN=true;sendFromUI();}},true);
})();
