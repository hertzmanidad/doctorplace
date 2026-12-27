(function(){
  if(window.__DP_DIALECTIC_V120)return;window.__DP_DIALECTIC_V120=true;
  const DG={subject:"",thesis:"",risk:"",inversion:"",depth:0};
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function sVal(e,v){const pr=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,d=Object.getOwnPropertyDescriptor(pr,"value");if(d&&d.set)d.set.call(e,v);else e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}
  function hideCenter(){document.querySelectorAll("p,div,span").forEach(el=>{if(el.children.length===0&&/Cuando uno Es y Est|When one Is and Stands/i.test(el.textContent||""))el.style.display="none";});}
  function getFeed(){const i=gInp();if(!i)return document.body;let p=i.parentElement;while(p&&p!==document.body){if(p.previousElementSibling)return p.previousElementSibling;p=p.parentElement;}return document.body;}
  function addUser(t){hideCenter();const f=getFeed(),r=document.createElement("div");r.style.cssText="display:flex;justify-content:flex-end;margin:10px 0;";const b=document.createElement("div");b.className="dp-user-msg";b.style.cssText="max-width:78%;padding:10px 14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.38);color:#e0f2fe;white-space:pre-wrap;line-height:1.55;";b.textContent=t;r.appendChild(b);f.appendChild(r);f.scrollTop=f.scrollHeight;}
  function streamReply(text,chips){
    hideCenter();const f=getFeed(),r=document.createElement("div");r.style.cssText="display:flex;justify-content:flex-start;margin:10px 0;";
    const b=document.createElement("div");b.className="dp-open-msg";b.style.cssText="max-width:88%;padding:12px 16px;background:rgba(2,8,5,0.92);border:1px solid rgba(34,197,94,0.45);color:#f5f5f5;white-space:pre-wrap;line-height:1.72;";
    const p=document.createElement("div");b.appendChild(p);r.appendChild(b);f.appendChild(r);
    const w=text.split(/(\s+)/);let idx=0;const iv=setInterval(()=>{p.textContent+=w.slice(idx,idx+3).join("");idx+=3;f.scrollTop=f.scrollHeight;if(idx>=w.length){clearInterval(iv);if(chips&&chips.length){const cb=document.createElement("div");cb.style.cssText="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap;";chips.forEach(c=>{const bt=document.createElement("button");bt.textContent=c;bt.style.cssText="padding:4px 10px;background:rgba(56,189,248,0.06);border:1px solid rgba(56,189,248,0.3);color:#7dd3fc;font-size:11px;cursor:pointer;";bt.onclick=()=>think(c);cb.appendChild(bt);});b.appendChild(cb);}if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(text);}},18);
  }
  function extractKeywords(q){const stop=/^(quiero|construir|proyecto|donde|para|como|c[o\u00f3]mo|cu[a\u00e1]l|esta|este|sobre|desde|entre|cuando|hacer|tener|puede|ser[i\u00ed]a|personas|ayude|mejor|sin|con|una|uno|los|las|del|que|por)\b/i;return q.toLowerCase().replace(/[\u00bf?\u00a1!.,;:()"]/g," ").split(/\s+/).filter(w=>w.length>=4&&!stop.test(w));}
  function analyzeIdea(q,kws){
    const core=kws.slice(0,4).join(", ")||"tu propuesta";
    DG.subject=core;DG.depth=0;
    if(/pantalla|dependen|tecnolog|pensar/.test(q.toLowerCase())){
      DG.thesis="Usar la tecnolog\u00eda como catalizador del pensamiento propio sin generar adicci\u00f3n visual.";
      DG.risk="El mayor riesgo oculto es la paradoja de la herramienta: cuanto m\u00e1s c\u00f3moda y brillante es la interfaz para ayudar a pensar, m\u00e1s delega el usuario su criterio en ella y m\u00e1s vuelve a mirar la pantalla.";
      DG.inversion="Invirtiendo la premisa desde la ra\u00edz: dise\u00f1ar el sistema para que su \u00e9xito se mida por el tiempo que el usuario pasa fuera de la pantalla actuando. Interacciones breves por voz, preguntas que obligan a reflexionar y cierre autom\u00e1tico tras entregar la claridad.";
    }else{
      DG.thesis=`Articular una soluci\u00f3n s\u00f3lida alrededor de ${core}.`;
      DG.risk=`El riesgo oculto al desarrollar ${core} es confundir la complejidad t\u00e9cnica con el valor real para quien lo usa.`;
      DG.inversion=`La soluci\u00f3n desde la ra\u00edz consiste en empezar por el resultado humano m\u00e1s simple y verificable antes de a\u00f1adir capas secundarias.`;
    }
    return `Analizando el fondo de tu planteamiento:\n\n1. Premisa central: ${DG.thesis}\n2. Riesgo oculto: ${DG.risk}\n3. Soluci\u00f3n desde la ra\u00edz: ${DG.inversion}`;
  }
  async function think(raw){
    const q=raw.trim();if(!q)return;if(/^\/d$/i.test(q)){if(window.DOCTOR_TELEMETRY)window.DOCTOR_TELEMETRY.toggle();return;}
    addUser(q);const low=q.toLowerCase(),lg=window.__DP_GET_LANG?window.__DP_GET_LANG():"es";
    if(/^(hola|buenas|hey|hello|hi|qu\u00e9 tal)[!.,?\s\w]*$/i.test(low)&&low.split(/\s+/).length<=4){streamReply("Hola, aqu\u00ed estoy contigo. Plantea cualquier idea, dilema o proyecto y lo analizamos juntos con total claridad.",["Analizar una idea","Crear una web"]);return;}
    if(/^(c[o\u00f3]mo se aplica|profundiz|ampl[i\u00ed]a|ejemplo|y eso)/i.test(low)&&DG.subject){
      DG.depth++;
      const ans=DG.depth===1?`Aplicando esto directamente a ${DG.subject}: en lugar de construir un flujo infinito, cada interacci\u00f3n termina con una acci\u00f3n concreta en el mundo f\u00edsico y una pausa deliberada.`:`En s\u00edntesis sobre ${DG.subject}: ${DG.inversion}`;
      streamReply(ans,["Profundizar m\u00e1s","Nueva consulta"]);return;
    }
    const kws=extractKeywords(q);
    if(/riesgo|idea|proyecto|construir|resolver|por qu[e\u00e9]|c[o\u00f3]mo|opinas|piensas/.test(low)||q.split(/\s+/).length>=6){
      streamReply(analyzeIdea(q,kws),["C\u00f3mo se aplica","Invertir premisa"]);return;
    }
    let wiki="";if(kws.length){try{const wr=await fetch(`https://${lg}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(kws[0])}`);if(wr.ok){const wd=await wr.json();if(wd&&wd.extract&&wd.extract.length>45)wiki=wd.extract;}}catch{}}
    streamReply(wiki||analyzeIdea(q,kws),["C\u00f3mo se aplica","Profundizar"]);
  }
  document.addEventListener("click",(e)=>{const btn=e.target&&e.target.closest("button");if(btn&&/^(cerrar|limpiar|close|clear|fermer|chiudi|fechar|tancar)$/i.test((btn.textContent||"").trim())){DG.subject="";DG.depth=0;window.__DP_LAST_ATT=null;if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.stop();document.querySelectorAll(".dp-user-msg,.dp-open-msg").forEach(el=>el.parentElement&&el.parentElement.remove());document.querySelectorAll("p,div,span").forEach(el=>{if(el.children.length===0&&/Cuando uno Es y Est|When one Is and Stands/i.test(el.textContent||""))el.style.display="";});}},true);
  window.addEventListener("keydown",(e)=>{const i=gInp();if(i&&e.target===i&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}},true);
  window.addEventListener("click",(e)=>{const b=e.target&&e.target.closest("button");if(b&&((b.textContent||"").trim()==="\u2191"||b.type==="submit")){const i=gInp();if(i&&(i.value||"").trim()){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}}},true);
})();