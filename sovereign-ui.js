(function(){
  if(window.__DP_MALE_MIC_ONLY)return;window.__DP_MALE_MIC_ONLY=true;
  let speaking=false,listening=false,voiceSession=false,recog=null,unlocked=false;
  let voiceStyle=localStorage.getItem("dp_male_style")||"auto";

  const MALE_HINTS=/alvaro|álvaro|jorge|carlos|pablo|diego|raul|raúl|tomas|tomás|enrique|male|man|guy|andrew|brian|daniel|david|mark|matthew|henri|remy|rémy|stefan|florian|luca|matteo|yunxi|kento/i;
  const FEMALE_HINTS=/elvira|helena|laura|monica|mónica|sabina|paloma|zira|hazel|susan|jenny|aria|sonia|denise|vivienne|katja|elsa|female|woman/i;

  function pickMaleVoice(langCode){
    const lc=(langCode||window.__DP_ACTIVE_LANG||"es-ES").toLowerCase();
    const pref=lc.split("-")[0];
    const vs=window.speechSynthesis.getVoices()||[];
    const byLang=vs.filter(v=>v.lang&&v.lang.toLowerCase().startsWith(pref));
    const pool=byLang.length?byLang:vs;
    const males=pool.filter(v=>MALE_HINTS.test(v.name)&&!FEMALE_HINTS.test(v.name));
    const nonFem=pool.filter(v=>!FEMALE_HINTS.test(v.name));
    const target=males.length?males:(nonFem.length?nonFem:pool);
    return target.find(v=>/natural|neural|online|google/i.test(v.name))||target[0]||null;
  }

  function getProsody(){
    if(voiceStyle==="profundo")return{pitch:0.80,rate:0.93};
    if(voiceStyle==="sereno")return{pitch:0.92,rate:0.98};
    // Modo autonomo AN/01: ajusta ligeramente la cadencia segun longitud
    return{pitch:0.86,rate:0.96};
  }

  function updateMicVisual(){
    const btn=document.getElementById("dp-mic-btn");
    if(!btn)return;
    if(speaking){btn.textContent="HABLANDO";btn.style.background="rgba(14,165,233,0.45)";btn.style.borderColor="#38bdf8";}
    else if(voiceSession||listening){btn.textContent="ESCUCHANDO";btn.style.background="rgba(239,68,68,0.45)";btn.style.borderColor="#f87171";}
    else{btn.textContent="VOZ OFF";btn.style.background="rgba(148,163,184,0.14)";btn.style.borderColor="rgba(148,163,184,0.32)";}
  }

  function unlockAudio(){
    if(unlocked)return;unlocked=true;
    try{window.speechSynthesis.getVoices();const u=new SpeechSynthesisUtterance("");u.volume=0;window.speechSynthesis.speak(u);}catch{}
  }

  // SOLO habla si voiceSession esta encendido mediante el microfono
  function speak(text){
    if(!voiceSession||!("speechSynthesis" in window)||!text)return;
    const clean=String(text).replace(/```[\s\(\S\)]*?```/g,"Aquí tienes el código preparado.").replace(/[𒀭𒈨𒅅•#*_`\[\]∀⇒≃⋈]/g,"").replace(/\s+/g," ").trim();
    if(!clean)return;
    try{
      window.speechSynthesis.cancel();
      const targetLang=window.__DP_ACTIVE_LANG||"es-ES";
      const voice=pickMaleVoice(targetLang);
      const p=getProsody();
      const chunks=clean.split(/(?<=[.!?。！？])\s+/).filter(Boolean);
      chunks.forEach((part,idx)=>{
        const utt=new SpeechSynthesisUtterance(part);
        utt.lang=targetLang;if(voice)utt.voice=voice;
        utt.pitch=p.pitch;utt.rate=p.rate;utt.volume=1.0;
        if(idx===0){utt.onstart=()=>{speaking=true;updateMicVisual();};}
        if(idx===chunks.length-1){
          utt.onend=()=>{speaking=false;updateMicVisual();if(voiceSession)setTimeout(startListen,180);};
          utt.onerror=()=>{speaking=false;updateMicVisual();if(voiceSession)setTimeout(startListen,250);};
        }
        window.speechSynthesis.speak(utt);
      });
    }catch{}
  }

  function startListen(){
    if(!voiceSession)return;
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){voiceSession=false;updateMicVisual();alert("Usa Edge o Chrome para conversación por micrófono.");return;}
    if(speaking){try{window.speechSynthesis.cancel();}catch{}speaking=false;}
    if(listening&&recog){try{recog.stop();}catch{}}
    recog=new SR();recog.lang=window.__DP_ACTIVE_LANG||"es-ES";recog.interimResults=false;recog.continuous=false;
    recog.onstart=()=>{listening=true;updateMicVisual();};
    recog.onend=()=>{listening=false;updateMicVisual();};
    recog.onerror=()=>{listening=false;updateMicVisual();if(voiceSession&&!speaking)setTimeout(startListen,450);};
    recog.onresult=(e)=>{
      const t=(e.results&&e.results[0]&&e.results[0][0]?e.results[0][0].transcript:"").trim();
      if(!t)return;
      if(/^(silencio|apagar voz|cerrar voz|detente|basta|stop)$/i.test(t)){stopVoiceSession();return;}
      const inp=document.querySelector("textarea,input[type=\"text\"],input:not([type])");
      if(inp){inp.value=t;inp.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));}
    };
    try{recog.start();}catch{}
  }

  function stopVoiceSession(){
    voiceSession=false;speaking=false;listening=false;
    if(recog)try{recog.stop();}catch{}
    try{window.speechSynthesis.cancel();}catch{}
    updateMicVisual();
  }

  function toggleVoiceSession(){
    unlockAudio();
    if(voiceSession){stopVoiceSession();}
    else{voiceSession=true;updateMicVisual();startListen();}
  }

  // Selector discreto de perfil masculino (Auto AN/01 | Sereno | Profundo) junto al microfono
  function mountVoiceControls(){
    const mic=document.getElementById("dp-mic-btn");
    if(!mic||document.getElementById("dp-voice-style"))return;
    updateMicVisual();
    const sel=document.createElement("select");
    sel.id="dp-voice-style";
    sel.title="Registro masculino de AN/01";
    sel.style.cssText="background:rgba(15,23,42,0.85);color:#cbd5e1;border:1px solid rgba(148,163,184,0.28);border-radius:8px;padding:3px 6px;font-size:11px;margin-left:6px;cursor:pointer;";
    sel.innerHTML=`<option value="auto">Voz: Auto AN/01</option><option value="sereno">Voz: Sereno</option><option value="profundo">Voz: Profundo</option>`;
    sel.value=voiceStyle;
    sel.onchange=()=>{voiceStyle=sel.value;localStorage.setItem("dp_male_style",voiceStyle);};
    mic.parentElement.insertBefore(sel,mic.nextSibling);
  }

  // Interceptar tambien cualquier icono nativo de microfono de la barra
  document.addEventListener("click",(e)=>{
    const btn=e.target&&e.target.closest("button");
    if(!btn)return;
    const lbl=(btn.getAttribute("aria-label")||btn.title||btn.id||"").toLowerCase();
    if(lbl.includes("mic")||lbl.includes("voz")||lbl.includes("dictar")){
      e.preventDefault();e.stopPropagation();toggleVoiceSession();
    }
  },true);

  setInterval(mountVoiceControls,800);
  window.addEventListener("keydown",(e)=>{if(e.altKey&&e.shiftKey&&(e.key==="V"||e.key==="v")){e.preventDefault();toggleVoiceSession();}});
  window.DOCTOR_VOICE={speak,listen:toggleVoiceSession,stop:stopVoiceSession,isSpeaking:()=>speaking,isListening:()=>listening,isActive:()=>voiceSession};
})();
