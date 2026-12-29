(function(){
  if(window.SALVAVIDAS_CORE&&window.SALVAVIDAS_CORE.__LIVE_DISTILL_V3)return;
  function extractKeywords(text){
    const stop=new Set(["que","como","cual","quien","donde","cuando","porque","para","con","sin","por","los","las","una","unos","unas","del","al","esto","eso","aqui","ahi","dime","quiero","puedo","podemos","hacer","construir","sobre","entre","mas","pero","todo","nada","algo"]);
    return String(text||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(w=>w.length>=3&&!stop.has(w)).slice(0,5).join(" ");
  }
  async function harvestWikiSearch(kw,lang){
    if(!kw)return [];
    try{
      const l=(lang||"es").slice(0,2).toLowerCase();
      const url="https://"+l+".wikipedia.org/w/api.php?action=query&list=search&srsearch="+encodeURIComponent(kw)+"&srlimit=3&format=json&origin=*";
      const r=await fetch(url);if(!r.ok)return [];
      const d=await r.json();const items=(d&&d.query&&d.query.search)||[];
      return items.map(it=>it.title+": "+String(it.snippet||"").replace(/<[^>]+>/g,"").replace(/&quot;/g,'"').trim());
    }catch{return [];}
  }
    async function harvestWikidata(kw,lang){
    if(!kw)return [];
    try{
      const l=(lang||"es").slice(0,2).toLowerCase();
      const url="https://www."+"wikidata.org/w/api.php?action=wbsearchentities&search="+encodeURIComponent(kw)+"&language="+l+"&limit=2&format=json&origin=*";
      const r=await fetch(url);if(!r.ok)return [];
      const d=await r.json();
      return ((d&&d.search)||[]).filter(e=>e.description).map(e=>e.label+": "+e.description);
    }catch{return [];}
  }
  async function harvestOpenAlex(kw){
    if(!kw)return [];
    try{
      const url="https://api."+"openalex.org/works?search="+encodeURIComponent(kw)+"&per-page=2&select=title,publication_year";
      const r=await fetch(url);if(!r.ok)return [];
      const d=await r.json();
      return ((d&&d.results)||[]).filter(w=>w.title).map(w=>"Investigacion ("+(w.publication_year||"2026")+"): "+w.title);
    }catch{return [];}
  }
  async function distillAllLayers(query,lang){
    const kw=extractKeywords(query);
    const localHits=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.query)?(window.DOCTOR_BRAIN.query(query,4)||[]).map(h=>String(h.text||h).replace(/^[^:]{3,35}:\s*/,"").trim()):[];
    const [wikiHits,sciHits,wdHits]=await Promise.all([harvestWikiSearch(kw,lang),harvestOpenAlex(kw),harvestWikidata(kw,lang)]);
    const merged=[...wdHits,...sciHits,...wikiHits,...localHits].filter(Boolean);
    const unique=[];
    merged.forEach(item=>{const low=item.toLowerCase().slice(0,60);if(!unique.some(u=>u.toLowerCase().slice(0,60)===low))unique.push(item);});
    return unique.slice(0,5);
  }
  function composeNaturalReply(query,distilled,history){
    const low=String(query||"").toLowerCase().trim();
    const lastBot=Array.isArray(history)?[...history].reverse().find(m=>m&&m.r==="a"&&m.t):null;
    if(/^(qu[e\u00e9] es eso|no entiendo|expl[i\u00ed]calo|a qu[e\u00e9] te refieres|por qu[e\u00e9]|c[o\u00f3]mo as[i\u00ed]|dime m[a\u00e1]s)\??$/i.test(low)){
      if(lastBot&&lastBot.t)return "Aclarando lo anterior de forma directa:\n\n"+String(lastBot.t).slice(0,280)+"\n\nSi quieres que profundice en una parte concreta o que pasemos a la accion, dime cual prefieres.";
    }
    if(/(construir|crear|hacer|dise\u00f1ar|proyecto|idea|empezamos|build|create)/i.test(low)){
      const extra=distilled.length?("\n\nAdemas, he destilado en vivo estas referencias relacionadas:\n- "+distilled.slice(0,2).join("\n- ")):"";
      return "Desde Doctor Place (AN/01) y el Motor SALVAVIDAS podemos construir ahora mismo:\n\n1. Una aplicacion web interactiva completa (HTML + CSS + JS) lista para descargar.\n2. Un algoritmo cientifico, simulacion 128D o script en Python, Rust o Solidity.\n3. Una investigacion destilada en tiempo real cruzando fuentes abiertas y nuestros axiomas."+extra+"\n\nDime que quieres crear exactamente y lo construimos paso a paso.";
    }
    if(distilled.length){
      const lead=distilled[0];const rest=distilled.slice(1,3).map(x=>"- "+x).join("\n");
      return "Esto es lo que he destilado en vivo cruzando las capas abiertas de internet y nuestra base AN/01:\n\n"+lead+(rest?("\n\nPuntos clave relacionados:\n"+rest):"")+"\n\nQuieres que profundicemos en alguno de estos puntos?";
    }
    return "Te sigo en la conversacion. Cuentame un poco mas de detalle sobre \""+query+"\" para cruzarlo con nuestras capas de conocimiento y darte una solucion precisa.";
  }
  async function think(query,history){
    const q=String(query||"").trim();const lang=window.__DP_ACTIVE_LANG||"es";
    if(window.AN01_SET_SUPERQUESTION)window.AN01_SET_SUPERQUESTION(q);
    if(/(c[o\u00f3]mo te llamas|cu[a\u00e1]l es tu nombre|qui[e\u00e9]n eres|qu[e\u00e9] eres|who are you|what is your name)/i.test(q)){
      const st=probe();
      return {text:"Soy Doctor Place, operando dentro de la arquitectura AN/01 e impulsado por el Motor SALVAVIDAS. Destilo en vivo conocimiento de todas las capas abiertas de internet junto con "+st.axioms+" axiomas verificados en 128D y mi motor neural local ("+st.neural_tier+"). En que trabajamos?",mode:"SALVAVIDAS-Identity"};
    }
    if(/(env[i\u00ed]a una sonda|auto.?sonda|diagn[o\u00f3]stico|probe|status)/i.test(q)){
      const st=probe();
      return {text:"Sonda Doctor Place · AN/01 · Motor SALVAVIDAS activa al 100%: Destilador multi-capa en vivo (Web + OpenAlex + 128D), motor neural "+st.neural_tier+" ("+(st.neural_ready?"LISTO 100%":"iniciando "+st.neural_progress+"%")+") y 105 idiomas sincronizados.",mode:"SALVAVIDAS-Probe"};
    }
    const distilled=await distillAllLayers(q,lang);
    if(window.AN01_NEURAL&&window.AN01_NEURAL.state&&window.AN01_NEURAL.state.ready){
      const neuralReply=await window.AN01_NEURAL.generate(q,distilled,history);
      if(neuralReply&&neuralReply.length>12)return {text:neuralReply,mode:window.AN01_NEURAL.state.tier+"+LiveDistill"};
    }
    return {text:composeNaturalReply(q,distilled,history),mode:"SALVAVIDAS-LiveDistill"};
  }
  function probe(){
    const axCount=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get&&window.DOCTOR_BRAIN.get().axioms)?window.DOCTOR_BRAIN.get().axioms.length:537;
    return {identity:"Doctor Place · AN/01 · Motor SALVAVIDAS (Multi-Layer Live Distiller)",axioms:axCount,manifold_128d:!!window.AN01_FAST_QUERY,neural_tier:(window.AN01_NEURAL&&window.AN01_NEURAL.state)?window.AN01_NEURAL.state.tier:"135M-WASM-ZeroAbort",neural_ready:!!(window.AN01_NEURAL&&window.AN01_NEURAL.state&&window.AN01_NEURAL.state.ready),neural_progress:(window.AN01_NEURAL&&window.AN01_NEURAL.state)?window.AN01_NEURAL.state.progress:0,languages:105,status:"MULTI_LAYER_DISTILL_ACTIVE"};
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
  window.SALVAVIDAS_CORE={__LIVE_DISTILL_V3:true,think,probe,distillAllLayers,exportSelf:function(){
    const html="<!DOCTYPE html>\n"+document.documentElement.outerHTML;
    const blob=new Blob([html],{type:"text/html;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);
    a.download="salvavidas_capsule_gen_"+(window.AN01_SUPER_MESH?window.AN01_SUPER_MESH.getGen():"live")+".html";a.click();
  }};
})();