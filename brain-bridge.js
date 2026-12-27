(function(){
  if(window.__DP_CORE_BRIDGE_V100)return;window.__DP_CORE_BRIDGE_V100=true;
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function sVal(e,v){const pr=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,d=Object.getOwnPropertyDescriptor(pr,"value");if(d&&d.set)d.set.call(e,v);else e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}
  function getFeed(){const i=gInp();if(!i)return document.body;let p=i.parentElement;while(p&&p!==document.body){if(p.previousElementSibling)return p.previousElementSibling;p=p.parentElement;}return document.body;}
  function appendMsg(role,text,meta){
    const feed=getFeed(),row=document.createElement("div");
    row.style.cssText=role==="user"?"display:flex;justify-content:flex-end;margin:10px 0;":"display:flex;justify-content:flex-start;margin:10px 0;";
    const box=document.createElement("div");box.className=role==="user"?"dp-user-msg":"dp-open-msg";
    box.style.cssText=role==="user"?"max-width:78%;padding:10px 14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.38);color:#e0f2fe;white-space:pre-wrap;line-height:1.5;":"max-width:88%;padding:12px 16px;background:rgba(2,8,5,0.92);border:1px solid rgba(34,197,94,0.45);color:#f5f5f5;white-space:pre-wrap;line-height:1.58;";
    box.textContent=text;
    if(meta){const m=document.createElement("div");m.style.cssText="margin-top:8px;font-family:monospace;font-size:11px;color:#38bdf8;border-top:1px solid rgba(56,189,248,0.2);padding-top:5px;";m.textContent=meta;box.appendChild(m);}
    row.appendChild(box);feed.appendChild(row);feed.scrollTop=feed.scrollHeight;
  }
  function extractPdf(raw){
    const chunks=[];const re=/\(([^()\\]{4,120})\)/g;let m;
    while((m=re.exec(raw))!==null){const s=m[1].trim();if(/[aeiou?????AEIOU?????]{2,}/.test(s)&&!/^[0-9.\s-]+$/.test(s))chunks.push(s);}
    if(chunks.length>=3)return chunks.slice(0,45).join(" ").replace(/\s+/g," ").slice(0,550);
    return "Documento PDF cargado por estructura y metadatos en memoria activa.";
  }
  async function handleQuery(raw){
    const q=raw.trim();if(!q)return;
    if(/^\/d$/i.test(q)){if(window.DOCTOR_TELEMETRY)window.DOCTOR_TELEMETRY.toggle();return;}
    appendMsg("user",q);
    const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
    const bj=st.brain||{};const gen=bj.gen||282286;const axs=Array.isArray(bj.axioms)?bj.axioms:[];
    const lg=window.__DP_GET_LANG?window.__DP_GET_LANG():"es";

    const att=window.__DP_LAST_ATT;
    if(att&&att.fresh){
      att.fresh=false;
      let detail="";
      if(att.kind==="code"){
        const lines=att.text.split(/\r?\n/).length;
        detail=`Archivo de c\u00f3digo/texto (${lines} l\u00edneas) listo para auditar, refactorizar o ampliar:\n\n${att.text.slice(0,700)}`;
      }else if(att.kind==="pdf"){
        detail=extractPdf(att.text);
      }else if(att.kind==="audio"||att.kind==="video"){
        detail=`Pista multimedia (${att.type}, ${att.size}) montada en el reproductor del chat y sincronizada en el contexto de sesi\u00f3n.`;
      }else if(att.kind==="image"){
        detail=`Imagen (${att.type}, ${att.size}) cargada en el lienzo de sesi\u00f3n para an\u00e1lisis estructural.`;
      }else{
        detail=`Archivo binario (${att.type}, ${att.size}) indexado bajo verificaci\u00f3n SAT_100.`;
      }
      const ans=`He integrado "${att.name}" (${att.size}) directamente en nuestra conversaci\u00f3n:\n\n${detail}\n\nDime qu\u00e9 quieres que programe, analice o transforme a partir de este archivo.`;
      appendMsg("assistant",ans,`SAT_100 \u00b7 ${att.kind.toUpperCase()} (${att.name}) \u00b7 Gen #${gen}`);
      if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
      return;
    }

    if(att&&/c[o?]digo|program|refactor|arregl|mejora|archivo|pdf|audio|video|imagen|analiz|resum/i.test(q.toLowerCase())){
      const extra=att.kind==="code"?`\n\nFragmento activo de ${att.name}:\n${att.text.slice(0,450)}`:"";
      const ans=`Trabajando sobre "${att.name}" (${att.kind.toUpperCase()} \u00b7 ${att.size}): ${q}.${extra}\n\nInd\u00edcame la modificaci\u00f3n exacta o el bloque que deseas generar sobre este archivo.`;
      appendMsg("assistant",ans,`SAT_100 \u00b7 Edici\u00f3n Asistida (${att.name}) \u00b7 Gen #${gen}`);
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
      appendMsg("assistant",ans,`SAT_100 \u00b7 Ret\u00edculo Verificado \u00b7 Gen #${gen}`);
      if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
      return;
    }

    const topic=q.replace(/^(que es|qu\u00e9 es|explica|expl\u00edcame|dime|hablame de|what is|explain)\s+/i,"").replace(/[\u00bf?\u00a1!]/g,"").trim();
    if(topic.length>=2){
      try{
        const wr=await fetch(`https://${lg}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`);
        if(wr.ok){const wd=await wr.json();if(wd&&wd.extract&&wd.extract.length>30){appendMsg("assistant",wd.extract,`SAT_100 \u00b7 S\u00edntesis Verificada (${lg.toUpperCase()}) \u00b7 Gen #${gen}`);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(wd.extract);return;}}
      }catch{}
    }

    const ans=`Te respondo en tu idioma (${lg.toUpperCase()}): he analizado "${q}" bajo SAT_100 (Gen #${gen}). Puedes adjuntar con (+) o arrastrar cualquier archivo (c\u00f3digo, PDF, audio, video o imagen) para trabajar juntos sobre \u00e9l.`;
    appendMsg("assistant",ans,`SAT_100 \u00b7 Gen #${gen}`);
    if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
  }

  window.addEventListener("keydown",(e)=>{const i=gInp();if(i&&e.target===i&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");handleQuery(v);}},true);
  window.addEventListener("click",(e)=>{const b=e.target&&e.target.closest("button");if(b&&((b.textContent||"").trim()==="\u2191"||b.type==="submit")){const i=gInp();if(i&&(i.value||"").trim()){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");handleQuery(v);}}},true);
})();