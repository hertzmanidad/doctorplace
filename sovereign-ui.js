(function(){
  if(window.__DP_VOICE_V15)return;window.__DP_VOICE_V15=true;
  let spk=false,lst=false,want=false,handsFree=false,rec=null,unl=false,fin="",tmr=null,raf=null;
  const M=/alvaro|\u00e1lvaro|jorge|carlos|pablo|diego|raul|ra\u00fal|tomas|tom\u00e1s|enrique|male|man|guy|andrew|brian|daniel|david|mark|matthew|henri|remy|r\u00e9my|stefan|florian|luca|matteo|yunxi|kento/i;
  const F=/elvira|helena|laura|monica|m\u00f3nica|sabina|paloma|zira|hazel|susan|jenny|aria|sonia|denise|vivienne|katja|elsa|female|woman/i;
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function wave(){
    let h=document.getElementById("dp-wave-hud");
    if(!h){h=document.createElement("div");h.id="dp-wave-hud";h.style.cssText="position:fixed;bottom:84px;left:50%;transform:translateX(-50%);z-index:85;display:none;align-items:center;gap:10px;background:#000;border:1px solid #00BFFF;padding:6px 14px;";h.innerHTML=`<span id="dp-wl" style="font-family:monospace;font-size:11px;color:#00BFFF;font-weight:700;">ESCUCHANDO</span><canvas id="dp-wc" width="132" height="22"></canvas>`;document.body.appendChild(h);}
    if(!spk&&!lst){h.style.display="none";return;}
    h.style.display="inline-flex";
    const l=document.getElementById("dp-wl"),c=document.getElementById("dp-wc"),g=c.getContext("2d");
    g.clearRect(0,0,c.width,c.height);
    raf=requestAnimationFrame(wave);
  }
  function offMic(){lst=false;window.__DP_IS_LISTENING=false;if(tmr){clearTimeout(tmr);tmr=null;}if(rec){try{rec.onresult=null;rec.onend=null;rec.onerror=null;rec.abort();}catch{}rec=null;}mUI();if(!spk){const h=document.getElementById("dp-wave-hud");if(h)h.style.display="none";if(raf)cancelAnimationFrame(raf);}}
  function listen(){if(spk)return;const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;offMic();speechSynthesis.cancel();fin="";rec=new SR();rec.lang=window.__DP_ACTIVE_LANG||"es-ES";rec.interimResults=true;rec.continuous=true;rec.onstart=()=>{lst=true;window.__DP_IS_LISTENING=true;mUI();wave();};rec.onresult=(e)=>{if(spk)return;let inter="";for(let i=e.resultIndex;i<e.results.length;i++){const tr=e.results.item(i).item(0).transcript;if(e.results.item(i).isFinal)fin+=" "+tr;else inter+=tr;}const live=(fin+" "+inter).replace(/\s+/g," ").trim();const inp=gInp();if(inp&&live)sVal(inp,live);if(tmr)clearTimeout(tmr);if(live){tmr=setTimeout(()=>{fin="";offMic();want=true;const i2=gInp();if(i2&&(i2.value||"").trim()){window.__DP_MIC_TURN=true;const sb=Array.from(document.querySelectorAll("button")).find(b=>(b.textContent||"").trim()==="\u2191"||b.type==="submit");if(sb)sb.click();}},1300);}};rec.onend=()=>{if(lst){try{rec.start();}catch{}}};rec.onerror=()=>{};try{rec.start();}catch{offMic();}}
  function tog(){if(!unl){unl=true;try{speechSynthesis.getVoices();const u=new SpeechSynthesisUtterance("");u.volume=0;speechSynthesis.speak(u);}catch{}}if(lst||spk||handsFree){handsFree=false;want=false;spk=false;offMic();speechSynthesis.cancel();}else{handsFree=true;listen();}}
  function inj(){if(document.getElementById("dp-mic-icon-btn"))return;const i=gInp();if(!i||!i.parentElement)return;const bar=i.parentElement,sb=Array.from(bar.querySelectorAll("button")).find(b=>(b.textContent||"").trim()==="\u2191"||b.type==="submit"),m=document.createElement("button");m.id="dp-mic-icon-btn";m.type="button";m.style.cssText="width:36px;height:36px;border:1px solid rgba(56,189,248,0.35);background:rgba(255,255,255,0.03);color:#7dd3fc;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;margin:0 6px;flex-shrink:0;";m.innerHTML=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>`;m.onclick=(e)=>{e.preventDefault();e.stopPropagation();tog();};if(sb)bar.insertBefore(m,sb);else bar.appendChild(m);mUI();}
  setInterval(inj,250);setTimeout(inj,40);window.DOCTOR_VOICE={speak,listen:tog,stop:()=>{want=false;spk=false;offMic();},isSpeaking:()=>spk,isListening:()=>lst,isActive:()=>want||spk};

  
})();
