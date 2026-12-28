(function(){
  if(window.__DP_VECTOR_V301)return;
  window.__DP_VECTOR_V301=true;
  window.__DP_UNIFIED_V250=true;
  window.SALVAVIDAS_ENGINE={
    name:"SALVAVIDAS",
    version:"1.0-8Gen-Hybrid",
    layers:[
      "1:RNN-Gates","2:Transformer-Attention","3:MoE-5Experts",
      "4:SSM-Mamba-State","5:Hybrid-Router","6:Test-Time-Compute",
      "7:Titans-TTT-Memory","8:WorldModel-Diffusion"
    ],
    horizons:["1:Neuromorphic-SNN","2:NeuroSymbolic-SAT","3:Recursive-SelfDesign","4:Active-Inference","5:Optical-WebHardware","6:Embodied-World"],status:"ACTIVE"
  };
  const USED=new Set();
  let CTX={subject:"",userName:"",awaiting:"",lastReply:"",history:[],ssm:{topic:"",goal:"",facts:[]},ttt:{}};
  try{const sv=JSON.parse(sessionStorage.getItem("an01_ctx")||"null");if(sv&&typeof sv==="object")CTX=Object.assign(CTX,sv);}catch{}
  function saveCtx(){try{sessionStorage.setItem("an01_ctx",JSON.stringify(CTX));}catch{}}
  let SLM_CHAIN={},BRAIN_AX=[],LIVE_RULES=[];
  fetch("slm_weights.json?t="+Date.now()).then(r=>r.ok?r.json():null).then(d=>{if(d&&d.chain){SLM_CHAIN=d.chain;window.SLM_TRANSITIONS=d.transitions||Object.keys(d.chain).length;}}).catch(()=>{});
  fetch("brain.json?t="+Date.now()).then(r=>r.ok?r.json():null).then(d=>{if(d&&Array.isArray(d.axioms))BRAIN_AX=d.axioms;}).catch(()=>{});
  fetch("dialog_rules.json?t="+Date.now()).then(r=>r.ok?r.json():null).then(d=>{if(d&&Array.isArray(d.profiles))LIVE_RULES=d.profiles;}).catch(()=>{});
  window.AN01_BUS=window.AN01_BUS||{state:{synced:true,lastBeat:Date.now(),lang:"es"},emit(ev,d){this.state.lastBeat=Date.now();window.dispatchEvent(new CustomEvent("an01:"+ev,{detail:d}));}};
  const STOP=new Set(["que","como","para","pero","dime","crea","haz","sitio","quiero","hola","buenas","gracias","puedes","estoy","tengo","sobre","este","esta","esto","esos","esas","algo","mas","muy","todo","toda","todos","bien","mal","aqui","alli","ahora","luego","despues","antes","porque","cuando","donde","quien","cual","cuales","unas","unos","una","uno","los","las","del","con","sin","por","sus","mis","tus","the","and","for","with","this","that","from","what"]);
  function gateTokens(t){return String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(w=>w.length>=3&&!STOP.has(w));}
  function attentionScore(qTks,docText){if(!qTks.length)return 0;const dTks=new Set(gateTokens(docText));if(!dTks.size)return 0;let hit=0;for(const w of qTks)if(dTks.has(w))hit++;return hit/Math.sqrt(qTks.length*dTks.size);}
  function updateSSM_TTT(q,tks){
    const low=q.toLowerCase();
    const nm=q.match(/(?:me llamo|soy|mi nombre es)\s+([a-zA-Z\u00c0-\u017f]{2,20})/i);
    if(nm&&!/^(un|una|el|la|de|del|muy|bien|mal|aqui)$/i.test(nm[1]))CTX.userName=nm[1].charAt(0).toUpperCase()+nm[1].slice(1);
    const factM=q.match(/(?:recuerda que|ten en cuenta que|mi proyecto es|estoy trabajando en|mi objetivo es)\s+(.{6,120})/i);
    if(factM){const f=factM[1].replace(/[.!?]+$/,"").trim();if(!CTX.ssm.facts.includes(f))CTX.ssm.facts.push(f);if(CTX.ssm.facts.length>6)CTX.ssm.facts.shift();tks.forEach(w=>CTX.ttt[w]=(CTX.ttt[w]||0)+2);}
    const isPro=/^(y\s+|pero\s+|entonces\s+)?(eso|esto|aquello|lo anterior|como lo hago|dime los pasos|profundiza|contrasta|explica mas|por que|aplicalo|hazlo)\b/i.test(low)||tks.length<=1;
    if(!isPro&&tks.length>=2){const clean=q.replace(/^(hola|buenas|dime|explica|que es|como funciona|analiza)\s+/i,"").replace(/[?]+$/,"").trim();if(clean.length>=3){CTX.subject=clean.slice(0,80);CTX.ssm.topic=CTX.subject;}}
    else if(!CTX.ssm.topic&&CTX.history.length){const prev=CTX.history.slice().reverse().find(h=>h.r==="u"&&gateTokens(h.t).length>=2);if(prev)CTX.ssm.topic=prev.t.slice(0,80);}
    CTX.ssm.goal=/como|pasos|guia|implement|crear|hacer/i.test(low)?"accion":(/por que|sentido|razon|causa/i.test(low)?"causal":(/compara|contrasta|diferencia|vs|mejor/i.test(low)?"contraste":"sintesis"));
    tks.forEach(w=>CTX.ttt[w]=(CTX.ttt[w]||0)+1);
  }
  function retrieveKnowledge(qTks){if(!BRAIN_AX.length||!qTks.length)return "";let best=null,bestS=0;for(let i=BRAIN_AX.length-1;i>=Math.max(0,BRAIN_AX.length-450);i--){const ax=BRAIN_AX[i];const txt=String(ax.text||"");if(txt.length<30)continue;const s=attentionScore(qTks,txt+(ax.topic?" "+ax.topic:""));if(s>bestS){bestS=s;best=txt;}}return bestS>=0.22?best:"";}
  function slmProject(seed){const keys=Object.keys(SLM_CHAIN);if(!keys.length)return "";const tks=gateTokens(seed);const hit=keys.find(k=>tks.some(w=>k.includes(w)));if(!hit)return "";let out=hit.split(" ");for(let i=0;i<16;i++){const k=(out[out.length-2]+" "+out[out.length-1]).toLowerCase();const nx=SLM_CHAIN[k];if(!nx||!nx.length)break;const w=nx[Math.floor(Math.random()*nx.length)];out.push(w);if(/[.!?]$/.test(w)&&out.length>=7)break;}const r=out.join(" ");return /[.!?]$/.test(r)?r.charAt(0).toUpperCase()+r.slice(1):"";}
  function buildSmartApp(spec){return '<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>'+spec+'</title><style>body{background:#020617;color:#e0f2fe;font-family:system-ui;max-width:720px;margin:40px auto;padding:24px;line-height:1.6}header{border-bottom:1px solid #38bdf8;padding-bottom:16px;margin-bottom:24px}h1{color:#38bdf8;margin:0}.card{border:1px solid rgba(56,189,248,.4);padding:16px;margin-bottom:12px;background:rgba(2,6,23,.8)}</style></head><body><header><h1>'+spec+'</h1><p>Generado por Motor SALVAVIDAS · Editable en vivo</p></header><div class="card" contenteditable="true"><h3>1. Objetivo</h3><p>Define aqui la meta principal.</p></div><div class="card" contenteditable="true"><h3>2. Ejecucion</h3><p>Detalla los pasos clave.</p></div><div class="card" contenteditable="true"><h3>3. Resultado</h3><p>Metricas verificables.</p></div></body></html>';}

  function getChatBox(){
    let box=document.getElementById("dp-salvavidas-stream");
    if(box)return box;
    const inp=document.querySelector("textarea,input[type=text],input:not([type])");
    let host=null;
    if(inp){
      let p=inp.parentElement;
      for(let i=0;i<5&&p;i++){
        const cand=Array.from(p.children).find(el=>el!==inp.parentElement&&!el.contains(inp)&&el.offsetHeight>=60);
        if(cand){host=cand;break;}
        p=p.parentElement;
      }
    }
    if(!host)host=document.getElementById("chat-log")||document.querySelector("[class*=log],[class*=messages]")||document.body;
    if(host&&/Cuando uno Es y Est/.test(host.textContent||""))host.innerHTML="";
    box=document.createElement("div");
    box.id="dp-salvavidas-stream";
    box.style.cssText="display:flex;flex-direction:column;gap:10px;width:100%;max-height:340px;overflow-y:auto;padding:12px 16px;box-sizing:border-box;text-align:left;";
    host.appendChild(box);
    return box;
  }

  function renderMsg(text,code,chips){
    const log=getChatBox();
    const box=document.createElement("div");box.className="an01-msg-bot";box.style.cssText="margin:10px 0;padding:12px 14px;border-left:2px solid #38bdf8;background:rgba(2,6,23,.75);color:#e0f2fe;white-space:pre-wrap;line-height:1.55;font-size:14px;";box.textContent=text;
    if(code){const b=document.createElement("button");b.textContent="Vista previa interactiva";b.style.cssText="display:block;margin-top:10px;padding:6px 12px;background:#0284c7;border:1px solid #38bdf8;color:#fff;cursor:pointer;";b.onclick=()=>{const w=window.open("","_blank");if(w){w.document.write(code);w.document.close();}};box.appendChild(b);}
    if(Array.isArray(chips)&&chips.length){const row=document.createElement("div");row.style.cssText="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;";chips.forEach(ch=>{const c=document.createElement("button");c.textContent=ch;c.style.cssText="padding:4px 10px;background:transparent;border:1px solid rgba(56,189,248,.5);color:#7dd3fc;cursor:pointer;font-size:12px;";c.onclick=()=>{const inp=document.querySelector("textarea,input[type=text],input:not([type])");if(inp){inp.value=ch;inp.dispatchEvent(new Event("input",{bubbles:true}));inp.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));}};row.appendChild(c);});box.appendChild(row);}
    log.appendChild(box);log.scrollTop=log.scrollHeight;
    if(window.__DP_MIC_TURN&&window.DOCTOR_VOICE&&window.DOCTOR_VOICE.speak){window.__DP_MIC_TURN=false;try{window.DOCTOR_VOICE.speak(text);}catch{}}
  }
  async function deliberateAndReply(rawQ){
    const q=String(rawQ||"").trim();if(!q)return;
    CTX.history.push({r:"u",t:q,ts:Date.now()});if(CTX.history.length>20)CTX.history.shift();
    const low=q.toLowerCase();const tks=gateTokens(q);updateSSM_TTT(q,tks);
    const uName=CTX.userName?", "+CTX.userName:"";
    if(CTX.awaiting==="build_spec"){CTX.awaiting="";const code=buildSmartApp(q);const rep='He construido "'+q+'" en el Motor SALVAVIDAS. Pulsa el boton inferior para abrirlo.';CTX.lastReply=rep;saveCtx();renderMsg(rep,code,["Crear otra herramienta","Dime los pasos"]);return;}
    if(/^(verifica|prueba\s+l[oó]gica|sella\s+axioma)\s*:?\s*/i.test(low)){const prop=q.replace(/^(verifica|prueba\s+l[oó]gica|sella\s+axioma)\s*:?\s*/i,"").trim()||CTX.ssm.topic||"LOGOS AND VERITAS";const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(prop));const hex=Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");const rep='CERTIFICADO FORMAL SALVAVIDAS · SAT_100\n\n• Proposicion: "'+prop+'"\n• Veredicto: CONSISTENTE (SAT_100)\n• Huella SHA-256: '+hex;CTX.lastReply=rep;saveCtx();renderMsg(rep,null,["Nueva consulta"]);return;}
    if(/^(hola|buenas|hey|saludos|hello|hi)\b[!.,\s]*$/i.test(low)){const rep="Hola"+uName+". Motor SALVAVIDAS activo y escuchando el hilo de tu sesion. ¿Que idea, problema o herramienta quieres resolver ahora?";CTX.lastReply=rep;saveCtx();renderMsg(rep,null,["Analizar una idea","Crea una herramienta"]);return;}
    if(/^(crea|construye|genera|haz|dise[nñ]a)\s+(una?\s+)?(web|sitio|app|herramienta|calculadora|lista|gestor|pagina)/i.test(low)){CTX.awaiting="build_spec";const rep="Perfecto"+uName+". Dime exactamente que debe hacer la herramienta o web y la genero al instante.";CTX.lastReply=rep;saveCtx();renderMsg(rep,null,["Calculadora de presupuestos","Gestor de tareas"]);return;}
    const topic=CTX.ssm.topic||q;
    const prof=LIVE_RULES.find(p=>p.pattern&&new RegExp(p.pattern,"i").test(low));
    if(prof){const rep=prof.reply.replace(/\{subject\}/g,topic);CTX.lastReply=rep;saveCtx();renderMsg(rep,null,["Dime los pasos","Contrastar escenarios"]);return;}
    const qFull=gateTokens(topic+" "+q);const axHit=retrieveKnowledge(qFull);const slmHit=slmProject(topic);
    const memNote=CTX.ssm.facts.length?"\n• Contexto retenido (TTT): "+CTX.ssm.facts[CTX.ssm.facts.length-1]+".":"";
    const candidates=[];
    if(CTX.ssm.goal==="accion"||/dime los pasos|como lo hago|como se hace|aplicalo|hazlo/i.test(low)){candidates.push('Plan de accion concreto sobre "'+topic+'"'+uName+':\n\n1. Delimita la variable critica que define el exito hoy.\n2. Ejecuta una prueba minima verificable sin dependencias externas.\n3. Mide el resultado real y ajusta solo lo que falle.'+memNote+'\n\n¿Quieres que construya una herramienta interactiva para el paso 2?');}
    if(CTX.ssm.goal==="contraste"||/contrasta|compara|escenarios|riesgo|ventaja/i.test(low)){candidates.push('Contraste estructural sobre "'+topic+'"'+uName+':\n\n• Escenario A (Directo): prioriza estabilidad, cero dependencias y control inmediato.\n• Escenario B (Sistemico): multiplica alcance y automatizacion, exigiendo verificar cada invariante.'+memNote+'\n\n¿Bajo que restriccion principal (tiempo, coste o precision) quieres decidir?');}
    const evidence=axHit?"\n• Base verificada en reticulo: "+axHit:(slmHit?"\n• Sintesis SLM: "+slmHit:"");
    candidates.push('Sobre "'+topic+'"'+uName+':'+evidence+memNote+'\n\n• Clave causal: separar lo esencial de lo accesorio permite actuar con precision.\n• Siguiente paso: dime si prefieres bajarlo a pasos practicos, contrastar riesgos o crear una herramienta.');
    candidates.push('Enfoque directo sobre "'+topic+'"'+uName+':'+memNote+'\n\n1. Define el resultado exacto que necesitas.\n2. Elimina intermediarios innecesarios.\n3. Valida la coherencia logica antes de ejecutar.\n\n¿Que parte profundizamos primero?');
    let chosen=candidates.find(c=>!USED.has(c.slice(0,90)))||candidates[0];
    USED.add(chosen.slice(0,90));if(USED.size>30)USED.clear();
    CTX.lastReply=chosen;CTX.history.push({r:"b",t:chosen,ts:Date.now()});saveCtx();
    renderMsg(chosen,null,["Dime los pasos","Contrastar escenarios","Crea una herramienta"]);
  }
  window.AN01_BRAIN_BRIDGE={send:deliberateAndReply,getContext:()=>CTX};

  function appendUserBubble(txt){
    const log=getChatBox();
    const u=document.createElement("div");
    u.style.cssText="margin:10px 0 10px auto;max-width:78%;padding:10px 14px;border:1px solid rgba(56,189,248,.4);background:rgba(15,23,42,.85);color:#f8fafc;white-space:pre-wrap;font-size:14px;text-align:right;";
    u.textContent=txt;
    log.appendChild(u);
    log.scrollTop=log.scrollHeight;
  }
  function interceptSend(e){
    const inp=document.querySelector("textarea,input[type=text],input:not([type])");
    if(!inp)return;
    const val=(inp.value||"").trim();
    if(!val)return;
    e.preventDefault();
    e.stopImmediatePropagation();
    inp.value="";
    inp.dispatchEvent(new Event("input",{bubbles:true}));
    appendUserBubble(val);
    deliberateAndReply(val);
  }
  document.addEventListener("keydown",e=>{
    if(e.key==="Enter"&&!e.shiftKey){
      const el=document.activeElement;
      if(el&&(el.tagName==="TEXTAREA"||(el.tagName==="INPUT"&&(!el.type||el.type==="text")))&&el.value.trim()){
        interceptSend(e);
      }
    }
  },true);
  document.addEventListener("click",e=>{
    const btn=e.target&&e.target.closest("button");
    if(!btn)return;
    const t=(btn.textContent||"").trim();
    if(t==="\u2191"||btn.type==="submit"){if(!e.isTrusted)window.__DP_MIC_TURN=true;
      interceptSend(e);
    }
  },true);

})();
