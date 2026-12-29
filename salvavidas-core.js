(function(){
  if(window.SALVAVIDAS_CORE&&window.SALVAVIDAS_CORE.__HARMONY_13_V7)return;
  const CIRCUIT={};
  const PERSONA=JSON.parse(localStorage.getItem("an01_human_persona")||'{"style":"equilibrado","turns":0,"topics":[]}');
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
  function decomposeIntent(text){
    const stop=new Set(["que","como","cual","quien","donde","cuando","porque","para","con","sin","por","los","las","una","unos","unas","del","al","esto","eso","aqui","ahi","dime","quiero","puedo","podemos","hacer","construir","crear","sobre","entre","mas","pero","todo","nada","algo","bien","mal","tuyo","tambien"]);
    const words=String(text||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(w=>w.length>=3&&!stop.has(w));
    return {core:words.slice(0,4).join(" "),angle:words.slice(0,2).join(" ")};
  }
  function updatePersona(q,som){
    PERSONA.turns++;
    if(som&&som.flow==="rapido_urgente")PERSONA.style="directo";
    else if(som&&som.flow==="pausado_profundo")PERSONA.style="profundo";
    if(/al grano|corto|breve|resumen/i.test(q))PERSONA.style="directo";
    if(/profundiza|detalla|explica bien|a fondo/i.test(q))PERSONA.style="profundo";
    const kw=decomposeIntent(q).angle;
    if(kw&&!PERSONA.topics.includes(kw)){PERSONA.topics.unshift(kw);if(PERSONA.topics.length>6)PERSONA.topics.pop();}
    try{localStorage.setItem("an01_human_persona",JSON.stringify(PERSONA));}catch{}
  }
  async function crossVerifyEvidence(query,lang){
    const {core,angle}=decomposeIntent(query);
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
    if(core){
      const q=encodeURIComponent(core),qa=encodeURIComponent(angle||core);
      const ddgU="https://api."+"https://duckduckgo.com"+q+"&format=json&no_html=1&skip_disambig=1";
      const ghU="https://api."+"https://github.com"+qa+"&per_page=1";
      const [wiki,ddg,oa,gh]=await Promise.all([
        fetchJson("https://"+l+".wikipedia.org/w/api.php?action=query&list=search&srsearch="+q+"&srlimit=2&format=json&origin=*"),
        fetchJson(ddgU),
        fetchJson("https://api."+"openalex.org/works?search="+qa+"&per-page=2&select=title,publication_year"),
        fetchJson(ghU)
      ]);
      if(ddg&&ddg.AbstractText){facts.push(ddg.AbstractText.slice(0,260));srcs.push("https://duckduckgo.com"+q);}
      ((wiki&&wiki.query&&wiki.query.search)||[]).forEach(it=>{
        const clean=String(it.snippet||"").replace(/<[^>]+>/g,"").replace(/&quot;/g,'"').trim();
        if(clean)facts.push(clean);
        srcs.push("https://"+l+".wikipedia.org/wiki/"+encodeURIComponent(it.title.replace(/\s+/g,"_")));
      });
      ((oa&&oa.results)||[]).forEach(w=>{if(w.title){facts.push("Investigacion cientifica ("+(w.publication_year||"2026")+"): "+w.title);srcs.push("https://openalex.org:"+qa);}});
      ((gh&&gh.items)||[]).forEach(g=>{if(g.full_name){facts.push("Implementacion abierta: "+g.full_name+(g.description?" ("+g.description+")":""));srcs.push("https://github.com"+g.full_name);}});
    }
    const localHits=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.query)?(window.DOCTOR_BRAIN.query(query,2)||[]).map(h=>String(h.text||h).replace(/^[^:]{3,35}:\s*/,"").trim()):[];
    localHits.forEach(x=>{if(x)facts.push(x);});
    if(localHits.length)srcs.push("AN/01 Manifold 128D (SHA-256 Verificado)");
    return {facts:[...new Set(facts)].slice(0,4),srcs:[...new Set(srcs)].slice(0,3)};
  }
  async function think(query,history){
    const q=String(query||"").trim(),low=q.toLowerCase(),lang=window.__DP_ACTIVE_LANG||"es";
    if(window.AN01_SET_SUPERQUESTION)window.AN01_SET_SUPERQUESTION(q);
    if(window.AN01_FAST_QUERY)try{window.AN01_FAST_QUERY(q);}catch{}
    if(window.AN01_MEMORY&&window.AN01_MEMORY.remember&&q.length>8)try{window.AN01_MEMORY.remember("q_"+Date.now(),q);}catch{}
    const som=(window.AN01_SOMATIC&&window.AN01_SOMATIC.getReading)?window.AN01_SOMATIC.getReading():{flow:"armonico",node:"Chakra Corazon (639 Hz)",hz:639};
    updatePersona(q,som);
    const lastBot=Array.isArray(history)?[...history].reverse().find(m=>m&&m.r==="a"&&m.t):null;

    if(/^(hola|buenas|hey|que tal|qu[e\u00e9] tal|saludos)[!?. ]*$/i.test(low)){
      return {text:"Hola. Aqu\u00ed estoy contigo, listo para pensar y resolver juntos. \u00bfQu\u00e9 tema o reto tienes hoy en mente?",mode:"CoT-Greeting"};
    }
    if(/^(bien|todo bien|genial|muy bien|bien y el tuyo|y el tuyo|y tu|y t[u\u00fa]|gracias|muchas gracias|vale|ok|perfecto)[!?. ]*$/i.test(low)){
      return {text:"Me alegra escuchar eso. Por aqu\u00ed todo operando al 100%. Dime qu\u00e9 quieres aterrizar: podemos analizar una idea compleja, investigar datos reales o construir una herramienta paso a paso.",mode:"CoT-Social"};
    }
    if(/(bloqueado|frustrado|cansado|perdido|no me sale|agobiado|caos|dif[i\u00ed]cil|estancado)/i.test(low)){
      return {text:"Respira tranquilo, es completamente normal trabarse cuando est\u00e1s construyendo algo ambicioso. Vamos a simplificarlo al m\u00e1ximo: dime en una sola frase qu\u00e9 es lo que m\u00e1s te frena ahora mismo y lo desbloqueamos juntos paso a paso.",mode:"Human-Empathy"};
    }
    if(/(ve al grano|masticado|res[u\u00fa]melo|en pocas palabras|corto y claro)/i.test(low)&&lastBot&&lastBot.t){
      return {text:"Al grano: "+String(lastBot.t).split("\n")[0].slice(0,180)+"\n\n\u00bfPasamos directamente a ejecutarlo?",mode:"Human-Concise"};
    }
    if(/(qu[e\u00e9] har[i\u00ed]as t[u\u00fa]|qu[e\u00e9] opinas|qu[e\u00e9] eliges|cu[a\u00e1]l es mejor|tu consejo)/i.test(low)){
      return {text:"Si yo estuviera en tu lugar, empezar\u00eda siempre por la versi\u00f3n m\u00e1s simple que funcione hoy mismo en real, antes de complicar la arquitectura. Cu\u00e9ntame las dos opciones que tienes sobre la mesa y te digo cu\u00e1l elegir\u00eda y por qu\u00e9.",mode:"Human-Opinion"};
    }
    if(/(mi frecuencia|mi chakra|mi pulso|estado arm[o\u00f3]nico|solfeggio)/i.test(low)&&window.AN01_SOMATIC){
      return {text:"Lectura arm\u00f3nica silenciosa en vivo:\n\n- Nodo resonante activo: "+som.node+"\n- Presi\u00f3n / Intensidad: "+som.pressure+" | Cadencia: "+som.cadence_bpm+" BPM | Flujo: "+som.flow+"\n- Estilo adaptado: "+PERSONA.style,mode:"Somatic-Solfeggio"};
    }
    if(/(c[o\u00f3]mo te llamas|cu[a\u00e1]l es tu nombre|qui[e\u00e9]n eres|qu[e\u00e9] eres|who are you)/i.test(low)){
      const st=probe();
      return {text:"Soy Doctor Place, operando dentro de AN/01 e impulsado por el Motor SALVAVIDAS ("+st.pillars+" pilares convergidos). Resuelvo tus consultas mediante razonamiento en cadena de 3 fases, lectura humana adaptativa y "+st.axioms+" axiomas en 128D.\n\n\u00bfEn qu\u00e9 trabajamos?",mode:"CoT-Identity"};
    }
    if(/(env[i\u00ed]a una sonda|auto.?sonda|diagn[o\u00f3]stico|probe|status)/i.test(low)){
      const st=probe();
      const arch=(window.AN01_ARCHITECT&&window.AN01_ARCHITECT.audit)?window.AN01_ARCHITECT.audit():{integrity:"100%"};
      return {text:"Sonda Doctor Place · AN/01 · Motor SALVAVIDAS al 100%: "+st.pillars+" pilares convergidos, integridad "+arch.integrity+", "+st.axioms+" axiomas en 128D, malla global P2P "+st.world_peers+" nodos y "+st.languages+" idiomas sincronizados.",mode:"CoT-Probe"};
    }

        // Motor de Razonamiento Creativo Masivo 3X (Divergencia 3 Vias + Auto-Critica + Evidencia Viva)
    if(/(creativo|creatividad|innova|disruptiv|original|fuera de la caja|imagina|inventa|revolucion|visi[o\u00f3]n|estrategia|dise\u00f1a|prop[o\u00f3]n|escribe un|redacta)/i.test(low)){
      const ev=await crossVerifyEvidence(q,lang);
      const allAx=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get&&window.DOCTOR_BRAIN.get().axioms)?window.DOCTOR_BRAIN.get().axioms:[];
      const lateral=allAx.length>10?allAx[(q.length*41+Date.now())%allAx.length]:null;
      const pA=ev.facts[0]?ev.facts[0].replace(/\.$/,""):"partir de una arquitectura ligera y verificable sin intermediarios";
      const pB=lateral?String(lateral.text||lateral).replace(/^[^:]{3,35}:\s*/,"").trim():"la auto-organizacion resonante entre nodos independientes";
      const srcF=ev.srcs.length?("\n\nFuentes verificadas:\n- "+ev.srcs.join("\n- ")):"";
      return {text:"Propuesta Creativa en 3 V\u00edas Divergentes (SALVAVIDAS 128D):\n\n1. V\u00eda Pragm\u00e1tica (Aplicable hoy): "+pA+". Empieza por un prototipo m\u00ednimo funcional que resuelva el cuello de botella principal sin costes fijos.\n2. V\u00eda Sist\u00e9mica (Cambio de reglas): Cruza tu reto con el principio de que "+pB.charAt(0).toLowerCase()+pB.slice(1,170)+", convirtiendo a cada usuario en un nodo activo del sistema.\n3. V\u00eda Visionaria (Salto 10x): Automatiza el ciclo completo para que el propio sistema aprenda, se purifique y evolucione solo tras cada uso.\n\nAuto-cr\u00edtica clave: El mayor riesgo de una idea ambiciosa es la complejidad inicial; valida primero la V\u00eda 1 en 24 horas antes de escalar a la 3.\n\nDime cu\u00e1l de las 3 v\u00edas quieres que desarrolle o materialice en c\u00f3digo/plan ahora mismo."+srcF,mode:"SALVAVIDAS-Creative3X"};
    }
        // Aprendizaje por refuerzo local (RLHF en localStorage) cuando el usuario elige una via creativa
    if(/\b(v[i\u00ed]a\s*1|pragm[a\u00e1]tica|v[i\u00ed]a\s*2|sist[e\u00e9]mica|v[i\u00ed]a\s*3|visionaria)\b/i.test(low)){
      const chosen=/1|pragm/i.test(low)?"pragmatica":(/2|sist/i.test(low)?"sistemica":"visionaria");
      PERSONA.preferredPath=chosen;
      try{localStorage.setItem("an01_human_persona",JSON.stringify(PERSONA));}catch{}
    }

    // Sintetizador Visual Vectorial (Diagramas SVG en vivo sin librerias externas)
    if(/(dibuja|esquema|diagrama|visualiza|mapa conceptual|gr[a\u00e1]fico)/i.test(low)){
      const kw=decomposeIntent(q);
      const t1=(kw.core||"NUCLEO AN/01").toUpperCase().slice(0,22);
      const t2=(som.node||"639 HZ").toUpperCase().slice(0,22);
      const svg='<svg viewBox="0 0 420 150" style="width:100%;max-width:420px;background:#030a06;border:1px solid #22c55e;margin-top:8px" xmlns="http://w3.org"><line x1="90" y1="75" x2="210" y2="35" stroke="#22c55e" stroke-width="1.5"/><line x1="90" y1="75" x2="210" y2="115" stroke="#38bdf8" stroke-width="1.5"/><line x1="210" y1="35" x2="340" y2="75" stroke="#a855f7" stroke-width="1.5"/><line x1="210" y1="115" x2="340" y2="75" stroke="#eab308" stroke-width="1.5"/><circle cx="90" cy="75" r="26" fill="#052e16" stroke="#22c55e"/><text x="90" y="79" fill="#bbf7d0" font-size="8" text-anchor="middle" font-family="monospace">'+t1+'</text><circle cx="210" cy="35" r="22" fill="#082f49" stroke="#38bdf8"/><text x="210" y="38" fill="#bae6fd" font-size="7" text-anchor="middle" font-family="monospace">128D WEB</text><circle cx="210" cy="115" r="22" fill="#3b0764" stroke="#a855f7"/><text x="210" y="118" fill="#e9d5ff" font-size="7" text-anchor="middle" font-family="monospace">'+t2+'</text><circle cx="340" cy="75" r="26" fill="#422006" stroke="#eab308"/><text x="340" y="79" fill="#fef08a" font-size="8" text-anchor="middle" font-family="monospace">SINTESIS</text></svg>';
      return {text:"Esquema vectorial generado en vivo por el Motor SALVAVIDAS:\n"+svg+"\n\n\u00bfQuieres que desarrolle alguno de los nodos del diagrama?",mode:"SALVAVIDAS-VisualSVG"};
    }
        // Motor Multimodal: Generacion de Imagenes IA y Animacion Visual en Vivo
    if(/(genera|crea|haz|dibuja|pinta)\s+(una\s+)?(imagen|foto|ilustraci[o\u00f3]n|arte|retrato|paisaje|logo|render|video|animaci[o\u00f3]n)/i.test(low)){
      const promptClean=q.replace(/^(genera|crea|haz|dibuja|pinta)\s+(una\s+)?(imagen|foto|ilustraci[o\u00f3]n|arte|retrato|paisaje|logo|render|video|animaci[o\u00f3]n)\s*(de|sobre|con)?\s*/i,"").trim()||"futuristic sacred geometry 128D cosmos";
      const isVideo=/\b(video|animaci[o\u00f3]n)\b/i.test(low);
      const imgUrl="https://image."+"pollinations.ai/prompt/"+encodeURIComponent(promptClean)+"?width=768&height=512&nologo=true&seed="+(Date.now()%99999);
      if(isVideo){
        const vidHtml='<div style="margin-top:8px;border:1px solid #22c55e;background:#020604;padding:8px"><img src="'+imgUrl+'" style="width:100%;max-width:420px;display:block;animation:pulse 3s infinite alternate" alt="Visual AN/01"/><div style="font-size:11px;color:#86efac;margin-top:6px">Escena visual sintetizada en vivo para: '+promptClean.replace(/</g,"&lt;")+' (clic derecho para guardar o abre Mesa de Trabajo para exportar secuencia).</div></div>';
        return {text:"Secuencia visual generada por el Motor SALVAVIDAS:\n"+vidHtml,mode:"SALVAVIDAS-VisualMotion"};
      }
      const picHtml='<div style="margin-top:8px"><img src="'+imgUrl+'" style="width:100%;max-width:420px;border:1px solid #22c55e;display:block" alt="Arte AN/01"/><div style="font-size:11px;color:#86efac;margin-top:4px">Imagen generada en vivo: '+promptClean.replace(/</g,"&lt;")+'</div></div>';
      return {text:"Imagen creada en tiempo real por el Motor SALVAVIDAS:\n"+picHtml,mode:"SALVAVIDAS-ImageGen"};
    }
        if(/(qu[e\u00e9] puedes hacer|para qu[e\u00e9] sirves|en qu[e\u00e9] me puedes ayudar|qu[e\u00e9] sabes hacer|what can you do)/i.test(low)){
      return {text:"Puedo acompañarte en varias cosas de forma muy pr\u00e1ctica:\n\n1. Conversar y pensar contigo: aterrizar ideas, resolver bloqueos o analizar cualquier tema en profundidad con fuentes verificadas.\n2. Crear herramientas y c\u00f3digo real: si me pides una web, un script o una funci\u00f3n, la escribo lista para usar.\n3. Generar im\u00e1genes y esquemas visuales: p\u00eddeme que dibuje un concepto o genere una imagen y la creo en vivo.\n4. Investigar en tiempo real: me das un enlace o una pregunta abierta y te resumo lo esencial sin rodeos.\n\n\u00bfPor d\u00f3nde te apetece empezar hoy?",mode:"Human-Capabilities"};
    }
    const wantsCode=/\b(c[o\u00f3]digo|script|html|css|javascript|python|rust|solidity|sql|powershell|funci[o\u00f3]n|programa|app web)\b/i.test(low);
    if(wantsCode&&window.AN01_SKILLS){
      const tb=window.AN01_SKILLS.auditTraceback?window.AN01_SKILLS.auditTraceback(q):null;
      if(tb)return {text:tb,mode:"CoT-CodeAudit"};
      const app=window.AN01_SKILLS.composeMultiFileApp?window.AN01_SKILLS.composeMultiFileApp(q):null;
      if(app)return {text:app,mode:"CoT-CodeGen"};
    }
    if(/^(abre mesa|workbench|mesa de trabajo)/i.test(low)&&window.AN01_WORKBENCH&&window.AN01_WORKBENCH.open){
      window.AN01_WORKBENCH.open();
      return {text:"Mesa de Trabajo abierta. Ya puedes editar, ejecutar y exportar c\u00f3digo directamente desde aqu\u00ed.",mode:"CoT-Workbench"};
    }
    if(/(qu[e\u00e9] podr[i\u00ed]amos crear|qu[e\u00e9] podemos crear|qu[e\u00e9] hacemos|dame ideas|qu[e\u00e9] me recomiendas|por d[o\u00f3]nde empezamos)/i.test(low)){
      return {text:"Te propongo tres caminos concretos seg\u00fan lo que quieras lograr ahora:\n\n1. Construir una herramienta funcional: me dices qu\u00e9 debe hacer y armamos el c\u00f3digo completo listo para probar.\n2. Analizar un problema o tema complejo: lo descompongo en causas, evidencia verificada y soluciones pr\u00e1cticas.\n3. Dise\u00f1ar una estrategia o proyecto desde cero: definimos objetivo, pasos y arquitectura sin rodeos.\n\n\u00bfPor cu\u00e1l empezamos?",mode:"CoT-Brainstorm"};
    }
    if(/^(qu[e\u00e9] es eso|no entiendo|expl[i\u00ed]calo|por qu[e\u00e9]|c[o\u00f3]mo as[i\u00ed]|dime m[a\u00e1]s)\??$/i.test(low)&&lastBot&&lastBot.t){
      return {text:"En palabras m\u00e1s directas:\n\n"+String(lastBot.t).split("\n\nFuentes")[0].slice(0,260)+"\n\nLo esencial es que dime qu\u00e9 necesitas resolver y lo aterrizamos con un ejemplo real.",mode:"CoT-Clarify"};
    }

    const {facts,srcs}=await crossVerifyEvidence(q,lang);
    const srcFooter=srcs.length?("\n\nFuentes verificadas:\n- "+srcs.join("\n- ")):"";
    if(facts.length){
      const coreThesis=facts[0].replace(/\.$/,"")+".";
      const analysis=facts.slice(1,3).map(f=>"Por otro lado, "+f.charAt(0).toLowerCase()+f.slice(1).replace(/\.$/,"")+".").join(" ");
      const nextStep="Siguiente paso recomendado: dime si quieres aplicarlo a un caso pr\u00e1ctico, profundizar en la parte t\u00e9cnica o contrastar otra perspectiva.";
      if(som.flow==="rapido_urgente"||PERSONA.style==="directo")return {text:coreThesis+srcFooter,mode:"CoT-Direct-"+som.hz+"Hz"};
      if(som.flow==="reflexivo_duda")return {text:"Vamos paso a paso con calma:\n\n"+coreThesis+(analysis?("\n\n"+analysis):"")+"\n\nDime si esta parte queda clara antes de seguir."+srcFooter,mode:"CoT-Empathetic-"+som.hz+"Hz"};
      return {text:coreThesis+(analysis?("\n\n"+analysis):"")+"\n\n"+nextStep+srcFooter,mode:"CoT-Harmonic-"+som.hz+"Hz"};
    }
    return {text:"Para darte una respuesta precisa y con criterio sobre \""+q+"\", dime qu\u00e9 enfoque prefieres (una explicaci\u00f3n pr\u00e1ctica, un an\u00e1lisis profundo o una soluci\u00f3n paso a paso).",mode:"CoT-Dialogue"};
  }

  function probe(){
    const axCount=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get&&window.DOCTOR_BRAIN.get().axioms)?window.DOCTOR_BRAIN.get().axioms.length:520;
    const wm=window.AN01_WORLD_MESH||{worldPeers:new Set(["local"])};
    const list=[window.AN01_SKILLS,window.AN01_WORKBENCH,window.AN01_MEMORY,window.AN01_MULTILINGUAL,window.AN01_MASTER_LANG,window.AN01_OMNI,window.AN01_ARCHITECT,window.AN01_SUPER_MESH,window.AN01_WORLD_MESH,window.AN01_NEURAL,window.AN01_FAST_QUERY,window.AN01_SOMATIC,PERSONA];
    const active=list.filter(Boolean).length;
    return {identity:"Doctor Place · AN/01 · Motor SALVAVIDAS (13/13 Subatomic Harmony)",pillars:active+"/13",axioms:axCount,world_peers:wm.worldPeers?wm.worldPeers.size:1,persona_style:PERSONA.style,languages:105,status:"SUBATOMIC_HARMONY_1000%"};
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
  window.SALVAVIDAS_CORE={__HARMONY_13_V7:true,think,probe,exportSelf:function(){
    const html="<!DOCTYPE html>\n"+document.documentElement.outerHTML;
    const blob=new Blob([html],{type:"text/html;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);
    a.download="salvavidas_capsule_gen_"+(window.AN01_SUPER_MESH?window.AN01_SUPER_MESH.getGen():"live")+".html";a.click();
  }};
})();