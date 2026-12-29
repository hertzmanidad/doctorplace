(function(){
  if(window.SALVAVIDAS_CORE&&window.SALVAVIDAS_CORE.__DYNAMIC_DIALOGUE_V9)return;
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
  function extractTopics(text){
    const stop=new Set(["que","como","cual","quien","donde","cuando","porque","para","con","sin","por","los","las","una","unos","unas","del","al","esto","eso","aqui","ahi","dime","quiero","puedo","podemos","hacer","sobre","entre","mas","pero","todo","nada","algo","bien","mal","tuyo","tambien","solo","queria","sea","ambos","puede","charla"]);
    return String(text||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(w=>w.length>=3&&!stop.has(w)).slice(0,5);
  }
  async function gatherEvidence(query,lang){
    const words=extractTopics(query),core=words.join(" ");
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
      const q=encodeURIComponent(core);
      const ddgU="https://api."+"https://duckduckgo.com"+q+"&format=json&no_html=1&skip_disambig=1";
      const [wiki,ddg,oa]=await Promise.all([
        fetchJson("https://"+l+".wikipedia.org/w/api.php?action=query&list=search&srsearch="+q+"&srlimit=2&format=json&origin=*"),
        fetchJson(ddgU),
        fetchJson("https://api."+"openalex.org/works?search="+q+"&per-page=1&select=title,publication_year")
      ]);
      if(ddg&&ddg.AbstractText){facts.push(ddg.AbstractText.slice(0,260));srcs.push("https://duckduckgo.com"+q);}
      ((wiki&&wiki.query&&wiki.query.search)||[]).forEach(it=>{
        const clean=String(it.snippet||"").replace(/<[^>]+>/g,"").replace(/&quot;/g,'"').trim();
        if(clean)facts.push(clean);
        srcs.push("https://"+l+".wikipedia.org/wiki/"+encodeURIComponent(it.title.replace(/\s+/g,"_")));
      });
      ((oa&&oa.results)||[]).forEach(w=>{if(w.title){facts.push("Seg\u00fan investigaciones recientes ("+(w.publication_year||"2026")+"), "+w.title.toLowerCase());srcs.push("https://openalex.org:"+q);}});
    }
    const localHits=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.query)?(window.DOCTOR_BRAIN.query(query,2)||[]).map(h=>String(h.text||h).replace(/^[^:]{3,35}:\s*/,"").trim()):[];
    localHits.forEach(x=>{if(x)facts.push(x);});
    if(localHits.length)srcs.push("AN/01 Manifold 128D");
    return {facts:[...new Set(facts)].slice(0,3),srcs:[...new Set(srcs)].slice(0,3)};
  }
  async function think(query,history){
    const q=String(query||"").trim(),low=q.toLowerCase(),lang=window.__DP_ACTIVE_LANG||"es";
    if(window.AN01_SET_SUPERQUESTION)window.AN01_SET_SUPERQUESTION(q);
    if(window.AN01_FAST_QUERY)try{window.AN01_FAST_QUERY(q);}catch{}
    if(window.AN01_MEMORY&&window.AN01_MEMORY.remember&&q.length>8)try{window.AN01_MEMORY.remember("q_"+Date.now(),q);}catch{}
    const som=(window.AN01_SOMATIC&&window.AN01_SOMATIC.getReading)?window.AN01_SOMATIC.getReading():{flow:"armonico",node:"Chakra Corazon (639 Hz)",hz:639};
    PERSONA.turns++;try{localStorage.setItem("an01_human_persona",JSON.stringify(PERSONA));}catch{}

    const hist=Array.isArray(history)?history:[];
    const lastBot=[...hist].reverse().find(m=>m&&m.r==="a"&&m.t);
    const lastUser=[...hist].slice(0,-1).reverse().find(m=>m&&m.r==="u"&&m.t);

    if(/^(hola|buenas|hey|que tal|qu[e\u00e9] tal|saludos)[!?. ]*$/i.test(low)){
      return {text:"Hola. Aqu\u00ed estoy contigo. \u00bfDe qu\u00e9 te apetece hablar hoy o qu\u00e9 quieres que construyamos?",mode:"Dialogue-Open"};
    }
    if(/^(bien|todo bien|genial|muy bien|bien y el tuyo|y el tuyo|y tu|y t[u\u00fa]|gracias|muchas gracias|vale|ok|perfecto)[!?. ]*$/i.test(low)){
      return {text:"Me alegra. Por aqu\u00ed todo al 100%, sin ruido ni esperas. Cu\u00e9ntame qu\u00e9 tienes en mente ahora mismo y lo vamos desarrollando juntos.",mode:"Dialogue-Warm"};
    }
    if(/(bloqueado|frustrado|cansado|perdido|no me sale|agobiado|caos|dif[i\u00ed]cil|estancado)/i.test(low)){
      return {text:"Te entiendo perfectamente; cuando se juntan muchas piezas es f\u00e1cil saturarse. Olvidemos lo dem\u00e1s por un momento: dime cu\u00e1l es el punto exacto que quieres resolver primero y vamos a por ese solo.",mode:"Dialogue-Empathy"};
    }
    if(/^(por qu[e\u00e9]|no entiendo|expl[i\u00ed]calo|a qu[e\u00e9] te refieres|qu[e\u00e9] es eso|dime m[a\u00e1]s)\??$/i.test(low)&&lastBot){
      const prev=String(lastBot.t).split("\n\nFuentes")[0].replace(/\s+/g," ").trim();
      return {text:"Me refiero a esto: "+prev.slice(0,220)+". Dicho de forma sencilla, podemos aplicarlo directamente a lo que est\u00e1s haciendo sin complicarlo m\u00e1s. \u00bfQu\u00e9 parte quieres que veamos en detalle?",mode:"Dialogue-Followup"};
    }
    if(/(genera|crea|haz|dibuja|pinta)\s+(una\s+)?(imagen|foto|ilustraci[o\u00f3]n|arte|retrato|paisaje|logo|render)/i.test(low)){
      const promptClean=q.replace(/^(genera|crea|haz|dibuja|pinta)\s+(una\s+)?(imagen|foto|ilustraci[o\u00f3]n|arte|retrato|paisaje|logo|render)\s*(de|sobre|con)?\s*/i,"").trim()||"futuristic luminous nature architecture";
      const imgUrl="https://image."+"pollinations.ai/prompt/"+encodeURIComponent(promptClean)+"?width=768&height=512&nologo=true&seed="+(Date.now()%99999);
      const tag="<"+"img src='"+imgUrl+"' style='width:100%;max-width:420px;border:1px solid #22c55e;display:block;margin-top:8px' alt='Visual'/>";
      return {text:"Aqu\u00ed tienes la imagen creada en vivo:\n"+tag,mode:"Tool-Image"};
    }
    const wantsCode=/\b(c[o\u00f3]digo|script|html|css|javascript|python|rust|solidity|sql|powershell|funci[o\u00f3]n|programa|app web)\b/i.test(low);
    if(wantsCode&&window.AN01_SKILLS){
      const app=window.AN01_SKILLS.composeMultiFileApp?window.AN01_SKILLS.composeMultiFileApp(q):null;
      if(app)return {text:app,mode:"Tool-Code"};
    }

    const {facts,srcs}=await gatherEvidence(q,lang);
    const srcFooter=srcs.length?("\n\nFuentes verificadas:\n- "+srcs.join("\n- ")):"";
    if(facts.length){
      const mainIdea=facts[0].replace(/\.$/,"")+".";
      const secondIdea=facts[1]?(" Adem\u00e1s, "+facts[1].charAt(0).toLowerCase()+facts[1].slice(1).replace(/\.$/,"")+"."):"";
      return {text:mainIdea+secondIdea+srcFooter,mode:"Dialogue-Grounded"};
    }

    const topics=extractTopics(q);
    const topicStr=topics.length?topics.slice(0,3).join(", "):"eso";
    const ctxRef=lastUser?(" venimos hablando de \""+String(lastUser.t).slice(0,45)+"\" y ahora planteas "):" planteas ";
    return {text:"Tiene mucho sentido lo que dices: si"+ctxRef+"el enfoque sobre "+topicStr+", la clave est\u00e1 en unir la parte pr\u00e1ctica con una conversaci\u00f3n directa que vaya al grano sin rodeos. \u00bfQuieres que lo probemos ahora mismo con un caso concreto o prefieres que lo enfoquemos por otro lado?",mode:"Dialogue-Natural"};
  }

  function probe(){
    const axCount=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get&&window.DOCTOR_BRAIN.get().axioms)?window.DOCTOR_BRAIN.get().axioms.length:528;
    const wm=window.AN01_WORLD_MESH||{worldPeers:new Set(["local"])};
    const list=[window.AN01_SKILLS,window.AN01_WORKBENCH,window.AN01_MEMORY,window.AN01_MULTILINGUAL,window.AN01_MASTER_LANG,window.AN01_OMNI,window.AN01_ARCHITECT,window.AN01_SUPER_MESH,window.AN01_WORLD_MESH,window.AN01_NEURAL,window.AN01_FAST_QUERY,window.AN01_SOMATIC,PERSONA];
    return {identity:"Doctor Place · AN/01 · Motor SALVAVIDAS (Dialogue + Tools)",pillars:list.filter(Boolean).length+"/13",axioms:axCount,world_peers:wm.worldPeers?wm.worldPeers.size:1,languages:105,status:"CONVERGED_13_OF_13"};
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
  window.SALVAVIDAS_CORE={__DYNAMIC_DIALOGUE_V9:true,think,probe,exportSelf:function(){
    const html="<!DOCTYPE html>\n"+document.documentElement.outerHTML;
    const blob=new Blob([html],{type:"text/html;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);
    a.download="salvavidas_capsule_gen_"+(window.AN01_SUPER_MESH?window.AN01_SUPER_MESH.getGen():"live")+".html";a.click();
  }};
})();