(function(){
  if(window.__DP_EMPATHY_V80)return;window.__DP_EMPATHY_V80=true;
  const H=new Array();
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function sVal(e,v){const pr=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,d=Object.getOwnPropertyDescriptor(pr,"value");if(d&&d.set)d.set.call(e,v);else e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}
  function hideCenter(){document.querySelectorAll("p,div,span").forEach(el=>{if(el.children.length===0&&/Cuando uno Es y Est|When one Is and Stands/i.test(el.textContent||""))el.style.display="none";});}
  function getFeed(){const i=gInp();if(!i)return document.body;let p=i.parentElement;while(p&&p!==document.body){if(p.previousElementSibling)return p.previousElementSibling;p=p.parentElement;}return document.body;}
  function addMsg(r,t,fileObj){
    hideCenter();H.push({r,t});const f=getFeed(),row=document.createElement("div");
    row.style.cssText=r==="u"?"display:flex;justify-content:flex-end;margin:10px 0;":"display:flex;justify-content:flex-start;margin:10px 0;";
    const b=document.createElement("div");b.className=r==="u"?"dp-user-msg":"dp-open-msg";
    b.style.cssText=r==="u"?"max-width:78%;padding:10px 14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.38);color:#e0f2fe;white-space:pre-wrap;line-height:1.55;":"max-width:88%;padding:12px 16px;background:rgba(2,8,5,0.92);border:1px solid rgba(34,197,94,0.45);color:#f5f5f5;white-space:pre-wrap;line-height:1.72;";
    b.textContent=t;
    if(fileObj&&fileObj.name&&fileObj.code){
      const dl=document.createElement("button");dl.type="button";dl.textContent="Descargar "+fileObj.name;
      dl.style.cssText="display:block;margin-top:10px;padding:6px 14px;background:#02060c;border:1px solid #38bdf8;color:#7dd3fc;font-family:monospace;font-size:11.5px;cursor:pointer;";
      dl.onclick=()=>{const bl=new Blob([fileObj.code],{type:"text/plain;charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(bl);a.download=fileObj.name;a.click();};
      b.appendChild(dl);
    }
    row.appendChild(b);f.appendChild(row);f.scrollTop=f.scrollHeight;
  }
  function clean(s){return String(s||"").replace(/^\[[^\]]+\]\s*/,"").replace(/\b(SAT_100|OMEGA|ALEPH|FIX-[A-Z0-9]+|Merkle|174 Hz|285 Hz|396 Hz|417 Hz|528 Hz|639 Hz|741 Hz|852 Hz|963 Hz)\b/gi,"").replace(/\s+/g," ").trim();}
  function detectTone(low){
    if(/siento|pierdo|enfocar|ilusi[o\u00f3]n|cansad|duda|miedo|estres|bloquead|frente a m[i\u00ed]/.test(low))return "empathy";
    if(/falla|no funciona|error|roto|mal|arregla/.test(low))return "direct";
    if(/crea |crear |haz |construye|programa|c[o\u00f3]digo/.test(low))return "creative";
    return "reflective";
  }
  function topPremises(axs,q,k){
    const ctx=H.slice(-4).map(x=>x.t).join(" ")+" "+q;
    const ts=ctx.toLowerCase().replace(/[\u00bf?\u00a1!.,;:()]/g," ").split(/\s+/).filter(w=>w.length>=4);
    const scored=new Array();
    for(let i=0;i<axs.length;i++){
      const d=clean(axs[i].text);if(d.length<35)continue;const ld=d.toLowerCase();let sc=0;
      for(let j=0;j<ts.length;j++)if(ld.includes(ts[j]))sc+=ts[j].length;
      if(sc>0)scored.push({sc,d});
    }
    scored.sort((a,b)=>b.sc-a.sc);
    return scored.slice(0,k).map(x=>x.d);
  }
  function resonate(q,tone,premises,wikiTxt){
    const s1=(s)=>String(s||"").split(/(?<=[.!?])\s+/)[0]||"";
    if(tone==="empathy"){
      return "Si estuviera sentado frente a ti, te dir\u00eda que tener muchas ideas grandes no es un defecto: es se\u00f1al de que ves m\u00e1s lejos de lo habitual.\n\nEl bloqueo aparece cuando intentas construir todo el edificio de golpe en tu mente. Para bajar una idea a tierra sin apagar la ilusi\u00f3n, elige hoy una sola pieza peque\u00f1a que puedas ver funcionando en quince minutos. Cuando ves algo real en marcha, la claridad vuelve sola.\n\n\u00bfCu\u00e1l de esas ideas que tienes ahora mismo te emociona m\u00e1s para que demos juntos ese primer paso?";
    }
    if(wikiTxt&&premises.length)return `${s1(wikiTxt)}\n\nMir\u00e1ndolo desde lo esencial: ${s1(premises[0])} Lo importante es c\u00f3mo lo aplicas ahora a lo que est\u00e1s construyendo.`;
    if(wikiTxt)return wikiTxt;
    if(premises.length>=2)return `Al unir dos hilos de fondo: ${s1(premises[0])} Y al mismo tiempo, ${s1(premises[1]).toLowerCase()}\n\nEn otras palabras, la clave est\u00e1 en mantener el equilibrio entre la visi\u00f3n global y el paso concreto que das hoy.`;
    if(premises.length===1)return premises[0];
    if(tone==="direct")return `Vamos directo al grano con "${q}": dime exactamente qu\u00e9 resultado esperas ver en pantalla y lo ajustamos paso a paso.`;
    return `Te escucho con atenci\u00f3n. Sobre "${q}", cu\u00e9ntame qu\u00e9 es lo que m\u00e1s te importa resolver o crear ahora mismo y lo construimos juntos.`;
  }
  async function think(raw){
    const q=raw.trim();if(!q)return;
    if(/^\/d$/i.test(q)){if(window.DOCTOR_TELEMETRY)window.DOCTOR_TELEMETRY.toggle();return;}
    addMsg("u",q);const low=q.toLowerCase();const tone=detectTone(low);
    const lg=window.__DP_GET_LANG?window.__DP_GET_LANG():"es";
    const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
    const axs=(st.brain&&Array.isArray(st.brain.axioms))?st.brain.axioms:new Array();
    const att=window.__DP_LAST_ATT;
    if(att&&att.fresh){
      att.fresh=false;const ans=att.text&&att.text.trim().length>15?`He le\u00eddo "${att.name}" con calma:\n\n${att.text.slice(0,850)}\n\n\u00bfQu\u00e9 parte quieres que trabajemos juntos?`:`Ya tengo "${att.name}" cargado aqu\u00ed contigo. Dime qu\u00e9 quieres que hagamos a partir de este archivo.`;
      addMsg("a",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);return;
    }
    if(tone==="creative"){
      const code="<!DOCTYPE html>\n<html lang=\"es\">\n<head><meta charset=\"UTF-8\"><title>Proyecto AN/01</title>\n<style>body{background:#020617;color:#e0f2fe;font-family:system-ui;max-width:740px;margin:40px auto;padding:24px}input,button{padding:10px;background:#000;border:1px solid #38bdf8;color:#fff}</style></head>\n<body><h2>Proyecto Creado</h2><input id=\"in\" placeholder=\"Escribe aqu\u00ed...\"><button onclick=\"document.getElementById(\x27out\x27).textContent=document.getElementById(\x27in\x27).value\">Probar</button><p id=\"out\"></p></body>\n</html>";
      addMsg("a","Aqu\u00ed tienes una base limpia lista para descargar o ampliar:\n\n"+code,{name:"proyecto_an01.html",code});if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak("He preparado el proyecto listo para descargar.");return;
    }
    let wikiTxt="";
    const topic=q.replace(/^(que es|qu\u00e9 es|explica|expl\u00edcame|dime|hablame de|h\u00e1blame de|quien es|qui\u00e9n es|what is|explain)\s+/i,"").replace(/[\u00bf?\u00a1!]/g,"").trim();
    if(topic.length>=4&&topic.split(/\s+/).length<=4){
      try{const wr=await fetch(`https://${lg}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`);if(wr.ok){const wd=await wr.json();if(wd&&wd.extract&&wd.extract.length>45)wikiTxt=wd.extract;}}catch{}
    }
    const ans=resonate(q,tone,topPremises(axs,q,2),wikiTxt);
    addMsg("a",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
  }
  window.addEventListener("keydown",(e)=>{const i=gInp();if(i&&e.target===i&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}},true);
  window.addEventListener("click",(e)=>{const b=e.target&&e.target.closest("button");if(b&&((b.textContent||"").trim()==="\u2191"||b.type==="submit")){const i=gInp();if(i&&(i.value||"").trim()){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}}},true);
})();