(function(){
  if(window.__DP_ATT_CHAT_V100)return;window.__DP_ATT_CHAT_V100=true;
  const MAX_MB=50;
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function getFeed(){const i=gInp();if(!i)return document.body;let p=i.parentElement;while(p&&p!==document.body){if(p.previousElementSibling)return p.previousElementSibling;p=p.parentElement;}return document.body;}
  function fmtSize(b){return b<1048576?(b/1024).toFixed(1)+" KB":(b/1048576).toFixed(2)+" MB";}
  function detectKind(f){
    const n=(f.name||"").toLowerCase(),t=(f.type||"").toLowerCase();
    if(t.startsWith("audio/")||/\.(mp3|wav|ogg|m4a|flac)$/.test(n))return "audio";
    if(t.startsWith("video/")||/\.(mp4|webm|mov|mkv|avi)$/.test(n))return "video";
    if(t.startsWith("image/")||/\.(png|jpg|jpeg|webp|gif|svg)$/.test(n))return "image";
    if(/\.pdf$/.test(n)||t==="application/pdf")return "pdf";
    if(/\.(py|js|ts|html|css|json|md|txt|csv|xml|sql|sh|ps1|yaml|yml|c|cpp|rs|go|java)$/.test(n)||t.startsWith("text/"))return "code";
    return "binary";
  }
  async function processFile(f){
    if(!f)return;
    const old=document.getElementById("dp-att-badge");if(old)old.remove();
    if(f.size>MAX_MB*1048576){alert("L\u00edmite m\u00e1ximo: "+MAX_MB+" MB");return;}
    const kind=detectKind(f),sz=fmtSize(f.size),url=URL.createObjectURL(f);
    let txt="";
    if(kind==="code"||kind==="pdf"){try{txt=await f.text();}catch{}}
    window.__DP_LAST_ATT={name:f.name,size:sz,kind:kind,type:f.type||kind,text:txt,url:url,fresh:true};

    const feed=getFeed(),row=document.createElement("div");
    row.style.cssText="display:flex;justify-content:flex-end;margin:10px 0;";
    const card=document.createElement("div");
    card.style.cssText="max-width:82%;padding:10px 14px;background:rgba(56,189,248,0.08);border:1px solid #38bdf8;color:#e0f2fe;font-family:monospace;font-size:12px;";
    card.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;"><span>\ud83d\udcce <strong>${f.name}</strong></span><span style="color:#7dd3fc;font-size:11px;">${kind.toUpperCase()} \u00b7 ${sz} \u00b7 CARGADO</span></div>`;
    if(kind==="audio"){const au=document.createElement("audio");au.controls=true;au.src=url;au.style.cssText="width:100%;margin-top:8px;height:32px;";card.appendChild(au);}
    else if(kind==="video"){const vd=document.createElement("video");vd.controls=true;vd.src=url;vd.style.cssText="width:100%;max-height:220px;margin-top:8px;border:1px solid rgba(56,189,248,0.3);";card.appendChild(vd);}
    else if(kind==="image"){const im=document.createElement("img");im.src=url;im.style.cssText="max-width:100%;max-height:200px;margin-top:8px;border:1px solid rgba(56,189,248,0.3);";card.appendChild(im);}
    else if(kind==="code"&&txt){const pre=document.createElement("pre");pre.style.cssText="margin-top:8px;padding:8px;background:#010409;border:1px solid rgba(56,189,248,0.22);max-height:130px;overflow:auto;font-size:11px;color:#a5f3fc;white-space:pre-wrap;";pre.textContent=txt.slice(0,600)+(txt.length>600?"\n...":"");card.appendChild(pre);}
    row.appendChild(card);feed.appendChild(row);feed.scrollTop=feed.scrollHeight;
    const inp=gInp();if(inp)inp.focus();
  }
  function mountPlus(){
    if(document.getElementById("dp-plus-btn"))return;
    const inp=gInp();if(!inp||!inp.parentElement)return;
    const bar=inp.parentElement;
    const fi=document.createElement("input");fi.type="file";fi.accept="*/*";fi.style.display="none";
    fi.onchange=(e)=>{const f=e.target.files&&e.target.files[0];if(f)processFile(f);fi.value="";};
    const btn=document.createElement("button");btn.id="dp-plus-btn";btn.type="button";btn.title="Adjuntar cualquier archivo (PDF, c\u00f3digo, audio, video, imagen hasta 50 MB)";
    btn.style.cssText="width:36px;height:36px;border:1px solid rgba(56,189,248,0.35);background:rgba(255,255,255,0.03);color:#e0f2fe;font-size:18px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;margin-right:8px;flex-shrink:0;";
    btn.textContent="+";btn.onclick=()=>fi.click();
    bar.insertBefore(btn,inp);bar.appendChild(fi);
    window.addEventListener("dragover",(e)=>e.preventDefault());
    window.addEventListener("drop",(e)=>{if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){e.preventDefault();processFile(e.dataTransfer.files[0]);}});
  }
  setInterval(mountPlus,250);setTimeout(mountPlus,40);
})();