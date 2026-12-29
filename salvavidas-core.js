(function(){
  if(window.SALVAVIDAS_CORE&&window.SALVAVIDAS_CORE.__PURE_ZERO_CANNED_V11)return;
  const CIRCUIT={};
  const PERSONA=JSON.parse(localStorage.getItem("an01_human_persona")||'{"turns":0}');
  function hostDown(u){try{const h=new URL(u).hostname;return (CIRCUIT[h]||0)>Date.now();}catch{return false;}}
  function tripHost(u){try{const h=new URL(u).hostname;CIRCUIT[h]=Date.now()+300000;}catch{}}
  async function fetchJson(u){
    if(navigator.onLine===false||hostDown(u))return null;
    try{const r=await fetch(u,{signal:AbortSignal.timeout(2200)});if(!r.ok){if(r.status>=429)tripHost(u);return null;}return await r.json();}catch{tripHost(u);return null;}
  }
  async function fetchText(u){
    if(navigator.onLine===false||hostDown(u))return "";
    try{const r=await fetch(u,{signal:AbortSignal.timeout(2200)});if(!r.ok){if(r.status>=429)tripHost(u);return "";}return await r.text();}catch{tripHost(u);return "";}
  }
  function extractTopics(text){
    const stop=new Set(["que","como","cual","quien","donde","cuando","porque","para","con","sin","por","los","las","una","unos","unas","del","al","esto","eso","aqui","ahi","dime","quiero","puedo","podemos","hacer","sobre","entre","mas","pero","todo","nada","algo"]);
    return String(text||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(w=>w.length>=3&&!stop.has(w)).slice(0,6);
  }
  async function gatherEvidence(query,lang){
    const core=extractTopics(query).join(" ");
    const l=(lang||"es").slice(0,2).toLowerCase();
    const facts=[],srcs=[];
    const urlMatch=String(query||"").match(/https?:\/\/[^\s"'<>]+/i);
    if(urlMatch){
      srcs.push(urlMatch[0]);
      const txt=await fetchText("https://r."+"jina.ai/"+urlMatch[0]);
      if(txt&&txt.length>80){
        txt.split(/\n+/).map(x=>x.trim()).filter(x=>x.length>50&&!x.startsWith("![")&&!x.startsWith("URL Source")).slice(0,3).forEach(x=>facts.push(x.slice(0,280)));
      }
    }
    if(core){
      const q=encodeURIComponent(core);
      const ddgU="https://api."+"https://duckduckgo.com"+q+"&format=json&no_html=1&skip_disambig=1";
      const [wiki,ddg,oa]=await Promise.all([
        fetchJson("https://"+l+".wikipedia.org/w/api.php?action=query&list=search&srsearch="+q+"&srlimit=2&format=json&origin=*"),
        fetchJson(ddgU),
        fetchJson("https://api."+"openalex.org/works?search="+q+"&per-page=2&select=title,publication_year")
      ]);
      if(ddg&&ddg.AbstractText){facts.push(ddg.AbstractText.slice(0,280));srcs.push("https://duckduckgo.com"+q);}
      ((wiki&&wiki.query&&wiki.query.search)||[]).forEach(it=>{
        const clean=String(it.snippet||"").replace(/<[^>]+>/g,"").replace(/&quot;/g,'"').trim();
        if(clean)facts.push(clean);
        srcs.push("https://"+l+".wikipedia.org/wiki/"+encodeURIComponent(it.title.replace(/\s+/g,"_")));
      });
      ((oa&&oa.results)||[]).forEach(w=>{if(w.title){facts.push(w.title+" ("+(w.publication_year||"2026")+")");srcs.push("https://openalex.org:"+q);}});
    }
    const localHits=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.query)?(window.DOCTOR_BRAIN.query(query,3)||[]).map(h=>String(h.text||h).replace(/^[^:]{3,35}:\s*/,"").trim()):[];
    localHits.forEach(x=>{if(x)facts.push(x);});
    if(localHits.length)srcs.push("AN/01 Manifold 128D (SHA-256)");
    return {facts:[...new Set(facts)].slice(0,4),srcs:[...new Set(srcs)].slice(0,3)};
  }
  async function think(query,history){
    const q=String(query||"").trim(),low=q.toLowerCase(),lang=window.__DP_ACTIVE_LANG||"es";
    if(window.AN01_SET_SUPERQUESTION)window.AN01_SET_SUPERQUESTION(q);
    if(window.AN01_FAST_QUERY)try{window.AN01_FAST_QUERY(q);}catch{}
    if(window.AN01_MEMORY&&window.AN01_MEMORY.remember&&q.length>4)try{window.AN01_MEMORY.remember("q_"+Date.now(),q);}catch{}
    PERSONA.turns++;try{localStorage.setItem("an01_human_persona",JSON.stringify(PERSONA));}catch{}

    if(/(genera|crea|haz|dibuja|pinta)\s+(una\s+)?(imagen|foto|ilustraci[o\u00f3]n|arte|retrato|paisaje|logo|render)/i.test(low)){
      const promptClean=q.replace(/^(genera|crea|haz|dibuja|pinta)\s+(una\s+)?(imagen|foto|ilustraci[o\u00f3]n|arte|retrato|paisaje|logo|render)\s*(de|sobre|con)?\s*/i,"").trim()||"sacred geometry 128D";
      const imgUrl="https://image."+"pollinations.ai/prompt/"+encodeURIComponent(promptClean)+"?width=768&height=512&nologo=true&seed="+(Date.now()%99999);
      const tag="<"+"img src='"+imgUrl+"' style='width:100%;max-width:420px;border:1px solid #22c55e;display:block;margin-top:8px' alt='Visual'/>";
      return {text:tag,mode:"Tool-Image"};
    }
    const wantsCode=/\b(c[o\u00f3]digo|script|html|css|javascript|python|rust|solidity|sql|powershell|funci[o\u00f3]n|programa|app web)\b/i.test(low);
    if(wantsCode&&window.AN01_SKILLS){
      const app=window.AN01_SKILLS.composeMultiFileApp?window.AN01_SKILLS.composeMultiFileApp(q):null;
      if(app)return {text:app,mode:"Tool-Code"};
    }

    const {facts,srcs}=await gatherEvidence(q,lang);
    if(window.AN01_NEURAL&&window.AN01_NEURAL.state&&window.AN01_NEURAL.state.ready){
      const neuralAns=await window.AN01_NEURAL.generate(q,facts,history);
      if(neuralAns&&neuralAns.length>8){
        const sf=srcs.length?("\n\n"+srcs.join("\n")):"";
        return {text:neuralAns+sf,mode:"SALVAVIDAS-Neural"};
      }
    }
    if(facts.length){
      const sf=srcs.length?("\n\n"+srcs.join("\n")):"";
      return {text:facts.join("\n\n")+sf,mode:"SALVAVIDAS-128D"};
    }
    return {text:"",mode:"SALVAVIDAS-Silent"};
  }
  function probe(){
    const axCount=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get&&window.DOCTOR_BRAIN.get().axioms)?window.DOCTOR_BRAIN.get().axioms.length:528;
    const wm=window.AN01_WORLD_MESH||{worldPeers:new Set(["local"])};
    const list=[window.AN01_SKILLS,window.AN01_WORKBENCH,window.AN01_MEMORY,window.AN01_MULTILINGUAL,window.AN01_MASTER_LANG,window.AN01_OMNI,window.AN01_ARCHITECT,window.AN01_SUPER_MESH,window.AN01_WORLD_MESH,window.AN01_NEURAL,window.AN01_FAST_QUERY,window.AN01_SOMATIC,PERSONA];
    return {identity:"Doctor Place · AN/01 · Motor SALVAVIDAS (Zero-Canned)",pillars:list.filter(Boolean).length+"/13",axioms:axCount,world_peers:wm.worldPeers?wm.worldPeers.size:1,languages:105,status:"ZERO_CANNED_PURE"};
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
  window.SALVAVIDAS_CORE={__PURE_ZERO_CANNED_V11:true,think,probe,exportSelf:function(){
    const html="<!DOCTYPE html>\n"+document.documentElement.outerHTML;
    const blob=new Blob([html],{type:"text/html;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);
    a.download="salvavidas_capsule_gen_"+(window.AN01_SUPER_MESH?window.AN01_SUPER_MESH.getGen():"live")+".html";a.click();
  }};
})();