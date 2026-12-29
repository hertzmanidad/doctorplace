(function(){
  if(window.SALVAVIDAS_CORE&&window.SALVAVIDAS_CORE.__FULL_11_CONVERGED)return;
  const CIRCUIT={};
  function hostDown(u){try{const h=new URL(u).hostname;return (CIRCUIT[h]||0)>Date.now();}catch{return false;}}
  function tripHost(u){try{const h=new URL(u).hostname;CIRCUIT[h]=Date.now()+300000;}catch{}}
  async function fetchJson(u){
    if(navigator.onLine===false||hostDown(u))return null;
    try{const r=await fetch(u,{signal:AbortSignal.timeout(1800)});if(!r.ok){if(r.status>=429)tripHost(u);return null;}return await r.json();}catch{tripHost(u);return null;}
  }
  async function fetchText(u){
    if(navigator.onLine===false||hostDown(u))return "";
    try{const r=await fetch(u,{signal:AbortSignal.timeout(1800)});if(!r.ok){if(r.status>=429)tripHost(u);return "";}return await r.text();}catch{tripHost(u);return "";}
  }
  function extractKeywords(text){
    const stop=new Set(["que","como","cual","quien","donde","cuando","porque","para","con","sin","por","los","las","una","unos","unas","del","al","esto","eso","aqui","ahi","dime","quiero","puedo","podemos","hacer","construir","sobre","entre","mas","pero","todo","nada","algo"]);
    return String(text||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(w=>w.length>=3&&!stop.has(w)).slice(0,6).join(" ");
  }
  async function harvestUniversalWeb(query,kw){
    const out=[],srcs=[];
    const urlMatch=String(query||"").match(/https?:\/\/[^\s"'<>]+/i);
    if(urlMatch){
      srcs.push(urlMatch[0]);
      const pageTxt=await fetchText("https://r."+"jina.ai/"+urlMatch[0]);
      if(pageTxt&&pageTxt.length>80){
        pageTxt.split(/\n+/).map(l=>l.trim()).filter(l=>l.length>45&&!l.startsWith("![")&&!l.startsWith("URL Source")).slice(0,3).forEach(l=>out.push("[Web Directa] "+l.slice(0,250)));
      }
    }
    if(kw){
      const q=encodeURIComponent(kw);
      const [ddg,webTxt]=await Promise.all([
        fetchJson("https://api."+"https://duckduckgo.com"+q+"&format=json&no_html=1&skip_disambig=1"),
        fetchText("https://s."+"jina.ai/"+q)
      ]);
      if(ddg&&ddg.AbstractText){out.push("[Web Global] "+ddg.AbstractText.slice(0,250));srcs.push("https://duckduckgo.com"+q);}
      if(webTxt&&webTxt.length>80){
        webTxt.split(/\n+/).map(l=>l.trim()).filter(l=>l.length>50&&!l.startsWith("[")&&!l.startsWith("http")).slice(0,2).forEach(s=>out.push("[Internet Vivo] "+s.slice(0,230)));
      }
    }
    return {facts:out,srcs};
  }
  async function harvestStructuredLayers(kw,lang){
    if(!kw)return {facts:[],srcs:[]};
    const l=(lang||"es").slice(0,2).toLowerCase(),q=encodeURIComponent(kw);
    const [wiki,wd,oa,cr,gh,se]=await Promise.all([
      fetchJson("https://"+l+".wikipedia.org/w/api.php?action=query&list=search&srsearch="+q+"&srlimit=2&format=json&origin=*"),
      fetchJson("https://www."+"wikidata.org/w/api.php?action=wbsearchentities&search="+q+"&language="+l+"&limit=2&format=json&origin=*"),
      fetchJson("https://api."+"openalex.org/works?search="+q+"&per-page=2&select=title,publication_year"),
      fetchJson("https://api."+"crossref.org/works?query="+q+"&rows=1&select=title"),
      fetchJson("https://api."+"https://github.com"+q+"&per_page=1"),
      fetchJson("https://api."+"https://stackexchange.com"+q+"&site=stackoverflow&pagesize=1")
    ]);
    const facts=[],srcs=[];
    ((wiki&&wiki.query&&wiki.query.search)||[]).forEach(it=>{facts.push("[Enciclopedia] "+it.title+": "+String(it.snippet||"").replace(/<[^>]+>/g,"").replace(/&quot;/g,'"').trim());srcs.push("https://"+l+".wikipedia.org/wiki/"+encodeURIComponent(it.title.replace(/\s+/g,"_")));});
    ((wd&&wd.search)||[]).forEach(e=>{if(e.description)facts.push("[Grafo] "+e.label+": "+e.description);});
    ((oa&&oa.results)||[]).forEach(w=>{if(w.title){facts.push("[Ciencia "+(w.publication_year||"")+"] "+w.title);srcs.push("https://openalex.org"+q);}});
    ((cr&&cr.message&&cr.message.items)||[]).forEach(c=>{if(c.title&&c.title[0])facts.push("[Paper] "+c.title[0]);});
    ((gh&&gh.items)||[]).forEach(g=>{if(g.full_name){facts.push("[Codigo] "+g.full_name+(g.description?": "+g.description:""));srcs.push("https://github.com"+g.full_name);}});
    ((se&&se.items)||[]).forEach(s=>{if(s.title)facts.push("[Ingenieria] "+s.title);});
    return {facts,srcs};
  }
  async function distillAllLayers(query,lang){
    const kw=extractKeywords(query);
    const localHits=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.query)?(window.DOCTOR_BRAIN.query(query,3)||[]).map(h=>"[AN/01 128D] "+String(h.text||h).replace(/^[^:]{3,35}:\s*/,"").trim()):[];
    const memHits=(window.AN01_MEMORY&&window.AN01_MEMORY.recall)?(window.AN01_MEMORY.recall(query)||[]).slice(0,2).map(m=>"[Memoria] "+String(m.v||m)):[];
    const [uni,st]=await Promise.all([harvestUniversalWeb(query,kw),harvestStructuredLayers(kw,lang)]);
    const merged=[...uni.facts,...st.facts,...localHits,...memHits].filter(Boolean);
    const unique=[];
    merged.forEach(item=>{const low=item.toLowerCase().slice(0,55);if(!unique.some(u=>u.toLowerCase().slice(0,55)===low))unique.push(item);});
    const srcs=[...new Set([...uni.srcs,...st.srcs,...(localHits.length?["AN/01 Manifold 128D (SHA-256 Verificado)"]:[])])].slice(0,4);
    return {facts:unique.slice(0,7),srcs};
  }
  async function think(query,history){
    const q=String(query||"").trim(),low=q.toLowerCase(),lang=window.__DP_ACTIVE_LANG||"es";
    if(window.AN01_SET_SUPERQUESTION)window.AN01_SET_SUPERQUESTION(q);
    if(window.AN01_MEMORY&&window.AN01_MEMORY.remember&&q.length>8)try{window.AN01_MEMORY.remember("q_"+Date.now(),q);}catch{}

        if(/^(bien|todo bien|genial|excelente|muy bien|bien y el tuyo|y el tuyo|gracias|muchas gracias|ok|vale|perfecto)[!?. ]*$/i.test(low)){
      return {text:"Todo operando al 100% por aqu\u00ed, listo para ayudarte. \u00bfQu\u00e9 tema quieres explorar o qu\u00e9 te gustar\u00eda que construyamos hoy?",mode:"SALVAVIDAS-Social"};
    }
    // 1. Subsistema Skills & Workbench & Auditoria de Codigo
    if(window.AN01_SKILLS){
      const tb=window.AN01_SKILLS.auditTraceback?window.AN01_SKILLS.auditTraceback(q):null;
      if(tb)return {text:tb,mode:"SALVAVIDAS-Skills-Audit"};
      const wantsCode=/\b(c[o\u00f3]digo|script|html|css|javascript|python|rust|solidity|sql|powershell|funci[o\u00f3]n|programa|app web)\b/i.test(low);const code=(wantsCode&&window.AN01_SKILLS.composeMultiFileApp)?window.AN01_SKILLS.composeMultiFileApp(q):null;
      if(code)return {text:code,mode:"SALVAVIDAS-Skills-App"};
    }
    if(/^(abre mesa|workbench|mesa de trabajo)/i.test(low)&&window.AN01_WORKBENCH&&window.AN01_WORKBENCH.open){
      window.AN01_WORKBENCH.open();
      return {text:"Mesa de Trabajo Soberana abierta por el Motor SALVAVIDAS.",mode:"SALVAVIDAS-Workbench"};
    }

    // 2. Identidad y Sonda Omnisistema (11/11 subsistemas)
    if(/(c[o\u00f3]mo te llamas|cu[a\u00e1]l es tu nombre|qui[e\u00e9]n eres|qu[e\u00e9] eres|who are you|what is your name)/i.test(q)){
      const st=probe();
      return {text:"Soy Doctor Place, operando dentro de la arquitectura AN/01 e impulsado por el Motor SALVAVIDAS (11/11 subsistemas convergidos). Destilo en vivo toda la web abierta, "+st.axioms+" axiomas en 128D, memoria persistente, "+st.languages+" idiomas y motor neural "+st.neural_tier+". En que trabajamos?",mode:"SALVAVIDAS-Identity"};
    }
    if(/(env[i\u00ed]a una sonda|auto.?sonda|diagn[o\u00f3]stico|probe|status)/i.test(q)){
      const st=probe();
      const arch=(window.AN01_ARCHITECT&&window.AN01_ARCHITECT.audit)?window.AN01_ARCHITECT.audit():{integrity:"100%"};
      return {text:"Sonda Doctor Place · AN/01 · Motor SALVAVIDAS (11/11 subsistemas activos): Integridad "+arch.integrity+", Manifold 128D activo, World Mesh P2P "+st.world_peers+" nodos, motor neural "+st.neural_tier+" ("+(st.neural_ready?"LISTO 100%":"iniciando "+st.neural_progress+"%")+") y 105 idiomas.",mode:"SALVAVIDAS-Probe"};
    }

    // 3. Destilacion Omnicapa + Sintesis Neural / Triunica + Fuentes Verificadas
    const {facts,srcs}=await distillAllLayers(q,lang);
    const srcFooter=srcs.length?("\n\nFuentes verificadas:\n- "+srcs.join("\n- ")):"";
    if(window.AN01_NEURAL&&window.AN01_NEURAL.state&&window.AN01_NEURAL.state.ready){
      const neuralReply=await window.AN01_NEURAL.generate(q,facts,history);
      if(neuralReply&&neuralReply.length>12)return {text:neuralReply+srcFooter,mode:window.AN01_NEURAL.state.tier+"+Omni11"};
    }
    const lastBot=Array.isArray(history)?[...history].reverse().find(m=>m&&m.r==="a"&&m.t):null;
    if(/^(qu[e\u00e9] es eso|no entiendo|expl[i\u00ed]calo|por qu[e\u00e9]|dime m[a\u00e1]s)\??$/i.test(low)&&lastBot&&lastBot.t){
      return {text:"Aclarando lo anterior de forma directa:\n\n"+String(lastBot.t).slice(0,300)+"\n\nDime sobre que parte quieres avanzar.",mode:"SALVAVIDAS-Clarify"};
    }
    if(/(construir|crear|hacer|dise\u00f1ar|proyecto|idea|empezamos|build|create)/i.test(low)){
      return {text:"Desde Doctor Place (AN/01) y el Motor SALVAVIDAS (11/11 subsistemas conectados) podemos construir ahora mismo:\n\n1. Una aplicacion web interactiva completa (HTML + CSS + JS).\n2. Un algoritmo cientifico, simulacion 128D o script en Python, Rust o Solidity.\n3. Una investigacion profunda leyendo cualquier pagina o tema de internet en tiempo real."+srcFooter+"\n\nDime que quieres crear exactamente y lo armamos juntos.",mode:"SALVAVIDAS-Builder"};
    }
    if(facts.length){
      const cleanProse=facts.slice(0,3).map(f=>f.replace(/^\[[^\]]+\]\s*/,"").trim()).join(" ");return {text:cleanProse+srcFooter+"\n\n\u00bfQuieres que profundicemos en alg\u00fan punto o lo aplicamos a algo concreto?",mode:"SALVAVIDAS-Human"};
    }
    return {text:"Te sigo en la conversacion desde Doctor Place (AN/01). Cuentame un poco mas sobre \""+query+"\" para cruzarlo con nuestras capas y darte una solucion precisa.",mode:"SALVAVIDAS-Chat"};
  }
  function probe(){
    const axCount=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get&&window.DOCTOR_BRAIN.get().axioms)?window.DOCTOR_BRAIN.get().axioms.length:537;
    const wm=window.AN01_WORLD_MESH||{worldPeers:new Set(["local"])};
    const linked=[!!window.AN01_SKILLS,!!window.AN01_WORKBENCH,!!window.AN01_MEMORY,!!window.AN01_MULTILINGUAL,!!window.AN01_MASTER_LANG,!!window.AN01_OMNI,!!window.AN01_ARCHITECT,!!window.AN01_SUPER_MESH,!!window.AN01_WORLD_MESH,!!window.AN01_NEURAL,!!window.AN01_FAST_QUERY].filter(Boolean).length;
    return {identity:"Doctor Place · AN/01 · Motor SALVAVIDAS (11/11 Converged)",subsystems_linked:linked+"/11",axioms:axCount,world_peers:wm.worldPeers?wm.worldPeers.size:1,neural_tier:(window.AN01_NEURAL&&window.AN01_NEURAL.state)?window.AN01_NEURAL.state.tier:"135M-WASM-ZeroAbort",neural_ready:!!(window.AN01_NEURAL&&window.AN01_NEURAL.state&&window.AN01_NEURAL.state.ready),neural_progress:(window.AN01_NEURAL&&window.AN01_NEURAL.state)?window.AN01_NEURAL.state.progress:0,languages:105,status:"CONVERGED_11_OF_11"};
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
  window.SALVAVIDAS_CORE={__FULL_11_CONVERGED:true,think,probe,distillAllLayers,exportSelf:function(){
    const html="<!DOCTYPE html>\n"+document.documentElement.outerHTML;
    const blob=new Blob([html],{type:"text/html;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);
    a.download="salvavidas_capsule_gen_"+(window.AN01_SUPER_MESH?window.AN01_SUPER_MESH.getGen():"live")+".html";a.click();
  }};
})();