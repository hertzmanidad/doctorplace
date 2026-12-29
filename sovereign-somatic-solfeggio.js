(function(){
  if(window.AN01_SOMATIC)return;
  const SOLFEGGIO=[
    {k:"base",hz:174,name:"Frecuencia Base (174 Hz)"},
    {k:"regeneracion",hz:285,name:"Regeneracion (285 Hz)"},
    {k:"raiz",hz:396,name:"Chakra Raiz (396 Hz)"},
    {k:"sacro",hz:417,name:"Chakra Sacro (417 Hz)"},
    {k:"plexo",hz:528,name:"Chakra Plexo Solar (528 Hz)"},
    {k:"corazon",hz:639,name:"Chakra Corazon (639 Hz)"},
    {k:"garganta",hz:741,name:"Chakra Garganta (741 Hz)"},
    {k:"ajna",hz:852,name:"Chakra Tercer Ojo (852 Hz)"},
    {k:"corona",hz:963,name:"Chakra Corona (963 Hz)"}
  ];

  const STATE={activeNode:SOLFEGGIO[5],pressure:0.5,cadenceBpm:72,voiceHz:0,voiceActive:false,lastTap:0};

  function nearestSolfeggio(hz){
    let f=Number(hz)||432;
    while(f>0&&f<174)f*=2;
    while(f>963)f/=2;
    let best=SOLFEGGIO[5],minD=1e9;
    SOLFEGGIO.forEach(s=>{const d=Math.abs(s.hz-f);if(d<minD){minD=d;best=s;}});
    return best;
  }

  // 1. Sensor Tactil y de Pulso (PointerEvent pressure + contact area + cadence)
  window.addEventListener("pointerdown",(e)=>{
    const now=performance.now();
    if(STATE.lastTap>0){
      const dt=now-STATE.lastTap;
      if(dt>250&&dt<2000)STATE.cadenceBpm=Math.round(60000/dt);
    }
    STATE.lastTap=now;
    const p=(typeof e.pressure==="number"&&e.pressure>0)?e.pressure:0.5;
    STATE.pressure=Number(p.toFixed(2));
    const idx=Math.min(8,Math.max(0,Math.round((1-p)*8)));
    if(!STATE.voiceActive)STATE.activeNode=SOLFEGGIO[idx];
  },{passive:true});

  // 2. Sensor Acustico de Voz Humana (Web Audio API FFT -> Octava Solfeggio en RAM, 0 grabacion)
  let audioCtx=null,analyser=null,micStream=null;
  async function startVoiceSolfeggio(){
    if(STATE.voiceActive)return true;
    try{
      micStream=await navigator.mediaDevices.getUserMedia({audio:true});
      audioCtx=new (window.AudioContext||window.webkitAudioContext)();
      const src=audioCtx.createMediaStreamSource(micStream);
      analyser=audioCtx.createAnalyser();analyser.fftSize=2048;
      src.connect(analyser);
      STATE.voiceActive=true;
      const buf=new Float32Array(analyser.fftSize);
      const scan=()=>{
        if(!STATE.voiceActive)return;
        analyser.getFloatTimeDomainData(buf);
        let rms=0;for(let i=0;i<buf.length;i++)rms+=buf[i]*buf[i];
        rms=Math.sqrt(rms/buf.length);
        if(rms>0.015){
          let bestLag=0,bestCorr=0;
          for(let lag=40;lag<500;lag++){
            let c=0;for(let i=0;i<512;i++)c+=buf[i]*buf[i+lag];
            if(c>bestCorr){bestCorr=c;bestLag=lag;}
          }
          if(bestLag>0){
            const f0=audioCtx.sampleRate/bestLag;
            STATE.voiceHz=Math.round(f0);
            STATE.activeNode=nearestSolfeggio(f0);
          }
        }
        requestAnimationFrame(scan);
      };
      requestAnimationFrame(scan);
      return true;
    }catch{return false;}
  }

  window.AN01_SOMATIC={state:STATE,nearestSolfeggio,startVoiceSolfeggio,getReading:()=>({
    node:STATE.activeNode.name,
    hz:STATE.activeNode.hz,
    pressure:STATE.pressure,
    cadence_bpm:STATE.cadenceBpm,
    voice_hz:STATE.voiceHz,
    voice_active:STATE.voiceActive
  })};
})();