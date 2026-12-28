(function(){
  if(window.__DP_MULTIMODAL_V1)return;
  window.__DP_MULTIMODAL_V1=true;

  function fixPlaceholder(){
    const ta=document.getElementById("ta")||document.querySelector("textarea");
    if(ta&&ta.placeholder!=="Conversa, crea o adjunta un archivo..."){
      ta.placeholder="Conversa, crea o adjunta un archivo...";
    }
  }
  fixPlaceholder();
  window.addEventListener("load",fixPlaceholder);

  async function sha256Hex(buf){
    const h=await crypto.subtle.digest("SHA-256",buf);
    return Array.from(new Uint8Array(h)).map(b=>b.toString(16).padStart(2,"0")).join("");
  }

  function showBubble(role,text,imgUrl){
    const host=document.getElementById("messages")||document.body;
    const emp=host.querySelector(".empty-msg");
    if(emp)emp.remove();
    let box=document.getElementById("dp-salvavidas-stream");
    if(!box){
      box=document.createElement("div");
      box.id="dp-salvavidas-stream";
      box.style.cssText="display:flex;flex-direction:column;gap:12px;width:100%;padding:8px 0;box-sizing:border-box;text-align:left;";
      host.appendChild(box);
    }
    const d=document.createElement("div");
    d.style.cssText=role==="u"
      ?"margin:6px 0 6px auto;max-width:78%;padding:10px 14px;border:1px solid rgba(56,189,248,.45);background:rgba(15,23,42,.85);color:#f8fafc;white-space:pre-wrap;font-size:14px;text-align:right;"
      :"margin:6px 0;padding:12px 14px;border-left:2px solid #38bdf8;background:rgba(2,6,23,.8);color:#e0f2fe;white-space:pre-wrap;line-height:1.55;font-size:14px;";
    d.textContent=text;
    if(imgUrl){
      const im=document.createElement("img");
      im.src=imgUrl;
      im.style.cssText="display:block;max-width:220px;margin-top:8px;border:1px solid #38bdf8;";
      d.appendChild(im);
    }
    box.appendChild(d);
    host.scrollTop=host.scrollHeight;
  }

  const fileInp=document.createElement("input");
  fileInp.type="file";
  fileInp.style.display="none";
  document.body.appendChild(fileInp);

  fileInp.onchange=async(e)=>{
    const f=e.target.files&&e.target.files[0];
    if(!f)return;
    const buf=await f.arrayBuffer();
    const hex=await sha256Hex(buf);
    const sizeKB=(f.size/1024).toFixed(1);
    let preview="";
    if(/^text|json|xml|csv|javascript|markdown/.test(f.type)||/\.(txt|md|json|py|js|html|css|csv)$/i.test(f.name)){
      preview=new TextDecoder().decode(buf).slice(0,400).replace(/\s+/g," ").trim();
    }
    const imgUrl=f.type.startsWith("image/")?URL.createObjectURL(f):"";
    showBubble("u","Archivo adjunto en RAM: "+f.name+" ("+sizeKB+" KB)",imgUrl);
    const rep="ARCHIVO ABSORBIDO EN MEMORIA ZERO-TRACE\n\n? Nombre: "+f.name+" ("+sizeKB+" KB)\n? Huella SHA-256: "+hex.slice(0,24)+"...\n"
      +(preview?"? Extracto: \""+preview+"...\"\n\n":"\n")
      +"Estoy listo: dime que quieres analizar, verificar o construir a partir de este archivo.";
    if(window.AN01_BRAIN_BRIDGE&&window.AN01_BRAIN_BRIDGE.getContext){
      const c=window.AN01_BRAIN_BRIDGE.getContext();
      c.ssm.topic=f.name;
      c.ssm.facts.push("Archivo cargado: "+f.name+" (SHA256:"+hex.slice(0,12)+")");
    }
    showBubble("b",rep);
    fileInp.value="";
  };

  async function openOpticalCamera(){
    let modal=document.getElementById("dp-cam-modal");
    if(modal){modal.remove();return;}
    modal=document.createElement("div");
    modal.id="dp-cam-modal";
    modal.style.cssText="position:fixed;inset:0;background:rgba(2,6,23,.92);z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;";
    modal.innerHTML='<div style="border:1px solid #38bdf8;background:#000;padding:16px;max-width:480px;width:100%;text-align:center;">'
      +'<div style="color:#38bdf8;font-family:monospace;margin-bottom:10px;font-size:13px;">SENSOR OPTICO SOBERANO ? ZERO-TRACE RAM</div>'
      +'<video id="dp-cam-vid" autoplay playsinline style="width:100%;border:1px solid rgba(56,189,248,.4);background:#020617;"></video>'
      +'<div style="display:flex;gap:10px;margin-top:12px;justify-content:center;">'
      +'<button id="dp-cam-snap" style="background:#0284c7;border:1px solid #38bdf8;color:#fff;padding:8px 16px;cursor:pointer;font-weight:bold;">Capturar y Analizar</button>'
      +'<button id="dp-cam-close" style="background:transparent;border:1px solid #38bdf8;color:#7dd3fc;padding:8px 16px;cursor:pointer;">Cerrar</button>'
      +'</div></div>';
    document.body.appendChild(modal);
    let stream=null;
    const stopCam=()=>{if(stream)stream.getTracks().forEach(t=>t.stop());modal.remove();};
    modal.querySelector("#dp-cam-close").onclick=stopCam;
    try{
      stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"},audio:false});
      const vid=modal.querySelector("#dp-cam-vid");
      vid.srcObject=stream;
      modal.querySelector("#dp-cam-snap").onclick=async()=>{
        const cv=document.createElement("canvas");
        cv.width=vid.videoWidth||640;cv.height=vid.videoHeight||480;
        const cx=cv.getContext("2d");cx.drawImage(vid,0,0,cv.width,cv.height);
        const dataUrl=cv.toDataURL("image/jpeg",0.85);
        const blob=await (await fetch(dataUrl)).blob();
        const hex=await sha256Hex(await blob.arrayBuffer());
        stopCam();
        showBubble("u","Captura optica ("+cv.width+"x"+cv.height+" px)",dataUrl);
        showBubble("b","FOTOGRAMA OPTICO SELLADO EN RAM\n\n? Resolucion: "+cv.width+"x"+cv.height+" px\n? Huella SHA-256: "+hex.slice(0,24)+"...\n? Estado: Procesado localmente sin subir a ningun servidor.\n\n?Que deseas que evaluemos sobre esta captura?");
      };
    }catch(err){
      stopCam();
      showBubble("b","No se detecto camara activa o el navegador requiere permiso de camara para capturar.");
    }
  }

  document.addEventListener("click",e=>{
    const btn=e.target&&e.target.closest("button");
    if(!btn)return;
    const txt=(btn.textContent||"").trim();
    const html=(btn.innerHTML||"").toLowerCase();
    if(txt==="+"){
      e.preventDefault();e.stopImmediatePropagation();
      fileInp.click();
    }else if(html.includes("camera")||(html.includes("rect")&&html.includes("circle")&&btn.id!=="dp-mic-icon-btn")){
      e.preventDefault();e.stopImmediatePropagation();
      openOpticalCamera();
    }else if(txt==="Cerrar"||txt==="Limpiar"){
      e.preventDefault();e.stopImmediatePropagation();
      try{sessionStorage.removeItem("an01_ctx");}catch{}
      const host=document.getElementById("messages");
      if(host)host.innerHTML='<div class="empty-msg">Cuando uno Es y Est\u00e1, el sendero se teje al explorar...</div>';
    }
  },true);
})();