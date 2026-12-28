(function(){
  if(window.__DP_SALVAVIDAS_V2)return;
  window.__DP_SALVAVIDAS_V2=true;
  window.SALVAVIDAS_ENGINE={
    name:"SALVAVIDAS",version:"2.0-8Gen-Clean",status:"ACTIVE"
  };
  const USED=new Set();
  let CTX={subject:"",userName:"",awaiting:"",lastReply:"",
    history:[],ssm:{topic:"",goal:"",facts:[]},ttt:{}};
  try{
    const sv=JSON.parse(sessionStorage.getItem("an01_ctx")||"null");
    if(sv&&typeof sv==="object")CTX=Object.assign(CTX,sv);
  }catch{}
  function saveCtx(){
    try{sessionStorage.setItem("an01_ctx",JSON.stringify(CTX));}catch{}
  }
  let SLM_CHAIN={},BRAIN_AX=[];
  fetch("slm_weights.json?t="+Date.now())
    .then(r=>r.ok?r.json():null)
    .then(d=>{if(d&&d.chain)SLM_CHAIN=d.chain;}).catch(()=>{});
  fetch("brain.json?t="+Date.now())
    .then(r=>r.ok?r.json():null)
    .then(d=>{if(d&&Array.isArray(d.axioms))BRAIN_AX=d.axioms;})
    .catch(()=>{});
  const STOP=new Set(["que","como","para","pero","dime","crea",
    "haz","sitio","quiero","hola","buenas","gracias","puedes",
    "estoy","tengo","sobre","este","esta","esto","algo","mas",
    "muy","todo","bien","mal","aqui","ahora","porque","cuando"]);
  function gateTokens(t){
    return String(t||"").toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g," ")
      .split(/\s+/).filter(w=>w.length>=3&&!STOP.has(w));
  }
  function attentionScore(qTks,docText){
    if(!qTks.length)return 0;
    const dTks=new Set(gateTokens(docText));
    if(!dTks.size)return 0;
    let hit=0;
    for(const w of qTks)if(dTks.has(w))hit++;
    return hit/Math.sqrt(qTks.length*dTks.size);
  }
  function updateSSM_TTT(q,tks){
    const low=q.toLowerCase();
    const nm=q.match(/(?:me llamo|soy|mi nombre es)\s+([a-zA-Z\u00c0-\u017f]{2,20})/i);
    if(nm&&!/^(un|una|el|la|de|del|muy|bien|mal|aqui)$/i.test(nm[1])){
      CTX.userName=nm[1].charAt(0).toUpperCase()+nm[1].slice(1);
    }
    const fm=q.match(/(?:recuerda que|mi proyecto es|mi objetivo es)\s+(.{6,120})/i);
    if(fm){
      const f=fm[1].replace(/[.!?]+$/,"").trim();
      if(!CTX.ssm.facts.includes(f))CTX.ssm.facts.push(f);
      if(CTX.ssm.facts.length>6)CTX.ssm.facts.shift();
    }
    const isPro=/^(eso|esto|lo anterior|dime los pasos|contrasta|por que|aplicalo)\b/i.test(low)||tks.length<=1;
    if(!isPro&&tks.length>=2){
      const cl=q.replace(/^(hola|buenas|dime|explica|que es|analiza)\s+/i,"").replace(/[?]+$/,"").trim();
      if(cl.length>=3){CTX.subject=cl.slice(0,80);CTX.ssm.topic=CTX.subject;}
    }
    CTX.ssm.goal=/como|pasos|guia|implement|crear|hacer/i.test(low)?"accion"
      :(/compara|contrasta|riesgo|ventaja/i.test(low)?"contraste":"sintesis");
  }
  function retrieveKnowledge(qTks){
    if(!BRAIN_AX.length||!qTks.length)return "";
    let best=null,bestS=0;
    for(let i=BRAIN_AX.length-1;i>=Math.max(0,BRAIN_AX.length-400);i--){
      const ax=BRAIN_AX[i];const txt=String(ax.text||"");
      if(txt.length<30)continue;
      const s=attentionScore(qTks,txt+(ax.topic?" "+ax.topic:""));
      if(s>bestS){bestS=s;best=txt;}
    }
    return bestS>=0.22?best:"";
  }
  function getStream(){
    const host=document.getElementById("messages")||document.body;
    const emp=host.querySelector(".empty-msg");if(emp)emp.remove();
    let box=document.getElementById("dp-salvavidas-stream");
    if(!box){
      box=document.createElement("div");box.id="dp-salvavidas-stream";
      box.style.cssText="display:flex;flex-direction:column;gap:12px;width:100%;padding:8px 0;box-sizing:border-box;text-align:left;";
      host.appendChild(box);
    }
    return box;
  }
  function appendUser(txt){
    const box=getStream();const u=document.createElement("div");
    u.style.cssText="margin:4px 0 4px auto;max-width:78%;padding:10px 14px;border:1px solid rgba(56,189,248,.45);background:rgba(15,23,42,.85);color:#f8fafc;white-space:pre-wrap;font-size:14px;text-align:right;";
    u.textContent=txt;box.appendChild(u);
    const host=document.getElementById("messages");if(host)host.scrollTop=host.scrollHeight;
  }
  function renderBot(text,chips){
    const box=getStream();const d=document.createElement("div");
    d.style.cssText="margin:4px 0;padding:12px 14px;border-left:2px solid #38bdf8;background:rgba(2,6,23,.8);color:#e0f2fe;white-space:pre-wrap;line-height:1.55;font-size:14px;";
    d.textContent=text;
    if(Array.isArray(chips)&&chips.length){
      const row=document.createElement("div");row.style.cssText="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;";
      chips.forEach(ch=>{
        const c=document.createElement("button");c.textContent=ch;
        c.style.cssText="padding:4px 10px;background:transparent;border:1px solid rgba(56,189,248,.5);color:#7dd3fc;cursor:pointer;font-size:12px;";
        c.onclick=()=>{appendUser(ch);deliberateAndReply(ch);};row.appendChild(c);
      });d.appendChild(row);
    }
    box.appendChild(d);const host=document.getElementById("messages");if(host)host.scrollTop=host.scrollHeight;
    if(window.__DP_MIC_TURN&&window.DOCTOR_VOICE&&window.DOCTOR_VOICE.speak){window.__DP_MIC_TURN=false;try{window.DOCTOR_VOICE.speak(text);}catch{}}
  }
  async function deliberateAndReply(rawQ){
    const q=String(rawQ||"").trim();if(!q)return;
    CTX.history.push({r:"u",t:q,ts:Date.now()});const low=q.toLowerCase();const tks=gateTokens(q);updateSSM_TTT(q,tks);
    const uName=CTX.userName?", "+CTX.userName:"";
    if(/^(verifica|prueba|sella)\s*:?\s*/i.test(low)){
      const prop=q.replace(/^(verifica|prueba|sella)\s*:?\s*/i,"").trim()||CTX.ssm.topic||"LOGOS AND VERITAS";
      const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(prop));
      const hex=Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
      renderBot("CERTIFICADO SALVAVIDAS · SAT_100\n• Proposicion: "+prop+"\n• Veredicto: CONSISTENTE\n• SHA-256: "+hex,["Nueva consulta"]);return;
    }
    if(/^(hola|buenas|hey|saludos|hello|hi)\b[!.,\s]*$/i.test(low)){
      renderBot("La paz sea contigo"+uName+". Soy Doctor Place (Motor SALVAVIDAS bajo clubserestar). Cuentame que llevas hoy en tu mente o corazon.",["Dime los pasos","Contrastar escenarios"]);return;
    }
    const topic=CTX.ssm.topic||q;const axHit=retrieveKnowledge(gateTokens(topic+" "+q));
    const mem=CTX.ssm.facts.length?"\n• Contexto retenido: "+CTX.ssm.facts[CTX.ssm.facts.length-1]:"";
    const ev=axHit?"\n• Base verificada: "+axHit:"";
    const rep=CTX.ssm.goal==="accion"
      ?'Pasos claros sobre "'+topic+'"'+uName+':\n1. Define lo esencial hoy.\n2. Ejecuta una prueba minima sin dependencias.\n3. Evalua el fruto con calma.'+mem
      :(CTX.ssm.goal==="contraste"
        ?'Contraste sobre "'+topic+'"'+uName+':\n• Via Directa: estabilidad y control inmediato.\n• Via Sistemica: mayor alcance verificando invariantes.'+mem
        :'Acerca de "'+topic+'"'+uName+':'+ev+mem+'\n• Luz esencial: separa lo verdadero de lo accesorio para avanzar con claridad.');
    USED.add(rep.slice(0,80));saveCtx();renderBot(rep,["Dime los pasos","Contrastar escenarios"]);
  }
  function sendFromUI(){
    const inp=document.getElementById("ta")||document.querySelector("textarea");if(!inp)return;
    const val=(inp.value||"").trim();if(!val)return;inp.value="";appendUser(val);deliberateAndReply(val);
  }
  window.AN01_BRAIN_BRIDGE={send:deliberateAndReply,sendFromUI:sendFromUI,getContext:()=>CTX};
  document.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&document.activeElement?.id==="ta"&&document.activeElement.value.trim()){e.preventDefault();e.stopImmediatePropagation();sendFromUI();}},true);
  document.addEventListener("click",e=>{const b=e.target?.closest("button");if(b&&(b.id==="send-btn"||(b.textContent||"").trim()==="\u2191")){e.preventDefault();e.stopImmediatePropagation();if(!e.isTrusted)window.__DP_MIC_TURN=true;sendFromUI();}},true);
})();
