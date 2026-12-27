(function(){
  if(window.__DP_ATTACH_V102)return;window.__DP_ATTACH_V102=true;
  window.__DP_ACTIVE_DOC=null;document.title="AN/01";
  const obs=new MutationObserver(()=>{if(document.title!=="AN/01")document.title="AN/01";});
  const tEl=document.querySelector("title");if(tEl)obs.observe(tEl,{childList:true});
  const fileInp=document.createElement("input");
  fileInp.type="file";fileInp.accept="*/*";fileInp.multiple=true;fileInp.style.display="none";
  document.body.appendChild(fileInp);
  function showNotice(txt){
    const log=document.querySelector("#chat-log,#messages,.messages,[id*=\"log\"],[class*=\"chat\"]")||document.querySelector("main div,section div");
    if(!log)return;const d=document.createElement("div");d.className="dp-open-msg";
    d.style.cssText="margin-top:12px;max-width:90%;background:rgba(22,163,74,0.15);border:1px solid rgba(34,197,94,0.40);border-radius:0px;padding:10px 14px;color:#e0f2fe;font-size:13.5px;white-space:pre-wrap;";
    d.textContent=txt;log.appendChild(d);log.scrollTop=log.scrollHeight;
  }
  async function processFiles(list){
    for(const f of Array.from(list||[])){
      try{
        let extracted="";
        if(location.hostname==="127.0.0.1"||location.hostname==="localhost"){
          const ab=await f.arrayBuffer();const u8=new Uint8Array(ab);
          let b="";for(let i=0;i<u8.length;i++)b+=String.fromCharCode(u8[i]);
          const r=await fetch("/_ingest_file",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({filename:f.name,mime:f.type||"application/octet-stream",b64:btoa(b)})});
          if(r.ok){const jd=await r.json();if(jd.ok)extracted=jd.preview||"";}
        }
        if(!extracted){
          if(f.type.startsWith("text/")||/\.(txt|md|json|csv|py|js|html|css|xml|yaml|yml|sql|log|ts|c|cpp|h|rs|go|java)$/i.test(f.name)){extracted=(await f.text()).slice(0,4500);}
          else{const ab=await f.arrayBuffer();const dec=new TextDecoder("utf-8",{fatal:false}).decode(new Uint8Array(ab.slice(0,16000)));extracted=dec.replace(/[^\x20-\x7EÁÉÍÓÚÑáéíóúñ\n]/g," ").replace(/\s+/g," ").trim().slice(0,2500)||`Archivo (${f.size} bytes) cargado.`;}}
        window.__DP_ACTIVE_DOC={name:f.name,size:f.size,text:extracted};
        showNotice(`window.__DP_LAST_ATT={name:f.name,size:(f.size/1024).toFixed(1)+' KB',text:txt||'',fresh:true};// Adjunto listo: ${f.name} (${(f.size/1024).toFixed(1)} KB)`);
      }catch(e){showNotice(`Error leyendo ${f.name}: ${e.message}`);}
    }
  }
  fileInp.addEventListener("change",()=>{processFiles(fileInp.files);fileInp.value="";});
  window.addEventListener("dragover",e=>e.preventDefault());
  window.addEventListener("drop",e=>{e.preventDefault();if(e.dataTransfer&&e.dataTransfer.files.length)processFiles(e.dataTransfer.files);});
  window.addEventListener("paste",e=>{if(e.clipboardData&&e.clipboardData.files&&e.clipboardData.files.length)processFiles(e.clipboardData.files);});
  document.addEventListener("click",(e)=>{const btn=e.target&&e.target.closest("button");if(!btn)return;const t=(btn.textContent||"").trim();const aria=(btn.getAttribute("aria-label")||btn.title||"").toLowerCase();if(t==="+"||aria.includes("adjunt")||aria.includes("attach")||aria.includes("archivo")){e.preventDefault();e.stopPropagation();fileInp.click();}},true);
})();
