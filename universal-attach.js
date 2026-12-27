(function(){
  if(window.__DP_ATT_RESTORE)return;window.__DP_ATT_RESTORE=true;
  function mountPlus(){
    if(document.getElementById("dp-plus-btn"))return;
    const inp=document.querySelector("textarea,input[type=text],input:not([type])");
    if(!inp||!inp.parentElement)return;
    const bar=inp.parentElement;
    const fi=document.createElement("input");fi.type="file";fi.style.display="none";
    fi.onchange=async(e)=>{
      const f=e.target.files&&e.target.files[0];if(!f)return;
      let txt="";try{txt=await f.text();}catch{}
      window.__DP_LAST_ATT={name:f.name,size:(f.size/1024).toFixed(1)+" KB",text:txt,fresh:true};
      let badge=document.getElementById("dp-att-badge");
      if(!badge){badge=document.createElement("div");badge.id="dp-att-badge";badge.style.cssText="position:fixed;bottom:86px;left:50%;transform:translateX(-50%);z-index:80;background:#020804;border:1px solid #22c55e;color:#d1fae5;padding:6px 14px;font-family:serif;font-size:13px;";document.body.appendChild(badge);}
      badge.textContent="Adjunto listo: "+f.name+" ("+(f.size/1024).toFixed(1)+" KB)";
      badge.style.display="block";
    };
    const btn=document.createElement("button");btn.id="dp-plus-btn";btn.type="button";btn.title="Adjuntar archivo";
    btn.style.cssText="width:36px;height:36px;border:1px solid rgba(56,189,248,0.35);background:rgba(255,255,255,0.03);color:#e0f2fe;font-size:18px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;margin-right:8px;flex-shrink:0;";
    btn.textContent="+";btn.onclick=()=>fi.click();
    bar.insertBefore(btn,inp);bar.appendChild(fi);
  }
  setInterval(mountPlus,300);setTimeout(mountPlus,50);
})();