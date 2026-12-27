(function(){
  if(window.__DP_UNIVERSAL_ATTACH)return;window.__DP_UNIVERSAL_ATTACH=true;
  window.__DP_ACTIVE_DOC=null;

  const fileInp=document.createElement("input");
  fileInp.type="file";
  fileInp.accept="*/*";
  fileInp.multiple=true;
  fileInp.style.display="none";
  document.body.appendChild(fileInp);

  function notifyChat(msg){
    const log=document.querySelector("#chat-log,#messages,.messages,[id*=\"log\"],[class*=\"chat\"]")||document.querySelector("main div,section div");
    if(!log)return;
    const d=document.createElement("div");
    d.className="dp-open-msg";
    d.style.cssText="margin-top:12px;max-width:90%;background:rgba(14,165,233,0.14);border:1px solid rgba(56,189,248,0.38);border-radius:12px;padding:10px 14px;color:#e0f2fe;font-size:13.5px;white-space:pre-wrap;";
    d.textContent=msg;
    log.appendChild(d);
    log.scrollTop=log.scrollHeight;
  }

  async function handleFiles(fileList){
    const files=Array.from(fileList||[]);
    if(!files.length)return;
    for(const f of files){
      try{
        let extracted="";
        // 1. Intentar backend local /_ingest_file si estamos en 127.0.0.1
        if(location.hostname==="127.0.0.1"||location.hostname==="localhost"){
          const buf=await f.arrayBuffer();
          const bytes=new Uint8Array(buf);
          let bin="";for(let i=0;i<bytes.length;i++)bin+=String.fromCharCode(bytes[i]);
          const res=await fetch("/_ingest_file",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({filename:f.name,mime:f.type||"application/octet-stream",b64:btoa(bin)})});
          if(res.ok){
            const jd=await res.json();
            if(jd.ok)extracted=jd.preview||"";
          }
        }
        // 2. Fallback directo en memoria del navegador (funciona tambien en GitHub Pages sin servidor)
        if(!extracted){
          if(f.type.startsWith("text/")||/\.(txt|md|json|csv|py|js|html|css|xml|yaml|yml|sql|log|ts|c|cpp|h|rs|go|java)$/i.test(f.name)){
            extracted=(await f.text()).slice(0,4000);
          }else{
            const ab=await f.arrayBuffer();
            const dec=new TextDecoder("utf-8",{fatal:false}).decode(new Uint8Array(ab.slice(0,12000)));
            const clean=dec.replace(/[^\x20-\x7EÁÉÍÓÚÑáéíóúñ\n]/g," ").replace(/\s+/g," ").trim();
            extracted=clean.slice(0,2500)||`Archivo binario (${f.type||"desconocido"}, ${f.size} bytes) indexado por firma estructural.`;
          }
        }
        window.__DP_ACTIVE_DOC={name:f.name,size:f.size,text:extracted};
        notifyChat(`📎 Archivo cargado en memoria activa: ${f.name} (${(f.size/1024).toFixed(1)} KB)\nYa puedes preguntarme o pedirme que analice, resuma o transforme su contenido.`);
      }catch(err){
        notifyChat(`⚠️ No se pudo leer ${f.name}: ${err.message}`);
      }
    }
  }

  fileInp.addEventListener("change",()=>{handleFiles(fileInp.files);fileInp.value="";});
  window.addEventListener("dragover",e=>{e.preventDefault();});
  window.addEventListener("drop",e=>{e.preventDefault();if(e.dataTransfer&&e.dataTransfer.files)handleFiles(e.dataTransfer.files);});
  window.addEventListener("paste",e=>{if(e.clipboardData&&e.clipboardData.files&&e.clipboardData.files.length)handleFiles(e.clipboardData.files);});

  function mountPlusButton(){
    if(document.getElementById("dp-universal-plus"))return;
    const inp=document.querySelector("textarea,input[type=\"text\"],input:not([type])");
    if(!inp||!inp.parentElement)return;
    const btn=document.createElement("button");
    btn.id="dp-universal-plus";
    btn.type="button";
    btn.title="Adjuntar cualquier archivo (*.*)";
    btn.textContent="+";
    btn.style.cssText="width:36px;height:36px;border-radius:10px;border:1px solid rgba(56,189,248,0.45);background:rgba(56,189,248,0.16);color:#e0f2fe;font-size:20px;font-weight:700;cursor:pointer;margin-right:8px;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;";
    btn.onclick=()=>fileInp.click();
    inp.parentElement.insertBefore(btn,inp);
  }
  setInterval(mountPlusButton,800);
  setTimeout(mountPlusButton,150);
})();
