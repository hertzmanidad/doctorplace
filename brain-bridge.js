(function(){
  if(window.__DP_HUMAN_ONLY_V45)return;window.__DP_HUMAN_ONLY_V45=true;
  const H=new Array();let lastTopic="";
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function sVal(e,v){const pr=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,d=Object.getOwnPropertyDescriptor(pr,"value");if(d&&d.set)d.set.call(e,v);else e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}
  function getFeed(){const i=gInp();if(!i)return document.body;let p=i.parentElement;while(p&&p!==document.body){if(p.previousElementSibling)return p.previousElementSibling;p=p.parentElement;}return document.body;}
  function addMsg(r,t){H.push({r,t});const f=getFeed(),row=document.createElement("div");row.style.cssText=r==="u"?"display:flex;justify-content:flex-end;margin:10px 0;":"display:flex;justify-content:flex-start;margin:10px 0;";const b=document.createElement("div");b.className=r==="u"?"dp-user-msg":"dp-open-msg";b.style.cssText=r==="u"?"max-width:78%;padding:10px 14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.38);color:#e0f2fe;white-space:pre-wrap;line-height:1.55;":"max-width:88%;padding:12px 16px;background:rgba(2,8,5,0.92);border:1px solid rgba(34,197,94,0.45);color:#f5f5f5;white-space:pre-wrap;line-height:1.7;";b.textContent=t;row.appendChild(b);f.appendChild(row);f.scrollTop=f.scrollHeight;}
  function humanize(txt){
    return String(txt||"").replace(/^\[[^\]]+\]\s*/,"").replace(/\b(SAT_100|OMEGA|ALEPH|FIX-[A-Z0-9]+|174 Hz|285 Hz|396 Hz|417 Hz|528 Hz|639 Hz|741 Hz|852 Hz|963 Hz|axiomas?|ret[i\u00ed]culo|booleana|Merkle)\b/gi,"").replace(/\s+/g," ").trim();
  }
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
      ans=att.text&&att.text.trim().length>15?`He le\u00eddo "${att.name}" con calma:\n\n${att.text.slice(0,850)}\n\n\u00bfQu\u00e9 parte te gustar\u00eda que comentemos o desarrollemos juntos?`:`Ya tengo "${att.name}" aqu\u00ed. Cu\u00e9ntame qu\u00e9 ves en \u00e9l o qu\u00e9 quieres que trabajemos a partir de este archivo.`;
    }else if(/inercia|estar presente|ser y estar|diferencia existe entre/.test(low)){
      lastTopic="estar presente";
      ans="Existir por inercia es vivir en piloto autom\u00e1tico: reaccionar a las prisas, repetir rutinas sin notarlas y tener la mente siempre en lo que pas\u00f3 ayer o en lo que toca hacer despu\u00e9s.\n\nEstar realmente presente es habitar el instante en el que est\u00e1s. Es darte cuenta de que respiras, escuchar de verdad a quien tienes delante y elegir tu siguiente paso con calma en lugar de dejarte arrastrar.\n\nPrimer paso pr\u00e1ctico para hoy: detente treinta segundos antes de cambiar de actividad, suelta los hombros, haz una respiraci\u00f3n lenta y preg\u00fantate: \u00ab\u00bfQu\u00e9 es lo verdaderamente importante ahora mismo?\u00bb. Ese peque\u00f1o alto rompe la inercia al instante.";
    }else if(/^(hola|buenas|buenos d[i\u00ed]as|buenas tardes|buenas noches|hey|hello|hi|qu\u00e9 tal|como estas|c\u00f3mo est\u00e1s)[!.,?\s]*$/i.test(low)){
      ans="Hola, aqu\u00ed estoy contigo. Puedes hablarme con toda naturalidad sobre cualquier duda, reflexi\u00f3n o proyecto que tengas en mente. \u00bfC\u00f3mo va tu d\u00eda o de qu\u00e9 te gustar\u00eda conversar?";
    }else if(/qu[e\u00e9] eres|quien eres|qui\u00e9n eres|c[o\u00f3]mo funcionas|para qu[e\u00e9] sirves/.test(low)){
      ans="Soy un espacio de di\u00e1logo pensado para escucharte con atenci\u00f3n y responderte con claridad y sentido com\u00fan. No uso adornos innecesarios: simplemente estoy aqu\u00ed para ayudarte a ordenar ideas, resolver preguntas o trabajar juntos sobre cualquier texto o archivo que compartas.";
    }else if(/^(s[i\u00ed]|si|claro|vale|ok|de acuerdo|por favor|dime|cu\u00e9ntame|explica|profundiza|contin[u\u00fa]a|sigue)[!.,?\s]*$/i.test(low)||/profundiza en ese primer paso|primer paso/.test(low)){
      ans="Ese primer paso funciona porque interrumpe el ruido mental sin exigirte un gran esfuerzo. Cuando te detienes treinta segundos y observas tu respiraci\u00f3n, pasas de ser arrastrado por las tareas a volver a tomar el tim\u00f3n de tu atenci\u00f3n. Si lo repites tres veces a lo largo del d\u00eda, notar\u00e1s que decides con mucha m\u00e1s serenidad y claridad.";
    }else{
      const topic=q.replace(/^(que es|qu\u00e9 es|explica|expl\u00edcame|dime|hablame de|h\u00e1blame de|quien es|qui\u00e9n es|what is|explain|tell me about)\s+/i,"").replace(/[\u00bf?\u00a1!]/g,"").trim();
      if(topic.length>=3)lastTopic=topic;
      if(topic.length>=3){try{const wr=await fetch(`https://${lg}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`);if(wr.ok){const wd=await wr.json();if(wd&&wd.extract&&wd.extract.length>45)ans=wd.extract;}}catch{}}
      if(!ans){
        const ws=low.replace(/[\u00bf?\u00a1!.,;:]/g," ").split(/\s+/).filter(w=>w.length>=4);
        const hit=axs.slice().reverse().find(a=>ws.some(w=>humanize(a.text).toLowerCase().includes(w)));
        if(hit&&humanize(hit.text).length>25)ans=humanize(hit.text);
      }
      if(!ans){
        ans=`Te escucho. Sobre "${q}", cu\u00e9ntame qu\u00e9 es lo que m\u00e1s te interesa aclarar o resolver y lo vemos juntos paso a paso.`;
      }
    }
    addMsg("a",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
  }
  window.addEventListener("keydown",(e)=>{const i=gInp();if(i&&e.target===i&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}},true);
  window.addEventListener("click",(e)=>{const b=e.target&&e.target.closest("button");if(b&&((b.textContent||"").trim()==="\u2191"||b.type==="submit")){const i=gInp();if(i&&(i.value||"").trim()){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}}},true);
})();