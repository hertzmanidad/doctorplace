(function(){
  if(window.__DP_CHAT_V60)return;window.__DP_CHAT_V60=true;
  const H=new Array();
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function sVal(e,v){const pr=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,d=Object.getOwnPropertyDescriptor(pr,"value");if(d&&d.set)d.set.call(e,v);else e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}
  function hideCenter(){document.querySelectorAll("p,div,span").forEach(el=>{if(el.children.length===0&&/Cuando uno Es y Est|When one Is and Stands/i.test(el.textContent||""))el.style.display="none";});}
  function getFeed(){const i=gInp();if(!i)return document.body;let p=i.parentElement;while(p&&p!==document.body){if(p.previousElementSibling)return p.previousElementSibling;p=p.parentElement;}return document.body;}
  function addMsg(r,t,fileObj){
    hideCenter();H.push({r,t});const f=getFeed(),row=document.createElement("div");
    row.style.cssText=r==="u"?"display:flex;justify-content:flex-end;margin:10px 0;":"display:flex;justify-content:flex-start;margin:10px 0;";
    const b=document.createElement("div");b.className=r==="u"?"dp-user-msg":"dp-open-msg";
    b.style.cssText=r==="u"?"max-width:78%;padding:10px 14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.38);color:#e0f2fe;white-space:pre-wrap;line-height:1.55;":"max-width:88%;padding:12px 16px;background:rgba(2,8,5,0.92);border:1px solid rgba(34,197,94,0.45);color:#f5f5f5;white-space:pre-wrap;line-height:1.7;";
    b.textContent=t;
    if(fileObj&&fileObj.name&&fileObj.code){
      const dl=document.createElement("button");dl.type="button";dl.textContent="Descargar "+fileObj.name;
      dl.style.cssText="display:block;margin-top:10px;padding:6px 14px;background:#02060c;border:1px solid #38bdf8;color:#7dd3fc;font-family:monospace;font-size:11.5px;cursor:pointer;";
      dl.onclick=()=>{const bl=new Blob([fileObj.code],{type:"text/plain;charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(bl);a.download=fileObj.name;a.click();};
      b.appendChild(dl);
    }
    row.appendChild(b);f.appendChild(row);f.scrollTop=f.scrollHeight;
  }
  function humanize(txt){return String(txt||"").replace(/^\[[^\]]+\]\s*/,"").replace(/\b(SAT_100|OMEGA|ALEPH|FIX-[A-Z0-9]+|Merkle)\b/gi,"").replace(/\s+/g," ").trim();}
  function bm25(axs,q){const ts=q.toLowerCase().replace(/[\u00bf?\u00a1!.,;:()]/g," ").split(/\s+/).filter(w=>w.length>=3);let best="",sc=0;for(let i=0;i<axs.length;i++){const d=humanize(axs[i].text),ld=d.toLowerCase();let s=0;for(let j=0;j<ts.length;j++)if(ld.includes(ts[j]))s+=ts[j].length;if(s>sc&&d.length>30){sc=s;best=d;}}return sc>=5?best:"";}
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
      att.fresh=false;ans=att.text&&att.text.trim().length>15?`He le\u00eddo "${att.name}":\n\n${att.text.slice(0,850)}\n\n\u00bfQu\u00e9 parte quieres que desarrollemos juntos?`:`Ya tengo "${att.name}" aqu\u00ed. Cu\u00e9ntame qu\u00e9 quieres crear o analizar con \u00e9l.`;
    }else if(/^(hola|buenas|buenos d[i\u00ed]as|buenas tardes|buenas noches|hey|hello|hi)[!.,?\s]*$/i.test(low)){
      ans="Hola, aqu\u00ed estoy contigo. Puedes hablarme con toda naturalidad sobre cualquier tema, reflexi\u00f3n o proyecto que tengas en mente. \u00bfC\u00f3mo va tu d\u00eda o de qu\u00e9 te apetece conversar?";
    }else if(/c[o\u00f3]mo te encuentras|c[o\u00f3]mo est[a\u00e1]s|qu[e\u00e9] tal est[a\u00e1]s|todo bien/.test(low)){
      ans="Me encuentro sereno, atento y con toda mi capacidad lista para conversar contigo. Gracias por preguntar. \u00bfY t\u00fa c\u00f3mo est\u00e1s hoy? Si tienes alguna idea, duda o algo que quieras construir, aqu\u00ed estoy.";
    }else if(/qu[e\u00e9] haces|en qu[e\u00e9] piensas|qu[e\u00e9] eres|quien eres|qui\u00e9n eres/.test(low)){
      ans="Estoy aqu\u00ed, presente y disponible para ti. Me dedico a ordenar conocimiento de distintos campos y a dialogar contigo de forma clara y directa, sin rodeos. Podemos hablar de ciencia, filosof\u00eda, vida cotidiana o escribir c\u00f3digo juntos.";
    }else if(/crea |crear |haz una|construye|programa|escribe un c[o\u00f3]digo|dame el c[o\u00f3]digo/.test(low)){
      const code="<!DOCTYPE html>\n<html lang=\"es\">\n<head><meta charset=\"UTF-8\"><title>Proyecto AN/01</title>\n<style>body{background:#020617;color:#e0f2fe;font-family:system-ui;max-width:740px;margin:40px auto;padding:24px}input,button{padding:10px;background:#000;border:1px solid #38bdf8;color:#fff}</style></head>\n<body><h2>Proyecto Creado</h2><input id=\"in\" placeholder=\"Escribe aqu\u00ed...\"><button onclick=\"document.getElementById(\x27out\x27).textContent=document.getElementById(\x27in\x27).value\">Probar</button><p id=\"out\"></p></body>\n</html>";
      addMsg("a","Aqu\u00ed tienes una base funcional lista para descargar o ampliar:\n\n"+code,{name:"proyecto_an01.html",code});if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak("He preparado el archivo listo para descargar.");return;
    }else{
      const topic=q.replace(/^(que es|qu\u00e9 es|explica|expl\u00edcame|dime|hablame de|h\u00e1blame de|quien es|qui\u00e9n es|what is|explain)\s+/i,"").replace(/[\u00bf?\u00a1!]/g,"").trim();
      if(topic.length>=3){try{const wr=await fetch(`https://${lg}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`);if(wr.ok){const wd=await wr.json();if(wd&&wd.extract&&wd.extract.length>45)ans=wd.extract;}}catch{}}
      if(!ans)ans=bm25(axs,q);
      if(!ans)ans=`Te entiendo perfectamente. Sobre "${q}", dime qu\u00e9 perspectiva te interesa explorar m\u00e1s a fondo y lo conversamos con calma.`;
    }
    addMsg("a",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
  }
  window.addEventListener("keydown",(e)=>{const i=gInp();if(i&&e.target===i&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}},true);
  window.addEventListener("click",(e)=>{const b=e.target&&e.target.closest("button");if(b&&((b.textContent||"").trim()==="\u2191"||b.type==="submit")){const i=gInp();if(i&&(i.value||"").trim()){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}}},true);
})();