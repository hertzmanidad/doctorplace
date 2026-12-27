(function(){
  if(window.AN01_OMNI)return;
  let actx=null,osc=null,gain=null,freqIdx=0;
  const FREQS=[174,285,396,417,528,639,741,852,963];
  function toggleAudio(){
    const b=document.getElementById("dp-audio-btn");
    if(osc){try{osc.stop();osc.disconnect();actx.close();}catch{}osc=null;actx=null;if(b){b.style.color="#7dd3fc";b.textContent="\u266a";}return;}
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    actx=new AC();osc=actx.createOscillator();gain=actx.createGain();
    const f=FREQS[freqIdx%FREQS.length];freqIdx++;
    osc.type="sine";osc.frequency.value=f;gain.gain.value=0.035;
    osc.connect(gain);gain.connect(actx.destination);osc.start();
    if(b){b.style.color="#22c55e";b.textContent=f+"Hz";}
  }
  async function captureVision(){
    try{
      const stream=await navigator.mediaDevices.getUserMedia({video:true});
      const v=document.createElement("video");v.srcObject=stream;await v.play();
      const c=document.createElement("canvas");c.width=v.videoWidth||640;c.height=v.videoHeight||480;
      c.getContext("2d").drawImage(v,0,0,c.width,c.height);
      const durl=c.toDataURL("image/jpeg",0.82);
      stream.getTracks().forEach(t=>t.stop());
      window.__DP_LAST_ATT={name:"captura_vision_efimera.jpg",size:"RAM",kind:"image",type:"image/jpeg",text:"Captura visual directa desde c\u00e1mara en RAM ef\u00edmera.",url:durl,fresh:true};
      const inp=document.querySelector("textarea,input[type=text],input:not([type])");
      if(inp){inp.value="Analiza esta captura visual que acabo de mostrarte";inp.dispatchEvent(new Event("input",{bubbles:true}));inp.focus();}
    }catch{alert("Permiso de c\u00e1mara no disponible en este navegador.");}
  }
  function renderDiagram(title){
    const pts=FREQS.map((f,i)=>{const a=(i*40-90)*Math.PI/180;return {x:160+Math.round(105*Math.cos(a)),y:140+Math.round(105*Math.sin(a)),f};});
    const lines=pts.map((p,i)=>pts.slice(i+1).map(q=>`<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="rgba(56,189,248,0.22)" stroke-width="1"/>`).join("")).join("");
    const nodes=pts.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="14" fill="#020617" stroke="#38bdf8" stroke-width="1.5"/><text x="${p.x}" y="${p.y+3}" fill="#7dd3fc" font-size="8" font-family="monospace" text-anchor="middle">${p.f}</text>`).join("");
    return `<svg viewBox="0 0 320 280" style="width:100%;max-width:340px;background:#010409;border:1px solid rgba(56,189,248,0.35);margin-top:10px;display:block;">${lines}<circle cx="160" cy="140" r="24" fill="#020617" stroke="#22c55e" stroke-width="1.5"/><text x="160" y="143" fill="#86efac" font-size="9" font-family="monospace" text-anchor="middle">AN/01</text>${nodes}<text x="160" y="270" fill="#94a3b8" font-size="9" font-family="monospace" text-anchor="middle">${title}</text></svg>`;
  }
  function evalMath(expr){
    const clean=expr.replace(/[^0-9+\-*/().^\s]/g,"").replace(/\^/g,"**").trim();
    if(!clean||!/[0-9]/.test(clean)||!/[+\-*/]/.test(clean))return "";
    try{const res=Function("return ("+clean+")")();return typeof res==="number"&&isFinite(res)?String(res):"";}catch{return "";}
  }
  const swarm=typeof BroadcastChannel!=="undefined"?new BroadcastChannel("AN01_P2P_SWARM"):null;
  if(swarm){swarm.onmessage=(e)=>{if(e.data&&e.data.type==="PING")swarm.postMessage({type:"PONG",ts:Date.now()});};swarm.postMessage({type:"PING"});}
  function mountControls(){
    const inp=document.querySelector("textarea,input[type=text],input:not([type])");if(!inp||!inp.parentElement)return;
    const bar=inp.parentElement;
    if(!document.getElementById("dp-cam-btn")){const cb=document.createElement("button");cb.id="dp-cam-btn";cb.type="button";cb.title="Visi\u00f3n ef\u00edmera por c\u00e1mara";cb.style.cssText="width:36px;height:36px;border:1px solid rgba(56,189,248,0.35);background:rgba(255,255,255,0.03);color:#7dd3fc;font-size:14px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;margin-right:6px;flex-shrink:0;";cb.innerHTML=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`;cb.onclick=captureVision;bar.insertBefore(cb,inp);}
    if(!document.getElementById("dp-audio-btn")){const ab=document.createElement("button");ab.id="dp-audio-btn";ab.type="button";ab.title="Resonancia arm\u00f3nica 174-963 Hz";ab.style.cssText="min-width:36px;height:36px;padding:0 6px;border:1px solid rgba(56,189,248,0.35);background:rgba(255,255,255,0.03);color:#7dd3fc;font-family:monospace;font-size:12px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;margin-right:6px;flex-shrink:0;";ab.textContent="\u266a";ab.onclick=toggleAudio;bar.insertBefore(ab,inp);}
  }
  setInterval(mountControls,300);setTimeout(mountControls,60);
  window.AN01_OMNI={renderDiagram,evalMath,toggleAudio,captureVision};
})();