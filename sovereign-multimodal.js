(function(){
  if(window.__DP_MM_CLEAN)return;window.__DP_MM_CLEAN=true;
  const MAX_MB=25,MAX_BYTES=MAX_MB*1024*1024;
  const isMobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  const CAM_I18N={
    es:{title:"C\u00e1mara",photo:"Foto",video:"V\u00eddeo",stop:"Detener",file:"Archivo",limit:"M\u00e1x "+MAX_MB+" MB",over:"Supera "+MAX_MB+" MB."},
    en:{title:"Camera",photo:"Photo",video:"Video",stop:"Stop",file:"File",limit:"Max "+MAX_MB+" MB",over:"Exceeds "+MAX_MB+" MB."},
    fr:{title:"Cam\u00e9ra",photo:"Photo",video:"Vid\u00e9o",stop:"Arr\u00eater",file:"Fichier",limit:"Max "+MAX_MB+" Mo",over:"D\u00e9passe "+MAX_MB+" Mo."},
    de:{title:"Kamera",photo:"Foto",video:"Video",stop:"Stopp",file:"Datei",limit:"Max "+MAX_MB+" MB",over:"\u00dcber "+MAX_MB+" MB."},
    it:{title:"Fotocamera",photo:"Foto",video:"Video",stop:"Ferma",file:"File",limit:"Max "+MAX_MB+" MB",over:"Oltre "+MAX_MB+" MB."},
    pt:{title:"C\u00e2mera",photo:"Foto",video:"V\u00eddeo",stop:"Parar",file:"Arquivo",limit:"M\u00e1x "+MAX_MB+" MB",over:"Excede "+MAX_MB+" MB."},
    ca:{title:"C\u00e0mera",photo:"Foto",video:"V\u00eddeo",stop:"Aturar",file:"Fitxer",limit:"M\u00e0x "+MAX_MB+" MB",over:"Supera "+MAX_MB+" MB."},
    ru:{title:"\u041a\u0430\u043c\u0435\u0440\u0430",photo:"\u0424\u043e\u0442\u043e",video:"\u0412\u0438\u0434\u0435\u043e",stop:"\u0421\u0442\u043e\u043f",file:"\u0424\u0430\u0439\u043b",limit:"\u041c\u0430\u043a\u0441 "+MAX_MB+" \u041c\u0411",over:"> "+MAX_MB+" \u041c\u0411."},
    ar:{title:"\u0643\u0627\u0645\u064a\u0631\u0627",photo:"\u0635\u0648\u0631\u0629",video:"\u0641\u064a\u062f\u064a\u0648",stop:"\u0625\u064a\u0642\u0627\u0641",file:"\u0645\u0644\u0641",limit:"\u0627\u0644\u062d\u062f "+MAX_MB+" MB",over:"> "+MAX_MB+" MB."},
    zh:{title:"\u76f8\u673a",photo:"\u7167\u7247",video:"\u89c6\u9891",stop:"\u505c\u6b62",file:"\u6587\u4ef6",limit:"\u6700\u5927 "+MAX_MB+" MB",over:"> "+MAX_MB+" MB."},
    ja:{title:"\u30ab\u30e1\u30e9",photo:"\u5199\u771f",video:"\u52d5\u753b",stop:"\u505c\u6b62",file:"\u30d5\u30a1\u30a4\u30eb",limit:"\u6700\u5927 "+MAX_MB+" MB",over:"> "+MAX_MB+" MB."},
    ko:{title:"\uce74\uba54\ub77c",photo:"\uc0ac\uc9c4",video:"\ub3d9\uc601\uc0c1",stop:"\uc911\uc9c0",file:"\ud30c\uc77c",limit:"\ucd5c\ub300 "+MAX_MB+" MB",over:"> "+MAX_MB+" MB."},
    hi:{title:"\u0915\u0948\u092e\u0930\u093e",photo:"\u092b\u093c\u094b\u091f\u094b",video:"\u0935\u0940\u0921\u093f\u092f\u094b",stop:"\u0930\u094b\u0915\u0947\u0902",file:"\u092b\u093c\u093e\u0907\u0932",limit:"\u0905\u0927\u093f\u0915\u0924\u092e "+MAX_MB+" MB",over:"> "+MAX_MB+" MB."},
    tr:{title:"Kamera",photo:"Foto\u011fraf",video:"Video",stop:"Durdur",file:"Dosya",limit:"Maks "+MAX_MB+" MB",over:"> "+MAX_MB+" MB."}
  };

  function getL(){
    const c=(window.__DP_GET_LANG?window.__DP_GET_LANG():localStorage.getItem("dp_ui_lang")||"es").toLowerCase();
    return CAM_I18N[c]||CAM_I18N.es;
  }

  async function sha256(buf){
    const h=await crypto.subtle.digest("SHA-256",buf);
    return Array.from(new Uint8Array(h)).map(b=>b.toString(16).padStart(2,"0")).join("");
  }
  function pushMedia(name,mbStr,hex,el){
    const host=document.getElementById("messages")||document.body;
    const emp=host.querySelector(".empty-msg");if(emp)emp.remove();
    let box=document.getElementById("dp-salvavidas-stream");
    if(!box){
      box=document.createElement("div");box.id="dp-salvavidas-stream";
      box.style.cssText="display:flex;flex-direction:column;gap:12px;width:100%;padding:8px 0;box-sizing:border-box;text-align:left;";
    }
    if(host.lastElementChild!==box)host.appendChild(box);
    const u=document.createElement("div");
    u.style.cssText="margin:4px 0 4px auto;max-width:85%;padding:10px 14px;border:1px solid rgba(56,189,248,.45);background:rgba(15,23,42,.85);color:#f8fafc;font-size:14px;text-align:right;";
    u.textContent=name+" ("+mbStr+" MB)";
    if(el)u.appendChild(el);box.appendChild(u);
    const b=document.createElement("div");
    b.style.cssText="margin:4px 0;padding:12px 14px;border-left:2px solid #38bdf8;background:rgba(2,6,23,.8);color:#e0f2fe;white-space:pre-wrap;font-size:14px;";
    b.textContent=name+" ("+mbStr+" MB)\nSHA-256: "+hex.slice(0,24)+"...";
    box.appendChild(b);host.scrollTop=host.scrollHeight;
  }

  const mobInp=document.createElement("input");
  mobInp.type="file";mobInp.accept="image/*,video/*";
  mobInp.setAttribute("capture","environment");mobInp.style.display="none";
  document.body.appendChild(mobInp);

  mobInp.onchange=async(e)=>{
    const f=e.target.files&&e.target.files[0];mobInp.value="";if(!f)return;
    const L=getL();
    if(f.size>MAX_BYTES){pushMedia(f.name,(f.size/(1024*1024)).toFixed(1),L.over,null);return;}
    const hex=await sha256(await f.arrayBuffer());
    const el=document.createElement(f.type.startsWith("video/")?"video":"img");
    el.src=URL.createObjectURL(f);if(f.type.startsWith("video/")){el.controls=true;el.playsInline=true;}
    el.style.cssText="display:block;max-width:100%;max-height:240px;margin-top:8px;border:1px solid #38bdf8;";
    pushMedia(f.name,(f.size/(1024*1024)).toFixed(2),hex,el);
  };

  (function initMobilePlusMenu(){
    const row=document.getElementById("input-row");if(!row)return;
    const plusBtn=Array.from(row.querySelectorAll("button")).find(b=>(b.textContent||"").trim()==="+");
    if(!plusBtn)return;
    const menu=document.createElement("div");menu.id="dp-plus-menu";
    row.style.position="relative";row.appendChild(menu);
    plusBtn.addEventListener("click",e=>{
      if(window.innerWidth<=640){
        e.preventDefault();e.stopImmediatePropagation();
        const L=getL();
        menu.innerHTML='<button type="button" id="dp-opt-file">+ '+L.file+'</button><button type="button" id="dp-opt-cam">'+L.title+'</button>';
        menu.querySelector("#dp-opt-file").onclick=(ev)=>{ev.stopPropagation();menu.style.display="none";const fi=document.querySelector('input[type="file"]:not([capture])');if(fi)fi.click();};
        menu.querySelector("#dp-opt-cam").onclick=(ev)=>{ev.stopPropagation();menu.style.display="none";if(isMobile)mobInp.click();else openDesktopCam();};
        menu.style.display=menu.style.display==="block"?"none":"block";
      }
    },true);
    document.addEventListener("click",()=>{menu.style.display="none";});
  })();

  async function openDesktopCam(){
    if(document.getElementById("dp-cam-modal"))return;
    const L=getL();
    const m=document.createElement("div");m.id="dp-cam-modal";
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
      cv.toBlob(async(blob)=>{
        if(!blob)return;
        const hex=await sha256(await blob.arrayBuffer());
        const url=cv.toDataURL("image/jpeg",0.92);stop();
        const im=document.createElement("img");im.src=url;im.style.cssText="display:block;max-width:100%;max-height:240px;margin-top:8px;border:1px solid #38bdf8;";
        pushMedia("foto.jpg",(blob.size/(1024*1024)).toFixed(2),hex,im);
      },"image/jpeg",0.88);
    };

    const rb=m.querySelector("#dp-cr"),st=m.querySelector("#dp-cst");
    rb.onclick=()=>{
      if(!on){
        chunks=[];bytes=0;rec=new MediaRecorder(stream);
        rec.ondataavailable=e=>{
          if(e.data&&e.data.size>0){
            chunks.push(e.data);bytes+=e.data.size;
            st.textContent=(bytes/(1024*1024)).toFixed(1)+" / "+MAX_MB+" MB";
            if(bytes>=MAX_BYTES&&on){on=false;rec.stop();}
          }
        };
        rec.onstop=async()=>{
          const blob=new Blob(chunks,{type:rec.mimeType||"video/webm"});
          const hex=await sha256(await blob.arrayBuffer());stop();
          const ve=document.createElement("video");ve.src=URL.createObjectURL(blob);ve.controls=true;ve.playsInline=true;
          ve.style.cssText="display:block;max-width:100%;max-height:240px;margin-top:8px;border:1px solid #38bdf8;";
          pushMedia("video.webm",(blob.size/(1024*1024)).toFixed(2),hex,ve);
        };
        rec.start(400);on=true;rb.textContent=L.stop;rb.style.background="#dc2626";rb.style.color="#fff";
      }else{on=false;rec.stop();}
    };
  }

  document.addEventListener("click",e=>{
    const b=e.target&&e.target.closest("button");if(!b)return;
    const isCam=b.closest("#input-row")&&b.querySelector("svg")&&!(b.textContent||"").trim()&&b.id!=="dp-mic-icon-btn"&&b.id!=="send-btn";
    if(isCam){
      e.preventDefault();e.stopImmediatePropagation();
      const ta=document.getElementById("ta");if(ta)ta.value="";
      if(isMobile)mobInp.click();else openDesktopCam();
    }
  },true);
})();
