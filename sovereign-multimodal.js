(function(){
  if(window.__DP_MM_V11)return;window.__DP_MM_V11=true;
  const SER={
    es:{ph:"Solo tienes que Ser",cl:"Cerrar"},
    en:{ph:"You just have to Be",cl:"Close"},
    fr:{ph:"Il te suffit d'\u00catre",cl:"Fermer"},
    de:{ph:"Du musst nur Sein",cl:"Schlie\u00dfen"},
    pt:{ph:"Voc\u00ea s\u00f3 precisa Ser",cl:"Fechar"},
    it:{ph:"Devi solo Essere",cl:"Chiudi"},
    tr:{ph:"Sadece Olman yeterli",cl:"Kapat"},
    ru:{ph:"\u0422\u0435\u0431\u0435 \u043d\u0443\u0436\u043d\u043e \u0442\u043e\u043b\u044c\u043a\u043e \u0411\u044b\u0442\u044c",cl:"\u0417\u0430\u043a\u0440\u044b\u0442\u044c"},
    zh:{ph:"\u4f60\u53ea\u9700\u5b58\u5728",cl:"\u5173\u95ed"},
    ja:{ph:"\u305f\u3060\u5728\u308b\u3060\u3051\u3067\u3044\u3044",cl:"\u9589\u3058\u308b"},
    ko:{ph:"\uadf8\uc800 \uc874\uc7ac\ud558\uae30\ub9cc \ud558\uba74 \ub429\ub2c8\ub2e4",cl:"\ub2eb\uae30"},
    ar:{ph:"\u0639\u0644\u064a\u0643 \u0641\u0642\u0637 \u0623\u0646 \u062a\u0643\u0648\u0646",cl:"\u0625\u063a\u0644\u0627\u0642"},
    hi:{ph:"\u0924\u0941\u092e\u094d\u0939\u0947\u0902 \u092c\u0938 \u0939\u094b\u0928\u093e \u0939\u0948",cl:"\u092c\u0902\u0926 \u0915\u0930\u0947\u0902"},
    nl:{ph:"Je hoeft alleen maar te Zijn",cl:"Sluiten"}
  };

  function getCode(){
    const le=document.querySelector("#chat-header .dp-lang-wrap,#chat-header #lang-btn");
    const raw=(le?le.textContent:document.documentElement.lang||"ES");
    const m=String(raw).match(/\b(ES|EN|FR|DE|PT|IT|TR|RU|ZH|JA|KO|AR|HI|NL)\b/i);
    return m?m[1].toLowerCase():"es";
  }

  const origSetAttr=Element.prototype.setAttribute;
  Element.prototype.setAttribute=function(name,val){
    if(this.id==="ta"&&String(name).toLowerCase()==="placeholder"&&String(val||"").length>24){
      const d=SER[getCode()]||SER.es;
      return origSetAttr.call(this,name,d.ph);
    }
    return origSetAttr.call(this,name,val);
  };

  function mountAndSync(){
    const hdr=document.getElementById("chat-header"),cb=document.getElementById("close-ritual");
    const le=document.querySelector(".dp-lang-wrap")||document.getElementById("lang-btn");
    if(hdr&&cb&&le&&le.parentElement!==hdr)hdr.insertBefore(le,cb);
    const d=SER[getCode()]||SER.es;
    const ta=document.getElementById("ta");if(ta)origSetAttr.call(ta,"placeholder",d.ph);
    if(cb)cb.textContent="\u2715";
  }

  mountAndSync();
  setTimeout(mountAndSync,250);
  document.addEventListener("click",e=>{
    if(e.target&&e.target.closest(".dp-lang-wrap,#lang-btn")){
      setTimeout(mountAndSync,50);
      setTimeout(mountAndSync,200);
    }
  },false);

  (function initMobilePlusMenu(){
    const row=document.getElementById("input-row");
    if(!row)return;
    const plusBtn=Array.from(row.querySelectorAll("button")).find(b=>(b.textContent||"").trim()==="+");
    const camBtn=row.querySelectorAll("button")[1];
    if(!plusBtn||!camBtn)return;
    const menu=document.createElement("div");
    menu.id="dp-plus-menu";
    menu.innerHTML='<button type="button" id="dp-opt-file">+ Archivo</button><button type="button" id="dp-opt-cam">Camara</button>';
    row.style.position="relative";
    row.appendChild(menu);
    plusBtn.addEventListener("click",e=>{
      if(window.innerWidth<=640){
        e.preventDefault();e.stopImmediatePropagation();
        menu.style.display=menu.style.display==="block"?"none":"block";
      }
    },true);
    menu.querySelector("#dp-opt-file").onclick=(e)=>{e.stopPropagation();menu.style.display="none";window.__DP_FORCE_FILE=true;plusBtn.click();};
    menu.querySelector("#dp-opt-cam").onclick=(e)=>{e.stopPropagation();menu.style.display="none";camBtn.click();};
    document.addEventListener("click",()=>{menu.style.display="none";});
  })();

})();

(
(function(){
  if(window.__DP_CAM_UNIVERSAL)return;window.__DP_CAM_UNIVERSAL=true;
  const MAX_MB=25,MAX_BYTES=MAX_MB*1024*1024;
  const isMobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  async function sha256(buf){
    const h=await crypto.subtle.digest("SHA-256",buf);
    return Array.from(new Uint8Array(h)).map(b=>b.toString(16).padStart(2,"0")).join("");
  }

  function pushMedia(name,mbStr,hex,el){
    const host=document.getElementById("messages")||document.body;
    const emp=host.querySelector(".empty-msg");if(emp)emp.remove();
    let box=document.getElementById("dp-salvavidas-stream");
    if(!box){box=document.createElement("div");box.id="dp-salvavidas-stream";box.style.cssText="display:flex;flex-direction:column;gap:12px;width:100%;padding:8px 0;box-sizing:border-box;text-align:left;";}
    if(host.lastElementChild!==box)host.appendChild(box);
    const u=document.createElement("div");
    u.style.cssText="margin:4px 0 4px auto;max-width:85%;padding:10px 14px;border:1px solid rgba(56,189,248,.45);background:rgba(15,23,42,.85);color:#f8fafc;font-size:14px;text-align:right;";
    u.textContent=name+" ("+mbStr+" MB)";
    u.appendChild(el);box.appendChild(u);
    const b=document.createElement("div");
    b.style.cssText="margin:4px 0;padding:12px 14px;border-left:2px solid #38bdf8;background:rgba(2,6,23,.8);color:#e0f2fe;white-space:pre-wrap;font-size:14px;";
    b.textContent="CAPTURA SELLADA EN RAM (LIMITE "+MAX_MB+" MB)\n? Archivo: "+name+" ("+mbStr+" MB)\n? SHA-256: "+hex.slice(0,24)+"...";
    box.appendChild(b);host.scrollTop=host.scrollHeight;
  }

  function warnLimit(sizeBytes){
    const host=document.getElementById("messages")||document.body;
    const emp=host.querySelector(".empty-msg");if(emp)emp.remove();
    let box=document.getElementById("dp-salvavidas-stream");
    if(!box){box=document.createElement("div");box.id="dp-salvavidas-stream";box.style.cssText="display:flex;flex-direction:column;gap:12px;width:100%;padding:8px 0;box-sizing:border-box;text-align:left;";host.appendChild(box);}
    const b=document.createElement("div");
    b.style.cssText="margin:4px 0;padding:12px 14px;border-left:2px solid #f59e0b;background:rgba(2,6,23,.85);color:#fde68a;font-size:13px;";
    b.textContent="El archivo ("+(sizeBytes/(1024*1024)).toFixed(1)+" MB) supera el limite maximo permitido de "+MAX_MB+" MB en memoria RAM.";
    box.appendChild(b);host.scrollTop=host.scrollHeight;
  }

  const mobInp=document.createElement("input");
  mobInp.type="file";mobInp.accept="image/*,video/*";mobInp.setAttribute("capture","environment");mobInp.style.display="none";
  document.body.appendChild(mobInp);
  mobInp.onchange=async(e)=>{
    const f=e.target.files&&e.target.files[0];mobInp.value="";if(!f)return;
    if(f.size>MAX_BYTES){warnLimit(f.size);return;}
    const hex=await sha256(await f.arrayBuffer());
    const el=document.createElement(f.type.startsWith("video/")?"video":"img");
    el.src=URL.createObjectURL(f);if(f.type.startsWith("video/")){el.controls=true;el.playsInline=true;}
    el.style.cssText="display:block;max-width:100%;max-height:240px;margin-top:8px;border:1px solid #38bdf8;";
    pushMedia(f.name,(f.size/(1024*1024)).toFixed(2),hex,el);
  };

  async function openDesktopCam(){
    if(document.getElementById("dp-cam-modal"))return;
    const m=document.createElement("div");m.id="dp-cam-modal";
    m.style.cssText="position:fixed;inset:0;background:rgba(2,6,23,.94);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;";
    m.innerHTML='<div style="border:1px solid #38bdf8;background:#02060c;padding:14px;width:100%;max-width:460px;">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;color:#38bdf8;font-size:11px;"><span>CAMARA ? MAX '+MAX_MB+' MB (ZERO-TRACE RAM)</span><button id="dp-cx" style="width:28px;height:28px;background:transparent;border:1px solid rgba(56,189,248,.45);color:#7dd3fc;cursor:pointer;">&#10005;</button></div>'
      +'<video id="dp-cv" autoplay playsinline muted style="width:100%;max-height:55vh;background:#000;border:1px solid rgba(56,189,248,.3);display:block;"></video>'
      +'<div id="dp-cst" style="color:#7dd3fc;font-size:11px;margin-top:6px;text-align:center;">Foto o Video (maximo '+MAX_MB+' MB)</div>'
      +'<div style="display:flex;gap:8px;margin-top:10px;justify-content:center;">'
      +'<button id="dp-cp" style="flex:1;background:#0284c7;border:1px solid #38bdf8;color:#fff;padding:8px;cursor:pointer;font-size:12px;">Sacar Foto</button>'
      +'<button id="dp-cr" style="flex:1;background:transparent;border:1px solid #38bdf8;color:#7dd3fc;padding:8px;cursor:pointer;font-size:12px;">Grabar Video (max '+MAX_MB+' MB)</button>'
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
        if(blob.size>MAX_BYTES){stop();warnLimit(blob.size);return;}
        const hex=await sha256(await blob.arrayBuffer());
        const url=URL.createObjectURL(blob);stop();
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
            st.textContent="Grabando: "+(bytes/(1024*1024)).toFixed(1)+" / "+MAX_MB+" MB";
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
        rec.start(400);on=true;rb.textContent="Detener";rb.style.background="#dc2626";rb.style.color="#fff";
      }else{on=false;rec.stop();}
    };
  }

  document.addEventListener("click",e=>{
    const b=e.target&&e.target.closest("button");if(!b)return;
    const isCam=b.id==="dp-opt-cam"||(b.closest("#input-row")&&b.querySelector("svg")&&!(b.textContent||"").trim()&&b.id!=="dp-mic-icon-btn"&&b.id!=="send-btn");
    if(isCam){
      e.preventDefault();e.stopImmediatePropagation();
      const ta=document.getElementById("ta");if(ta)ta.value="";
      if(isMobile)mobInp.click();else openDesktopCam();
    }
  },true);
})();