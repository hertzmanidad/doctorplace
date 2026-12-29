(function(){
  if(window.__DP_VOICE_WAVE_FINAL)return;
  window.__DP_VOICE_WAVE_FINAL=true;

  const st=document.createElement("style");
  st.textContent="#dp-voice-hud,#voice-status,[id*='listen']{display:none!important;}";
  document.head.appendChild(st);

  function buildBar(){
    const box=document.getElementById("dp-composer-box");
    const row=document.getElementById("input-row");
    if(!box||!row)return null;
    let bar=document.getElementById("dp-voice-wave-bar");
    if(bar)return bar;
    bar=document.createElement("div");
    bar.id="dp-voice-wave-bar";
    bar.style.cssText="display:none;align-items:center;gap:10px;padding:10px 12px;width:100%;box-sizing:border-box;";
    const cv=document.createElement("canvas");
    cv.id="dp-wave-cv";cv.height=28;
    cv.style.cssText="flex:1 1 auto;min-width:0;height:28px;display:block;";
    const stopB=document.createElement("button");
    stopB.id="dp-wave-stop";stopB.type="button";stopB.innerHTML="&#9632;";
    stopB.style.cssText="width:32px;height:32px;background:rgba(15,23,42,.9);border:1px solid rgba(56,189,248,.5);color:#e0f2fe;font-size:11px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;";
    const sendB=document.createElement("button");
    sendB.id="dp-wave-send";sendB.type="button";sendB.innerHTML="&#8593;";
    sendB.style.cssText="width:32px;height:32px;background:#0284c7;border:1px solid #38bdf8;color:#fff;font-size:15px;font-weight:bold;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;";
    bar.appendChild(cv);bar.appendChild(stopB);bar.appendChild(sendB);
    box.appendChild(bar);
    return bar;
  }

  let active=false,raf=0,actx=null,micStream=null,recog=null,rec=null,chunks=[],finalTxt="",interimTxt="";

  function finishVoice(sendIt){
    active=false;window.__DP_IS_LISTENING=false;
    if(raf)cancelAnimationFrame(raf);
    if(recog)try{recog.stop();}catch{}
    const spoken=(finalTxt+" "+interimTxt).replace(/\s+/g," ").trim();
    const stopStream=()=>{if(micStream)micStream.getTracks().forEach(t=>t.stop());if(actx)try{actx.close();}catch{}micStream=null;actx=null;};
    const bar=document.getElementById("dp-voice-wave-bar"),row=document.getElementById("input-row");
    if(bar)bar.style.display="none";
    if(row)row.style.display="flex";

    const deliver=()=>{
      stopStream();
      const ta=document.getElementById("ta");
      if(!sendIt){
        if(ta&&spoken){ta.value=(ta.value?ta.value+" ":"")+spoken;ta.focus();}
        return;
      }
      if(spoken&&ta){
        ta.value=spoken;window.__DP_MIC_TURN=true;
        if(window.AN01_BRAIN_BRIDGE&&window.AN01_BRAIN_BRIDGE.sendFromUI)window.AN01_BRAIN_BRIDGE.sendFromUI();
      }else if(chunks.length){
        const blob=new Blob(chunks,{type:(rec&&rec.mimeType)||"audio/webm"});
        const url=URL.createObjectURL(blob);
        const host=document.getElementById("messages")||document.body;
        const emp=host.querySelector(".empty-msg");if(emp)emp.remove();
        let box=host.lastElementChild&&host.lastElementChild.classList&&host.lastElementChild.classList.contains("dp-stream-seg")?host.lastElementChild:document.getElementById("dp-salvavidas-stream");
        if(!box){box=document.createElement("div");box.id="dp-salvavidas-stream";box.style.cssText="display:flex;flex-direction:column;gap:12px;width:100%;padding:8px 0;box-sizing:border-box;text-align:left;";host.appendChild(box);}
        const u=document.createElement("div");u.style.cssText="margin:4px 0 4px auto;max-width:85%;padding:10px 14px;border:1px solid rgba(56,189,248,.45);background:rgba(15,23,42,.85);color:#f8fafc;font-size:14px;text-align:right;";
        const au=document.createElement("audio");au.src=url;au.controls=true;au.style.cssText="display:block;max-width:240px;height:32px;";
        u.appendChild(au);box.appendChild(u);
        window.__DP_MIC_TURN=true;
        if(window.AN01_BRAIN_BRIDGE&&window.AN01_BRAIN_BRIDGE.send)window.AN01_BRAIN_BRIDGE.send("Audio grabado ("+(blob.size/1024).toFixed(1)+" KB)");
      }
    };

    if(rec&&rec.state!=="inactive"){rec.onstop=deliver;try{rec.stop();}catch{deliver();}}
    else{deliver();}
    rec=null;recog=null;finalTxt="";interimTxt="";
  }
  async function openWave(){
    if(active)return;
    const bar=buildBar(),row=document.getElementById("input-row");
    if(!bar||!row)return;
    active=true;window.__DP_IS_LISTENING=true;finalTxt="";interimTxt="";chunks=[];
    row.style.display="none";bar.style.display="flex";

    const cv=document.getElementById("dp-wave-cv");
    cv.width=cv.offsetWidth||280;
    const ctx=cv.getContext("2d");

    bar.querySelector("#dp-wave-stop").onclick=(e)=>{e.preventDefault();e.stopImmediatePropagation();finishVoice(false);};
    bar.querySelector("#dp-wave-send").onclick=(e)=>{e.preventDefault();e.stopImmediatePropagation();finishVoice(true);};

    let analyser=null,data=null;
    try{
      micStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
      actx=new (window.AudioContext||window.webkitAudioContext)();
      const src=actx.createMediaStreamSource(micStream);
      analyser=actx.createAnalyser();analyser.fftSize=128;analyser.smoothingTimeConstant=0.75;
      src.connect(analyser);data=new Uint8Array(analyser.frequencyBinCount);
      rec=new MediaRecorder(micStream);
      rec.ondataavailable=e=>{if(e.data&&e.data.size>0)chunks.push(e.data);};
      rec.start(250);
    }catch{}

    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(SR){
      recog=new SR();
      recog.lang=window.__DP_ACTIVE_LANG||"es-ES";
      recog.continuous=true;recog.interimResults=true;
      recog.onresult=(ev)=>{
        let fin="",int="";
        for(let i=0;i<ev.results.length;i++){
          if(ev.results[i].isFinal)fin+=ev.results[i][0].transcript+" ";
          else int+=ev.results[i][0].transcript;
        }
        finalTxt=fin;interimTxt=int;
      };
      try{recog.start();}catch{}
    }

    function draw(){
      if(!active)return;
      raf=requestAnimationFrame(draw);
      const w=cv.width,h=cv.height,cy=h/2;
      ctx.clearRect(0,0,w,h);
      if(analyser&&data)analyser.getByteFrequencyData(data);
      const step=7,count=Math.floor(w/step);
      for(let i=0;i<count;i++){
        const norm=i/Math.max(1,count-1);
        const edge=Math.sin(norm*Math.PI);
        const raw=data?data[Math.min(data.length-1,Math.floor(norm*data.length*0.65))]/255:0;
        const level=raw>0.04?raw:0;
        const r=Math.max(1.2,Math.min(4.2,1.2+level*4.5*edge));
        ctx.beginPath();
        ctx.arc(i*step+4,cy,r,0,Math.PI*2);
        ctx.fillStyle="rgba(56,189,248,"+(0.2+edge*Math.min(0.8,0.15+level*1.2))+")";
        ctx.fill();
      }
    }
    draw();
  }

  document.addEventListener("click",e=>{
    const b=e.target&&e.target.closest("button");if(!b)return;
    const row=document.getElementById("input-row");if(!row||!row.contains(b))return;
    const t=(b.textContent||"").trim();
    const al=(b.getAttribute("aria-label")||b.title||"").toLowerCase();
    const isMic=b.id==="dp-mic-icon-btn"||al.includes("voz")||al.includes("mic")||(b.querySelector("svg")&&!t&&b.id!=="send-btn"&&b!==row.querySelectorAll("button")[1]);
    if(isMic){
      e.preventDefault();e.stopImmediatePropagation();
      openWave();
    }
  },true);
})();
