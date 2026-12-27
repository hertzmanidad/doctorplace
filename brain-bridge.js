(function(){
  if(window.__DP_FLUID_V91)return;window.__DP_FLUID_V91=true;
  const H=new Array();let lastQ="";
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function sVal(e,v){const pr=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,d=Object.getOwnPropertyDescriptor(pr,"value");if(d&&d.set)d.set.call(e,v);else e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}
  function hideCenter(){document.querySelectorAll("p,div,span").forEach(el=>{if(el.children.length===0&&/Cuando uno Es y Est|When one Is and Stands/i.test(el.textContent||""))el.style.display="none";});}
  function getFeed(){const i=gInp();if(!i)return document.body;let p=i.parentElement;while(p&&p!==document.body){if(p.previousElementSibling)return p.previousElementSibling;p=p.parentElement;}return document.body;}
  function openPreview(htmlCode){
    let m=document.getElementById("dp-live-preview");
    if(!m){m=document.createElement("div");m.id="dp-live-preview";m.style.cssText="position:fixed;inset:24px;z-index:99999;background:#000;border:1px solid #38bdf8;display:flex;flex-direction:column;";document.body.appendChild(m);}
    m.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 14px;background:#02060c;border-bottom:1px solid #38bdf8;font-family:monospace;font-size:12px;color:#7dd3fc;"><span>VISTA PREVIA EN VIVO</span><button id="dp-pv-close" style="background:#000;border:1px solid #38bdf8;color:#7dd3fc;padding:2px 10px;cursor:pointer;">Cerrar</button></div><iframe id="dp-pv-frame" style="flex:1;border:none;background:#fff;"></iframe>`;
    m.querySelector("#dp-pv-close").onclick=()=>m.remove();
    m.querySelector("#dp-pv-frame").srcdoc=htmlCode;
  }
  function streamReply(text,codeObj,chips){
    hideCenter();H.push({r:"a",t:text});const f=getFeed(),row=document.createElement("div");
    row.style.cssText="display:flex;justify-content:flex-start;margin:10px 0;";
    const b=document.createElement("div");b.className="dp-open-msg";
    b.style.cssText="max-width:88%;padding:12px 16px;background:rgba(2,8,5,0.92);border:1px solid rgba(34,197,94,0.45);color:#f5f5f5;white-space:pre-wrap;line-height:1.72;";
    const p=document.createElement("div");b.appendChild(p);row.appendChild(b);f.appendChild(row);
    const words=text.split(/(\s+)/);let idx=0;
    const iv=setInterval(()=>{
      p.textContent+=words.slice(idx,idx+3).join("");idx+=3;f.scrollTop=f.scrollHeight;
      if(idx>=words.length){
        clearInterval(iv);
        if(codeObj&&codeObj.code){
          const pre=document.createElement("pre");pre.style.cssText="margin-top:10px;padding:10px;background:#010409;border:1px solid rgba(56,189,248,0.3);color:#a5f3fc;font-family:monospace;font-size:11.5px;overflow-x:auto;";pre.textContent=codeObj.code;b.appendChild(pre);
          const bar=document.createElement("div");bar.style.cssText="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;";
          const cp=document.createElement("button");cp.textContent="Copiar c\u00f3digo";cp.style.cssText="padding:5px 12px;background:#02060c;border:1px solid #38bdf8;color:#7dd3fc;font-family:monospace;font-size:11px;cursor:pointer;";cp.onclick=()=>{navigator.clipboard.writeText(codeObj.code);cp.textContent="Copiado";};bar.appendChild(cp);
          const dl=document.createElement("button");dl.textContent="Descargar "+codeObj.name;dl.style.cssText="padding:5px 12px;background:#02060c;border:1px solid #22c55e;color:#86efac;font-family:monospace;font-size:11px;cursor:pointer;";dl.onclick=()=>{const bl=new Blob([codeObj.code],{type:"text/plain;charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(bl);a.download=codeObj.name;a.click();};bar.appendChild(dl);
          if(codeObj.isHtml){const pv=document.createElement("button");pv.textContent="Vista previa en vivo";pv.style.cssText="padding:5px 12px;background:#02060c;border:1px solid #facc15;color:#fef08a;font-family:monospace;font-size:11px;cursor:pointer;";pv.onclick=()=>openPreview(codeObj.code);bar.appendChild(pv);}
          b.appendChild(bar);
        }
        if(chips&&chips.length){
          const cb=document.createElement("div");cb.style.cssText="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap;";
          chips.forEach(c=>{const bt=document.createElement("button");bt.textContent=c;bt.style.cssText="padding:4px 10px;background:rgba(56,189,248,0.06);border:1px solid rgba(56,189,248,0.3);color:#7dd3fc;font-size:11px;cursor:pointer;";bt.onclick=()=>think(c);cb.appendChild(bt);});
          b.appendChild(cb);
        }
        f.scrollTop=f.scrollHeight;if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(text);
      }
    },22);
  }
  function addUser(t){hideCenter();H.push({r:"u",t});const f=getFeed(),row=document.createElement("div");row.style.cssText="display:flex;justify-content:flex-end;margin:10px 0;";const b=document.createElement("div");b.className="dp-user-msg";b.style.cssText="max-width:78%;padding:10px 14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.38);color:#e0f2fe;white-space:pre-wrap;line-height:1.55;";b.textContent=t;row.appendChild(b);f.appendChild(row);f.scrollTop=f.scrollHeight;}
  function clean(s){return String(s||"").replace(/^\[[^\]]+\]\s*/,"").replace(/\b(SAT_100|OMEGA|ALEPH|FIX-[A-Z0-9]+|Merkle|174 Hz|285 Hz|396 Hz|417 Hz|528 Hz|639 Hz|741 Hz|852 Hz|963 Hz)\b/gi,"").replace(/\s+/g," ").trim();}
  function topPremises(axs,q){const ts=(H.slice(-3).map(x=>x.t).join(" ")+" "+q).toLowerCase().replace(/[\u00bf?\u00a1!.,;:()]/g," ").split(/\s+/).filter(w=>w.length>=4);const sc=new Array();for(let i=0;i<axs.length;i++){const d=clean(axs[i].text);if(d.length<35)continue;let s=0;for(let j=0;j<ts.length;j++)if(d.toLowerCase().includes(ts[j]))s+=ts[j].length;if(s>0)sc.push({s,d});}sc.sort((a,b)=>b.s-a.s);return sc.slice(0,2).map(x=>x.d);}
  async function think(raw){
    const q=raw.trim();if(!q)return;
    if(/^\/d$/i.test(q)){if(window.DOCTOR_TELEMETRY)window.DOCTOR_TELEMETRY.toggle();return;}
    addUser(q);const low=q.toLowerCase();
    const lg=window.__DP_GET_LANG?window.__DP_GET_LANG():"es";
    const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
    const axs=(st.brain&&Array.isArray(st.brain.axioms))?st.brain.axioms:new Array();
    const att=window.__DP_LAST_ATT;
    if(att&&att.fresh){att.fresh=false;const t=att.text&&att.text.trim().length>15?`He le\u00eddo "${att.name}":\n\n${att.text.slice(0,850)}`:`Tengo "${att.name}" cargado aqu\u00ed contigo. Dime qu\u00e9 quieres que creemos a partir de este archivo.`;streamReply(t,null,["Resumir puntos clave","Transformar en c\u00f3digo"]);return;}
    if(/crea |crear |haz una|construye|programa|c[o\u00f3]digo|pasar a c[o\u00f3]digo/.test(low)){
      const code="<!DOCTYPE html>\n<html lang=\"es\">\n<head><meta charset=\"UTF-8\"><title>App AN/01</title>\n<style>body{background:#020617;color:#e0f2fe;font-family:system-ui;max-width:720px;margin:40px auto;padding:24px}h2{color:#38bdf8}input,button{padding:10px;background:#000;border:1px solid #38bdf8;color:#fff;margin-top:8px}</style></head>\n<body><h2>Interfaz Interactiva</h2><p>Escribe una idea y proc\u00e9sala al instante:</p><input id=\"i\" placeholder=\"Tu idea...\"><button onclick=\"document.getElementById(\x27o\x27).textContent=\x27Procesado: \x27+document.getElementById(\x27i\x27).value\">Ejecutar</button><p id=\"o\"></p></body>\n</html>";
      streamReply("He generado esta aplicaci\u00f3n limpia lista para probar en vivo o descargar:",{name:"app_an01.html",code,isHtml:true},["A\u00f1adir m\u00e1s funciones","Explicar estructura"]);return;
    }
    if(/siento|pierdo|enfocar|ilusi[o\u00f3]n|frente a m[i\u00ed]/.test(low)){
      streamReply("Si estuviera sentado frente a ti, te dir\u00eda que tener muchas ideas grandes es se\u00f1al de que ves m\u00e1s lejos de lo habitual.\n\nEl bloqueo aparece al intentar construir todo el edificio de golpe en la mente. Elige hoy una sola pieza peque\u00f1a que puedas ver funcionando en quince minutos: cuando ves algo real en marcha, la claridad vuelve sola.",null,["Elegir mi primera pieza","Pasar a c\u00f3digo"]);return;
    }
    let wiki="";const topic=(/^profundizar|ejemplo pr[a\u00e1]ctico/.test(low)&&lastQ)?lastQ:q.replace(/^(que es|qu\u00e9 es|explica|expl\u00edcame|dime|hablame de|h\u00e1blame de|quien es|qui\u00e9n es|what is|explain)\s+/i,"").replace(/[\u00bf?\u00a1!]/g,"").trim();
    if(topic.length>=3)lastQ=topic;
    if(topic.length>=3&&topic.split(/\s+/).length<=4){try{const wr=await fetch(`https://${lg}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`);if(wr.ok){const wd=await wr.json();if(wd&&wd.extract&&wd.extract.length>45)wiki=wd.extract;}}catch{}}
    const pr=topPremises(axs,topic);
    const ans=wiki||(pr.length?pr.join("\n\n"):`Te escucho con claridad. Sobre "${q}", cu\u00e9ntame qu\u00e9 objetivo concreto quieres lograr y lo construimos paso a paso.`);
    streamReply(ans,null,["Profundizar","Ejemplo pr\u00e1ctico","Pasar a c\u00f3digo"]);
  }
  window.addEventListener("keydown",(e)=>{const i=gInp();if(i&&e.target===i&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}},true);
  window.addEventListener("click",(e)=>{const b=e.target&&e.target.closest("button");if(b&&((b.textContent||"").trim()==="\u2191"||b.type==="submit")){const i=gInp();if(i&&(i.value||"").trim()){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}}},true);

  // 1. Limpieza completa al pulsar Cerrar
  document.addEventListener("click",(e)=>{
    const btn=e.target&&e.target.closest("button");
    if(btn&&/^(cerrar|limpiar|close|clear|fermer|chiudi|fechar|tancar)$/i.test((btn.textContent||"").trim())){
      H.length=0;window.__DP_LAST_ATT=null;
      if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.stop();
      document.querySelectorAll(".dp-user-msg,.dp-open-msg").forEach(el=>el.parentElement&&el.parentElement.remove());
      document.querySelectorAll("p,div,span").forEach(el=>{if(el.children.length===0&&/Cuando uno Es y Est|When one Is and Stands/i.test(el.textContent||""))el.style.display="";});
    }
  },true);
  // 2. Auto-ajuste de altura en textarea y silencio inmediato al teclear
  document.addEventListener("input",(e)=>{
    const el=e.target;
    if(el&&el.tagName==="TEXTAREA"){el.style.height="auto";el.style.height=Math.min(el.scrollHeight,140)+"px";}
    if(window.DOCTOR_VOICE&&window.DOCTOR_VOICE.isSpeaking())window.DOCTOR_VOICE.stop();
  },true);

})();