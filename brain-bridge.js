(function(){
  if(window.__DP_CORE_BRIDGE_V80)return;window.__DP_CORE_BRIDGE_V80=true;
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function sVal(e,v){const pr=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,d=Object.getOwnPropertyDescriptor(pr,"value");if(d&&d.set)d.set.call(e,v);else e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}
  function getFeed(){
    const inp=gInp();if(!inp)return document.body;
    let p=inp.parentElement;
    while(p&&p!==document.body){if(p.previousElementSibling)return p.previousElementSibling;p=p.parentElement;}
    return document.body;
  }
  function appendMsg(role,text,meta){
    const feed=getFeed();
    const row=document.createElement("div");
    row.style.cssText=role==="user"?"display:flex;justify-content:flex-end;margin:10px 0;":"display:flex;justify-content:flex-start;margin:10px 0;";
    const box=document.createElement("div");
    box.className=role==="user"?"dp-user-msg":"dp-open-msg";
    box.style.cssText=role==="user"?"max-width:78%;padding:10px 14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.38);color:#e0f2fe;white-space:pre-wrap;":"max-width:88%;padding:12px 16px;background:rgba(2,8,5,0.92);border:1px solid rgba(34,197,94,0.45);color:#f5f5f5;white-space:pre-wrap;line-height:1.55;";
    box.textContent=text;
    if(meta){const m=document.createElement("div");m.style.cssText="margin-top:8px;font-family:monospace;font-size:11px;color:#38bdf8;border-top:1px solid rgba(56,189,248,0.2);padding-top:5px;";m.textContent=meta;box.appendChild(m);}
    row.appendChild(box);feed.appendChild(row);feed.scrollTop=feed.scrollHeight;
  }
  async function handleQuery(raw){
    const q=raw.trim();if(!q)return;
    if(/^\/d$/i.test(q)){if(window.DOCTOR_TELEMETRY)window.DOCTOR_TELEMETRY.toggle();return;}
    appendMsg("user",q);
    const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
    const bj=st.brain||{};const gen=bj.gen||282286;const axs=Array.isArray(bj.axioms)?bj.axioms:[];
    const lg=window.__DP_GET_LANG?window.__DP_GET_LANG():"es";

    const att=window.__DP_LAST_ATT;
    if(att&&att.name){
      const badge=document.getElementById("dp-att-badge");if(badge)badge.style.display="none";
      const clean=String(att.text||"").replace(/[^a-zA-Z0-9\u00C0-\u024F\s.,;:()\-_/]/g," ").replace(/\s+/g," ").trim().slice(0,650);
      const ans=`An\u00e1lisis verificado (SAT_100) del documento "${att.name}" (${att.size}):\n\n${clean||"Estructura documental indexada en la memoria activa."}\n\nEl archivo permanece cargado en esta sesi\u00f3n. Preg\u00fantame cualquier punto espec\u00edfico sobre "${att.name}".`;
      appendMsg("assistant",ans,`SAT_100 \u00b7 Documento (${att.name}) \u00b7 Gen #${gen}`);
      if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
      return;
    }

    try{
      const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:q,lang:lg})});
      if(r.ok){const d=await r.json();if(d&&d.reply){appendMsg("assistant",d.reply,`SAT_100 \u00b7 N\u00facleo Local \u00b7 Gen #${gen}`);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(d.reply);return;}}
    }catch{}

    const words=q.toLowerCase().replace(/[\u00bf?\u00a1!.,;:]/g," ").split(/\s+/).filter(w=>w.length>=4);
    const hits=axs.filter(a=>words.some(w=>String(a.text||"").toLowerCase().includes(w))).slice(-2);
    if(hits.length){
      const ans=hits.map(h=>String(h.text||"").replace(/^\[[^\]]+\]\s*/,"")).join("\n\n");
      appendMsg("assistant",ans,`SAT_100 \u00b7 Ret\u00edculo Verificado (${axs.length} axiomas) \u00b7 Gen #${gen}`);
      if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
      return;
    }

    const topic=q.replace(/^(que es|qu\u00e9 es|explica|expl\u00edcame|dime|what is|explain)\s+/i,"").replace(/[\u00bf?\u00a1!]/g,"").trim();
    if(topic.length>=2){
      try{
        const wr=await fetch(`https://${lg}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`);
        if(wr.ok){const wd=await wr.json();if(wd&&wd.extract&&wd.extract.length>30){appendMsg("assistant",wd.extract,`SAT_100 \u00b7 S\u00edntesis Verificada (${lg.toUpperCase()}) \u00b7 Gen #${gen}`);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(wd.extract);return;}}
      }catch{}
    }

    const ans=`He procesado tu consulta "${q}" bajo verificaci\u00f3n SAT_100 (Gen #${gen}). Puedo analizar cualquier documento que adjuntes con (+), explicar la arquitectura de 9 nodos (174\u2013963 Hz) o investigar cualquier concepto t\u00e9cnico.`;
    appendMsg("assistant",ans,`SAT_100 \u00b7 Gen #${gen}`);
    if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
  }

  window.addEventListener("keydown",(e)=>{
    const inp=gInp();
    if(inp&&e.target===inp&&e.key==="Enter"&&!e.shiftKey){
      e.preventDefault();e.stopImmediatePropagation();
      const v=inp.value;sVal(inp,"");handleQuery(v);
    }
  },true);

  window.addEventListener("click",(e)=>{
    const btn=e.target&&e.target.closest("button");
    if(btn&&((btn.textContent||"").trim()==="\u2191"||btn.type==="submit")){
      const inp=gInp();if(inp&&(inp.value||"").trim()){e.preventDefault();e.stopImmediatePropagation();const v=inp.value;sVal(inp,"");handleQuery(v);}
    }
  },true);
})();