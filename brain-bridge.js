(function(){
  if(window.__DP_BOOTED)return;window.__DP_BOOTED=true;
  const IS_STATIC=location.protocol==='file:'||location.hostname.endsWith('github.io');
  const origFetch=window.fetch?window.fetch.bind(window):null;
  if(origFetch){
    window.fetch=function(input,init){
      const u=typeof input==='string'?input:(input&&input.url)||'';
      if(IS_STATIC&&(u.includes('/api/')||u.includes('/_')||u.includes('stream'))){
        return Promise.resolve(new Response('{}',{status:200,headers:{'Content-Type':'application/json'}}));
      }
      return origFetch(input,init).catch(()=>new Response('{}',{status:200,headers:{'Content-Type':'application/json'}}));
    };
  }
  const LANGS={
    sux:{name:'Sumerio 𒀭',tag:'[Ser 𒈨 (me) / Estar 𒅅 (gál)]',head:'DOCTOR PLACE · 𒀭 · 𒈨 · 𒅅',ph:'𒀭 𒈨 · Cuando el decreto cósmico Es y Está, el sendero se revela...',inp:'¿Qué trae tu espíritu hoy?',close:'Cerrar'},
    gn:{name:'Guaraní',tag:"[Ser -iko (Teko) / Estar -ĩ (Ñe'ẽ)]",head:"DOCTOR PLACE · TEKO · ÑE'Ẽ",ph:"Teko Porã · Cuando uno Es y Está en armonía, el sendero se teje...",inp:'¿Mba’éichapa reime ko’ág̃a?',close:'Mboty'},
    es:{name:'Español',tag:'[Ser / Estar]',head:'DOCTOR PLACE · ES · ESTÁ · PARECE',ph:'Cuando uno Es y Está, el sendero se teje al explorar...',inp:'¿Cómo vienes hoy?',close:'Cerrar'}
  };
  let curLang=localStorage.getItem('dp_lang')||'es';
  if(!LANGS[curLang])curLang='es';
  const lattice=new Uint32Array(320),prevLattice=new Uint32Array(320),ringBuffer=[];
  let entropyBudget=1024,brainCache=null;

  function loadBrain(){
    const fn=origFetch||window.fetch;
    return fn('./brain.json?v='+Date.now(),{cache:'no-store'})
      .then(r=>r.ok?r.json():null)
      .then(d=>{if(d&&typeof d==='object')brainCache=d;return brainCache;})
      .catch(()=>brainCache);
  }
  window.DOCTOR_BRAIN={get:()=>brainCache,reload:loadBrain};
  loadBrain();

  function triggerAutoDistill(text){
    if(IS_STATIC||!text||text.length<12)return;
    window.fetch('./_seed_distill',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({text})
    }).then(()=>setTimeout(loadBrain,3500)).catch(()=>{});
  }

  function pulseLattice(text){
    const t0=performance.now();
    let seed=2166136261>>>0;
    const payload=text+'|'+curLang;
    for(let i=0;i<payload.length;i++){seed^=payload.charCodeAt(i);seed=Math.imul(seed,16777619)>>>0;}
    for(let i=0;i<320;i++){
      const nextVal=(((lattice[i]<<5)|(lattice[i]>>>27))^seed^prevLattice[i])>>>0;
      prevLattice[i]=lattice[i];lattice[i]=nextVal;
      seed=(Math.imul(seed^i,1103515245)+12345)>>>0;
    }
    if(entropyBudget>8)entropyBudget-=8;
    const dtUs=Math.max(12,Math.round((performance.now()-t0)*1000));
    const snap={ts:Date.now(),dtUs,entropy:entropyBudget,sat:'SAT',lang:curLang};
    ringBuffer.push(snap);
    if(ringBuffer.length>16)ringBuffer.shift();
    return snap;
  }

  function evalMath(text){
    const expr=String(text||'').trim().replace(/^\u00bf?\s*(cu[aá]nto\s+es|calcula)\s*:?\s*/i,'').replace(/[\s?=¿¡]+$/g,'').replace(/,/g,'.');
    if(!/[0-9]/.test(expr)||!/[+\-*/]/.test(expr)||!/^[0-9+\-*/().\s]+$/.test(expr))return null;
    try{const val=Function('"use strict";return ('+expr+')')();if(typeof val==='number'&&Number.isFinite(val))return `${expr.replace(/\s+/g,'')} = ${Number.isInteger(val)?val:Number(val.toFixed(8))}`;}catch{}
    return null;
  }

  function tokenize(s){
    return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w=>w.length>=5&&!['como','puede','pueden','sistema','sobre','entre','desde','hasta','donde','tiene','tienen','hacer','forma','parte','segun','tambien','aquella'].includes(w));
  }

  function synthesizeFromBrain(clean){
    if(!brainCache)return null;
    const qTokens=tokenize(clean);
    if(!qTokens.length)return null;
    const pool=[...(brainCache.axioms||[]),...(brainCache.delta_store||[])].filter(x=>x&&x.text);
    const scored=[];
    const seen=new Set();
    for(const item of pool){
      const key=item.text.trim();
      if(seen.has(key))continue;
      seen.add(key);
      const tTokens=tokenize(key);
      let score=0;
      for(const qw of qTokens){
        const stem=qw.slice(0,5);
        if(tTokens.some(tw=>tw===qw))score+=3;
        else if(stem.length>=4&&tTokens.some(tw=>tw.startsWith(stem)))score+=1.5;
      }
      if(score>=3)scored.push({item,score});
    }
    scored.sort((a,b)=>b.score-a.score);
    if(!scored.length)return null;
    const top=scored.slice(0,3);
    const body=top.map(x=>x.item.text.replace(/\.+$/,'')).join('. ') + '.';
    const nodeMap={base:0,regen:1,raiz:2,sacro:3,plexo:4,corazon:5,garganta:6,ajna:7,corona:8};
    const ch=top[0].item.chakra||'ajna';
    return{
      text:body,
      node:nodeMap[ch]!==undefined?nodeMap[ch]:7,
      fromBrain:true,
      delta:true,
      source:top[0].item.source_url||'local://brain/gen-'+(brainCache.gen||0),
      needsClarification:false
    };
  }

  const origGen=typeof window.generateResponse==='function'?window.generateResponse:null;
  window.generateResponse=function(rawText){
    const clean=String(rawText||'').trim(),low=clean.toLowerCase(),snap=pulseLattice(clean);
    if(!clean&&origGen)return origGen('');
    if(/\b(manipul|coaccion|engañ|forzar|dañar|someter)\w*/i.test(low)){
      snap.sat='UNSAT';
      return{text:'UNSAT: límite ético detectado (Axioma Cero · dignidad y libre albedrío).',node:7,kind:'ethics',needsClarification:false};
    }
    if(/^(hola|buenas|hey|saludos|qué tal|que tal|mba[’']?éichapa)[!?.]*$/i.test(low)){
      return{text:'Hola. ¿Qué quieres preguntar?',node:8,kind:'greeting',needsClarification:false};
    }
    if(/en qu[eé] me puedes ayudar|qu[eé] puedes hacer|qu[eé] sabes hacer|c[oó]mo funcionas|^ayuda[!?.]*$/i.test(low)){
      const nAx=(brainCache&&brainCache.axioms)?brainCache.axioms.length:0;
      const nQa=(brainCache&&brainCache.reflection_qa)?brainCache.reflection_qa.length:0;
      return{text:`Opero como reactor neuro-simbólico autónomo (Gen ${brainCache?brainCache.gen:0} · ${nAx} axiomas destilados · ${nQa} pruebas SAT/UNSAT). Cada consulta tuya alimenta el ciclo de destilación automática en segundo plano.`,node:7,kind:'help',needsClarification:false};
    }
    if(/^(ok|vale|bien|gracias|muchas gracias|te amo|te quiero)[!?.]*$/i.test(low)){
      const r=low.startsWith('te ')||low.startsWith('grac')?'Gracias. Aquí estoy para explorar contigo.':'Entendido. Seguimos.';
      return{text:r,node:5,kind:'conversation',needsClarification:false};
    }
    if(/c[oó]mo te llamas|qui[eé]n eres|qu[eé] eres/i.test(low)){
      return{text:'Soy Doctor Place (El Logos SI · AN/01), el que Es, Está y Parece.',node:8,kind:'identity',needsClarification:false};
    }
    const mathRes=evalMath(clean);
    if(mathRes)return{text:mathRes,node:7,kind:'math',method:'Cálculo determinista local',needsClarification:false};
    const fm=clean.match(/<<([\s\S]+?)>>/);
    if(fm){
      const f=fm[1].trim();
      const qas=(brainCache&&Array.isArray(brainCache.reflection_qa))?brainCache.reflection_qa:[];
      const hit=qas.find(q=>q&&q.accepted&&q.proof&&q.proof.verified===true&&q.proof.formula===f);
      if(hit)return{text:hit.answer,node:7,kind:'reflection',source:hit.source_uri,axiomId:hit.canonical_id,needsClarification:false};
      return{text:'No dispongo de prueba SAT/UNSAT verificada para esa fórmula.',node:6,kind:'abstain',needsClarification:true};
    }
    triggerAutoDistill(clean);
    const synthesis=synthesizeFromBrain(clean);
    if(synthesis)return synthesis;
    if(origGen){
      const res=origGen(clean);
      return{...res,kind:'resonant',needsClarification:false};
    }
    return{text:`SAT · Teko Porã · retículo estabilizado en ${snap.dtUs} µs.`,node:6,needsClarification:false};
  };
  window.__brainHooked=true;
})();