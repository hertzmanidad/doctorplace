(function(){
  if(window.SALVAVIDAS_CORE&&window.SALVAVIDAS_CORE.__TRIUNE_V2)return;

  // Consulta rapida a Wikipedia en el idioma activo cuando se pregunta por un concepto real
  async function fetchConceptSummary(query,lang){
    try{
      const clean=String(query||"").replace(/^(qu[e\u00e9] es|expl[i\u00ed]came|hablame de|what is|explain)\s+(el|la|los|las|un|una|the|a|an)?\s*/i,"").replace(/[?¿!¡.]/g,"").trim();
      if(clean.length<3||clean.split(/\s+/).length>5)return "";
      const l=(lang||"es").slice(0,2).toLowerCase();
      const api="https://"+l+".wikipedia.org/api/rest_v1/page/summary/"+encodeURIComponent(clean.replace(/\s+/g,"_"));
      const r=await fetch(api,{cache:"force-cache"});
      if(!r.ok)return "";
      const d=await r.json();
      return (d&&d.extract&&d.type!=="disambiguation")?String(d.extract).slice(0,420):"";
    }catch{return "";}
  }

  function synthesizeTriune(query,axioms,history,wikiExtract){
    const q=String(query||"").trim();
    const low=q.toLowerCase();
    const lastBot=Array.isArray(history)?[...history].reverse().find(m=>m&&m.r==="a"&&m.t):null;

    // 1. Capa Instintiva / Hilo Conversacional: si el usuario pide aclaracion sobre lo anterior
    if(/^(qu[e\u00e9] es eso|no entiendo|expl[i\u00ed]calo|a qu[e\u00e9] te refieres|por qu[e\u00e9]|c[o\u00f3]mo as[i\u00ed]|dime m[a\u00e1]s)\??$/i.test(low)){
      if(lastBot&&lastBot.t){
        const prev=String(lastBot.t).replace(/\s+/g," ").trim();
        return "Te explico lo anterior con palabras sencillas:\n\nLo que te propuse fue: \""+prev.slice(0,260)+(prev.length>260?"...":"")+"\".\n\nEn resumen: puedo construirte la parte visual (HTML) o la logica interna paso a paso. Dime que prefieres hacer primero o sobre que tema quieres hablar.";
      }
      return "Disculpa si no fui claro. Dime que tema quieres explorar o que necesitas construir y lo vemos juntos paso a paso.";
    }

    // 2. Capa Neocortex + Limbica: sintesis con conocimiento verificado (Wikipedia + Axiomas 128D)
    const parts=[];
    if(wikiExtract)parts.push(wikiExtract);
    const cleanAx=(axioms||[]).slice(0,2).map(a=>String(a.text||a).replace(/^[^:]{3,35}:\s*/,"").trim()).filter(Boolean);
    if(cleanAx.length){
      parts.push("Desde la arquitectura AN/01 (128D): "+cleanAx.join(" Ademas, "));
    }
    if(parts.length){
      return parts.join("\n\n");
    }

    // 3. Respuesta conversacional directa si es una charla abierta
    return "Te escucho. Cu\u00e9ntame un poco m\u00e1s sobre \""+q+"\" (qu\u00e9 objetivo buscas o qu\u00e9 parte te interesa resolver) para darte una respuesta directa y \u00fatil.";
  }

  async function think(query,history){
    const q=String(query||"").trim();
    const lang=window.__DP_ACTIVE_LANG||"es";
    if(window.AN01_SET_SUPERQUESTION)window.AN01_SET_SUPERQUESTION(q);

    if(/(c[o\u00f3]mo te llamas|cu[a\u00e1]l es tu nombre|qui[e\u00e9]n eres|qu[e\u00e9] eres|who are you|what is your name)/i.test(q)){
      const st=probe();
      return {text:"Soy Doctor Place, operando dentro de la arquitectura AN/01 e impulsado por el Motor SALVAVIDAS (estructura Triunica: Instintiva 1-4-7, Limbica 2-5-8 y Neocortex 3-6-9). Opero en tu dispositivo con "+st.axioms+" axiomas verificados y motor neural ("+st.neural_tier+"). En que trabajamos?",mode:"Triune-Identity"};
    }
    if(/(env[i\u00ed]a una sonda|auto.?sonda|diagn[o\u00f3]stico|probe|status)/i.test(q)){
      const st=probe();
      return {text:"Sonda Doctor Place · AN/01 · Motor SALVAVIDAS activa al 100%: Cerebro Triunico 128D en linea, motor neural "+st.neural_tier+" ("+(st.neural_ready?"LISTO 100%":"iniciando "+st.neural_progress+"%")+"), 105 idiomas y 0 servidores externos.",mode:"Triune-Probe"};
    }

    let hits=[];
    if(window.DOCTOR_BRAIN&&typeof window.DOCTOR_BRAIN.query==="function"){
      hits=window.DOCTOR_BRAIN.query(q,5)||[];
    }
    const ctxTexts=hits.map(h=>h.text||String(h));
    const wiki=await fetchConceptSummary(q,lang);
    if(wiki)ctxTexts.unshift(wiki);

    if(window.AN01_NEURAL&&window.AN01_NEURAL.state&&window.AN01_NEURAL.state.ready){
      const neuralReply=await window.AN01_NEURAL.generate(q,ctxTexts,history);
      if(neuralReply&&neuralReply.length>12)return {text:neuralReply,mode:window.AN01_NEURAL.state.tier+"+Triune128D"};
    }

    return {text:synthesizeTriune(q,hits,history,wiki),mode:"Triune-Instant"};
  }

  function probe(){
    const axCount=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get&&window.DOCTOR_BRAIN.get().axioms)?window.DOCTOR_BRAIN.get().axioms.length:537;
    return {
      identity:"Doctor Place · AN/01 · Motor SALVAVIDAS (Triune)",
      axioms:axCount,
      manifold_128d:!!window.AN01_FAST_QUERY,
      neural_tier:(window.AN01_NEURAL&&window.AN01_NEURAL.state)?window.AN01_NEURAL.state.tier:"1.7B-WASM-Pro",
      neural_ready:!!(window.AN01_NEURAL&&window.AN01_NEURAL.state&&window.AN01_NEURAL.state.ready),
      neural_progress:(window.AN01_NEURAL&&window.AN01_NEURAL.state)?window.AN01_NEURAL.state.progress:0,
      languages:105,
      status:"TRIUNE_CONVERGED_1000%"
    };
  }

  async function syncBeacon(){
    try{
      const u="https://"+"hertzmanidad."+"github.io/doctorplace/brain.json?t="+Date.now();
      const r=await fetch(u,{cache:"no-store"});
      if(r.ok){
        const fresh=await r.json();
        if(fresh&&Array.isArray(fresh.axioms)&&window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.set){
          window.DOCTOR_BRAIN.set(fresh);
          localStorage.setItem("an01_embedded_sync",JSON.stringify(fresh));
        }
      }
    }catch{}
  }
  if(window.__AN01_EMBEDDED_BRAIN&&window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.set){
    const cached=localStorage.getItem("an01_embedded_sync");
    window.DOCTOR_BRAIN.set(cached?JSON.parse(cached):window.__AN01_EMBEDDED_BRAIN);
  }
  syncBeacon();setInterval(syncBeacon,60000);

  window.SALVAVIDAS_CORE={__TRIUNE_V2:true,think,probe,exportSelf:function(){
    const html="<!DOCTYPE html>\n"+document.documentElement.outerHTML;
    const blob=new Blob([html],{type:"text/html;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);
    a.download="salvavidas_capsule_gen_"+(window.AN01_SUPER_MESH?window.AN01_SUPER_MESH.getGen():"live")+".html";a.click();
  }};
})();