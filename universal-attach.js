(function(){
  if(window.__DP_ATT_V360)return;window.__DP_ATT_V360=true;
  const MAX_MB=50;
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function getFeed(){const i=gInp();if(!i)return document.body;let p=i.parentElement;while(p&&p!==document.body){if(p.previousElementSibling)return p.previousElementSibling;p=p.parentElement;}return document.body;}
  function fmtSize(b){return b<1048576?(b/1024).toFixed(1)+" KB":(b/1048576).toFixed(2)+" MB";}
  function kindOf(f){
    const n=(f.name||"").toLowerCase(),t=(f.type||"").toLowerCase();
    if(t.startsWith("audio/")||/\.(mp3|wav|ogg|m4a|flac)$/.test(n))return "audio";
    if(t.startsWith("video/")||/\.(mp4|webm|mov|mkv|avi)$/.test(n))return "video";
    if(t.startsWith("image/")||/\.(png|jpg|jpeg|webp|gif|svg)$/.test(n))return "image";
    if(/\.pdf$/.test(n)||t==="application/pdf")return "pdf";
    if(/\.(py|js|ts|html|css|json|md|txt|csv|xml|sql|sh|ps1|yaml|yml|c|cpp|rs|go|java)$/.test(n)||t.startsWith("text/"))return "code";
    return "binary";
  }
  function toDataUrl(f){return new Promise((res)=>{const r=new FileReader();r.onload=()=>res(r.result||"");r.onerror=()=>res("");r.readAsDataURL(f);});}
  async function loadFile(f){
    if(!f)return;
    if(f.size>MAX_MB*1048576){alert("L\u00edmite: "+MAX_MB+" MB");return;}
    const k=kindOf(f),sz=fmtSize(f.size);let txt="",durl="";
    if(k==="code"){try{txt=await f.text();}catch{}}
    else if(k==="image"||k==="audio"||k==="video"){durl=await toDataUrl(f);}
    window.__DP_LAST_ATT={name:f.name,size:sz,kind:k,type:f.type||k,text:txt,url:durl,fresh:true};
    const feed=getFeed(),row=document.createElement("div");
    row.style.cssText="display:flex;justify-content:flex-end;margin:10px 0;";
    const card=document.createElement("div");
    card.style.cssText="max-width:78%;padding:10px 14px;background:rgba(56,189,248,0.08);border:1px solid #38bdf8;color:#e0f2fe;font-family:monospace;font-size:12px;";
    card.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;"><span><strong>${f.name}</strong></span><span style="color:#7dd3fc;font-size:11px;">${k.toUpperCase()} \u00b7 ${sz}</span></div>`;
    if(k==="audio"&&durl){const a=document.createElement("audio");a.controls=true;a.src=durl;a.style.cssText="width:100%;margin-top:8px;height:32px;";card.appendChild(a);}
    else if(k==="video"&&durl){const v=document.createElement("video");v.controls=true;v.src=durl;v.style.cssText="width:100%;max-height:220px;margin-top:8px;";card.appendChild(v);}
    else if(k==="image"&&durl){const im=document.createElement("img");im.src=durl;im.alt=f.name;im.style.cssText="display:block;max-width:100%;max-height:220px;margin-top:8px;border:1px solid rgba(56,189,248,0.28);";card.appendChild(im);}
    row.appendChild(card);feed.appendChild(row);feed.scrollTop=feed.scrollHeight;
    const inp=gInp();if(inp)inp.focus();
  }
  function mount(){
    if(document.getElementById("dp-plus-btn"))return;
    const inp=gInp();if(!inp||!inp.parentElement)return;
    const bar=inp.parentElement,fi=document.createElement("input");fi.type="file";fi.setAttribute("accept","*/*");fi.style.display="none";
    fi.onchange=(e)=>{const list=e.target.files;if(list&&list.length)loadFile(list.item(0));fi.value="";};
    const btn=document.createElement("button");btn.id="dp-plus-btn";btn.type="button";btn.title="Adjuntar archivo";
    btn.style.cssText="width:36px;height:36px;border:1px solid rgba(56,189,248,0.35);background:rgba(255,255,255,0.03);color:#e0f2fe;font-size:18px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;margin-right:6px;flex-shrink:0;";
    btn.textContent="+";btn.onclick=()=>fi.click();bar.insertBefore(btn,bar.firstChild);bar.appendChild(fi);
    window.addEventListener("dragover",(e)=>e.preventDefault());
    window.addEventListener("drop",(e)=>{const list=e.dataTransfer&&e.dataTransfer.files;if(list&&list.length){e.preventDefault();loadFile(list.item(0));}});
  }
  setInterval(mount,250);setTimeout(mount,40);
})();