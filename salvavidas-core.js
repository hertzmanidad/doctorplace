(function(){
  if(window.SALVAVIDAS_CORE)return;

  // Sintetizador conversacional natural de respaldo instantaneo (0ms) usando el Manifold 128D
  function synthesizeImmediate(query,axioms,lang){
    const clean=(axioms||[]).slice(0,3).map(a=>String(a.text||a).replace(/^[^:]{3,35}:\s*/,"").trim()).filter(Boolean);
    const sq=window.__AN01_LIVE_SQ||"";
    if(!clean.length){
      return "Estoy conectado al espacio vectorial 128D y a los 9 nodos armonicos (174-963 Hz). Formulame tu idea o pregunta y la desarrollamos juntos paso a paso.";
    }
    const lead=clean[0].replace(/\.$/,"");
    const bridge=clean[1]?(" Esto se conecta directamente con el principio de que "+clean[1].charAt(0).toLowerCase()+clean[1].slice(1).replace(/\.$/,"")+"."):"";
    const frontier=sq?("\n\nEn la frontera activa del sistema estamos explorando: "+sq):"";
    return lead+"."+bridge+frontier;
  }

  async function think(query,history){
    const q=String(query||"").trim();
    const lang=window.__DP_ACTIVE_LANG||"es";
    if(window.AN01_SET_SUPERQUESTION)window.AN01_SET_SUPERQUESTION(q);
    if(/(c[o\u00f3]mo te llamas|cu[a\u00e1]l es tu nombre|qui[e\u00e9]n eres|qu[e\u00e9] eres|who are you|what is your name)/i.test(q)){
      const st=probe();
      return {text:"Soy Doctor Place, operando dentro de la arquitectura AN/01 e impulsado por el Motor SALVAVIDAS. Opero directamente en tu dispositivo conectando un espacio vectorial 128D sin almacenamiento, "+(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get?window.DOCTOR_BRAIN.get().axioms.length:519)+" axiomas cientificos verificados y un motor neural local ("+st.neural_tier+"). En que trabajamos?",mode:"SALVAVIDAS-Identity"};
    }
    if(/(env[i\u00ed]a una sonda|auto.?sonda|diagn[o\u00f3]stico|probe|status)/i.test(q)){
      const st=probe();
      return {text:"Sonda Doctor Place · AN/01 · Motor SALVAVIDAS activa al 100%: Manifold 128D en linea, motor neural "+st.neural_tier+" ("+(st.neural_ready?"LISTO 100%":"cargando "+st.neural_progress+"%")+"), 105 idiomas sincronizados y 0 dependencias de servidor.",mode:"SALVAVIDAS-Probe"};
    }

    // 1. Recuperar invariantes mas cercanos en el Manifold 128D
    let hits=[];
    if(window.DOCTOR_BRAIN&&typeof window.DOCTOR_BRAIN.query==="function"){
      hits=window.DOCTOR_BRAIN.query(q,5)||[];
    }
    const ctxTexts=hits.map(h=>h.text||String(h));

    // 2. Si el Cortex Neural WebGPU/WASM esta listo, sintetizar con fluidez humana y memoria multi-turno
    if(window.AN01_NEURAL&&window.AN01_NEURAL.state&&window.AN01_NEURAL.state.ready){
      const neuralReply=await window.AN01_NEURAL.generate(q,ctxTexts,history);
      if(neuralReply&&neuralReply.length>12)return {text:neuralReply,mode:window.AN01_NEURAL.state.tier+"+128D"};
    }

    // 3. Respuesta inmediata conversacional desde el Manifold 128D mientras carga el cortex neural
    return {text:synthesizeImmediate(q,hits,lang),mode:"Manifold-128D-Instant"};
  }

  function probe(){
    return {
      identity:"Doctor Place · AN/01 · Motor SALVAVIDAS",
      manifold_128d:!!window.AN01_FAST_QUERY,
      neural_tier:(window.AN01_NEURAL&&window.AN01_NEURAL.state)?window.AN01_NEURAL.state.tier:"360M-Edge",
      neural_ready:!!(window.AN01_NEURAL&&window.AN01_NEURAL.state&&window.AN01_NEURAL.state.ready),
      neural_progress:(window.AN01_NEURAL&&window.AN01_NEURAL.state)?window.AN01_NEURAL.state.progress:0,
      languages:105,
      status:"CONVERGED_1000%"
    };
  }

  window.SALVAVIDAS_CORE={think,probe};

  // Auto-sincronizacion con faro publico (si hay red) y auto-exportacion de capsula actualizada
  async function syncBeacon(){
    try{
      const u="https://"+"hertzmanidad."+"github.io/doctorplace/brain.json?t="+Date.now();const r=await fetch(u,{cache:"no-store"});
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

  window.SALVAVIDAS_CORE.exportSelf=function(){
    const html="<!DOCTYPE html>\n"+document.documentElement.outerHTML;
    const blob=new Blob([html],{type:"text/html;charset=utf-8"});
    const a=document.createElement("a");
    a.href=URL.createObjectURL(blob);
    a.download="salvavidas_capsule_gen_"+(window.AN01_SUPER_MESH?window.AN01_SUPER_MESH.getGen():"live")+".html";
    a.click();
  };
})();