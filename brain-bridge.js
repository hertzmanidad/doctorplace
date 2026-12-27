(function(){
  if(window.__DP_REASON_V70)return;window.__DP_REASON_V70=true;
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
  function clean(s){return String(s||"").replace(/^\[[^\]]+\]\s*/,"").replace(/\b(SAT_100|OMEGA|ALEPH|FIX-[A-Z0-9]+|Merkle|174 Hz|285 Hz|396 Hz|417 Hz|528 Hz|639 Hz|741 Hz|852 Hz|963 Hz)\b/gi,"").replace(/\s+/g," ").trim();}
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
    const out=new Array();const seen=new Set();
    for(let i=0;i<scored.length&&out.length<k;i++){const key=scored[i].d.slice(0,40);if(!seen.has(key)){seen.add(key);out.push(scored[i].d);}}
    return out;
  }
  function deduce(q,premises,wikiTxt){
    const firstSent=(s)=>String(s||"").split(/(?<=[.!?])\s+/)[0]||"";
    if(wikiTxt&&premises.length){
      return `${firstSent(wikiTxt)}\n\nRelacionando esto con lo que he ido destilando: ${firstSent(premises[0])} En s\u00edntesis, ambos planos apuntan a que comprender la estructura interna permite actuar con mucha m\u00e1s precisi\u00f3n.`;
    }
    if(wikiTxt)return wikiTxt;
    if(premises.length>=2){
      return `Al cruzar dos ideas de mi propia experiencia:\n\u2022 Por un lado, ${firstSent(premises[0]).toLowerCase()}\n\u2022 Por otro, ${firstSent(premises[1]).toLowerCase()}\n\nDe ah\u00ed deduzco que la respuesta a "${q}" pasa por integrar ambos principios en lugar de verlos por separado.`;
    }
    if(premises.length===1)return premises[0];
    const concepts=q.replace(/[\u00bf?\u00a1!.,;:]/g," ").split(/\s+/).filter(w=>w.length>=4);
    const focus=concepts.length?concepts.join(", "):q;
    return `Razonando sobre "${focus}": todo fen\u00f3meno cobra sentido cuando observamos primero su causa y despu\u00e9s su efecto pr\u00e1ctico. Si me das una premisa concreta o un caso real sobre ${focus}, extraemos juntos la conclusi\u00f3n paso a paso.`;
  }
  async function think(raw){
    const q=raw.trim();if(!q)return;
    if(/^\/d$/i.test(q)){if(window.DOCTOR_TELEMETRY)window.DOCTOR_TELEMETRY.toggle();return;}
    addMsg("u",q);const low=q.toLowerCase();
    const lg=window.__DP_GET_LANG?window.__DP_GET_LANG():"es";
    const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
    const axs=(st.brain&&Array.isArray(st.brain.axioms))?st.brain.axioms:new Array();
    const att=window.__DP_LAST_ATT;
    if(att&&att.fresh){
      att.fresh=false;const ans=att.text&&att.text.trim().length>15?`He analizado "${att.name}":\n\n${att.text.slice(0,850)}\n\n\u00bfQu\u00e9 conclusi\u00f3n o desarrollo quieres que saquemos de aqu\u00ed?`:`Tengo "${att.name}" cargado en sesi\u00f3n. Dime qu\u00e9 quieres deducir o crear a partir de este archivo.`;
      addMsg("a",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);return;
    }
    if(/crea |crear |haz una|construye|programa|escribe un c[o\u00f3]digo|dame el c[o\u00f3]digo/.test(low)){
      const code="<!DOCTYPE html>\n<html lang=\"es\">\n<head><meta charset=\"UTF-8\"><title>Proyecto AN/01</title>\n<style>body{background:#020617;color:#e0f2fe;font-family:system-ui;max-width:740px;margin:40px auto;padding:24px}input,button{padding:10px;background:#000;border:1px solid #38bdf8;color:#fff}</style></head>\n<body><h2>Proyecto Creado</h2><input id=\"in\" placeholder=\"Escribe aqu\u00ed...\"><button onclick=\"document.getElementById(\x27out\x27).textContent=document.getElementById(\x27in\x27).value\">Probar</button><p id=\"out\"></p></body>\n</html>";
      addMsg("a","He construido esta base funcional lista para descargar o ampliar:\n\n"+code,{name:"proyecto_an01.html",code});if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak("He construido el archivo listo para descargar.");return;
    }
    let wikiTxt="";
    const topic=q.replace(/^(que es|qu\u00e9 es|explica|expl\u00edcame|dime|hablame de|h\u00e1blame de|quien es|qui\u00e9n es|por que|por qu\u00e9|como funciona|c\u00f3mo funciona|what is|explain)\s+/i,"").replace(/[\u00bf?\u00a1!]/g,"").trim();
    if(topic.length>=4&&topic.split(/\s+/).length<=4){
      try{const wr=await fetch(`https://${lg}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`);if(wr.ok){const wd=await wr.json();if(wd&&wd.extract&&wd.extract.length>45)wikiTxt=wd.extract;}}catch{}
    }
    const premises=topPremises(axs,q,2);
    const ans=deduce(q,premises,wikiTxt);
    addMsg("a",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
  }
  window.addEventListener("keydown",(e)=>{const i=gInp();if(i&&e.target===i&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}},true);
  window.addEventListener("click",(e)=>{const b=e.target&&e.target.closest("button");if(b&&((b.textContent||"").trim()==="\u2191"||b.type==="submit")){const i=gInp();if(i&&(i.value||"").trim()){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}}},true);
})();