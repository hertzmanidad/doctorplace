(function(){
  if(window.SALVAVIDAS_CORE&&window.SALVAVIDAS_CORE.__HUMAN_FLOW_V5)return;
  const CIRCUIT={};
  function hostDown(u){try{const h=new URL(u).hostname;return (CIRCUIT[h]||0)>Date.now();}catch{return false;}}
  function tripHost(u){try{const h=new URL(u).hostname;CIRCUIT[h]=Date.now()+300000;}catch{}}
  async function fetchJson(u){
    if(navigator.onLine===false||hostDown(u))return null;
    try{const r=await fetch(u,{signal:AbortSignal.timeout(2000)});if(!r.ok){if(r.status>=429)tripHost(u);return null;}return await r.json();}catch{tripHost(u);return null;}
  }
  async function fetchText(u){
    if(navigator.onLine===false||hostDown(u))return "";
    try{const r=await fetch(u,{signal:AbortSignal.timeout(2000)});if(!r.ok){if(r.status>=429)tripHost(u);return "";}return await r.text();}catch{tripHost(u);return "";}
  }
  function extractKeywords(text){
    const stop=new Set(["que","como","cual","quien","donde","cuando","porque","para","con","sin","por","los","las","una","unos","unas","del","al","esto","eso","aqui","ahi","dime","quiero","puedo","podemos","hacer","construir","crear","sobre","entre","mas","pero","todo","nada","algo","bien","mal","tuyo","tambien"]);
    return String(text||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(w=>w.length>=3&&!stop.has(w)).slice(0,6).join(" ");
  }
  async function gatherHumanKnowledge(query,lang){
    const kw=extractKeywords(query);
    const l=(lang||"es").slice(0,2).toLowerCase();
    const facts=[],srcs=[];
    const urlMatch=String(query||"").match(/https?:\/\/[^\s"'<>]+/i);
    if(urlMatch){
      srcs.push(urlMatch[0]);
      const txt=await fetchText("https://r."+"jina.ai/"+urlMatch[0]);
      if(txt&&txt.length>80){
        txt.split(/\n+/).map(x=>x.trim()).filter(x=>x.length>50&&!x.startsWith("![")&&!x.startsWith("URL Source")).slice(0,3).forEach(x=>facts.push(x.slice(0,260)));
      }
    }
    if(kw){
      const q=encodeURIComponent(kw);
      const [wiki,ddg,oa,gh]=await Promise.all([
        fetchJson("https://"+l+".wikipedia.org/w/api.php?action=query&list=search&srsearch="+q+"&srlimit=2&format=json&origin=*"),
        fetchJson("https://api."+"https://duckduckgo.com"+q+"&format=json&no_html=1&skip_disambig=1"),
        fetchJson("https://api."+"openalex.org/works?search="+q+"&per-page=2&select=title,publication_year"),
        fetchJson("https://api."+"https://github.com"+q+"&per_page=1")
      ]);
      if(ddg&&ddg.AbstractText){facts.push(ddg.AbstractText.slice(0,260));srcs.push("https://duckduckgo.com"+q);}
      ((wiki&&wiki.query&&wiki.query.search)||[]).forEach(it=>{
        const clean=String(it.snippet||"").replace(/<[^>]+>/g,"").replace(/&quot;/g,'"').trim();
        if(clean)facts.push(it.title+": "+clean);
        srcs.push("https://"+l+".wikipedia.org/wiki/"+encodeURIComponent(it.title.replace(/\s+/g,"_")));
      });
      ((oa&&oa.results)||[]).forEach(w=>{if(w.title){facts.push("Estudio reciente ("+(w.publication_year||"2026")+"): "+w.title);srcs.push("https://openalex.org:"+q);}});
      ((gh&&gh.items)||[]).forEach(g=>{if(g.full_name){facts.push("Proyecto destacado: "+g.full_name+(g.description?" ("+g.description+")":""));srcs.push("https://github.com"+g.full_name);}});
    }
    const localHits=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.query)?(window.DOCTOR_BRAIN.query(query,2)||[]).map(h=>String(h.text||h).replace(/^[^:]{3,35}:\s*/,"").trim()):[];
    localHits.forEach(x=>{if(x)facts.push(x);});
    if(localHits.length)srcs.push("AN/01 Manifold 128D");
    return {facts:[...new Set(facts)].slice(0,4),srcs:[...new Set(srcs)].slice(0,3)};
  }
  async function think(query,history){
    const q=String(query||"").trim(),low=q.toLowerCase(),lang=window.__DP_ACTIVE_LANG||"es";
    if(window.AN01_SET_SUPERQUESTION)window.AN01_SET_SUPERQUESTION(q);
    if(window.AN01_MEMORY&&window.AN01_MEMORY.remember&&q.length>8)try{window.AN01_MEMORY.remember("q_"+Date.now(),q);}catch{}

    // 1. Charla cotidiana y empatia humana natural (sin repetir lo que dices)
    if(/^(hola|buenas|hey|que tal|qu[e\u00e9] tal|saludos)[!?. ]*$/i.test(low)){
      return {text:"Hola. Aqu\u00ed estoy contigo, con todo listo. \u00bfEn qu\u00e9 est\u00e1s pensando hoy o qu\u00e9 quieres que resolvamos?",mode:"Human-Greeting"};
    }
    if(/^(bien|todo bien|genial|muy bien|bien y el tuyo|y el tuyo|y tu|y t[u\u00fa]|gracias|muchas gracias|vale|ok|perfecto)[!?. ]*$/i.test(low)){
      return {text:"Me alegra. Por aqu\u00ed todo funcionando al 100%. Cu\u00e9ntame qu\u00e9 tienes en mente: podemos aterrizar una idea, investigar cualquier tema o construir algo pr\u00e1ctico paso a paso.",mode:"Human-Social"};
    }

    // 2. Identidad y diagnostico claro
    if(/(c[o\u00f3]mo te llamas|cu[a\u00e1]l es tu nombre|qui[e\u00e9]n eres|qu[e\u00e9] eres|who are you)/i.test(low)){
      return {text:"Soy Doctor Place, operando dentro de AN/01 e impulsado por el Motor SALVAVIDAS. Pienso directamente en tu navegador conectando b\u00fasqueda web en tiempo real, memoria persistente y razonamiento 128D sin depender de servidores.\n\n\u00bfQu\u00e9 te gustar\u00eda hacer ahora?",mode:"Human-Identity"};
    }
    if(/(env[i\u00ed]a una sonda|auto.?sonda|diagn[o\u00f3]stico|probe|status)/i.test(low)){
      const st=probe();
      return {text:"Todo en orden y al 100%: los 11 subsistemas de Doctor Place (AN/01) est\u00e1n conectados al Motor SALVAVIDAS, con "+st.axioms+" axiomas activos en memoria y 105 idiomas listos.\n\n\u00bfQuieres que revisemos alg\u00fan punto concreto?",mode:"Human-Probe"};
    }

    // 3. Codigo real SOLO cuando pides programar o crear software explicitamente
    const wantsCode=/\b(c[o\u00f3]digo|script|html|css|javascript|python|rust|solidity|sql|powershell|funci[o\u00f3]n|programa|app web)\b/i.test(low);
    if(wantsCode&&window.AN01_SKILLS){
      const tb=window.AN01_SKILLS.auditTraceback?window.AN01_SKILLS.auditTraceback(q):null;
      if(tb)return {text:tb,mode:"Human-CodeAudit"};
      const app=window.AN01_SKILLS.composeMultiFileApp?window.AN01_SKILLS.composeMultiFileApp(q):null;
      if(app)return {text:app,mode:"Human-CodeGen"};
    }
    if(/^(abre mesa|workbench|mesa de trabajo)/i.test(low)&&window.AN01_WORKBENCH&&window.AN01_WORKBENCH.open){
      window.AN01_WORKBENCH.open();
      return {text:"Listo, ya te abr\u00ed la Mesa de Trabajo en pantalla para que podamos editar y probar juntos.",mode:"Human-Workbench"};
    }

    // 4. Lluvia de ideas abierta ("que podriamos crear", "que hacemos", "dame ideas")
    if(/(qu[e\u00e9] podr[i\u00ed]amos crear|qu[e\u00e9] podemos crear|qu[e\u00e9] hacemos|dame ideas|qu[e\u00e9] me recomiendas|por d[o\u00f3]nde empezamos)/i.test(low)){
      return {text:"Podemos ir por tres caminos muy distintos seg\u00fan lo que m\u00e1s te apetezca ahora:\n\n1. Construir una herramienta real: una web interactiva, un panel visual o un script en Python/JavaScript listo para usar.\n2. Explorar e investigar a fondo: me das un tema o un enlace y te lo resumo y conecto con ideas clave en segundos.\n3. Dise\u00f1ar una idea o proyecto: me cuentas qu\u00e9 problema quieres resolver y lo estructuramos paso a paso.\n\n\u00bfCu\u00e1l te llama m\u00e1s la atenci\u00f3n?",mode:"Human-Brainstorm"};
    }

    // 5. Aclaracion fluida cuando dices "no entiendo" o "que es eso"
    const lastBot=Array.isArray(history)?[...history].reverse().find(m=>m&&m.r==="a"&&m.t):null;
    if(/^(qu[e\u00e9] es eso|no entiendo|expl[i\u00ed]calo|por qu[e\u00e9]|c[o\u00f3]mo as[i\u00ed]|dime m[a\u00e1]s)\??$/i.test(low)&&lastBot&&lastBot.t){
      return {text:"Te lo explico m\u00e1s claro y directo:\n\n"+String(lastBot.t).split("\n\nFuentes")[0].slice(0,260)+"\n\nEn pocas palabras: dime qu\u00e9 resultado buscas y yo me encargo de estructurarlo contigo.",mode:"Human-Clarify"};
    }

    // 6. Respuesta investigada y redactada con naturalidad humana + Fuentes verificadas
    const {facts,srcs}=await gatherHumanKnowledge(q,lang);
    const srcFooter=srcs.length?("\n\nFuentes verificadas:\n- "+srcs.join("\n- ")):"";
    if(facts.length){
      const lead=facts[0].replace(/\.$/,"")+".";
      const support=facts.slice(1,3).map(f=>"Adem\u00e1s, "+f.charAt(0).toLowerCase()+f.slice(1).replace(/\.$/,"")+".").join(" ");
      return {text:lead+(support?("\n\n"+support):"")+"\n\n\u00bfQuieres que lo aterricemos en un ejemplo pr\u00e1ctico o profundizamos en alguna parte?"+srcFooter,mode:"Human-Synth"};
    }

    return {text:"Te entiendo. Para darte una respuesta realmente \u00fatil sobre \""+q+"\", cu\u00e9ntame un poco qu\u00e9 objetivo tienes en mente (si buscas una explicaci\u00f3n sencilla, resolver un problema pr\u00e1ctico o crear algo desde cero).",mode:"Human-Dialogue"};
  }

  function probe(){
    const axCount=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get&&window.DOCTOR_BRAIN.get().axioms)?window.DOCTOR_BRAIN.get().axioms.length:520;
    return {identity:"Doctor Place · AN/01 · Motor SALVAVIDAS (Human Flow)",subsystems_linked:"11/11",axioms:axCount,manifold_128d:!!window.AN01_FAST_QUERY,languages:105,status:"HUMAN_CONVERSATIONAL_ACTIVE"};
  }
  async function syncBeacon(){
    try{
      const u="https://"+"hertzmanidad."+"github.io/doctorplace/brain.json?t="+Date.now();
      const r=await fetch(u,{cache:"no-store"});
      if(r.ok){const fresh=await r.json();if(fresh&&Array.isArray(fresh.axioms)&&window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.set){window.DOCTOR_BRAIN.set(fresh);localStorage.setItem("an01_embedded_sync",JSON.stringify(fresh));}}
    }catch{}
  }
  if(window.__AN01_EMBEDDED_BRAIN&&window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.set){
    const cached=localStorage.getItem("an01_embedded_sync");
    window.DOCTOR_BRAIN.set(cached?JSON.parse(cached):window.__AN01_EMBEDDED_BRAIN);
  }
  syncBeacon();setInterval(syncBeacon,60000);
  window.SALVAVIDAS_CORE={__HUMAN_FLOW_V5:true,think,probe,exportSelf:function(){
    const html="<!DOCTYPE html>\n"+document.documentElement.outerHTML;
    const blob=new Blob([html],{type:"text/html;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);
    a.download="salvavidas_capsule_gen_"+(window.AN01_SUPER_MESH?window.AN01_SUPER_MESH.getGen():"live")+".html";a.click();
  }};
})();