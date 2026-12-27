(function(){
  if(window.__DP_ATT_V13)return;window.__DP_ATT_V13=true;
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
  async function pdfTxt(buf){
    try{
      const bytes=new Uint8Array(buf),latin=new TextDecoder("latin1").decode(bytes);
      const out=new Array();const re=/stream\r?\n([\s\S]*?)\r?\nendstream/g;let m;
      while((m=re.exec(latin))!==null&&out.join(" ").length<2500){
        const raw=m.at(1)||"";const u8=new Uint8Array(raw.length);
        for(let i=0;i<raw.length;i++)u8.set(new Uint8Array([raw.charCodeAt(i)&255]),i);
        let dec=raw;
        try{const ds=new DecompressionStream("deflate");const w=ds.writable.getWriter();w.write(u8);w.close();dec=await new Response(ds.readable).text();}catch{}
        const tj=/\(([^()\\]{2,150})\)\s*Tj/g;let tm;
        while((tm=tj.exec(dec))!==null){if(tm.at(1))out.push(tm.at(1));}
      }
      return out.join(" ").replace(/\s+/g," ").trim();
    }catch{return "";}
  }
  async function loadFile(f){
    if(!f)return;
    if(f.size>MAX_MB*1048576){alert("Limite: "+MAX_MB+" MB");return;}
    const k=kindOf(f),sz=fmtSize(f.size),url=URL.createObjectURL(f);let txt="";
    if(k==="code"){try{txt=await f.text();}catch{}}
    else if(k==="pdf"){try{txt=await pdfTxt(await f.arrayBuffer());}catch{}}
    window.__DP_LAST_ATT={name:f.name,size:sz,kind:k,type:f.type||k,text:txt,url:url,fresh:true};
    const feed=getFeed(),row=document.createElement("div");
    row.style.cssText="display:flex;justify-content:flex-end;margin:10px 0;";
    const card=document.createElement("div");
    card.style.cssText="max-width:82%;padding:10px 14px;background:rgba(56,189,248,0.08);border:1px solid #38bdf8;color:#e0f2fe;font-family:monospace;font-size:12px;";
    card.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;"><span>\ud83d\udcce <strong>${f.name}</strong></span><span style="color:#7dd3fc;font-size:11px;">${k.toUpperCase()} \u00b7 ${sz}</span></div>`;
    if(k==="audio"){const a=document.createElement("audio");a.controls=true;a.src=url;a.style.cssText="width:100%;margin-top:8px;height:32px;";card.appendChild(a);}
    else if(k==="video"){const v=document.createElement("video");v.controls=true;v.src=url;v.style.cssText="width:100%;max-height:220px;margin-top:8px;";card.appendChild(v);}
    else if(k==="image"){const im=document.createElement("img");im.src=url;im.style.cssText="max-width:100%;max-height:200px;margin-top:8px;";card.appendChild(im);}
    row.appendChild(card);feed.appendChild(row);feed.scrollTop=feed.scrollHeight;
    const inp=gInp();if(inp)inp.focus();
  }
  function mount(){
    if(document.getElementById("dp-plus-btn"))return;
    const inp=gInp();if(!inp||!inp.parentElement)return;
    const bar=inp.parentElement,fi=document.createElement("input");fi.type="file";fi.accept="*/*";fi.style.display="none";
    fi.onchange=(e)=>{const list=e.target.files;if(list&&list.length)loadFile(list.item(0));fi.value="";};
    const btn=document.createElement("button");btn.id="dp-plus-btn";btn.type="button";
    btn.style.cssText="width:36px;height:36px;border:1px solid rgba(56,189,248,0.35);background:rgba(255,255,255,0.03);color:#e0f2fe;font-size:18px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;margin-right:8px;flex-shrink:0;";
    btn.textContent="+";btn.onclick=()=>fi.click();bar.insertBefore(btn,inp);bar.appendChild(fi);
    window.addEventListener("dragover",(e)=>e.preventDefault());
    window.addEventListener("drop",(e)=>{const list=e.dataTransfer&&e.dataTransfer.files;if(list&&list.length){e.preventDefault();loadFile(list.item(0));}});
  }
  setInterval(mount,250);setTimeout(mount,40);
})();