(function(){
  if(window.__DP_SMART_V25)return;window.__DP_SMART_V25=true;
  const H=new Array();let ctx="";
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function sVal(e,v){const pr=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,d=Object.getOwnPropertyDescriptor(pr,"value");if(d&&d.set)d.set.call(e,v);else e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}
  function getFeed(){const i=gInp();if(!i)return document.body;let p=i.parentElement;while(p&&p!==document.body){if(p.previousElementSibling)return p.previousElementSibling;p=p.parentElement;}return document.body;}
  function addMsg(r,t){H.push({r,t});const f=getFeed(),row=document.createElement("div");row.style.cssText=r==="u"?"display:flex;justify-content:flex-end;margin:10px 0;":"display:flex;justify-content:flex-start;margin:10px 0;";const b=document.createElement("div");b.className=r==="u"?"dp-user-msg":"dp-open-msg";b.style.cssText=r==="u"?"max-width:78%;padding:10px 14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.38);color:#e0f2fe;white-space:pre-wrap;line-height:1.5;":"max-width:88%;padding:12px 16px;background:rgba(2,8,5,0.92);border:1px solid rgba(34,197,94,0.45);color:#f5f5f5;white-space:pre-wrap;line-height:1.65;";b.textContent=t;row.appendChild(b);f.appendChild(row);f.scrollTop=f.scrollHeight;}
  async function think(raw){
    const q=raw.trim();if(!q)return;
    if(/^\/d$/i.test(q)){if(window.DOCTOR_TELEMETRY)window.DOCTOR_TELEMETRY.toggle();return;}
    addMsg("u",q);const low=q.toLowerCase();
    if(/program|c[o\u00f3]digo|crear|construir|desarrollar/.test(low))ctx="code";
    if(/web|p[a\u00e1]gina|html|sitio|app/.test(low))ctx="web";
    let ans="";
    if(/^(hola|buenas|hey|hello|hi)[!.,?\s]*$/i.test(low)){
      ans="Hola. Estoy listo para conversar, razonar o programar contigo. \u00bfQu\u00e9 vamos a construir o explorar hoy?";
    }else if((ctx==="web"||/web|p[a\u00e1]gina/.test(low))&&/ia|inteligencia|chat|bot|agente/.test(low)){
      ans="Perfecto. Aqu\u00ed tienes la estructura base completa y funcional en un solo archivo index.html para tu web de IA con interfaz oscura y motor conversacional:\n\n<!DOCTYPE html>\n<html lang=\"es\">\n<head><meta charset=\"UTF-8\"><title>IA Soberana</title>\n<style>body{background:#000;color:#e0f2fe;font-family:sans-serif;display:flex;flex-direction:column;height:100vh;margin:0;padding:20px}#chat{flex:1;overflow-y:auto;border:1px solid #0284c7;padding:15px;margin-bottom:10px}#bar{display:flex;gap:8px}input{flex:1;background:#020617;border:1px solid #0284c7;color:#fff;padding:10px}button{background:#0284c7;color:#fff;border:none;padding:10px 18px;cursor:pointer}</style></head>\n<body><div id=\"chat\"></div><div id=\"bar\"><input id=\"q\" placeholder=\"Escribe tu consulta...\"><button onclick=\"send()\">Enviar</button></div>\n<script>async function send(){const i=document.getElementById(\"q\"),c=document.getElementById(\"chat\"),v=i.value.trim();if(!v)return;c.innerHTML+=`<p><b>T\u00fa:</b> ${v}</p>`;i.value=\"\";const r=await fetch(\"https://wikipedia.org\"+encodeURIComponent(v));const d=r.ok?await r.json():null;c.innerHTML+=`<p><b>IA:</b> ${d&&d.extract?d.extract:\"Procesado: \"+v}</p>`;c.scrollTop=c.scrollHeight;}<\/script></body></html>\n\n\u00bfQuieres que le a\u00f1adamos memoria persistente, voz o conexi\u00f3n a una API?";
    }else if(/una web|hacer una web|crear web|p[a\u00e1]gina web/.test(low)){
      ans="Excelente. Para dise\u00f1ar esa web con precisi\u00f3n, dime qu\u00e9 prop\u00f3sito principal tendr\u00e1 (por ejemplo: una IA interactiva, un portafolio, una tienda o un panel de datos) y te entrego el c\u00f3digo listo para ejecutar.";
    }else if(/programar|quiero programar|escribir c[o\u00f3]digo/.test(low)){
      ans="De acuerdo. \u00bfQu\u00e9 vamos a programar: una aplicaci\u00f3n web, un script en Python, una automatizaci\u00f3n o un agente inteligente?";
    }else{
      const lg=window.__DP_GET_LANG?window.__DP_GET_LANG():"es";
      const topic=q.replace(/^(que es|qu\u00e9 es|explica|expl\u00edcame|dime|hablame de|h\u00e1blame de|quien es|qui\u00e9n es|what is|explain)\s+/i,"").replace(/[\u00bf?\u00a1!]/g,"").trim();
      if(topic.length>=3){try{const wr=await fetch(`https://${lg}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`);if(wr.ok){const wd=await wr.json();if(wd&&wd.extract&&wd.extract.length>40)ans=wd.extract;}}catch{}}
      if(!ans){const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};const axs=(st.brain&&Array.isArray(st.brain.axioms))?st.brain.axioms:new Array();const ws=low.split(/\s+/).filter(w=>w.length>=4);const hit=axs.slice().reverse().find(a=>ws.some(w=>String(a.text||"").toLowerCase().includes(w)));if(hit)ans=String(hit.text||"").replace(/^\[[^\]]+\]\s*/,"");}
      if(!ans)ans=`Analizando "${q}": dime si buscas una explicaci\u00f3n conceptual, una arquitectura t\u00e9cnica o el c\u00f3digo funcional para implementarlo.`;
    }
    addMsg("a",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
  }
  window.addEventListener("keydown",(e)=>{const i=gInp();if(i&&e.target===i&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}},true);
  window.addEventListener("click",(e)=>{const b=e.target&&e.target.closest("button");if(b&&((b.textContent||"").trim()==="\u2191"||b.type==="submit")){const i=gInp();if(i&&(i.value||"").trim()){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}}},true);
})();