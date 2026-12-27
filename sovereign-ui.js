(function(){
  if(window.__DP_NATURAL_VOICE_V2)return;window.__DP_NATURAL_VOICE_V2=true;
  let speaking=false,listening=false,duplex=false,recog=null,unlocked=false;

  function setBtnState(label,bg){
    const btn=document.getElementById("dp-mic-btn");
    if(!btn)return;
    btn.textContent=label;
    btn.style.background=bg;
  }

  function pickBestVoice(langCode){const lc=(langCode||window.__DP_ACTIVE_LANG||'es-ES').toLowerCase();const pref=lc.split('-')[0];const vs=window.speechSynthesis.getVoices()||[];const m=vs.filter(v=>v.lang&&v.lang.toLowerCase().startsWith(pref));return m.find(v=>/natural|neural|online|google|alvaro|elvira/i.test(v.name))||m[0]||null;}function pickBestSpanishVoice(){
    const vs=window.speechSynthesis.getVoices()||[];
    const es=vs.filter(v=>v.lang&&v.lang.toLowerCase().startsWith("es"));
    return es.find(v=>/natural|neural|online|alvaro|elvira|google/i.test(v.name))||es[0]||null;
  }

  function unlockAudio(){
    if(unlocked)return;unlocked=true;
    try{window.speechSynthesis.getVoices();const u=new SpeechSynthesisUtterance("");u.volume=0;window.speechSynthesis.speak(u);}catch{}
  }
  window.addEventListener("pointerdown",unlockAudio,{once:true});
  window.addEventListener("keydown",unlockAudio,{once:true});

  function speak(text){
    if(localStorage.getItem("dp_voice")==="off"||!("speechSynthesis" in window)||!text)return;
    const clean=String(text).replace(/```[\s\(\S\)]*?```/g,"Aquí tienes el código preparado.").replace(/[𒀭𒈨𒅅•#*_`\[\]∀⇒≃⋈]/g,"").replace(/\s+/g," ").trim();
    if(!clean)return;
    try{
      window.speechSynthesis.cancel();
      const chunks=clean.split(/(?<=[.!?])\s+/).filter(Boolean);
      const targetLang=window.__DP_ACTIVE_LANG||'es-ES';const voice=pickBestVoice(targetLang);
      chunks.forEach((part,idx)=>{
        const utt=new SpeechSynthesisUtterance(part);
        utt.lang=targetLang;if(voice)utt.voice=voice;
        utt.rate=0.97;utt.pitch=1.02;utt.volume=1.0;
        if(idx===0){utt.onstart=()=>{speaking=true;setBtnState("HABLANDO...","rgba(14,165,233,0.42)");};}
        if(idx===chunks.length-1){
          utt.onend=()=>{speaking=false;setBtnState(duplex?"ESCUCHANDO...":"VOZ",duplex?"rgba(239,68,68,0.42)":"rgba(139,92,246,0.22)");if(duplex)setTimeout(startListen,160);};
          utt.onerror=()=>{speaking=false;if(duplex)setTimeout(startListen,220);};
        }
        window.speechSynthesis.speak(utt);
      });
    }catch{}
  }

  function startListen(){
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){alert("Usa Edge o Chrome para conversación verbal fluida.");return;}
    if(speaking){try{window.speechSynthesis.cancel();}catch{}speaking=false;}
    if(listening&&recog){try{recog.stop();}catch{}}
    recog=new SR();recog.lang="es-ES";recog.interimResults=false;recog.continuous=false;
    recog.onstart=()=>{listening=true;setBtnState("ESCUCHANDO...","rgba(239,68,68,0.42)");};
    recog.onend=()=>{listening=false;if(!speaking&&!duplex)setBtnState("VOZ","rgba(139,92,246,0.22)");};
    recog.onerror=()=>{listening=false;if(duplex&&!speaking)setTimeout(startListen,450);};
    recog.onresult=(e)=>{
      const t=(e.results&&e.results[0]&&e.results[0][0]?e.results[0][0].transcript:"").trim();
      if(!t)return;
      if(/^(silencio|pausa|cerrar voz|detente|basta)$/i.test(t)){duplex=false;setBtnState("VOZ","rgba(139,92,246,0.22)");return;}
      const inp=document.querySelector("textarea,input[type=\"text\"],input:not([type])");
      if(inp){inp.value=t;inp.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));}
    };
    try{recog.start();}catch{}
  }

  function toggleDuplex(){
    unlockAudio();duplex=!duplex;
    if(duplex){startListen();}else{if(recog)try{recog.stop();}catch{}try{window.speechSynthesis.cancel();}catch{}speaking=false;listening=false;setBtnState("VOZ","rgba(139,92,246,0.22)");}
  }

  window.addEventListener("keydown",(e)=>{if(e.altKey&&e.shiftKey&&(e.key==="V"||e.key==="v")){e.preventDefault();toggleDuplex();}});
  window.DOCTOR_VOICE={speak,listen:toggleDuplex,isSpeaking:()=>speaking,isListening:()=>listening,isDuplex:()=>duplex};
})();
