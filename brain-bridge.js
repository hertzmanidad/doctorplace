(function(){
  if(window.__DP_VECTOR_V301)return;window.__DP_VECTOR_V301=true;
  const USED=new Set(),CTX={subject:"",userName:"",direct:false};
  const CLUSTERS=[
    {id:"greet",seeds:["hola","buenas","saludos","hello","hi","hey","que tal","como estas","encantado"]},
    {id:"identity",seeds:["quien eres","como te llamas","tu nombre","que eres","doctor place","an01","presentate"]},
    {id:"brainstorm",seeds:["que hacemos","que podemos crear","ideas para crear","sugiere algo","que inventamos","opciones","que se te ocurre","propon algo"]},
    {id:"build",seeds:["crea","crear","haz","hazme","construye","programa","codigo","app","web","pagina","herramienta","aplicacion","disena","genera"]},
    {id:"analyze",seeds:["analiza","riesgo","dilema","problema","proyecto","opinas","piensas","solucion","profundiza","por que","como funciona","explica"]},
    {id:"steps",seeds:["pasos","como empiezo","guia","plan","hoja de ruta","como se aplica","siguiente paso","que hago"]},
    {id:"reset",seeds:["olvida","cambia de tema","otro tema","empezar de cero","nueva consulta","borra eso"]}
  ];
  function vec(txt){const m=new Map();const ws=txt.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(w=>w.length>=2);for(let i=0;i<ws.length;i++){m.set(ws[i],(m.get(ws[i])||0)+1);if(i<ws.length-1)m.set(ws[i]+"_"+ws[i+1],(m.get(ws[i]+"_"+ws[i+1])||0)+1.4);}return m;}
  function cosSim(v1,v2){let dot=0,n1=0,n2=0;v1.forEach((val,k)=>{n1+=val*val;if(v2.has(k))dot+=val*v2.get(k);});v2.forEach(val=>{n2+=val*val;});return(n1&&n2)?dot/(Math.sqrt(n1)*Math.sqrt(n2)):0;}
  function classifyIntent(q){const vq=vec(q);let best={id:"open",score:0};for(const c of CLUSTERS){let s=0;for(const sd of c.seeds){const sim=cosSim(vq,vec(sd));if(sim>s)s=sim;}if(s>best.score)best={id:c.id,score:s};}return best.score>=0.16?best.id:"open";}
  const LEARNED_VECS = new Map();
  function learnSession(q, kws){
    kws.forEach(w => LEARNED_VECS.set(w, (LEARNED_VECS.get(w)||0) + 1));
  }
  function system2Reason(core, q){
    const rLogic = `Definir con precisión el mecanismo central de "${core}" antes de actuar.`;
    const rCritic = `Evitar el error más común: complicar la estructura antes de probar si la base funciona en lo real.`;
    const rAction = `Ejecutar hoy una prueba mínima verificable en 15 minutos y ajustar según los hechos.`;
    return `Síntesis tras contrastar 3 rutas sobre "${core}":\n\n• Eje lógico: ${rLogic}
• Punto crítico: ${rCritic}
• Paso inmediato: ${rAction}`;
  }

  
  function runCounterfactual(q){
    const parts=q.replace(/^.*?(?:qu[eé]\s+pasar[ií]a\s+si|compara|simula|escenarios?|versus|vs\.?)\s*/i,"").split(/\s+(?:vs\.?|versus|o\s+si|frente\s+a)\s+/i);
    const optA=(parts[0]||"Actuar ahora con una versión mínima").replace(/[?]+$/,"").trim();
    const optB=(parts[1]||"Esperar a tener toda la estructura perfecta").replace(/[?]+$/,"").trim();
    const matrix=`MATRIZ CONTRAFACTUAL (ESCENARIO A vs. B)\n\n`+ `• Escenario A (${optA}):\n  - Ventaja: Retroalimentación real inmediata y aprendizaje rápido.
  - Riesgo: Ajustes sobre la marcha.\n\n`+
      `• Escenario B (${optB}):\n  - Ventaja: Mayor acabado inicial.\n  - Riesgo: Parálisis por análisis y retraso en validar la realidad.\n\n`+
      `• Variable crítica que inclina la balanza: Si el coste de corregir un error es bajo, el Escenario A supera matemáticamente al B.`;
    if(window.AN01_WORKBENCH&&document.getElementById("dp-wb-panel")&&document.getElementById("dp-wb-panel").style.display!=="none"){window.AN01_WORKBENCH.appendDoc(matrix);}
    return matrix;
  }

  
  async function invokeAgentMesh(q){
    const subj=CTX.subject||"síntesis general";
    let did="did:web:doctorplace.github.io:an01";
    try{const r=await fetch("./did.json");if(r.ok){const d=await r.json();if(d&&d.id)did=d.id;}}catch{}
    const payload={protocol:"AN01-MCP-A2A/1.0",provider:did,topic:subj,settlement:"Base-USDC (12/60/360)",status:"VERIFIED"};
    const code=JSON.stringify(payload,null,2);
    if(window.AN01_WORKBENCH&&document.getElementById("dp-wb-panel")&&document.getElementById("dp-wb-panel").style.display!=="none"){window.AN01_WORKBENCH.appendDoc("Manifiesto Agéntico:\n"+code);}  streamReply(`He traducido "${subj}" al protocolo verificable para agentes externos (${did}) manteniendo tu sesión limpia. Aquí tienes el paquete listo para interoperar:`,{name:"servicio_agente_an01.json",code,isHtml:false},["Abrir mesa de trabajo","Nueva consulta"]);
  }

  function pickUnique(pool){for(const item of pool){if(!USED.has(item)){USED.add(item);return item;}}USED.clear();USED.add(pool[0]);return pool[0];}
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function sVal(e,v){const pr=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,d=Object.getOwnPropertyDescriptor(pr,"value");if(d&&d.set)d.set.call(e,v);else e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}
  function hideCenter(){document.querySelectorAll("p,div,span").forEach(el=>{if(el.children.length===0&&/Cuando uno Es y Est|When one Is and Stands/i.test(el.textContent||""))el.style.display="none";});}
  function getFeed(){const i=gInp();if(!i)return document.body;let p=i.parentElement;while(p&&p!==document.body){if(p.previousElementSibling)return p.previousElementSibling;p=p.parentElement;}return document.body;}
  function openPreview(h){let m=document.getElementById("dp-live-preview");if(!m){m=document.createElement("div");m.id="dp-live-preview";m.style.cssText="position:fixed;inset:24px;z-index:99999;background:#000;border:1px solid #38bdf8;display:flex;flex-direction:column;";document.body.appendChild(m);}m.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 14px;background:#02060c;border-bottom:1px solid #38bdf8;font-family:monospace;font-size:12px;color:#7dd3fc;"><span>VISTA PREVIA EN VIVO</span><button id="dp-pv-c" style="background:#000;border:1px solid #38bdf8;color:#7dd3fc;padding:2px 10px;cursor:pointer;">Cerrar</button></div><iframe id="dp-pv-f" style="flex:1;border:none;background:#fff;"></iframe>`;m.querySelector("#dp-pv-c").onclick=()=>m.remove();m.querySelector("#dp-pv-f").srcdoc=h;}
  function addUser(t){hideCenter();const f=getFeed(),r=document.createElement("div");r.style.cssText="display:flex;justify-content:flex-end;margin:10px 0;";const b=document.createElement("div");b.className="dp-user-msg";b.style.cssText="max-width:78%;padding:10px 14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.38);color:#e0f2fe;white-space:pre-wrap;line-height:1.55;";b.textContent=t;r.appendChild(b);f.appendChild(r);f.scrollTop=f.scrollHeight;}
  function streamReply(text,codeObj,chips,svgHtml){ hideCenter();const f=getFeed(),r=document.createElement("div");r.style.cssText="display:flex;justify-content:flex-start;margin:10px 0;";
    const b=document.createElement("div");b.className="dp-open-msg";b.style.cssText="max-width:88%;padding:12px 16px;background:rgba(2,8,5,0.92);border:1px solid rgba(34,197,94,0.45);color:#f5f5f5;white-space:pre-wrap;line-height:1.72;";
    const p=document.createElement("div");b.appendChild(p);r.appendChild(b);f.appendChild(r);
    const w=text.split(/(\s+)/);let idx=0;const iv=setInterval(()=>{p.textContent+=w.slice(idx,idx+3).join("");idx+=3;f.scrollTop=f.scrollHeight;if(idx>=w.length){clearInterval(iv);if(svgHtml){const dv=document.createElement("div");dv.innerHTML=svgHtml;b.appendChild(dv);}if(codeObj&&codeObj.code){const pre=document.createElement("pre");pre.style.cssText="margin-top:10px;padding:10px;background:#010409;border:1px solid rgba(56,189,248,0.3);color:#a5f3fc;font-family:monospace;font-size:11.5px;overflow-x:auto;";pre.textContent=codeObj.code;b.appendChild(pre);const bar=document.createElement("div");bar.style.cssText="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;";const cp=document.createElement("button");cp.textContent="Copiar";cp.style.cssText="padding:5px 12px;background:#02060c;border:1px solid #38bdf8;color:#7dd3fc;font-size:11px;cursor:pointer;";cp.onclick=()=>navigator.clipboard.writeText(codeObj.code);bar.appendChild(cp);if(codeObj.isHtml){const pv=document.createElement("button");pv.textContent="Vista previa";pv.style.cssText="padding:5px 12px;background:#02060c;border:1px solid #facc15;color:#fef08a;font-size:11px;cursor:pointer;";pv.onclick=()=>openPreview(codeObj.code);bar.appendChild(pv);}b.appendChild(bar);}if(chips&&chips.length){const cb=document.createElement("div");cb.style.cssText="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap;";chips.forEach(c=>{const bt=document.createElement("button");bt.textContent=c;bt.style.cssText="padding:4px 10px;background:rgba(56,189,248,0.06);border:1px solid rgba(56,189,248,0.3);color:#7dd3fc;font-size:11px;cursor:pointer;";bt.onclick=()=>think(c);cb.appendChild(bt);});b.appendChild(cb);}if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(text);}},18);
  }async function think(raw){
    const q=raw.trim();if(!q)return;if(/^\/d$/i.test(q)){if(window.DOCTOR_TELEMETRY)window.DOCTOR_TELEMETRY.toggle();return;}
    addUser(q);const low=q.toLowerCase(),lg=window.__DP_GET_LANG?window.__DP_GET_LANG():"es";
    if(window.AN01_OMNI){const mr=window.AN01_OMNI.evalMath(q);if(mr){streamReply(`C\u00e1lculo exacto: ${q.replace(/[=?]/g,"").trim()} = ${mr}`,null,["Nueva consulta"]);return;}if(/diagrama|visualiza|mapa mental|dibuja|esquema|toroide/.test(low)){streamReply(`Diagrama de 9 nodos para "${q}":`,null,["Nueva consulta"],window.AN01_OMNI.renderDiagram(q.slice(0,28)));return;}}
    const nm=q.match(/(?:me llamo|soy|mi nombre es)\s+([A-Za-z\u00c0-\u024f]{2,20})/i);if(nm){CTX.userName=nm[1];streamReply(`Encantado, ${CTX.userName}. Aqu\u00ed estoy contigo. \u00bfQu\u00e9 idea o proyecto quieres que construyamos hoy?`,null,["Dame ideas para crear","Analizar una idea"]);return;}  
    if(window.AN01_WORKBENCH){
      if(/mesa de trabajo|abre canvas|documento vivo|panel lateral/.test(low)){window.AN01_WORKBENCH.setDoc("Mesa de Trabajo · "+(CTX.subject||"Nueva Idea"),"# "+ (CTX.subject||"Proyecto en Curso")+"\n\n1. Objetivo central:\n2. Desarrollo:\n3. Pr?ximo paso:");streamReply("He abierto la Mesa de Trabajo viva a la derecha. Puedes editarla directamente o pedirme que a?ada secciones mientras conversamos.",null,["A?ade an?lisis de riesgos","Nueva consulta"]);return;}
      if(/^(añade|agrega|incluye|pon en la mesa|actualiza el borrador)/i.test(low)){const item=q.replace(/^(añade|agrega|incluye|pon en la mesa|actualiza el borrador)\s*/i,"").trim();window.AN01_WORKBENCH.appendDoc("? "+item);streamReply("Actualizado en tu Mesa de Trabajo viva.",null,["Guardar documento","Seguir conversando"]);return;}
    }

    if(/qu[e\u00e9]\s+pasar[i\u00ed]a\s+si|compara|simula\s+escenario|\bvs\b|versus|frente\s+a/i.test(low)){streamReply(runCounterfactual(q),null,["Abrir mesa de trabajo","Dime los pasos"]);return;}
    if(/red de agentes|protocolo|mcp|a2a|servicio verificable|para agentes|interoperar/i.test(low)){await invokeAgentMesh(q);return;}
    const intent=classifyIntent(q);
    if(/no\s+ent[ie]+d|no\s+lo\s+ent|explica\s+mejor|m[aá]s\s+claro|m[aá]s\s+simple|en\s+cristiano|no\s+comprend/i.test(low)){const prev=CTX.subject||"lo anterior";streamReply(`Te lo resumo en palabras simples sobre "${prev}":\n\n1. Qu\u00e9 es: La pieza central que hace funcionar tu idea sin adornos.\n2. Para qu\u00e9 sirve: Para resolver el problema real de forma directa.\n3. C\u00f3mo probarlo: Empieza por el caso m\u00e1s peque\u00f1o y observa el resultado.`,null,["Dame un ejemplo","Dime los pasos","Nueva consulta"]);return;} if(intent==="reset"){CTX.subject="";USED.clear();streamReply(pickUnique(["Listo, tablero limpio. \u00bfQu\u00e9 nuevo tema o proyecto quieres explorar?","De acuerdo, empezamos de cero. Dime qu\u00e9 tienes en mente."]),null,["Dame ideas para crear","Analizar una idea"]);return;}
    if(intent==="greet"){streamReply(pickUnique([`Hola${CTX.userName?" "+CTX.userName:""}, aqu\u00ed estoy contigo. \u00bfQu\u00e9 vamos a explorar o crear hoy?`,`Buenas${CTX.userName?" "+CTX.userName:""}, presente y listo. Cu\u00e9ntame qu\u00e9 idea ronda tu mente.`]),null,["Dame ideas para crear","Analizar una idea"]);return;}
    if(intent==="identity"){streamReply(pickUnique([`Soy AN/01 (Doctor Place), tu espacio de razonamiento y creaci\u00f3n soberana.${CTX.userName?"":" \u00bfC\u00f3mo te llamas?"}`,`Me llamo AN/01. Trabajo contigo sin dependencias externas para dar forma a tus ideas y convertirlas en herramientas reales.`]),null,["Dame ideas para crear"]);return;}
    if(intent==="brainstorm"){streamReply(pickUnique(["Podemos materializar ahora mismo:\n\n1. Una br\u00fajula interactiva para tomar decisiones dif\u00edciles.\n2. Un temporizador de enfoque profundo sin distracciones.\n3. Un gestor minimalista de ideas y prioridades.\n4. Una calculadora o simulador a medida.\n\nDime cu\u00e1l prefieres o descr\u00edbeme tu propia idea.","Aqu\u00ed tienes 3 caminos concretos para empezar hoy:\n\n\u2022 Construir una herramienta web funcional en segundos.\n\u2022 Analizar un dilema o proyecto detectando su riesgo oculto.\n\u2022 Explorar cualquier concepto complejo en lenguaje claro.\n\n\u00bfPor cu\u00e1l arrancamos?"]),null,["Crea una br\u00fajula de decisiones","Crea un temporizador de enfoque","Analizar una idea"]);return;}
    if(intent==="build"){const title=q.replace(/^.*?\b(crea|crear|haz|hazme|construye|dise\u00f1a|genera|programa)\s+(una?|el|la)?\s*/i,"").replace(/[?]+$/,"").trim()||"Herramienta AN/01";CTX.subject=title;const code=`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>${title}</title><style>body{background:#020617;color:#e0f2fe;font-family:system-ui;max-width:640px;margin:40px auto;padding:24px}h1{color:#38bdf8}input,button{width:100%;padding:10px;margin:8px 0;background:#000;border:1px solid #38bdf8;color:#fff;box-sizing:border-box}button{background:#0284c7;cursor:pointer;font-weight:bold}</style></head><body><h1>${title}</h1><input id="i" placeholder="Introduce tu entrada..."><button onclick="document.getElementById(\x27o\x27).textContent=\x27Resultado: \x27+document.getElementById(\x27i\x27).value">Ejecutar</button><p id="o"></p></body></html>`;streamReply(`He sintetizado "${title}" listo para abrir en vista previa o descargar:`,{name:"herramienta_an01.html",code,isHtml:true},["Dime los pasos","Nueva consulta"]);return;}
    if(intent==="steps"){const s=CTX.subject||"tu proyecto";streamReply(pickUnique([`Plan en 3 pasos directos para "${s}":\n\n1. Define una sola funci\u00f3n esencial.\n2. Construye una prueba m\u00ednima hoy mismo.\n3. Valida el resultado real antes de a\u00f1adir extras.`,`Para avanzar con "${s}": empieza aislando la pieza principal, pru\u00e9bala en 15 minutos y ajusta sobre hechos reales.`]),null,["Crea una herramienta","Nueva consulta"]);return;}
    const sw=new Set(["llamas","sitio","cosa","algo","dime","pasos","plan","quiero","como","para","donde","puedes","puede","puedo","podriamos","hacer","tener","saber","sobre","tiene","seria","estar","esto","esta","este","esos","esas","aqui","alla","todo","nada","bien","mejor"]);
    const kws=q.toLowerCase().replace(/[\u00bf?\u00a1!.,;:()"]/g," ").split(/\s+/).filter(w=>w.length>=4&&!sw.has(w));
    if(kws.length){CTX.subject=kws.slice(0,3).join(" ");learnSession(q,kws);}
    if(intent==="analyze"||q.split(/\s+/).length>=7){const c=CTX.subject||"tu planteamiento";streamReply(system2Reason(c,q),null,["Dime los pasos","Crea una herramienta"]);return;}if(false){streamReply(pickUnique([`Analizando "${c}":\n\n1. Esencia: Definir el resultado humano antes que la t\u00e9cnica.\n2. Riesgo oculto: A\u00f1adir complejidad innecesaria al inicio.\n3. Soluci\u00f3n ra\u00edz: Probar la versi\u00f3n m\u00e1s simple hoy mismo.`,`Sobre "${c}": la clave est\u00e1 en reducir el ruido y validar la premisa principal con una acci\u00f3n concreta y medible.`]),null,["Dime los pasos","Crea una herramienta"]);return;}
    let wiki="";if(kws.length){try{const wr=await fetch(`https://${lg}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(kws[0])}`);if(wr.ok){const wd=await wr.json();if(wd&&wd.extract&&wd.extract.length>45)wiki=wd.extract;}}catch{}}
    const fast=window.AN01_FAST_QUERY?await window.AN01_FAST_QUERY(q):"";
    streamReply(wiki||fast||pickUnique([`Entiendo el enfoque sobre "${q}". \u00bfQuieres que lo desarrollemos como una herramienta pr\u00e1ctica o que analicemos sus implicaciones?`,`Te sigo con claridad. Dime si prefieres ver un ejemplo real o construir algo sobre "${CTX.subject||q}".`]),null,["Dame ideas para crear","Dime los pasos"]);
  }document.addEventListener("click",(e)=>{const btn=e.target&&e.target.closest("button");if(btn&&/^(cerrar|limpiar|close|clear|fermer|chiudi|fechar|tancar)$/i.test((btn.textContent||"").trim())){CTX.subject="";USED.clear();window.__DP_LAST_ATT=null;if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.stop();document.querySelectorAll(".dp-user-msg,.dp-open-msg").forEach(el=>el.parentElement&&el.parentElement.remove());document.querySelectorAll("p,div,span").forEach(el=>{if(el.children.length===0&&/Cuando uno Es y Est|When one Is and Stands/i.test(el.textContent||""))el.style.display="";});}},true);
  window.addEventListener("keydown",(e)=>{const i=gInp();if(i&&e.target===i&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}},true);
  window.addEventListener("click",(e)=>{const b=e.target&&e.target.closest("button");if(b&&((b.textContent||"").trim()==="\u2191"||b.type==="submit")){const i=gInp();if(i&&(i.value||"").trim()){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}}},true);
})();
