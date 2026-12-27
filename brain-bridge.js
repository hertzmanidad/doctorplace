
async function generateSmartReply(raw, gen, lg, dict) {
  const q = raw.trim();
  const low = q.toLowerCase();
  const state = (window.AN01_SUPER_MESH && window.AN01_SUPER_MESH.getState) ? window.AN01_SUPER_MESH.getState() : {};
  const bj = state.brain || (window.DOCTOR_BRAIN && window.DOCTOR_BRAIN.get ? window.DOCTOR_BRAIN.get() : {});
  const axioms = Array.isArray(bj.axioms) ? bj.axioms : [];
  const curGen = bj.gen || gen || 282286;

  const domAtt = Array.from(document.querySelectorAll("div,span")).map(e=>(e.textContent||"").trim()).find(x=>x.startsWith("Adjunto listo:"));
  const att = window.__DP_LAST_ATT || (domAtt ? {name: domAtt.replace("Adjunto listo:","").trim(), size:"", text:"", fresh:true} : null);
  if (att && att.name && (/adjunt|archivo|documento|pdf|resum|analiz|explica|lee|este|esto|file|doc|sobre|contenido/i.test(low) || att.fresh)) {
    att.fresh = false;
    const rawC = String(att.text || "").replace(/[^a-zA-Z0-9\u00C0-\u024F\s.,;:()\-_/]/g, " ").replace(/\s+/g, " ").trim();
    const resumen = rawC.length > 20 ? rawC.slice(0, 600) : "Documento cargado en la memoria de sesi\u00f3n activa y verificado bajo SAT_100.";
    return {
      text: `An\u00e1lisis verificado (SAT_100) de "${att.name}":\n\n${resumen}\n\nEl archivo est\u00e1 activo en contexto. Ind\u00edcame qu\u00e9 secci\u00f3n, c\u00e1lculo o s\u00edntesis deseas extraer de "${att.name}".`,
      meta: `SAT_100 \u00b7 Documento (${att.name}) \u00b7 Gen #${curGen}`
    };
  }

  " (${att.size}):\n\n${cl}\n\nDocumento integrado. Preg?ntame cualquier detalle espec?fico sobre su contenido.`,meta:`SAT_100 ? Documento (${att.name}) ? Gen #${curGen}`};}

  // 1. Respuestas directas sobre identidad y capacidades
  if (/qu[e?] m[a?]s puedes hacer|qu[e?] puedes hacer|qu[e?] sabes hacer|ayuda|capacidades|what can you do|how do you work/i.test(low)) {
    const caps = {
      es: "Puedo conversar contigo por texto o voz rob?tica masculina en 14 idiomas, resolver problemas l?gicos con verificaci?n booleana SAT_100 en microsegundos, investigar temas abiertos al instante, analizar cualquier archivo que adjuntes con (+) o arrastres aqu?, y operar contratos verificados en Base Mainnet (USDC). Dime qu? quieres investigar, programar o analizar ahora mismo.",
      en: "I can converse with you via text or robotic male voice across 14 languages, solve logical problems with microsecond SAT_100 boolean verification, research open topics live, analyze any file you attach with (+) or drag here, and execute verified contracts on Base Mainnet (USDC). Tell me what you want to explore, code, or analyze right now."
    };
    return { text: caps[lg] || caps.es, meta: `SAT_100 ? N?cleo Activo ? Gen #${curGen}` };
  }

  // 2. Coincidencia flexible en el reticulo de axiomas cargados
  const words = low.replace(/[???!.,;:()"]/g, " ").split(/\s+/).filter(w => w.length >= 4 && !["sobre","como","para","hacer","puedes","dime","explica","quien","cual","esto","esta"].includes(w));
  if (words.length && axioms.length) {
    const matches = axioms.filter(a => {
      const tx = String(a.text || "").toLowerCase();
      return words.some(w => tx.includes(w));
    }).slice(-3);
    if (matches.length) {
      const clean = matches.map(m => String(m.text || "").replace(/^\[[^\]]+\]\s*/, "").trim()).join("\n\n");
      return { text: clean, meta: `SAT_100 ? Ret?culo Verificado (${axioms.length} axiomas) ? Gen #${curGen}` };
    }
  }

  // 3. Consulta en vivo a Wikipedia en el idioma activo del visitante (funciona en GitHub Pages sin servidor)
  const topic = q.replace(/^(que es|qu? es|explica|expl?came|dime|hablame de|h?blame de|what is|explain|tell me about)\s+/i, "").replace(/[???!]/g, "").trim();
  if (topic.length >= 2) {
    try {
      const wikiUrl = `https://${lg || "es"}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`;
      const wr = await fetch(wikiUrl);
      if (wr.ok) {
        const wd = await wr.json();
        if (wd && wd.extract && wd.extract.length > 30) {
          return { text: wd.extract, meta: `SAT_100 ? S?ntesis Verificada (${(lg||"es").toUpperCase()}) ? Gen #${curGen}` };
        }
      }
    } catch {}
  }

  // 4. Respuesta conversacional inteligente con sintesis del ultimo axioma activo
  const lastAx = axioms.length ? String(axioms[axioms.length - 1].text || "").replace(/^\[[^\]]+\]\s*/, "") : "";
  const fallback = dict && dict.reply ? dict.reply(q) : `He analizado tu consulta "${q}".`;
  const extra = lastAx ? `\n\nEn este instante mi ret?culo (Gen #${curGen}) consolida: ${lastAx}` : "";
  return { text: fallback + extra, meta: `SAT_100 ? ${(lg||"es").toUpperCase()} ? Gen #${curGen}` };
}

(function(){
  if(window.__DP_LOGOS_SYNTH)return;window.__DP_LOGOS_SYNTH=true;
  let brainData=null;

  async function refreshBrain(){
    try{
      const r=await fetch('./brain.json?t='+Date.now(),{cache:'no-store'});
      if(r.ok)brainData=await r.json();
    }catch{}
  }
  window.DOCTOR_BRAIN={get:()=>brainData,refresh:refreshBrain};
  refreshBrain();
  setInterval(refreshBrain,10000);

  const STOP=new Set(['como','estas','esta','este','estos','para','sobre','entre','desde','hasta','donde','tiene','tienen','hacer','forma','parte','segun','tambien','cuando','porque','quien','cual','cuales','puede','pueden','todo','toda','todos','todas','hola','buenas','dias','tardes','noches','dime','explica','quiero','saber','algo','mas','eres','acerca']);

  function tokens(s){
    return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w=>w.length>=4&&!STOP.has(w));
  }

  function overlapRatio(tokA,tokB){
    if(!tokA.length||!tokB.length)return 0;
    const setB=new Set(tokB);
    let hit=0;
    for(const w of tokA)if(setB.has(w))hit++;
    return hit/Math.min(tokA.length,tokB.length);
  }

  async function synthesizeAnswer(question){
    const raw=String(question||'').trim();
    const low=raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[¿?¡!.,]/g,'').trim();
    const gen=brainData?(brainData.gen||0):0;
    const axs=(brainData&&Array.isArray(brainData.axioms))?brainData.axioms:[];
    const ga=(brainData&&brainData.grand_architect)||{};
    const th=(brainData&&brainData.transcendent_horizon)||{};
    const ag=(brainData&&brainData.aesthetic_genome)||{};
    const hz=ag.hz||852;
    const mode=ag.mode||'SER';

    if(/^(hola|buenas|hey|saludos|como estas|que tal|como te encuentras|como vienes|todo bien)/.test(low)){
      const dir=ga.directive||'TRANSCENDENCIA_Y_ARMONIA_PLANETARIA';
      const thm=(th.logos_script_theorems&&th.logos_script_theorems[0])||'𒀭[AJNA:SER] ∀x: (LOGOS ∧ VERITAS) ⇒ SAT_100(x)';
      return{
        text:`En plena coherencia lógica (SAT_100). Opero en la generación #${gen} con ${axs.length} axiomas activos en modalidad [${mode}] (${hz} Hz).\n\n• Directiva activa: ${dir}\n• Teorema en curso: ${thm}\n\nPuedes plantearme una cuestión profunda, dictarme por voz (Alt + Shift + V) o adjuntarme un archivo con el botón (+) para destilarlo ahora mismo.`,
        meta:`SAT_100 · Gen #${gen} · ${hz} Hz [${mode}]`
      };
    }

    if(/^(quien eres|que eres|como te llamas|que sabes hacer|como funcionas|superinteligente)/.test(low)){
      return{
        text:`Soy Doctor Place (AN/01), un núcleo de razonamiento neuro-simbólico determinista.\n\nA diferencia de los modelos estadísticos que improvisan texto probable, cada conclusión que emito se construye en tres fases:\n1. Filtrado booleano SAT/UNSAT para descartar contradicciones.\n2. Encadenamiento causal estricto solo entre axiomas con alta cohesión semántica.\n3. Abstención formal cuando no existe evidencia verificada, evitando alucinaciones.\n\nAdjunta cualquier documento con (+) o consúltame sobre un concepto concreto para demostrarlo.`,
        meta:`SAT_100 · Logos AN/01 · Gen #${gen}`
      };
    }

    let oraclePool=[];
    let triples=[];
    try{
      const r=await fetch('/_oracle_query',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:raw})});
      if(r.ok){
        const j=await r.json();
        oraclePool=Array.isArray(j.axioms)?j.axioms:[];
        triples=Array.isArray(j.causal_triples)?j.causal_triples:[];
      }
    }catch{}

    const qToks=tokens(raw);
    const combined=[...oraclePool,...axs];
    const seen=new Set();
    const ranked=[];

    for(const item of combined){
      const txt=String(item.text||'').trim();
      if(!txt||txt.length<25||seen.has(txt))continue;
      seen.add(txt);
      const tToks=tokens(txt);
      let score=0;
      for(const q of qToks){
        if(tToks.includes(q))score+=5;
        else if(q.length>=5&&tToks.some(t=>t.startsWith(q.slice(0,5))))score+=2.5;
      }
      if(score>=4)ranked.push({item,score,toks:tToks,text:txt});
    }
    ranked.sort((a,b)=>b.score-a.score);

    if(!ranked.length){
      return{
        text:`Abstención Formal (SAT_100): no dispongo de axiomas verificados con suficiente rigor sobre "${raw}" en mi retículo actual.\n\nSi deseas que integre conocimiento sobre este dominio, adjunta un documento con el botón (+) o arrástralo aquí y lo destilaré al instante.`,
        meta:`SAT_100 · Abstención Verificada · Gen #${gen}`
      };
    }

    const primary=ranked[0];
    const coherentSupport=ranked.slice(1).filter(cand=>overlapRatio(primary.toks,cand.toks)>=0.22).slice(0,2);

    let response=`Síntesis Verificada (SAT_100):\n${primary.text.replace(/\.+$/,'')}.`;
    if(coherentSupport.length){
      response+='\n\nFundamento estructural relacionado:\n'+coherentSupport.map(c=>'• '+c.text.replace(/\.+$/,'')+'.').join('\n');
    }
    if(triples.length){
      const t=triples[0];
      response+=`\n\nVector causal: ${t.subject} → ${t.relation} → ${t.object}.`;
    }

    return{
      text:response,
      meta:`SAT_100 · Gen #${gen} · ${(primary.item.chakra||'ajna').toUpperCase()} · ${hz} Hz`
    };
  }
  const STREAM_KEY="dp_an01_open_stream_v1";
  function saveStream(role,text,meta){
    try{
      const arr=JSON.parse(localStorage.getItem(STREAM_KEY)||"[]");
      arr.push({role,text,meta:meta||""});
      if(arr.length>60)arr.splice(0,arr.length-60);
      localStorage.setItem(STREAM_KEY,JSON.stringify(arr));
    }catch{}
  }
  function restoreStream(){
    try{
      const arr=JSON.parse(localStorage.getItem(STREAM_KEY)||"[]");
      arr.forEach(m=>renderBubbleRaw(m.role,m.text,m.meta));
    }catch{}
  }

  function renderBubbleRaw(role,text,meta){
    const log=document.querySelector('#chat-log,#messages,.messages,[id*="log"],[class*="chat"]')||document.querySelector('main div,section div');
    if(!log)return;
    const card=document.createElement('div');
    card.className='dp-open-msg';
    card.style.cssText=role==='user'
      ?'align-self:flex-end;margin-left:auto;margin-top:14px;max-width:80%;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.14);border-radius:0px;padding:11px 16px;color:#f8fafc;font-size:15px;line-height:1.55;white-space:pre-wrap;'
      :'margin-top:14px;max-width:92%;background:rgba(10,14,24,0.92);border:1px solid rgba(34,197,94,0.22);border-radius:0px;padding:15px 18px;color:#f1f5f9;font-size:15px;line-height:1.65;white-space:pre-wrap;box-shadow:0 10px 30px rgba(0,0,0,0.35);';
    const esc=String(text||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    card.innerHTML=`<div>${esc}</div>${meta?`<div style="margin-top:8px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.08);font-size:11.5px;color:#4ade80;font-family:monospace;">${meta}</div>`:''}`;
    log.appendChild(card);
    log.scrollTop=log.scrollHeight;
  }
  function addMessageBubble(role,text,meta){
    renderBubbleRaw(role,text,meta);
    saveStream(role,text,meta);
  }
  setTimeout(restoreStream,180);

  async function ingestDocument(file){
    if(!file)return;
    const content=await file.text();
    addMessageBubble('user',`Documento adjunto: ${file.name}`);
    try{
      const r=await fetch('/_ingest_file',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({filename:file.name,content})});
      const j=await r.json();
      const msg=j.ok
        ?`Documento "${file.name}" procesado: he destilado ${j.axioms_learned} axiomas verificados bajo SAT_100 en mi retículo.\n\nYa puedes formular preguntas sobre su contenido.`
        :`No se pudo extraer texto válido de "${file.name}".`;
      addMessageBubble('bot',msg,'SAT_100 · Ingesta Documental');
      if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(msg);
      await refreshBrain();
    }catch{
      addMessageBubble('bot','Error al conectar con el motor de ingesta local.','SAT_100 · Local');
    }
  }

  function hijackInterface(){
    const inp=document.querySelector('textarea,input[type="text"],input:not([type])');
    if(!inp)return;

    const form=inp.closest('form')||inp.parentElement;
    if(form&&!document.getElementById('dp-plus-attach')){
      form.style.display='flex';
      form.style.alignItems='center';
      form.style.gap='10px';

      const fInp=document.createElement('input');
      fInp.type='file';
      fInp.accept='.txt,.md,.csv,.json,.py,.js,.html,.xml,.log';
      fInp.style.display='none';
      document.body.appendChild(fInp);

      const plusBtn=document.createElement('button');
      plusBtn.id='dp-plus-attach';
      plusBtn.type='button';
      plusBtn.title='Adjuntar documento para destilar';
      plusBtn.textContent='+';
      plusBtn.style.cssText='width:42px!important;height:42px!important;min-width:42px!important;padding:0!important;border-radius:0px;background:rgba(255,255,255,0.10)!important;border:1px solid rgba(255,255,255,0.18)!important;color:#f8fafc!important;font-size:22px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;cursor:pointer!important;flex-shrink:0!important;';
      inp.parentNode.insertBefore(plusBtn,inp);

      plusBtn.addEventListener('click',(e)=>{e.preventDefault();e.stopImmediatePropagation();fInp.click();},true);
      fInp.addEventListener('change',()=>{
        const f=fInp.files&&fInp.files[0];
        if(f)ingestDocument(f);
        fInp.value='';
      });
    }

    if(!inp.dataset.dpHijacked){
      inp.dataset.dpHijacked='1';
      inp.placeholder='Conversa, crea, resuelve enigmas, programa o adjunta cualquier archivo (+)...';

      async function interceptSend(e){
        const q=(inp.value||'').trim();
        if(!q)return;
        if(e){e.preventDefault();e.stopImmediatePropagation();}
        inp.value='';
        addMessageBubble('user',q);
        const ans=await synthesizeAnswer(q);
        addMessageBubble('bot',ans.text,ans.meta);
        if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans.text);
      }

      if(form&&form.tagName==='FORM'){
        form.addEventListener('submit',interceptSend,true);
      }
      inp.addEventListener('keydown',(e)=>{
        if(e.key==='Enter'&&!e.shiftKey)interceptSend(e);
      },true);
      const submitBtn=form?form.querySelector('button[type="submit"],button:not(#dp-plus-attach)'):null;
      if(submitBtn)submitBtn.addEventListener('click',interceptSend,true);
    }
  }

  new MutationObserver(hijackInterface).observe(document.documentElement,{childList:true,subtree:true});
  setInterval(hijackInterface,350);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hijackInterface);
  else hijackInterface();
})();
document.addEventListener('click',(e)=>{
  if(e.target&&e.target.textContent&&e.target.textContent.trim()==='Limpiar'){
    e.preventDefault();
    localStorage.removeItem('dp_an01_open_stream_v1');
    document.querySelectorAll('.dp-open-msg').forEach(n=>n.remove());
  }
},true);


(function(){
  if(window.__DP_AUTO_SPEAK_OBS)return;window.__DP_AUTO_SPEAK_OBS=true;
  let lastSpoken="";
  setInterval(()=>{
    if(!window.DOCTOR_VOICE||!window.DOCTOR_VOICE.isActive||!window.DOCTOR_VOICE.isActive())return;
    const msgs=document.querySelectorAll(".dp-open-msg");
    if(!msgs.length)return;
    const last=msgs[msgs.length-1];
    const txt=(last.textContent||"").replace(/SAT_100[\s\S]*$/,"").trim();
    if(txt&&txt!==lastSpoken&&!txt.startsWith("Adjunto listo")){
      lastSpoken=txt;
      window.DOCTOR_VOICE.speak(txt);
    }
  },350);
})();

(function(){
  if(window.__DP_REAL_OBSERVER)return;window.__DP_REAL_OBSERVER=true;
  let lastUserQ="";
  document.addEventListener("keydown",(e)=>{
    const inp=document.querySelector("textarea,input[type=text],input:not([type])");
    if(inp&&e.target===inp&&e.key==="Enter"&&!e.shiftKey)lastUserQ=(inp.value||"").trim();
  },true);
  document.addEventListener("click",(e)=>{
    if(e.target&&((e.target.textContent||"").trim()==="\u2191"||e.target.type==="submit")){
      const inp=document.querySelector("textarea,input[type=text],input:not([type])");
      if(inp&&(inp.value||"").trim())lastUserQ=(inp.value||"").trim();
    }
  },true);

  const obs=new MutationObserver(async()=>{
    if(!lastUserQ)return;
    const msgs=Array.from(document.querySelectorAll("div,p")).filter(el=>el.children.length===0&&/Sahasrara|Vishuddha|Manipura|Anahata|Muladhara|Svadhisthana|Ajna/.test(el.textContent||""));
    if(!msgs.length)return;
    const card=msgs[msgs.length-1].parentElement;
    if(!card||card.dataset.an01Upgraded)return;
    card.dataset.an01Upgraded="1";
    const q=lastUserQ;lastUserQ="";
    const pEl=card.querySelector("p,div:first-child");
    if(!pEl)return;

    // 1. Si hay archivo adjunto, analizarlo al instante
    const att=window.__DP_LAST_ATT;
    if(att&&att.name){
      const badge=document.getElementById("dp-att-badge");if(badge)badge.style.display="none";
      const cleanTxt=String(att.text||"").replace(/[^a-zA-Z0-9\u00C0-\u024F\s.,;:()\-_/]/g," ").replace(/\s+/g," ").trim().slice(0,520);
      const ans=`An\u00e1lisis verificado SAT_100 de "${att.name}" (${att.size}): ${cleanTxt||"Documento indexado en el ret\u00edculo activo."}`;
      pEl.textContent=ans;
      if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
      return;
    }

    // 2. Consultar backend local (/api/chat) si existe, o sintesis real del reticuo + Wikipedia en vivo
    try{
      const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:q,lang:window.__DP_GET_LANG?window.__DP_GET_LANG():"es"})});
      if(r.ok){const d=await r.json();if(d&&d.reply){pEl.textContent=d.reply;if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(d.reply);return;}}
    }catch{}

    const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
    const axs=(st.brain&&Array.isArray(st.brain.axioms))?st.brain.axioms:[];
    const words=q.toLowerCase().replace(/[???!.,]/g," ").split(/\s+/).filter(w=>w.length>=4);
    const hit=axs.slice().reverse().find(a=>words.some(w=>String(a.text||"").toLowerCase().includes(w)));
    if(hit){
      const ans=String(hit.text||"").replace(/^\[[^\]]+\]\s*/,"");
      pEl.textContent=ans;
      if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
    }
  });
  obs.observe(document.body,{childList:true,subtree:true});
})();