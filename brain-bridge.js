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
    const host=document.getElementById("messages")||document.body;
    const emp=host.querySelector(".empty-msg");
    if(emp)emp.remove();
    let box=document.getElementById("dp-salvavidas-stream");
    if(!box){
      box=document.createElement("div");
      box.id="dp-salvavidas-stream";
      box.style.cssText="display:flex;flex-direction:column;gap:12px;width:100%;padding:8px 0;box-sizing:border-box;text-align:left;";
      host.appendChild(box);
    }
    return box;
  }
  function appendUserBubble(txt){
    const log=getChatBox();
    const u=document.createElement("div");
    u.style.cssText="margin:6px 0 6px auto;max-width:78%;padding:10px 14px;border:1px solid rgba(56,189,248,.4);background:rgba(15,23,42,.85);color:#f8fafc;white-space:pre-wrap;font-size:14px;text-align:right;";
    u.textContent=txt;
    log.appendChild(u);
    if(log.parentElement)log.parentElement.scrollTop=log.parentElement.scrollHeight;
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
    if(t==="\u2191"||btn.type==="submit"){
      if(!e.isTrusted)window.__DP_MIC_TURN=true;
      interceptSend(e);
    }
  },true);

  function sendFromUI(){
    const inp=document.getElementById("ta")||document.querySelector("textarea,input[type=text]");
    if(!inp)return;
    const val=(inp.value||"").trim();
    if(!val)return;
    inp.value="";
    inp.dispatchEvent(new Event("input",{bubbles:true}));
    appendUserBubble(val);
    deliberateAndReply(val);
  }
  window.AN01_BRAIN_BRIDGE={send:deliberateAndReply,sendFromUI:sendFromUI,getContext:()=>CTX};
})();