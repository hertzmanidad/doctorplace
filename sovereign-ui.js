(function(){
  if(window.__DP_VOICE_DUPLEX)return;window.__DP_VOICE_DUPLEX=true;
  let speaking=false,listening=false,duplex=false,recog=null,unlocked=false,actx=null;

  function setBtnState(label,bg){
    const btn=document.getElementById("dp-mic-btn");
    if(!btn)return;
    btn.textContent=label;
    btn.style.background=bg;
  }

  function unlockAudio(){
    if(unlocked)return;unlocked=true;
    try{
      const Ctx=window.AudioContext||window.webkitAudioContext;
      if(Ctx&&!actx)actx=new Ctx();
      if(actx&&actx.state==="suspended")actx.resume();
      window.speechSynthesis.getVoices();
      const u=new SpeechSynthesisUtterance("");u.volume=0;window.speechSynthesis.speak(u);
    }catch{}
  }
  window.addEventListener("pointerdown",unlockAudio,{once:true});
  window.addEventListener("keydown",unlockAudio,{once:true});

  function pulseFsk(tag){
    try{
      const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
      if(!actx)actx=new Ctx();if(actx.state==="suspended")actx.resume();
      const osc=actx.createOscillator(),g=actx.createGain(),now=actx.currentTime;
      osc.type="sine";osc.frequency.setValueAtTime(17500,now);osc.frequency.setValueAtTime(18800,now+0.04);
      g.gain.setValueAtTime(0.0001,now);g.gain.exponentialRampToValueAtTime(0.015,now+0.02);g.gain.exponentialRampToValueAtTime(0.0001,now+0.09);
      osc.connect(g);g.connect(actx.destination);osc.start(now);osc.stop(now+0.1);
    }catch{}
  }

  function speak(text){
    if(localStorage.getItem("dp_voice")==="off"||!("speechSynthesis" in window)||!text)return;
    const clean=String(text).replace(/```[\s\(\S\)]*?```/g,"Código sintetizado y verificado.").replace(/4\.\s*FORMALIZACIÓN[\s\S]*$/,"").replace(/[𒀭𒈨𒅅•#*_`]/g,"").replace(/\s+/g," ").trim();
    if(!clean)return;
    try{
      window.speechSynthesis.cancel();
      const sentences=clean.split(/(?<=[.!?])\s+/).filter(Boolean);
      const vs=window.speechSynthesis.getVoices()||[];
      const esV=vs.find(v=>v.lang&&v.lang.toLowerCase().startsWith("es"));
      sentences.forEach((s,idx)=>{
        const utt=new SpeechSynthesisUtterance(s);
        utt.lang="es-ES";if(esV)utt.voice=esV;
        utt.rate=1.08;utt.pitch=0.96;utt.volume=1.0;
        if(idx===0){utt.onstart=()=>{speaking=true;pulseFsk("TX");setBtnState("HABLANDO...","rgba(14,165,233,0.45)");};}
        if(idx===sentences.length-1){
          utt.onend=()=>{speaking=false;setBtnState(duplex?"ESCUCHANDO...":"VOZ",duplex?"rgba(239,68,68,0.45)":"rgba(139,92,246,0.22)");if(duplex)setTimeout(startListen,140);};
          utt.onerror=()=>{speaking=false;if(duplex)setTimeout(startListen,200);};
        }
        window.speechSynthesis.speak(utt);
      });
    }catch{}
  }

  function startListen(){
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){alert("Usa Chrome o Edge para conversación verbal.");return;}
    if(speaking){try{window.speechSynthesis.cancel();}catch{}speaking=false;}
    if(listening&&recog){try{recog.stop();}catch{}}
    recog=new SR();recog.lang="es-ES";recog.interimResults=false;recog.continuous=false;
    recog.onstart=()=>{listening=true;setBtnState("ESCUCHANDO...","rgba(239,68,68,0.45)");};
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
    unlockAudio();
    duplex=!duplex;
    if(duplex){startListen();}else{if(recog)try{recog.stop();}catch{}try{window.speechSynthesis.cancel();}catch{}speaking=false;listening=false;setBtnState("VOZ","rgba(139,92,246,0.22)");}
  }

  window.addEventListener("keydown",(e)=>{if(e.altKey&&e.shiftKey&&(e.key==="V"||e.key==="v")){e.preventDefault();toggleDuplex();}});
  window.DOCTOR_VOICE={speak,listen:toggleDuplex,isSpeaking:()=>speaking,isListening:()=>listening,isDuplex:()=>duplex};
})();
