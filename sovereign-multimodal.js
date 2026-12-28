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
    const ta=document.getElementById("ta");
    if(ta&&!document.getElementById("dp-plus-btn")){
      const pb=document.createElement("button");pb.id="dp-plus-btn";pb.type="button";pb.textContent="+";
      pb.style.cssText="width:42px;height:42px;border:1px solid rgba(56,189,248,.35);background:rgba(255,255,255,.03);color:#7dd3fc;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;padding:0;margin:0;box-sizing:border-box;border-radius:0;font-size:18px;line-height:1;";
      row.insertBefore(pb,ta);
    }
    if(ta&&!document.getElementById("dp-cam-btn")){
      const cb=document.createElement("button");cb.id="dp-cam-btn";cb.type="button";
      cb.style.cssText="width:42px;height:42px;border:1px solid rgba(56,189,248,.35);background:rgba(255,255,255,.03);color:#7dd3fc;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;padding:0;margin:0;box-sizing:border-box;border-radius:0;";
      cb.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>';
      row.insertBefore(cb,ta);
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
