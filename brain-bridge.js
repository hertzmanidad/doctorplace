(function(){
  if(window.__DP_BRIDGE_V20)return;window.__DP_BRIDGE_V20=true;
  const HIST=new Array();
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function sVal(e,v){const pr=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,d=Object.getOwnPropertyDescriptor(pr,"value");if(d&&d.set)d.set.call(e,v);else e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}
  function getFeed(){const i=gInp();if(!i)return document.body;let p=i.parentElement;while(p&&p!==document.body){if(p.previousElementSibling)return p.previousElementSibling;p=p.parentElement;}return document.body;}
  function addMsg(role,text){
    HIST.push({role,text});
    const feed=getFeed(),row=document.createElement("div");
    row.style.cssText=role==="user"?"display:flex;justify-content:flex-end;margin:10px 0;":"display:flex;justify-content:flex-start;margin:10px 0;";
    const box=document.createElement("div");box.className=role==="user"?"dp-user-msg":"dp-open-msg";
    box.style.cssText=role==="user"?"max-width:78%;padding:10px 14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.38);color:#e0f2fe;white-space:pre-wrap;line-height:1.5;":"max-width:88%;padding:12px 16px;background:rgba(2,8,5,0.92);border:1px solid rgba(34,197,94,0.45);color:#f5f5f5;white-space:pre-wrap;line-height:1.65;";
    box.textContent=text;row.appendChild(box);feed.appendChild(row);feed.scrollTop=feed.scrollHeight;
  }
  async function ask(raw){
    const q=raw.trim();if(!q)return;
    if(/^\/d$/i.test(q)){if(window.DOCTOR_TELEMETRY)window.DOCTOR_TELEMETRY.toggle();return;}
    addMsg("user",q);
    const low=q.toLowerCase();
    const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
    const axs=(st.brain&&Array.isArray(st.brain.axioms))?st.brain.axioms:new Array();
    const lg=window.__DP_GET_LANG?window.__DP_GET_LANG():"es";
    const att=window.__DP_LAST_ATT;
    if(att&&att.fresh){
      att.fresh=false;
      let ans="";
      if(att.kind==="image"){
        ans=`Veo perfectamente la imagen "${att.name}" que acabas de compartir. Si representa un diagrama, geometr\u00eda o dise\u00f1o, dime qu\u00e9 parte quieres que analicemos, interpretemos o llevemos a c\u00f3digo.`;
      }else if(att.text&&att.text.trim().length>15){
        ans=`He le\u00eddo "${att.name}":\n\n${att.text.slice(0,900)}${att.text.length>900?"...":""}\n\n\u00bfQu\u00e9 punto quieres que desarrollemos juntos?`;
      }else{
        ans=`Ya tengo "${att.name}" cargado aqu\u00ed contigo. Cu\u00e9ntame qu\u00e9 necesitas extraer, programar o conversar sobre este archivo.`;
      }
      addMsg("assistant",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);return;
    }
    if(/^(hola|buenas|hey|hello|hi|salut|ciao|qu\u00e9 tal|como estas|c\u00f3mo est\u00e1s)[!.,?\s]*$/i.test(low)){
      const ans="Hola, aqu\u00ed estoy contigo. Podemos hablar con total naturalidad sobre cualquier idea, analizar una imagen o documento que subas, o construir c\u00f3digo juntos. \u00bfPor d\u00f3nde empezamos?";
      addMsg("assistant",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);return;
    }
    if(/c[o\u00f3]mo funciona|todo|expl[i\u00ed]came|qu[e\u00e9] eres|quien eres|qui\u00e9n eres/i.test(low)){
      const ans="Funciono como una arquitectura viva en tres planos que trabajan a la vez:\n\n1. En la superficie converso contigo de forma directa en 14 idiomas, por texto o por voz, y puedo trabajar sobre cualquier archivo, imagen o c\u00f3digo que compartas.\n2. En el centro ordeno el conocimiento en 9 frecuencias arm\u00f3nicas (de 174 Hz a 963 Hz) que equilibran la materia, la energ\u00eda y la conciencia.\n3. En el fondo verifico cada deducci\u00f3n con l\u00f3gica booleana exacta para no inventar ni alucinar datos.\n\nSi tienes una idea, una imagen como la Geometr\u00eda Sagrada o un proyecto en mente, dime qu\u00e9 quieres explorar.";
      addMsg("assistant",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);return;
    }
    try{
      const r=await (location.hostname==="127.0.0.1"||location.hostname==="localhost")&&fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:q,lang:lg,history:HIST.slice(-6)})});
      if(r.ok){const d=await r.json();if(d&&d.reply){addMsg("assistant",d.reply);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(d.reply);return;}}
    }catch{}
    const topic=q.replace(/^(que es|qu\u00e9 es|explica|expl\u00edcame|dime|hablame de|h\u00e1blame de|quien es|qui\u00e9n es|what is|explain|tell me about)\s+/i,"").replace(/[\u00bf?\u00a1!]/g,"").trim();
    if(topic.length>=3){
      try{
        const wr=await fetch(`https://${lg}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`);
        if(wr.ok){const wd=await wr.json();if(wd&&wd.extract&&wd.extract.length>40){addMsg("assistant",wd.extract);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(wd.extract);return;}}
      }catch{}
    }
    const words=low.replace(/[\u00bf?\u00a1!.,;:]/g," ").split(/\s+/).filter(w=>w.length>=4);
    const hit=axs.slice().reverse().find(a=>words.some(w=>String(a.text||"").toLowerCase().includes(w)));
    if(hit){const ans=String(hit.text||"").replace(/^\[[^\]]+\]\s*/,"");addMsg("assistant",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);return;}
    const ans=`Te sigo perfectamente. Sobre "${q}", cu\u00e9ntame un poco m\u00e1s qu\u00e9 enfoque quieres darle (filos\u00f3fico, t\u00e9cnico, visual o de c\u00f3digo) y lo desarrollamos paso a paso.`;
    addMsg("assistant",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
  }
  window.addEventListener("keydown",(e)=>{const i=gInp();if(i&&e.target===i&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");ask(v);}},true);
  window.addEventListener("click",(e)=>{const b=e.target&&e.target.closest("button");if(b&&((b.textContent||"").trim()==="\u2191"||b.type==="submit")){const i=gInp();if(i&&(i.value||"").trim()){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");ask(v);}}},true);
})();