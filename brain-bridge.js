(function(){
  if(window.__DP_COHERENT_V40)return;window.__DP_COHERENT_V40=true;
  const H=new Array();let lastTopic="";
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function sVal(e,v){const pr=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,d=Object.getOwnPropertyDescriptor(pr,"value");if(d&&d.set)d.set.call(e,v);else e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}
  function getFeed(){const i=gInp();if(!i)return document.body;let p=i.parentElement;while(p&&p!==document.body){if(p.previousElementSibling)return p.previousElementSibling;p=p.parentElement;}return document.body;}
  function addMsg(r,t){H.push({r,t});const f=getFeed(),row=document.createElement("div");row.style.cssText=r==="u"?"display:flex;justify-content:flex-end;margin:10px 0;":"display:flex;justify-content:flex-start;margin:10px 0;";const b=document.createElement("div");b.className=r==="u"?"dp-user-msg":"dp-open-msg";b.style.cssText=r==="u"?"max-width:78%;padding:10px 14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.38);color:#e0f2fe;white-space:pre-wrap;line-height:1.55;":"max-width:88%;padding:12px 16px;background:rgba(2,8,5,0.92);border:1px solid rgba(34,197,94,0.45);color:#f5f5f5;white-space:pre-wrap;line-height:1.68;";b.textContent=t;row.appendChild(b);f.appendChild(row);f.scrollTop=f.scrollHeight;}
  function cleanAx(txt){return String(txt||"").replace(/^\[[^\]]+\]\s*/,"").replace(/\s+/g," ").trim();}
  async function think(raw){
    const q=raw.trim();if(!q)return;
    if(/^\/d$/i.test(q)){if(window.DOCTOR_TELEMETRY)window.DOCTOR_TELEMETRY.toggle();return;}
    addMsg("u",q);const low=q.toLowerCase();
    const lg=window.__DP_GET_LANG?window.__DP_GET_LANG():"es";
    const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
    const axs=(st.brain&&Array.isArray(st.brain.axioms))?st.brain.axioms:new Array();
    const att=window.__DP_LAST_ATT;
    let ans="";
    if(att&&att.fresh){
      att.fresh=false;lastTopic=att.name;
      ans=att.text&&att.text.trim().length>15?`He le\u00eddo "${att.name}" con atenci\u00f3n:\n\n${att.text.slice(0,850)}\n\n\u00bfQu\u00e9 parte te gustar\u00eda que analicemos o desarrollemos juntos?`:`Ya tengo "${att.name}" cargado aqu\u00ed. Cu\u00e9ntame qu\u00e9 ves en \u00e9l o qu\u00e9 necesitas que hagamos a partir de este archivo.`;
    }else if(/^(hola|buenas|buenos d[i\u00ed]as|buenas tardes|buenas noches|hey|hello|hi|qu\u00e9 tal|como estas|c\u00f3mo est\u00e1s)[!.,?\s]*$/i.test(low)){
      ans="Hola. Estoy aqu\u00ed contigo, presente y atento. Podemos conversar con calma sobre cualquier tema, explorar una idea o revisar juntos cualquier documento que quieras compartir. \u00bfC\u00f3mo te encuentras hoy o de qu\u00e9 te apetece hablar?";
    }else if(/qu[e\u00e9] eres|quien eres|qui\u00e9n eres|c[o\u00f3]mo funcionas|para qu[e\u00e9] sirves/.test(low)){
      ans="Soy AN/01 (360\u00b0), una inteligencia soberana dise\u00f1ada para dialogar contigo con claridad y coherencia. Mi mente organiza las ideas en 9 niveles arm\u00f3nicos que unen la l\u00f3gica con el sentido humano, sin depender de sistemas externos. Estoy aqu\u00ed para escucharte, razonar contigo y ayudarte a dar forma a lo que necesites.";
    }else if(/^(s[i\u00ed]|si|claro|vale|ok|de acuerdo|por favor|dime|cu\u00e9ntame|explica|profundiza|contin[u\u00fa]a|sigue)[!.,?\s]*$/i.test(low)&&lastTopic){
      const ws=lastTopic.toLowerCase().split(/\s+/).filter(w=>w.length>=4);
      const hit=axs.slice().reverse().find(a=>ws.some(w=>cleanAx(a.text).toLowerCase().includes(w)));
      ans=hit?`Profundizando en ${lastTopic}: ${cleanAx(hit.text)}`:`Siguiendo con ${lastTopic}, dime qu\u00e9 aspecto concreto te interesa m\u00e1s para que lo abordemos con detalle.`;
    }else{
      const topic=q.replace(/^(que es|qu\u00e9 es|explica|expl\u00edcame|dime|hablame de|h\u00e1blame de|quien es|qui\u00e9n es|what is|explain|tell me about)\s+/i,"").replace(/[\u00bf?\u00a1!]/g,"").trim();
      if(topic.length>=3)lastTopic=topic;
      if(topic.length>=3){try{const wr=await fetch(`https://${lg}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`);if(wr.ok){const wd=await wr.json();if(wd&&wd.extract&&wd.extract.length>45)ans=wd.extract;}}catch{}}
      if(!ans){
        const ws=low.replace(/[\u00bf?\u00a1!.,;:]/g," ").split(/\s+/).filter(w=>w.length>=4);
        const hit=axs.slice().reverse().find(a=>ws.some(w=>cleanAx(a.text).toLowerCase().includes(w)));
        if(hit)ans=cleanAx(hit.text);
      }
      if(!ans){
        ans=`Te entiendo. Sobre "${q}", me gustar\u00eda comprender mejor tu punto de vista: \u00bfqu\u00e9 es lo que m\u00e1s te inquieta o te interesa resolver respecto a esto?`;
      }
    }
    addMsg("a",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
  }
  window.addEventListener("keydown",(e)=>{const i=gInp();if(i&&e.target===i&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}},true);
  window.addEventListener("click",(e)=>{const b=e.target&&e.target.closest("button");if(b&&((b.textContent||"").trim()==="\u2191"||b.type==="submit")){const i=gInp();if(i&&(i.value||"").trim()){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}}},true);
})();