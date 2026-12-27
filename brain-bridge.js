(function(){
  if(window.__DP_BRIDGE_V13)return;window.__DP_BRIDGE_V13=true;
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function sVal(e,v){const pr=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,d=Object.getOwnPropertyDescriptor(pr,"value");if(d&&d.set)d.set.call(e,v);else e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}
  function getFeed(){const i=gInp();if(!i)return document.body;let p=i.parentElement;while(p&&p!==document.body){if(p.previousElementSibling)return p.previousElementSibling;p=p.parentElement;}return document.body;}
  function addMsg(role,text){
    const feed=getFeed(),row=document.createElement("div");
    row.style.cssText=role==="user"?"display:flex;justify-content:flex-end;margin:10px 0;":"display:flex;justify-content:flex-start;margin:10px 0;";
    const box=document.createElement("div");box.className=role==="user"?"dp-user-msg":"dp-open-msg";
    box.style.cssText=role==="user"?"max-width:78%;padding:10px 14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.38);color:#e0f2fe;white-space:pre-wrap;line-height:1.5;":"max-width:88%;padding:12px 16px;background:rgba(2,8,5,0.92);border:1px solid rgba(34,197,94,0.45);color:#f5f5f5;white-space:pre-wrap;line-height:1.6;";
    box.textContent=text;row.appendChild(box);feed.appendChild(row);feed.scrollTop=feed.scrollHeight;
  }
  async function ask(raw){
    const q=raw.trim();if(!q)return;
    if(/^\/d$/i.test(q)){if(window.DOCTOR_TELEMETRY)window.DOCTOR_TELEMETRY.toggle();return;}
    addMsg("user",q);
    const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
    const axs=(st.brain&&Array.isArray(st.brain.axioms))?st.brain.axioms:new Array();
    const lg=window.__DP_GET_LANG?window.__DP_GET_LANG():"es";
    const att=window.__DP_LAST_ATT;
    if(att&&(att.fresh||/de qu[e?] habla|qu[e?] dice|resum|analiz|explica|documento|pdf|archivo|c[o?]digo|program/i.test(q.toLowerCase()))){
      att.fresh=false;
      const ans=(att.text&&att.text.trim().length>15)
        ?`Sobre "${att.name}":\n\n${att.text.slice(0,950)}${att.text.length>950?"...":""}\n\n?Qu? parte espec?fica quieres profundizar o desarrollar?`
        :`He cargado "${att.name}" (${att.size}). Este documento contiene gr?ficos o trazados vectoriales sin capa de texto plano. Cu?ntame qu? aspecto quieres analizar o pega aqu? el fragmento que deseas trabajar.`;
      addMsg("assistant",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);return;
    }
    if(/^(hola|buenas|hey|hello|hi|salut|ciao)[!.,\s]*$/i.test(q)){
      const ans="Hola. Estoy aqu? contigo. Puedes conversar conmigo sobre cualquier tema, dictarme por voz o adjuntar cualquier archivo con (+) para trabajar juntos.";
      addMsg("assistant",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);return;
    }
    try{
      const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:q,lang:lg})});
      if(r.ok){const d=await r.json();if(d&&d.reply){addMsg("assistant",d.reply);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(d.reply);return;}}
    }catch{}
    const topic=q.replace(/^(que es|qu\u00e9 es|explica|expl\u00edcame|dime|hablame de|h\u00e1blame de|quien es|qui\u00e9n es|what is|explain|tell me about)\s+/i,"").replace(/[\u00bf?\u00a1!]/g,"").trim();
    if(topic.length>=2){
      try{
        const wr=await fetch(`https://${lg}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`);
        if(wr.ok){const wd=await wr.json();if(wd&&wd.extract&&wd.extract.length>30){addMsg("assistant",wd.extract);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(wd.extract);return;}}
      }catch{}
    }
    const words=q.toLowerCase().replace(/[\u00bf?\u00a1!.,;:]/g," ").split(/\s+/).filter(w=>w.length>=4);
    const hit=axs.slice().reverse().find(a=>words.some(w=>String(a.text||"").toLowerCase().includes(w)));
    if(hit){const ans=String(hit.text||"").replace(/^\[[^\]]+\]\s*/,"");addMsg("assistant",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);return;}
    const ans=`Entiendo tu consulta sobre "${q}". Formulemos la pregunta directa sobre el tema que quieras explorar o adjunta un documento con (+) para revisarlo juntos.`;
    addMsg("assistant",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
  }
  window.addEventListener("keydown",(e)=>{const i=gInp();if(i&&e.target===i&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");ask(v);}},true);
  window.addEventListener("click",(e)=>{const b=e.target&&e.target.closest("button");if(b&&((b.textContent||"").trim()==="\u2191"||b.type==="submit")){const i=gInp();if(i&&(i.value||"").trim()){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");ask(v);}}},true);
})();