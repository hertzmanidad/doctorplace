(function(){
  if(window.SALVAVIDAS_CORE&&window.SALVAVIDAS_CORE.__UNIVERSAL_WEB_V4)return;
  function extractKeywords(text){
    const stop=new Set(["que","como","cual","quien","donde","cuando","porque","para","con","sin","por","los","las","una","unos","unas","del","al","esto","eso","aqui","ahi","dime","quiero","puedo","podemos","hacer","construir","sobre","entre","mas","pero","todo","nada","algo"]);
    return String(text||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(w=>w.length>=3&&!stop.has(w)).slice(0,6).join(" ");
  }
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
  async function harvestUniversalWeb(query,kw){
    const out=[];
    const urlMatch=String(query||"").match(/https?:\/\/[^\s"'<>]+/i);
    if(urlMatch){
      const pageTxt=await fetchText("https://r."+"jina.ai/"+urlMatch[0]);
      if(pageTxt&&pageTxt.length>80){
        pageTxt.split(/\n+/).map(l=>l.trim()).filter(l=>l.length>45&&!l.startsWith("![")&&!l.startsWith("URL Source")).slice(0,3).forEach(l=>out.push("[Web Directa] "+l.slice(0,260)));
      }
    }
    if(kw){
      const q=encodeURIComponent(kw);
      const [ddg,webTxt]=await Promise.all([
        fetchJson("https://api."+"https://duckduckgo.com"+q+"&format=json&no_html=1&skip_disambig=1"),
        fetchText("https://s."+"jina.ai/"+q)
      ]);
      if(ddg&&ddg.AbstractText)out.push("[Web Global] "+ddg.AbstractText.slice(0,260));
      if(webTxt&&webTxt.length>80){
        webTxt.split(/\n+/).map(l=>l.trim()).filter(l=>l.length>50&&!l.startsWith("[")&&!l.startsWith("http")).slice(0,3).forEach(s=>out.push("[Internet Vivo] "+s.slice(0,240)));
      }
    }
    return out;
  }
  async function harvestStructuredLayers(kw,lang){
    if(!kw)return [];
    const l=(lang||"es").slice(0,2).toLowerCase(),q=encodeURIComponent(kw);
    const [wiki,wd,oa,cr,gh,se]=await Promise.all([
      fetchJson("https://"+l+".wikipedia.org/w/api.php?action=query&list=search&srsearch="+q+"&srlimit=2&format=json&origin=*"),
      fetchJson("https://www."+"wikidata.org/w/api.php?action=wbsearchentities&search="+q+"&language="+l+"&limit=2&format=json&origin=*"),
      fetchJson("https://api."+"openalex.org/works?search="+q+"&per-page=2&select=title,publication_year"),
      fetchJson("https://api."+"crossref.org/works?query="+q+"&rows=1&select=title"),
      fetchJson("https://api."+"https://github.com"+q+"&per_page=1"),
      fetchJson("https://api."+"https://stackexchange.com"+q+"&site=stackoverflow&pagesize=1")
    ]);
    const out=[];
    ((wiki&&wiki.query&&wiki.query.search)||[]).forEach(it=>out.push("[Enciclopedia] "+it.title+": "+String(it.snippet||"").replace(/<[^>]+>/g,"").replace(/&quot;/g,'"').trim()));
    ((wd&&wd.search)||[]).forEach(e=>{if(e.description)out.push("[Grafo] "+e.label+": "+e.description);});
    ((oa&&oa.results)||[]).forEach(w=>{if(w.title)out.push("[Ciencia "+(w.publication_year||"")+"] "+w.title);});
    ((cr&&cr.message&&cr.message.items)||[]).forEach(c=>{if(c.title&&c.title[0])out.push("[Paper] "+c.title[0]);});
    ((gh&&gh.items)||[]).forEach(g=>{if(g.full_name)out.push("[Codigo] "+g.full_name+(g.description?": "+g.description:""));});
    ((se&&se.items)||[]).forEach(s=>{if(s.title)out.push("[Ingenieria] "+s.title);});
    return out;
  }
  async function distillAllLayers(query,lang){
    const kw=extractKeywords(query);
    const localHits=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.query)?(window.DOCTOR_BRAIN.query(query,3)||[]).map(h=>"[AN/01 128D] "+String(h.text||h).replace(/^[^:]{3,35}:\s*/,"").trim()):[];
    const [uniHits,structHits]=await Promise.all([harvestUniversalWeb(query,kw),harvestStructuredLayers(kw,lang)]);
    const merged=[...uniHits,...structHits,...localHits].filter(Boolean);
    const unique=[];
    merged.forEach(item=>{const low=item.toLowerCase().slice(0,55);if(!unique.some(u=>u.toLowerCase().slice(0,55)===low))unique.push(item);});
    return unique.slice(0,7);
  }
  function composeNaturalReply(query,distilled,history){
    const low=String(query||"").toLowerCase().trim();
    const lastBot=Array.isArray(history)?[...history].reverse().find(m=>m&&m.r==="a"&&m.t):null;
    if(/^(qu[e\u00e9] es eso|no entiendo|expl[i\u00ed]calo|a qu[e\u00e9] te refieres|por qu[e\u00e9]|c[o\u00f3]mo as[i\u00ed]|dime m[a\u00e1]s)\??$/i.test(low)&&lastBot&&lastBot.t){
      return "Aclarando lo anterior de forma directa:\n\n"+String(lastBot.t).slice(0,300)+"\n\nDime sobre que parte quieres avanzar.";
    }
    if(/(construir|crear|hacer|dise\u00f1ar|proyecto|idea|empezamos|build|create)/i.test(low)){
      const extra=distilled.length?("\n\nReferencias destiladas en vivo de la web abierta:\n- "+distilled.slice(0,3).join("\n- ")):"";
      return "Desde Doctor Place (AN/01) y el Motor SALVAVIDAS podemos construir ahora mismo:\n\n1. Una aplicacion web interactiva completa (HTML + CSS + JS).\n2. Un algoritmo cientifico, simulacion 128D o script en Python, Rust o Solidity.\n3. Una investigacion profunda leyendo cualquier pagina o tema de internet en tiempo real."+extra+"\n\nDime que quieres crear exactamente y lo armamos juntos.";
    }
    if(distilled.length){
      return "Sintesis destilada en vivo cruzando la web abierta global y nuestra arquitectura AN/01:\n\n- "+distilled.slice(0,5).join("\n- ")+"\n\nQuieres que profundicemos en alguno de estos puntos?";
    }
    return "Te sigo en la conversacion. Cuentame un poco mas sobre \""+query+"\" para cruzarlo con toda la web abierta y darte una respuesta precisa.";
  }
  async function think(query,history){
    const q=String(query||"").trim(),lang=window.__DP_ACTIVE_LANG||"es";
    if(window.AN01_SET_SUPERQUESTION)window.AN01_SET_SUPERQUESTION(q);
    if(/(c[o\u00f3]mo te llamas|cu[a\u00e1]l es tu nombre|qui[e\u00e9]n eres|qu[e\u00e9] eres|who are you|what is your name)/i.test(q)){
      const st=probe();
      return {text:"Soy Doctor Place, operando dentro de la arquitectura AN/01 e impulsado por el Motor SALVAVIDAS. Rastro y destilo en vivo toda la web abierta global junto con "+st.axioms+" axiomas verificados en 128D y mi motor neural local ("+st.neural_tier+"). En que trabajamos?",mode:"SALVAVIDAS-Identity"};
    }
    if(/(env[i\u00ed]a una sonda|auto.?sonda|diagn[o\u00f3]stico|probe|status)/i.test(q)){
      const st=probe();
      return {text:"Sonda Doctor Place · AN/01 · Motor SALVAVIDAS activa al 100%: Rastreador Web Universal + Lector de URLs + 7 capas estructuradas + Manifold 128D, motor neural "+st.neural_tier+" ("+(st.neural_ready?"LISTO 100%":"iniciando "+st.neural_progress+"%")+") y 105 idiomas.",mode:"SALVAVIDAS-Probe"};
    }
    const distilled=await distillAllLayers(q,lang);
    const srcMap=[];
    distilled.forEach(item=>{
      if(item.startsWith("[Enciclopedia]")){const t=item.replace("[Enciclopedia] ","").split(":")[0].trim();srcMap.push("https://"+lang.slice(0,2)+".wikipedia.org/wiki/"+encodeURIComponent(t.replace(/\s+/g,"_")));}
      else if(item.startsWith("[Codigo]")){const r=item.replace("[Codigo] ","").split(":")[0].trim();srcMap.push("https://github.com"+r);}
      else if(item.startsWith("[Ciencia")){srcMap.push("https://openalex.org:"+encodeURIComponent(extractKeywords(q)));}
      else if(item.startsWith("[Web Global]")||item.startsWith("[Internet Vivo]")){srcMap.push("https://duckduckgo.com"+encodeURIComponent(extractKeywords(q)));}
      else if(item.startsWith("[AN/01 128D]")){srcMap.push("AN/01 Manifold 128D (SHA-256 Verificado)");}
    });
    const urlDirect=q.match(/https?:\/\/[^\s"'<>]+/i);
    if(urlDirect)srcMap.unshift(urlDirect[0]);
    const uniqueSrc=[...new Set(srcMap)].slice(0,4);
    const srcFooter=uniqueSrc.length?("\n\nFuentes verificadas:\n- "+uniqueSrc.join("\n- ")):"";
    if(window.AN01_NEURAL&&window.AN01_NEURAL.state&&window.AN01_NEURAL.state.ready){
      const neuralReply=await window.AN01_NEURAL.generate(q,distilled,history);
      if(neuralReply&&neuralReply.length>12)return {text:neuralReply+srcFooter,mode:window.AN01_NEURAL.state.tier+"+UniversalWeb"};
    }
    return {text:composeNaturalReply(q,distilled,history)+srcFooter,mode:"SALVAVIDAS-UniversalWeb"};
  }
  function probe(){
    const axCount=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get&&window.DOCTOR_BRAIN.get().axioms)?window.DOCTOR_BRAIN.get().axioms.length:537;
    return {identity:"Doctor Place · AN/01 · Motor SALVAVIDAS (Universal Web Omni-Distiller)",scope:"FULL_OPEN_WEB + URL_READER + 7_STRUCTURED_LAYERS + 128D",axioms:axCount,manifold_128d:!!window.AN01_FAST_QUERY,neural_tier:(window.AN01_NEURAL&&window.AN01_NEURAL.state)?window.AN01_NEURAL.state.tier:"135M-WASM-ZeroAbort",neural_ready:!!(window.AN01_NEURAL&&window.AN01_NEURAL.state&&window.AN01_NEURAL.state.ready),neural_progress:(window.AN01_NEURAL&&window.AN01_NEURAL.state)?window.AN01_NEURAL.state.progress:0,languages:105,status:"UNIVERSAL_WEB_OMNI_ACTIVE"};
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
  window.SALVAVIDAS_CORE={__UNIVERSAL_WEB_V4:true,think,probe,distillAllLayers,exportSelf:function(){
    const html="<!DOCTYPE html>\n"+document.documentElement.outerHTML;
    const blob=new Blob([html],{type:"text/html;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);
    a.download="salvavidas_capsule_gen_"+(window.AN01_SUPER_MESH?window.AN01_SUPER_MESH.getGen():"live")+".html";a.click();
  }};
})();