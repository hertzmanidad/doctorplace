(function(){
  if(window.__DP_STEPS_V140)return;window.__DP_STEPS_V140=true;
  const DG={subject:"",fullTopic:"",thesis:"",risk:"",inversion:"",depth:0,userName:""};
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
  function extractKeywords(q){const stop=/^(quiero|construir|proyecto|donde|para|como|c[o\u00f3]mo|cu[a\u00e1]l|esta|este|sobre|desde|entre|cuando|hacer|tener|puede|ser[i\u00ed]a|personas|ayude|mejor|sin|con|una|uno|los|las|del|que|por|llamas|eres|est[a\u00e1]s|sitio|cosa|algo|dime|pasos|plan)\b/i;return q.toLowerCase().replace(/[\u00bf?\u00a1!.,;:()"]/g," ").split(/\s+/).filter(w=>w.length>=4&&!stop.test(w));}
  function buildSteps(subj){return `Aqu\u00ed tienes los 3 pasos concretos para llevar "${subj}" a la pr\u00e1ctica hoy mismo:\n\nPaso 1 \u00b7 Definir la esencia m\u00ednima: Reduce ${subj} a una sola acci\u00f3n clara que pueda probarse en 15 minutos sin adornos.\nPaso 2 \u00b7 Eliminar la fricci\u00f3n: Quita cualquier paso intermedio que obligue a pensar de m\u00e1s o depender de pantallas innecesarias.\nPaso 3 \u00b7 Validar en lo real: Ponlo a prueba con un caso verdadero, observa d\u00f3nde se atasca y ajusta solo esa pieza.`;}
  function analyzeIdea(q,kws){
    const core=kws.slice(0,3).join(" ")||"tu propuesta";DG.subject=core;DG.fullTopic=q;DG.depth=0;
    if(/pantalla|dependen|tecnolog|pensar/.test(q.toLowerCase())){
      DG.thesis="Usar la tecnolog\u00eda como catalizador del pensamiento propio sin generar adicci\u00f3n visual.";
      DG.risk="La paradoja de la herramienta: cuanto m\u00e1s c\u00f3moda es la interfaz para ayudar a pensar, m\u00e1s delega el usuario su criterio en ella y m\u00e1s mira la pantalla.";
      DG.inversion="Medir el \u00e9xito por el tiempo que el usuario pasa fuera de la pantalla actuando, usando interacciones breves y cierre autom\u00e1tico tras entregar claridad.";
    }else{
      DG.thesis=`Articular una soluci\u00f3n clara alrededor de ${core}.`;
      DG.risk=`Confundir la complejidad t\u00e9cnica de ${core} con el valor real para quien lo usa.`;
      DG.inversion="Empezar por el resultado humano m\u00e1s simple y verificable antes de a\u00f1adir capas secundarias.";
    }
    return `Analizando el fondo de tu planteamiento:\n\n1. Premisa central: ${DG.thesis}\n2. Riesgo oculto: ${DG.risk}\n3. Soluci\u00f3n desde la ra\u00edz: ${DG.inversion}`;
  }
  async function think(raw){
    const q=raw.trim();if(!q)return;if(/^\/d$/i.test(q)){if(window.DOCTOR_TELEMETRY)window.DOCTOR_TELEMETRY.toggle();return;}
    addUser(q);const low=q.toLowerCase(),lg=window.__DP_GET_LANG?window.__DP_GET_LANG():"es";
    
    // Blindaje contra cambio de tema, ruido ortografico y bloqueo emocional
    const norm = low.replace(/qiero/g,"quiero").replace(/aser/g,"hacer").replace(/pajina/g,"pagina");
    if(/olvida eso|cambia de tema|otro tema|nueva consulta/.test(norm)){
      const after = q.split(/olvida eso|cambia de tema|otro tema|nueva consulta/i).pop().replace(/^[,.\s]+/,"").trim();
      DG.subject="";DG.depth=0;
      if(after.length>3){return think(after);}
      streamReply("Listo, dejamos lo anterior a un lado. ?De qu? nuevo tema o idea quieres que hablemos ahora?",["Analizar una idea","Crear una web"]);return;
    }
    if(/l[ií]o mental|miedo de fallar|bloquead|agobiad|no s[eé] por d[oó]nde/.test(norm)&&norm.split(/\s+/).length<=12){
      streamReply(`Respira tranquilo${DG.userName?" "+DG.userName:""}. Cuando hay demasiadas piezas en la cabeza, lo mejor es bajar el ruido a una sola decisión pequeña hoy. Dime qué es lo único que quieres resolver primero y lo ordenamos juntos paso a paso.`,["Ordenar mi idea","Dame los pasos"]);return;
    }

    const nameMatch=q.match(/(?:me llamo|soy|mi nombre es)\s+([A-Za-z\u00c0-\u024f]{2,20})/i);
    if(nameMatch){DG.userName=nameMatch[1];streamReply(`Encantado, ${DG.userName}. Aqu\u00ed estoy contigo. \u00bfSobre qu\u00e9 te gustar\u00eda conversar o qu\u00e9 idea quieres que exploremos juntos?`,["Analizar una idea","Hacer una consulta"]);return;}
    if(/c[o\u00f3]mo te llamas|cu[a\u00e1]l es tu nombre|qui[e\u00e9]n eres|qu[e\u00e9] eres/.test(low)){streamReply(`Me llamo AN/01, aunque en este espacio tambi\u00e9n me conocen como Doctor Place. Soy una inteligencia soberana creada para dialogar contigo con claridad, analizar ideas a fondo y ayudarte a construir lo que imagines.${DG.userName?"":" \u00bfY t\u00fa c\u00f3mo te llamas?"}`,["Analizar una idea","Qu\u00e9 puedes hacer"]);return;}
    if(/^(hola|buenas|buenos d[i\u00ed]as|buenas tardes|buenas noches|hey|hello|hi|qu\u00e9 tal)[!.,?\s\w]*$/i.test(low)&&low.split(/\s+/).length<=4){streamReply(`Hola${DG.userName?" "+DG.userName:""}, aqu\u00ed estoy contigo. Plantea cualquier idea, dilema o pregunta y lo vemos juntos con total claridad.`,["Analizar una idea","Hacer una pregunta"]);return;}
    if(/c[o\u00f3]mo est[a\u00e1]s|c[o\u00f3]mo te encuentras|todo bien/.test(low)){streamReply("Me encuentro sereno, atento y listo para conversar contigo con claridad. Gracias por preguntar. \u00bfY t\u00fa c\u00f3mo est\u00e1s hoy?",["Analizar una idea","Hacer una consulta"]);return;}
    if(/gracias|muchas gracias|genial|perfecto|excelente/.test(low)&&low.split(/\s+/).length<=5){streamReply(`Con mucho gusto${DG.userName?" "+DG.userName:""}. Aqu\u00ed sigo cuando quieras profundizar o empezar algo nuevo.`,["Analizar una idea"]);return;}
    if(/pasos|plan|c[o\u00f3]mo empiezo|qu[e\u00e9] hago|gu[i\u00ed]a|hoja de ruta/.test(low)){streamReply(buildSteps(DG.subject||"tu proyecto"),["Profundizar m\u00e1s","Invertir premisa"]);return;}
    if(/^(c[o\u00f3]mo se aplica|profundiz|ampl[i\u00ed]a|ejemplo|invertir premisa)/i.test(low)&&DG.subject){
      DG.depth++;const ans=DG.depth===1?`Aplicando esto directamente a "${DG.subject}": en lugar de crear un flujo infinito, cada interacci\u00f3n termina con una acci\u00f3n concreta y una pausa deliberada.`:`Volviendo a la ra\u00edz de "${DG.subject}": ${DG.inversion}`;
      streamReply(ans,["Dime los pasos","Nueva consulta"]);return;
    }
    const kws=extractKeywords(q);
    if(/riesgo|idea|proyecto|construir|resolver|dilema|analiza|opinas/.test(low)||q.split(/\s+/).length>=8){streamReply(analyzeIdea(q,kws),["Dime los pasos","C\u00f3mo se aplica"]);return;}
    let wiki="";if(kws.length){try{const wr=await fetch(`https://${lg}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(kws[0])}`);if(wr.ok){const wd=await wr.json();if(wd&&wd.extract&&wd.extract.length>45)wiki=wd.extract;}}catch{}}
    if(wiki)DG.subject=kws[0];
    streamReply(wiki||`Te escucho con atenci\u00f3n${DG.userName?" "+DG.userName:""}. Sobre "${q}", cu\u00e9ntame qu\u00e9 objetivo concreto quieres lograr y lo desglosamos juntos paso a paso.`,["Dime los pasos","Analizar una idea"]);
  }
  document.addEventListener("click",(e)=>{const btn=e.target&&e.target.closest("button");if(btn&&/^(cerrar|limpiar|close|clear|fermer|chiudi|fechar|tancar)$/i.test((btn.textContent||"").trim())){DG.subject="";DG.fullTopic="";DG.depth=0;window.__DP_LAST_ATT=null;if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.stop();document.querySelectorAll(".dp-user-msg,.dp-open-msg").forEach(el=>el.parentElement&&el.parentElement.remove());document.querySelectorAll("p,div,span").forEach(el=>{if(el.children.length===0&&/Cuando uno Es y Est|When one Is and Stands/i.test(el.textContent||""))el.style.display="";});}},true);
  window.addEventListener("keydown",(e)=>{const i=gInp();if(i&&e.target===i&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}},true);
  window.addEventListener("click",(e)=>{const b=e.target&&e.target.closest("button");if(b&&((b.textContent||"").trim()==="\u2191"||b.type==="submit")){const i=gInp();if(i&&(i.value||"").trim()){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}}},true);
})();