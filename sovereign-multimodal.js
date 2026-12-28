(function(){
  if(window.__DP_STAGED_V3)return;
  window.__DP_STAGED_V3=true;
  const MAX_MB=25,MAX_BYTES=MAX_MB*1024*1024;
  const isMobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  window.__DP_PENDING_MEDIA=null;

  const CAM_I18N={
    es:{title:"C\u00e1mara",photo:"Foto",video:"V\u00eddeo",stop:"Detener",file:"Archivo",limit:"M\u00e1x "+MAX_MB+" MB",over:"Supera "+MAX_MB+" MB."},
    en:{title:"Camera",photo:"Photo",video:"Video",stop:"Stop",file:"File",limit:"Max "+MAX_MB+" MB",over:"Exceeds "+MAX_MB+" MB."},
    fr:{title:"Cam\u00e9ra",photo:"Photo",video:"Vid\u00e9o",stop:"Arr\u00eater",file:"Fichier",limit:"Max "+MAX_MB+" Mo",over:"D\u00e9passe "+MAX_MB+" Mo."},
    de:{title:"Kamera",photo:"Foto",video:"Video",stop:"Stopp",file:"Datei",limit:"Max "+MAX_MB+" MB",over:"\u00dcber "+MAX_MB+" MB."},
    it:{title:"Fotocamera",photo:"Foto",video:"Video",stop:"Ferma",file:"File",limit:"Max "+MAX_MB+" MB",over:"Oltre "+MAX_MB+" MB."},
    pt:{title:"C\u00e2mera",photo:"Foto",video:"V\u00eddeo",stop:"Parar",file:"Arquivo",limit:"M\u00e1x "+MAX_MB+" MB",over:"Excede "+MAX_MB+" MB."}
  };
  function getL(){
    const c=(window.__DP_GET_LANG?window.__DP_GET_LANG():"es").toLowerCase();
    return CAM_I18N[c]||CAM_I18N.es;
  }
  async function sha256(buf){
    const h=await crypto.subtle.digest("SHA-256",buf);
    return Array.from(new Uint8Array(h))
      .map(b=>b.toString(16).padStart(2,"0")).join("");
  }
  function ensureComposer(){
    const row=document.getElementById("input-row");
    if(!row||!row.parentElement)return null;
    let box=document.getElementById("dp-composer-box");
    if(!box){
      box=document.createElement("div");
      box.id="dp-composer-box";
      box.style.cssText="display:flex;flex-direction:column;border:1px solid rgba(56,189,248,.45);background:rgba(2,6,23,.92);margin:0 12px 12px 12px;box-sizing:border-box;";
      row.parentElement.insertBefore(box,row);
      box.appendChild(row);
      row.style.setProperty("border","none","important");
      row.style.setProperty("margin","0","important");
      row.style.setProperty("background","transparent","important");
    }
    return box;
  }
  ensureComposer();
  function renderTray(){
    const box=ensureComposer(),row=document.getElementById("input-row");
    if(!box||!row)return;
    let tray=document.getElementById("dp-pending-tray");
    if(!window.__DP_PENDING_MEDIA){if(tray)tray.remove();return;}
    if(!tray){
      tray=document.createElement("div");tray.id="dp-pending-tray";
      tray.style.cssText="display:flex;align-items:flex-start;gap:10px;padding:10px 12px 4px 12px;";
      box.insertBefore(tray,row);
    }
    const item=window.__DP_PENDING_MEDIA;tray.innerHTML="";
    const card=document.createElement("div");
    card.style.cssText="position:relative;border:1px solid rgba(56,189,248,.55);background:#02060c;display:inline-flex;align-items:center;justify-content:center;overflow:hidden;";
    if(item.kind==="img"&&item.url){
      card.style.width="64px";card.style.height="64px";
      const th=document.createElement("img");th.src=item.url;
      th.style.cssText="width:100%;height:100%;object-fit:cover;display:block;";
      card.appendChild(th);
    }else if(item.kind==="video"&&item.url){
      card.style.width="76px";card.style.height="64px";
      const tv=document.createElement("video");tv.src=item.url;tv.muted=true;
      tv.style.cssText="width:100%;height:100%;object-fit:cover;display:block;";
      card.appendChild(tv);
    }else{
      card.style.padding="8px 26px 8px 10px";card.style.maxWidth="220px";
      const sp=document.createElement("span");
      sp.style.cssText="color:#e0f2fe;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
      sp.textContent=item.name+" ("+item.mb+" MB)";card.appendChild(sp);
    }
    const x=document.createElement("button");x.type="button";x.innerHTML="&#10005;";
    x.style.cssText="position:absolute;top:2px;right:2px;width:18px;height:18px;padding:0;background:rgba(2,6,23,.88);border:1px solid rgba(56,189,248,.6);color:#e0f2fe;font-size:10px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;";
    x.onclick=()=>{window.__DP_PENDING_MEDIA=null;renderTray();};
    card.appendChild(x);tray.appendChild(card);
    const ta=document.getElementById("ta");if(ta)ta.focus();
  }

  async function stageFile(f,forcedName){
    if(!f)return;
    const name=forcedName||f.name||"archivo";
    if(f.size>MAX_BYTES){alert(getL().over);return;}
    const buf=await f.arrayBuffer(),hex=await sha256(buf);
    const mb=(f.size/(1024*1024)).toFixed(2),type=f.type||"";
    const kind=type.startsWith("image/")?"img":(type.startsWith("video/")?"video":"file");
    const url=(kind==="img"||kind==="video")?URL.createObjectURL(f):"";
    let textPreview="";
    if(kind==="file"&&(/text|json|xml|csv|javascript|markdown/.test(type)||/\.(txt|md|json|py|js|html|css|csv)$/i.test(name))){
      textPreview=new TextDecoder().decode(buf).slice(0,500).replace(/\s+/g," ").trim();
    }
    window.__DP_PENDING_MEDIA={name,mb,hex,kind,url,textPreview};renderTray();
  }

  const fileInp=document.createElement("input");fileInp.type="file";fileInp.style.display="none";document.body.appendChild(fileInp);
  fileInp.onchange=()=>{const f=fileInp.files&&fileInp.files[0];fileInp.value="";if(f)stageFile(f);};

  const mobInp=document.createElement("input");mobInp.type="file";mobInp.accept="image/*,video/*";mobInp.setAttribute("capture","environment");mobInp.style.display="none";document.body.appendChild(mobInp);
  mobInp.onchange=()=>{const f=mobInp.files&&mobInp.files[0];mobInp.value="";if(f)stageFile(f);};

  async function openDesktopCam(){
    if(document.getElementById("dp-cam-modal"))return;
    const L=getL(),m=document.createElement("div");m.id="dp-cam-modal";
    m.style.cssText="position:fixed;inset:0;background:rgba(2,6,23,.94);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;";
    m.innerHTML='<div style="border:1px solid #38bdf8;background:#02060c;padding:14px;width:100%;max-width:460px;">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;color:#38bdf8;font-size:12px;"><span>'+L.title+'</span><button id="dp-cx" style="width:28px;height:28px;background:transparent;border:1px solid rgba(56,189,248,.45);color:#7dd3fc;cursor:pointer;">&#10005;</button></div>'
      +'<video id="dp-cv" autoplay playsinline muted style="width:100%;max-height:55vh;background:#000;border:1px solid rgba(56,189,248,.3);display:block;"></video>'
      +'<div id="dp-cst" style="color:#7dd3fc;font-size:11px;margin-top:6px;text-align:center;">'+L.limit+'</div>'
      +'<div style="display:flex;gap:8px;margin-top:10px;justify-content:center;">'
      +'<button id="dp-cp" style="flex:1;background:#0284c7;border:1px solid #38bdf8;color:#fff;padding:8px;cursor:pointer;font-size:12px;">'+L.photo+'</button>'
      +'<button id="dp-cr" style="flex:1;background:transparent;border:1px solid #38bdf8;color:#7dd3fc;padding:8px;cursor:pointer;font-size:12px;">'+L.video+'</button>'
      +'</div></div>';
    document.body.appendChild(m);
    let stream=null,rec=null,chunks=[],bytes=0,on=false;
    const stop=()=>{if(rec&&on)try{rec.stop();}catch{}if(stream)stream.getTracks().forEach(t=>t.stop());m.remove();};
    m.querySelector("#dp-cx").onclick=stop;
    try{stream=await navigator.mediaDevices.getUserMedia({video:true,audio:true});}
    catch{try{stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false});}catch{stop();return;}}
    const v=m.querySelector("#dp-cv");v.srcObject=stream;
    m.querySelector("#dp-cp").onclick=()=>{
      const cv=document.createElement("canvas");cv.width=v.videoWidth||640;cv.height=v.videoHeight||480;
      cv.getContext("2d").drawImage(v,0,0,cv.width,cv.height);
      cv.toBlob(async(blob)=>{stop();if(blob)await stageFile(blob,"foto.jpg");},"image/jpeg",0.9);
    };
    const rb=m.querySelector("#dp-cr"),st=m.querySelector("#dp-cst");
    rb.onclick=()=>{
      if(!on){
        chunks=[];bytes=0;rec=new MediaRecorder(stream);
        rec.ondataavailable=e=>{if(e.data&&e.data.size>0){chunks.push(e.data);bytes+=e.data.size;st.textContent=(bytes/(1024*1024)).toFixed(1)+" / "+MAX_MB+" MB";if(bytes>=MAX_BYTES&&on){on=false;rec.stop();}}};
        rec.onstop=async()=>{const blob=new Blob(chunks,{type:rec.mimeType||"video/webm"});stop();await stageFile(blob,"video.webm");};
        rec.start(400);on=true;rb.textContent=L.stop;rb.style.background="#dc2626";rb.style.color="#fff";
      }else{on=false;rec.stop();}
    };
  }

  document.addEventListener("click",e=>{
    const b=e.target&&e.target.closest("button");if(!b)return;
    const row=document.getElementById("input-row");if(!row||!row.contains(b))return;
    const t=(b.textContent||"").trim();
    const isCam=b.querySelector("svg")&&!t&&b.id!=="dp-mic-icon-btn"&&b.id!=="send-btn";
    if(t==="+"){
      e.preventDefault();e.stopImmediatePropagation();
      if(window.innerWidth<=640){
        let menu=document.getElementById("dp-plus-menu");
        if(!menu){menu=document.createElement("div");menu.id="dp-plus-menu";row.style.position="relative";row.appendChild(menu);}
        const L=getL();
        menu.innerHTML='<button type="button" id="dp-opt-file">+ '+L.file+'</button><button type="button" id="dp-opt-cam">'+L.title+'</button>';
        menu.querySelector("#dp-opt-file").onclick=(ev)=>{ev.stopPropagation();menu.style.display="none";fileInp.click();};
        menu.querySelector("#dp-opt-cam").onclick=(ev)=>{ev.stopPropagation();menu.style.display="none";if(isMobile)mobInp.click();else openDesktopCam();};
        menu.style.display=menu.style.display==="block"?"none":"block";
      }else{fileInp.click();}
    }else if(isCam){
      e.preventDefault();e.stopImmediatePropagation();
      if(isMobile)mobInp.click();else openDesktopCam();
    }
  },true);

  window.__DP_RENDER_TRAY=renderTray;
})();
(
(function(){
  if(window.__DP_VOICE_WAVE_V2)return;window.__DP_VOICE_WAVE_V2=true;

  function buildWaveBar(){
    const box=document.getElementById("dp-composer-box");
    const row=document.getElementById("input-row");
    if(!box||!row)return null;
    let bar=document.getElementById("dp-voice-wave-bar");
    if(bar)return bar;
    bar=document.createElement("div");bar.id="dp-voice-wave-bar";
    bar.style.cssText="display:none;align-items:center;gap:10px;padding:10px 12px;width:100%;box-sizing:border-box;";
    const cv=document.createElement("canvas");cv.id="dp-wave-cv";cv.height=28;
    cv.style.cssText="flex:1 1 auto;min-width:0;height:28px;display:block;";
    const stopB=document.createElement("button");stopB.id="dp-wave-stop";stopB.type="button";stopB.innerHTML="&#9632;";
    stopB.style.cssText="width:32px;height:32px;background:rgba(15,23,42,.9);border:1px solid rgba(56,189,248,.5);color:#e0f2fe;font-size:11px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;";
    const sendB=document.createElement("button");sendB.id="dp-wave-send";sendB.type="button";sendB.innerHTML="&#8593;";
    sendB.style.cssText="width:32px;height:32px;background:#0284c7;border:1px solid #38bdf8;color:#fff;font-size:15px;font-weight:bold;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;";
    bar.appendChild(cv);bar.appendChild(stopB);bar.appendChild(sendB);box.appendChild(bar);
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

    if(rec&&rec.state!=="inactive"){
      rec.onstop=async()=>{
        stopStream();
        if(!sendIt){const ta=document.getElementById("ta");if(ta&&spoken){ta.value=(ta.value?ta.value+" ":"")+spoken;ta.focus();}return;}
        const ta=document.getElementById("ta");
        if(spoken&&ta){
          ta.value=spoken;window.__DP_MIC_TURN=true;
          if(window.AN01_BRAIN_BRIDGE?.sendFromUI)window.AN01_BRAIN_BRIDGE.sendFromUI();
        }else if(chunks.length){
          const blob=new Blob(chunks,{type:rec.mimeType||"audio/webm"});
          const url=URL.createObjectURL(blob);
          const host=document.getElementById("messages")||document.body;
          const emp=host.querySelector(".empty-msg");if(emp)emp.remove();
          let box=host.lastElementChild?.classList?.contains("dp-stream-seg")?host.lastElementChild:document.getElementById("dp-salvavidas-stream");
          if(!box){box=document.createElement("div");box.id="dp-salvavidas-stream";box.style.cssText="display:flex;flex-direction:column;gap:12px;width:100%;padding:8px 0;box-sizing:border-box;text-align:left;";host.appendChild(box);}
          const u=document.createElement("div");u.style.cssText="margin:4px 0 4px auto;max-width:85%;padding:10px 14px;border:1px solid rgba(56,189,248,.45);background:rgba(15,23,42,.85);color:#f8fafc;font-size:14px;text-align:right;";
          const au=document.createElement("audio");au.src=url;au.controls=true;au.style.cssText="display:block;max-width:240px;height:32px;";
          u.appendChild(au);box.appendChild(u);
          window.__DP_MIC_TURN=true;
          if(window.AN01_BRAIN_BRIDGE?.send)window.AN01_BRAIN_BRIDGE.send("Audio grabado ("+(blob.size/1024).toFixed(1)+" KB)");
        }
      };
      try{rec.stop();}catch{stopStream();}
    }else{
      stopStream();
      const ta=document.getElementById("ta");
      if(!sendIt){if(spoken&&ta){ta.value=(ta.value?ta.value+" ":"")+spoken;ta.focus();}return;}if(sendIt&&spoken&&ta){
        ta.value=spoken;window.__DP_MIC_TURN=true;
        if(window.AN01_BRAIN_BRIDGE?.sendFromUI)window.AN01_BRAIN_BRIDGE.sendFromUI();
      }
    }
    rec=null;recog=null;finalTxt="";interimTxt="";
  }

  async function openWave(){
    if(active)return;
    const bar=buildWaveBar(),row=document.getElementById("input-row");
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
