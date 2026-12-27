(function(){
  if(window.__DP_HOLO_WAVE_VOICE)return;window.__DP_HOLO_WAVE_VOICE=true;
  let speaking=false,listening=false,voiceSession=false,recog=null,unlocked=false;
  let audioCtx=null,analyser=null,micStream=null,waveRaf=null;

  const MALE_HINTS=/alvaro|álvaro|jorge|carlos|pablo|diego|raul|raúl|tomas|tomás|enrique|male|man|guy|andrew|brian|daniel|david|mark|matthew|henri|remy|rémy|stefan|florian|luca|matteo|yunxi|kento/i;
  const FEMALE_HINTS=/elvira|helena|laura|monica|mónica|sabina|paloma|zira|hazel|susan|jenny|aria|sonia|denise|vivienne|katja|elsa|female|woman/i;

  function pickMaleVoice(lc){
    const p=(lc||window.__DP_ACTIVE_LANG||"es-ES").toLowerCase().split("-")[0];
    const vs=window.speechSynthesis.getVoices()||[];
    const bl=vs.filter(v=>v.lang&&v.lang.toLowerCase().startsWith(p));
    const pool=bl.length?bl:vs;
    const m=pool.filter(v=>MALE_HINTS.test(v.name)&&!FEMALE_HINTS.test(v.name));
    const nf=pool.filter(v=>!FEMALE_HINTS.test(v.name));
    const t=m.length?m:(nf.length?nf:pool);
    return t.find(v=>/natural|neural|online|google/i.test(v.name))||t[0]||null;
  }

  function ensureWaveBar(){
    let hud=document.getElementById("dp-holo-wave-hud");
    if(!hud){
      hud=document.createElement("div");
      hud.id="dp-holo-wave-hud";
      hud.style.cssText="position:fixed;bottom:78px;left:50%;transform:translateX(-50%);z-index:55;display:none;align-items:center;gap:10px;background:rgba(8,14,26,0.88);backdrop-filter:blur(14px);border:1px solid rgba(34,197,94,0.45);border-radius:0px;padding:6px 16px;box-shadow:0 0 24px rgba(34,197,94,0.28);";
      hud.innerHTML=`<span id="dp-wave-label" style="font-family:monospace;font-size:11px;color:#4ade80;font-weight:700;letter-spacing:0.06em;">ESCUCHANDO</span><canvas id="dp-wave-canvas" width="150" height="26"></canvas>`;
      document.body.appendChild(hud);
    }
    return hud;
  }

  function drawWave(){
    const hud=ensureWaveBar();
    if(!voiceSession&&!speaking&&!listening){hud.style.display="none";return;}
    hud.style.display="inline-flex";
    const lbl=document.getElementById("dp-wave-label");
    const cv=document.getElementById("dp-wave-canvas");
    if(!cv)return;
    const ctx=cv.getContext("2d");
    const w=cv.width,h=cv.height;
    ctx.clearRect(0,0,w,h);
    let amp=0.18;
    if(speaking){
      if(lbl){lbl.textContent="AN/01 · VOZ";lbl.style.color="#4ade80";}
      amp=0.35+0.45*Math.abs(Math.sin(Date.now()*0.012))*Math.abs(Math.cos(Date.now()*0.007));
    }else{
      if(lbl){const lg=window.__DP_GET_LANG?window.__DP_GET_LANG():"es";lbl.textContent=(window.__DP_I18N&&window.__DP_I18N[lg])?window.__DP_I18N[lg].waveL:"ESCUCHANDO";lbl.style.color="#f87171";}
      if(analyser){
        const data=new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);
        let sum=0;for(let i=0;i<24;i++)sum+=data[i];
        amp=Math.max(0.14,Math.min(1.0,(sum/24)/110));
      }else{amp=0.25+0.2*Math.abs(Math.sin(Date.now()*0.008));}
    }
    const bars=24,bw=3,gap=3;
    for(let i=0;i<bars;i++){
      const phase=Math.sin((i*0.55)+(Date.now()*0.014));
      const bh=Math.max(3,Math.round(h*amp*Math.abs(phase)));
      ctx.fillStyle=speaking?"#4ade80":"#f87171";
      ctx.fillRect(i*(bw+gap),(h-bh)/2,bw,bh);
    }
    waveRaf=requestAnimationFrame(drawWave);
  }

  async function startMicVisualizer(){
    try{
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return;
      micStream=await navigator.mediaDevices.getUserMedia({audio:true});
      audioCtx=new (window.AudioContext||window.webkitAudioContext)();
      const src=audioCtx.createMediaStreamSource(micStream);
      analyser=audioCtx.createAnalyser();analyser.fftSize=64;
      src.connect(analyser);
    }catch{}
  }

  function stopMicVisualizer(){
    if(waveRaf)cancelAnimationFrame(waveRaf);
    if(micStream){micStream.getTracks().forEach(t=>t.stop());micStream=null;}
    if(audioCtx){try{audioCtx.close();}catch{}audioCtx=null;analyser=null;}
    const hud=document.getElementById("dp-holo-wave-hud");if(hud)hud.style.display="none";
  }

  function updateMicUI(){
    const btn=document.getElementById("dp-mic-icon-btn");
    if(!btn)return;
    if(speaking){btn.style.background="rgba(22,163,74,0.35)";btn.style.borderColor="#4ade80";btn.style.color="#4ade80";btn.style.boxShadow="0 0 14px rgba(34,197,94,0.45)";}
    else if(voiceSession||listening){btn.style.background="rgba(239,68,68,0.32)";btn.style.borderColor="#f87171";btn.style.color="#fca5a5";btn.style.boxShadow="0 0 14px rgba(248,113,113,0.45)";}
    else{btn.style.background="rgba(255,255,255,0.06)";btn.style.borderColor="rgba(34,197,94,0.28)";btn.style.color="#cbd5e1";btn.style.boxShadow="none";}
  }

  function speak(text){
    if(!voiceSession||!("speechSynthesis" in window)||!text)return;
    const clean=String(text).replace(/```[\s\(\S\)]*?```/g,"Aquí tienes el código.").replace(/[𒀭𒈨𒅅•#*_`\[\]∀⇒≃⋈]/g,"").replace(/\s+/g," ").trim();
    if(!clean)return;
    try{
      window.speechSynthesis.cancel();
      const tl=window.__DP_ACTIVE_LANG||"es-ES";
      const v=pickMaleVoice(tl);
      const cs=clean.split(/(?<=[.!?。！？])\s+/).filter(Boolean);
      cs.forEach((pt,i)=>{
        const u=new SpeechSynthesisUtterance(pt);
        u.lang=tl;if(v)u.voice=v;u.pitch=0.87;u.rate=0.96;
        if(i===0)u.onstart=()=>{speaking=true;updateMicUI();drawWave();};
        if(i===cs.length-1){
          u.onend=()=>{speaking=false;updateMicUI();if(voiceSession)setTimeout(startListen,180);};
          u.onerror=()=>{speaking=false;updateMicUI();};
        }
        window.speechSynthesis.speak(u);
      });
    }catch{}
  }

  function startListen(){
    if(!voiceSession)return;
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){stopVoice();alert("Usa Edge o Chrome para conversación vocal.");return;}
    if(speaking){try{window.speechSynthesis.cancel();}catch{}speaking=false;}
    if(listening&&recog){try{recog.stop();}catch{}}
    recog=new SR();recog.lang=window.__DP_ACTIVE_LANG||"es-ES";recog.interimResults=false;recog.continuous=false;
    recog.onstart=()=>{listening=true;updateMicUI();drawWave();};
    recog.onend=()=>{listening=false;updateMicUI();};
    recog.onerror=()=>{listening=false;updateMicUI();if(voiceSession&&!speaking)setTimeout(startListen,450);};
    recog.onresult=(e)=>{
      const t=(e.results&&e.results[0]&&e.results[0][0]?e.results[0][0].transcript:"").trim();
      if(!t)return;
      if(/^(silencio|apagar voz|detente|basta|stop|mute)$/i.test(t)){stopVoice();return;}
      const inp=document.querySelector("textarea,input[type=\"text\"],input:not([type])");
      if(inp){inp.value=t;inp.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));}
    };
    try{recog.start();}catch{}
  }

  function stopVoice(){
    voiceSession=false;speaking=false;listening=false;
    if(recog)try{recog.stop();}catch{}
    try{window.speechSynthesis.cancel();}catch{}
    stopMicVisualizer();updateMicUI();
  }

  async function toggleVoice(){
    if(!unlocked){unlocked=true;try{window.speechSynthesis.getVoices();const u=new SpeechSynthesisUtterance("");u.volume=0;window.speechSynthesis.speak(u);}catch{}}
    if(voiceSession){stopVoice();}
    else{voiceSession=true;updateMicUI();await startMicVisualizer();drawWave();startListen();}
  }

  function injectMic(){
    const oldSel=document.getElementById("dp-voice-style");if(oldSel)oldSel.remove();
    if(document.getElementById("dp-mic-icon-btn"))return;
    const inp=document.querySelector("textarea,input[type=\"text\"],input:not([type])");
    if(!inp||!inp.parentElement)return;
    const bar=inp.parentElement;
    const sb=bar.querySelector("button[type=\"submit\"],button:last-of-type");
    const mic=document.createElement("button");
    mic.id="dp-mic-icon-btn";mic.type="button";
    mic.style.cssText="width:36px;height:36px;border-radius:0px;border:1px solid rgba(34,197,94,0.28);background:rgba(255,255,255,0.06);color:#cbd5e1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;margin-right:6px;flex-shrink:0;transition:all 0.2s ease;";
    mic.innerHTML=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>`;
    mic.onclick=(e)=>{e.preventDefault();e.stopPropagation();toggleVoice();};
    if(sb)bar.insertBefore(mic,sb);else bar.appendChild(mic);
    updateMicUI();
  }

  window.addEventListener("keydown",(e)=>{
    if((e.ctrlKey&&e.shiftKey&&(e.key==="R"||e.key==="r"))||(e.altKey&&e.shiftKey&&(e.key==="V"||e.key==="v"))){
      e.preventDefault();e.stopImmediatePropagation();
    }
  },true);

  setInterval(injectMic,500);setTimeout(injectMic,100);
  window.DOCTOR_VOICE={speak,listen:toggleVoice,stop:stopVoice,isSpeaking:()=>speaking,isListening:()=>listening,isActive:()=>voiceSession};
})();
