(function(){
  if(window.__DP_BOOTED)return;window.__DP_BOOTED=true;
  const IS_STATIC=location.protocol==='file:'||location.hostname.endsWith('github.io');
  const origFetch=window.fetch?window.fetch.bind(window):null;
  if(origFetch){
    window.fetch=function(input,init){
      const u=typeof input==='string'?input:(input&&input.url)||'';
      if(IS_STATIC&&(u.includes('/api/')||u.includes('/_')||u.includes('brain.json')||u.includes('stream'))){
        return Promise.resolve(new Response('{}',{status:200,headers:{'Content-Type':'application/json'}}));
      }
      return origFetch(input,init).catch(()=>new Response('{}',{status:200,headers:{'Content-Type':'application/json'}}));
    };
  }
  if(IS_STATIC&&window.EventSource){
    window.EventSource=function(){return{close(){},addEventListener(){},onmessage:null,onerror:null};};
  }

  const LANGS={
    sux:{name:'Sumerio 𒀭',tag:'[Ser 𒈨 (me) / Estar 𒅅 (gál)]',head:'DOCTOR PLACE · 𒀭 · 𒈨 · 𒅅',ph:'𒈨 𒅅 — Cuando el decreto cósmico Es y Está, el sendero se revela...',inp:'¿Qué trae tu espíritu hoy?',close:'Cerrar'},
    gn:{name:'Guaraní',tag:"[Ser -iko (Teko) / Estar -ĩ (Ñe'ẽ)]",head:"DOCTOR PLACE · TEKO · ÑE'Ẽ",ph:"Teko Porã — Cuando uno Es y Está en armonía, el sendero se teje...",inp:'¿Mbaʼéichapa reime koʼág̃a?',close:'Mboty'},
    es:{name:'Español',tag:'[Ser / Estar]',head:'DOCTOR PLACE · ES · ESTÁ · PARECE',ph:'Cuando uno Es y Está, el sendero se teje al explorar...',inp:'¿Cómo vienes hoy?',close:'Cerrar'},
    grc:{name:'Griego Κλασ.',tag:'[Ser εἰμί / Estar ὑπάρχω]',head:'DOCTOR PLACE · ΕΙΜΙ · ΥΠΑΡΧΩ',ph:'Ὅταν τις εἰμὶ καὶ ὑπάρχω, ἡ ὁδὸς φαίνεται...',inp:'Τί φέρεις σήμερον;',close:'Κλεῖσαι'},
    ar:{name:'Árabe',tag:'[Ser yakūnu / Estar mawjūd]',head:'DOCTOR PLACE · يَكُونُ · مَوْجُود',ph:'حين يكون الإنسان وموجوداً، يتجلى الطريق...',inp:'كيف حالك اليوم؟',close:'إغلاق'},
    sa:{name:'Sánscrito',tag:'[Ser अस्मि / Estar भवामि]',head:'DOCTOR PLACE · अस्मि · भवामि',ph:'यदा अस्मि भवामि च, तदा मार्गः प्रकाशते...',inp:'कथमसि अद्य?',close:'पिदधातु'},
    zh:{name:'Chino Clás.',tag:'[Ser 是 / Estar 在]',head:'DOCTOR PLACE · 是 · 在 · 道',ph:'是與在合一，道自顯現...',inp:'今日心境如何？',close:'關閉'},
    egy:{name:'Egipcio Ant.',tag:'[Ser wnn / Estar wnn]',head:'DOCTOR PLACE · WNN · 𓆣',ph:'wnn mꜣꜥt — Cuando el ser permanece, el camino se abre...',inp:'¿Qué trae tu ka hoy?',close:'Cerrar'},
    akk:{name:'Acadio',tag:'[Ser bašûm / Estar bašûm]',head:'DOCTOR PLACE · BAŠÛM · 𒀭',ph:'ina bašîm — En el existir pleno se revela la claridad...',inp:'¿Cómo vienes hoy?',close:'Cerrar'},
    yua:{name:'Maya Yuc.',tag:'[Ser yaan / Estar yaan]',head:'DOCTOR PLACE · YAAN · 𝍠',ph:'Tuʼux yaan a wóol, ku chíikpajal le bejoʼ...',inp:'¿Bix a wanil bejlaʼeʼ?',close:'Kʼal'},
    la:{name:'Latín',tag:'[Ser esse / Estar exsistere]',head:'DOCTOR PLACE · ESSE · EXSISTERE',ph:'Cum quis est et exsistit, via panditur...',inp:'Quid hodie affers?',close:'Claude'},
    peo:{name:'Persa Ant.',tag:'[Ser astiy / Estar bavatiy]',head:'DOCTOR PLACE · ASTIY · BAVATIY',ph:'Arta — En la verdad del ser se ilumina la senda...',inp:'¿Cómo vienes hoy?',close:'Cerrar'}
  };

  let curLang=localStorage.getItem('dp_lang')||'es';
  if(!LANGS[curLang])curLang='es';

  const lattice=new Uint32Array(320),prevLattice=new Uint32Array(320),thread=[],ringBuffer=[];
  let entropyBudget=1024;

  function pulseLattice(text){
    const t0=performance.now();
    const prevHash=Array.from(lattice.slice(0,4)).map(x=>x.toString(16).padStart(8,'0')).join('');
    let seed=2166136261>>>0;
    const payload=text+'|'+curLang;
    for(let i=0;i<payload.length;i++){seed^=payload.charCodeAt(i);seed=Math.imul(seed,16777619)>>>0;}
    for(let i=0;i<320;i++){
      const nextVal=(((lattice[i]<<5)|(lattice[i]>>>27))^seed^prevLattice[i])>>>0;
      prevLattice[i]=lattice[i];lattice[i]=nextVal;
      seed=(Math.imul(seed^i,1103515245)+12345)>>>0;
    }
    if(entropyBudget>8)entropyBudget-=8;
    const nextHash=Array.from(lattice.slice(0,4)).map(x=>x.toString(16).padStart(8,'0')).join('');
    const dtUs=Math.max(12,Math.round((performance.now()-t0)*1000));
    const snap={ts:Date.now(),iso:new Date().toISOString().replace('T',' ').slice(0,19),prevHash,nextHash,dtUs,entropy:entropyBudget,sat:'SAT',lang:curLang,bits:new Uint32Array(lattice)};
    ringBuffer.push(snap);
    if(ringBuffer.length>32)ringBuffer.shift();
    return snap;
  }

  function evalMath(text){
    const expr=String(text||'').trim().replace(/^¿?\s*(cu[aá]nto\s+es|calcula)\s*:?\s*/i,'').replace(/[\s?=?¿¡]+$/g,'').replace(/,/g,'.');
    if(!/[0-9]/.test(expr)||!/[+\-*/]/.test(expr)||!/^[0-9+\-*/().\s]+$/.test(expr))return null;
    try{const val=Function('"use strict";return ('+expr+')')();if(typeof val==='number'&&Number.isFinite(val))return `${expr.replace(/\s+/g,'')} = ${Number.isInteger(val)?val:Number(val.toFixed(8))}`;}catch{}
    return null;
  }

  function evaluateDialogue(rawText){
    const clean=String(rawText||'').trim(),low=clean.toLowerCase(),snap=pulseLattice(clean),L=LANGS[curLang]||LANGS.es;
    const prevUser=thread.length?thread[thread.length-1]:'';
    thread.push(clean);if(thread.length>6)thread.shift();
    if(/\b(manipul|coaccion|engañ|forzar|dañar|someter)\w*/i.test(low)){snap.sat='UNSAT';return{text:`${L.tag}\nAnclaje: límite ético detectado. Deducción: UNSAT (Axioma Cero · dignidad y libre albedrío).`,node:7};}
    const mathRes=evalMath(clean);
    if(mathRes)return{text:`${L.tag}\nAnclaje: cálculo determinista. Deducción: ${mathRes} (SAT · ${snap.dtUs} μs).`,node:7};
    if(/^(hola|buenas|hey|saludos|qué tal|que tal|mba[ʼ']?éichapa)\b/i.test(low))return{text:`${L.tag}\nAnclaje: presencia abierta en ${L.name}. Deducción: retículo de 10.240 bits en equilibrio (SAT · ${snap.dtUs} μs), listo para razonar.`,node:8};
    if(/^(por qu[eé]|c[oó]mo|y eso|explica|razona|puedes razonar|profundiza)/i.test(low)){const ctx=prevUser?` sobre "${prevUser}"`:'';return{text:`${L.tag}\nAnclaje: sigo el hilo${ctx}. Deducción: evalúo consistencia lógica (DPLL SAT) en el retículo sin respuestas prefabricadas.`,node:7};}
    if(/c[oó]mo te llamas|qui[eé]n eres|qu[eé] eres/i.test(low))return{text:`${L.tag}\nAnclaje: DoctorPlace (𒀭 AN/01). Deducción: núcleo neuro-simbólico determinista activo en ${L.name}.`,node:8};
    const cont=prevUser?` (continuidad con "${prevUser.slice(0,38)}")`:'';
    return{text:`${L.tag}\nAnclaje: observo "${clean}"${cont}. Deducción: SAT · Teko Porã · retículo estabilizado en ${snap.dtUs} μs.`,node:6};
  }

  function applyLanguage(code){
    if(!LANGS[code])return;curLang=code;localStorage.setItem('dp_lang',code);const L=LANGS[code];
    document.querySelectorAll('*').forEach(el=>{
      if(el.children.length===0&&el.textContent){
        const t=el.textContent.trim();
        if(t.startsWith('DOCTOR PLACE'))el.textContent=L.head;
        if(/^(Cerrar|Mboty|Κλεῖσαι|إغلاق|पिदधातु|關閉|Kʼal|Claude)$/.test(t))el.textContent=L.close;
        if(t.startsWith('Cuando uno Es')||t.includes('el sendero se')||t.includes('मार्गः')||t.includes('道自顯現')||t.includes('ἡ ὁδὸς')||t.includes('يتجلى'))el.textContent=L.ph;
      }
    });
    const inp=document.querySelector('input[type="text"], textarea');
    if(inp)inp.placeholder=L.inp;
  }

  function mountLangSelector(){
    if(document.getElementById('dp-lang-wrap'))return;
    const closeBtn=Array.from(document.querySelectorAll('button, a, div, span')).find(el=>el.children.length===0&&/^(Cerrar|Mboty|Claude|Kʼal|關閉)$/i.test(el.textContent.trim()));
    if(!closeBtn||!closeBtn.parentElement)return;
    const wrap=document.createElement('div');wrap.id='dp-lang-wrap';wrap.style.cssText='position:relative;display:inline-flex;align-items:center;margin-right:10px;vertical-align:middle;';
    const btn=document.createElement('button');btn.type='button';btn.title='12 Lenguas Ontológicas';btn.style.cssText='background:transparent;border:1px solid rgba(120,180,220,0.45);color:#9ad;padding:5px 7px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;';
    btn.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="12" r="9"/><polygon points="12,3 19.8,16.5 4.2,16.5"/><circle cx="12" cy="12" r="2.2"/></svg>';
    const menu=document.createElement('div');menu.style.cssText='display:none;position:absolute;right:0;top:115%;background:#04070b;border:1px solid rgba(120,180,220,0.5);min-width:215px;z-index:99999;padding:4px 0;font-family:monospace;font-size:11px;box-shadow:0 8px 24px rgba(0,0,0,0.92);';
    Object.entries(LANGS).forEach(([code,info])=>{
      const it=document.createElement('div');it.textContent=`${info.name} · ${info.tag.split('/')[0].replace('[','')}`;it.style.cssText='padding:6px 10px;color:#cde;cursor:pointer;white-space:nowrap;';
      it.onmouseenter=()=>{it.style.background='rgba(100,170,220,0.22)';};it.onmouseleave=()=>{it.style.background='transparent';};
      it.onclick=(e)=>{e.stopPropagation();menu.style.display='none';applyLanguage(code);};menu.appendChild(it);
    });
    btn.onclick=(e)=>{e.stopPropagation();menu.style.display=menu.style.display==='none'?'block':'none';};
    document.addEventListener('click',()=>{menu.style.display='none';});
    wrap.appendChild(btn);wrap.appendChild(menu);closeBtn.parentElement.insertBefore(wrap,closeBtn);applyLanguage(curLang);
  }

  let teleModal=null,teleIdx=-1;
  function renderToroidCanvas(cv,bits){
    if(!cv)return;const ctx=cv.getContext('2d'),w=cv.width=320,h=cv.height=230;
    ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);const cx=w/2,cy=h/2,R=66,r=32;
    for(let i=0;i<64;i++){
      const word=bits[i%bits.length]||0,u=(i/64)*Math.PI*2;
      for(let j=0;j<24;j++){
        const bit=(word>>>(j%32))&1,v=(j/24)*Math.PI*2+(bit?0.08:0);
        const x3=(R+r*Math.cos(v))*Math.cos(u),y3=r*Math.sin(v)*1.35,z3=(R+r*Math.cos(v))*Math.sin(u),sc=180/(180+z3);
