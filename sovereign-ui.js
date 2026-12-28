(function(){
  if(window.__DP_VOICE_V15)return;window.__DP_VOICE_V15=true;
  let spk=false,lst=false,want=false,handsFree=false,rec=null,unl=false,fin="",tmr=null,raf=null;
  const M=/alvaro|\u00e1lvaro|jorge|carlos|pablo|diego|raul|ra\u00fal|tomas|tom\u00e1s|enrique|male|man|guy|andrew|brian|daniel|david|mark|matthew|henri|remy|r\u00e9my|stefan|florian|luca|matteo|yunxi|kento/i;
  const F=/elvira|helena|laura|monica|m\u00f3nica|sabina|paloma|zira|hazel|susan|jenny|aria|sonia|denise|vivienne|katja|elsa|female|woman/i;
  function pMale(l){const k=(l||"es").toLowerCase().split("-").at(0),vs=speechSynthesis.getVoices()||new Array(),bl=vs.filter(v=>v.lang&&v.lang.toLowerCase().startsWith(k)),pl=bl.length?bl:vs,m=pl.filter(v=>M.test(v.name)&&!F.test(v.name)),nf=pl.filter(v=>!F.test(v.name)),t=m.length?m:(nf.length?nf:pl);return t.at(0)||null;}
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function sVal(e,v){const pr=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,d=Object.getOwnPropertyDescriptor(pr,"value");if(d&&d.set)d.set.call(e,v);else e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}
  function wave(){
    let h=document.getElementById("dp-wave-hud");
    if(!h){h=document.createElement("div");h.id="dp-wave-hud";h.style.cssText="position:fixed;bottom:84px;left:50%;transform:translateX(-50%);z-index:85;display:none;align-items:center;gap:10px;background:#000;border:1px solid #00BFFF;padding:6px 14px;";h.innerHTML=`<span id="dp-wl" style="font-family:monospace;font-size:11px;color:#00BFFF;font-weight:700;">ESCUCHANDO</span><canvas id="dp-wc" width="132" height="22"></canvas>`;document.body.appendChild(h);}
    if(!spk&&!lst){h.style.display="none";return;}
    h.style.display="inline-flex";
    const l=document.getElementById("dp-wl"),c=document.getElementById("dp-wc"),g=c.getContext("2d");
    g.clearRect(0,0,c.width,c.height);
    if(l){l.textContent=spk?"AN/01 \u00b7 VOZ":"ESCUCHANDO";l.style.color=spk?"#00BFFF":"#FFFF00";}
    const a=spk?0.78:0.48;
    for(let i=0;i<22;i++){const bh=Math.max(3,Math.round(c.height*a*Math.abs(Math.sin(i*0.5+Date.now()*0.015))));g.fillStyle=spk?"#00BFFF":"#FFFF00";g.fillRect(i*6,(c.height-bh)/2,3,bh);}
    raf=requestAnimationFrame(wave);
  }
  function mUI(){const b=document.getElementById("dp-mic-icon-btn");if(!b)return;b.style.background=spk?"rgba(0,191,255,0.22)":(lst?"rgba(255,255,0,0.18)":"rgba(255,255,255,0.03)");b.style.borderColor=spk?"#00BFFF":(lst?"#FFFF00":"rgba(56,189,248,0.35)");b.style.color=spk?"#00BFFF":(lst?"#FFFF00":"#7dd3fc");}
  function offMic(){lst=false;window.__DP_IS_LISTENING=false;if(tmr){clearTimeout(tmr);tmr=null;}if(rec){try{rec.onresult=null;rec.onend=null;rec.onerror=null;rec.abort();}catch{}rec=null;}mUI();if(!spk){const h=document.getElementById("dp-wave-hud");if(h)h.style.display="none";if(raf)cancelAnimationFrame(raf);}}
  function speak(tx){if(!want||!("speechSynthesis" in window)||!tx)return;offMic();want=false;const c=String(tx).replace(/```[\s\(\S\)]*?```/g,"").replace(/[\ud808\udc2d\u2022#*_`\[\]]/g,"").replace(/\s+/g," ").trim();if(!c)return;speechSynthesis.cancel();const l=window.__DP_ACTIVE_LANG||"es-ES",v=pMale(l),u=new SpeechSynthesisUtterance(c);u.lang=l;if(v)u.voice=v;u.pitch=0.72;u.rate=0.95;u.onstart=()=>{spk=true;mUI();wave();};u.onend=()=>{spk=false;mUI();const h=document.getElementById("dp-wave-hud");if(h)h.style.display="none";if(handsFree)setTimeout(()=>{if(handsFree&&!spk&&!lst)listen();},500);};u.onerror=()=>{spk=false;mUI();};speechSynthesis.speak(u);}
  function listen(){if(spk)return;const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;offMic();speechSynthesis.cancel();fin="";rec=new SR();rec.lang=window.__DP_ACTIVE_LANG||"es-ES";rec.interimResults=true;rec.continuous=true;rec.onstart=()=>{lst=true;window.__DP_IS_LISTENING=true;mUI();wave();};rec.onresult=(e)=>{if(spk)return;let inter="";for(let i=e.resultIndex;i<e.results.length;i++){const tr=e.results.item(i).item(0).transcript;if(e.results.item(i).isFinal)fin+=" "+tr;else inter+=tr;}const live=(fin+" "+inter).replace(/\s+/g," ").trim();const inp=gInp();if(inp&&live)sVal(inp,live);if(tmr)clearTimeout(tmr);if(live){tmr=setTimeout(()=>{fin="";offMic();want=true;const i2=gInp();if(i2&&(i2.value||"").trim()){window.__DP_MIC_TURN=true;const sb=Array.from(document.querySelectorAll("button")).find(b=>(b.textContent||"").trim()==="\u2191"||b.type==="submit");if(sb)sb.click();}},1300);}};rec.onend=()=>{if(lst){try{rec.start();}catch{}}};rec.onerror=()=>{};try{rec.start();}catch{offMic();}}
  function tog(){if(!unl){unl=true;try{speechSynthesis.getVoices();const u=new SpeechSynthesisUtterance("");u.volume=0;speechSynthesis.speak(u);}catch{}}if(lst||spk||handsFree){handsFree=false;want=false;spk=false;offMic();speechSynthesis.cancel();}else{handsFree=true;listen();}}
  function inj(){if(document.getElementById("dp-mic-icon-btn"))return;const i=gInp();if(!i||!i.parentElement)return;const bar=i.parentElement,sb=Array.from(bar.querySelectorAll("button")).find(b=>(b.textContent||"").trim()==="\u2191"||b.type==="submit"),m=document.createElement("button");m.id="dp-mic-icon-btn";m.type="button";m.style.cssText="width:36px;height:36px;border:1px solid rgba(56,189,248,0.35);background:rgba(255,255,255,0.03);color:#7dd3fc;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;margin:0 6px;flex-shrink:0;";m.innerHTML=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>`;m.onclick=(e)=>{e.preventDefault();e.stopPropagation();tog();};if(sb)bar.insertBefore(m,sb);else bar.appendChild(m);mUI();}
  setInterval(inj,250);setTimeout(inj,40);window.DOCTOR_VOICE={speak,listen:tog,stop:()=>{want=false;spk=false;offMic();},isSpeaking:()=>spk,isListening:()=>lst,isActive:()=>want||spk};

  (function cleanChatChromeAndVoice(){
    function polishBar(){
      const closeBtn=Array.from(document.querySelectorAll("button")).find(b=>(b.textContent||"").trim()==="Cerrar");
      const langBtn=Array.from(document.querySelectorAll("button")).find(b=>/ES|EN|FR|PT|DE|IT/.test((b.textContent||"").trim())&&b!==closeBtn);
      if(closeBtn&&langBtn&&closeBtn.parentElement){
        const topBar=closeBtn.parentElement;
        topBar.style.display="flex";
        topBar.style.alignItems="center";
        topBar.style.justifyContent="flex-end";
        topBar.style.gap="12px";
        Array.from(topBar.querySelectorAll("button")).forEach(b=>{
          if(b!==closeBtn&&b!==langBtn&&!(b.textContent||"").includes("DOCTOR PLACE")){
            b.style.display="none";
          }
        });
        const cs=getComputedStyle(closeBtn);
        langBtn.style.height=cs.height||"34px";
        langBtn.style.padding=cs.padding||"6px 14px";
        langBtn.style.border=cs.border||"1px solid rgba(56,189,248,0.4)";
        langBtn.style.borderRadius="0px";
        langBtn.style.margin="0px";
      }
      Array.from(document.querySelectorAll("button")).forEach(b=>{
        const t=(b.textContent||"").trim();
        if(t==="\u266a"||t==="\u266b"||t==="\ud83d\udd0a"||t==="\ud83d\udd08"||b.getAttribute("aria-label")?.toLowerCase().includes("audio")||b.getAttribute("aria-label")?.toLowerCase().includes("sonido")){
          b.style.display="none";
        }
      });
    }
    setInterval(polishBar,300);
    setTimeout(polishBar,50);
  
  


  (function refineChatInterface(){
    function applyLayout(){
      const allBtns=Array.from(document.querySelectorAll("button"));
      const closeBtn=allBtns.find(b=>(b.textContent||"").trim()==="Cerrar");
      const langBtn=allBtns.find(b=>b!==closeBtn&&(b.id==="lang-btn"||/\b(ES|EN|FR|PT|DE|IT|RU|ZH|JA|KO|AR|HI)\b/.test((b.textContent||"").trim())));
      if(closeBtn&&langBtn){
        const header=closeBtn.closest("header")||closeBtn.parentElement;
        if(header){
          header.style.display="flex";
          header.style.alignItems="center";
          Array.from(header.querySelectorAll("button")).forEach(b=>{
            const t=(b.textContent||"").trim();
            if(b!==closeBtn&&b!==langBtn&&!t.includes("DOCTOR PLACE")){
              b.style.setProperty("display","none","important");
            }
          });
        }
        const cs=getComputedStyle(closeBtn);
        langBtn.style.setProperty("margin-left","auto","important");
        langBtn.style.setProperty("margin-right","12px","important");
        closeBtn.style.setProperty("margin-left","0px","important");
        langBtn.style.setProperty("height",cs.height||"36px","important");
        langBtn.style.setProperty("padding",cs.padding||"6px 14px","important");
        langBtn.style.setProperty("border",cs.border||"1px solid rgba(56,189,248,0.45)","important");
        langBtn.style.setProperty("border-radius","0px","important");
        langBtn.style.setProperty("background",cs.background||"transparent","important");
      }
      allBtns.forEach(b=>{
        const t=(b.textContent||"").trim();
        const id=(b.id||"").toLowerCase();
        const al=(b.getAttribute("aria-label")||"").toLowerCase();
        if(t==="\u266a"||t==="\u266b"||id.includes("sound")||id.includes("audio")||id.includes("music")||id.includes("download")||al.includes("sonido")||al.includes("audio")||al.includes("musica")||al.includes("descargar")){
          b.style.setProperty("display","none","important");
        }
      });
    }
    setInterval(applyLayout,200);
    setTimeout(applyLayout,20);
  
  setInterval(()=>{
    const btns=Array.from(document.querySelectorAll("button"));
    const closeB=btns.find(b=>(b.textContent||"").trim()==="Cerrar");
    const langB=btns.find(b=>b!==closeB&&/ES|EN|FR|PT|DE|IT/.test((b.textContent||"").trim()));
    if(closeB&&langB){
      const hdr=closeB.parentElement;
      if(hdr){
        hdr.style.display="flex";hdr.style.alignItems="center";hdr.style.gap="12px";
        Array.from(hdr.querySelectorAll("button")).forEach(x=>{
          if(x!==closeB&&x!==langB&&!(x.textContent||"").includes("DOCTOR PLACE"))x.style.setProperty("display","none","important");
        });
      }
      const cs=getComputedStyle(closeB);
      langB.style.setProperty("margin-left","auto","important");
      langB.style.setProperty("margin-right","0px","important");
      langB.style.setProperty("height",cs.height,"important");
      langB.style.setProperty("padding",cs.padding,"important");
      langB.style.setProperty("border",cs.border,"important");
      langB.style.setProperty("border-radius","0px","important");
    }
    btns.forEach(b=>{
      const t=(b.textContent||"").trim();
      if(t==="\u266a"||t==="\u266b"||t==="\u2193"||t==="\u2b07")b.style.setProperty("display","none","important");
    });
  },150);

})();


  setInterval(()=>{
    const btns=Array.from(document.querySelectorAll("button"));
    const closeB=btns.find(b=>(b.textContent||"").trim()==="Cerrar");
    const langB=btns.find(b=>b!==closeB&&/ES|EN|FR|PT|DE|IT/.test((b.textContent||"").trim()));
    if(closeB&&langB){
      const hdr=closeB.parentElement;
      if(hdr){
        hdr.style.display="flex";hdr.style.alignItems="center";hdr.style.gap="12px";
        Array.from(hdr.querySelectorAll("button")).forEach(x=>{
          if(x!==closeB&&x!==langB&&!(x.textContent||"").includes("DOCTOR PLACE"))x.style.setProperty("display","none","important");
        });
      }
      const cs=getComputedStyle(closeB);
      langB.style.setProperty("margin-left","auto","important");
      langB.style.setProperty("margin-right","0px","important");
      langB.style.setProperty("height",cs.height,"important");
      langB.style.setProperty("padding",cs.padding,"important");
      langB.style.setProperty("border",cs.border,"important");
      langB.style.setProperty("border-radius","0px","important");
    }
    btns.forEach(b=>{
      const t=(b.textContent||"").trim();
      if(t==="\u266a"||t==="\u266b"||t==="\u2193"||t==="\u2b07")b.style.setProperty("display","none","important");
    });
  },150);

})();


  (function refineChatInterface(){
    function applyLayout(){
      const closeBtn=Array.from(document.querySelectorAll("button")).find(b=>(b.textContent||"").trim()==="Cerrar");
      const langBtn=Array.from(document.querySelectorAll("button")).find(b=>b!==closeBtn&&/\b(ES|EN|FR|PT|DE|IT|RU|ZH|JA|KO|AR|HI)\b/.test((b.textContent||"").trim()));
      if(closeBtn&&langBtn&&closeBtn.parentElement){
        const bar=closeBtn.parentElement;
        bar.style.display="flex";
        bar.style.alignItems="center";
        Array.from(bar.querySelectorAll("button")).forEach(b=>{
          const txt=(b.textContent||"").trim();
          if(b!==closeBtn&&b!==langBtn&&!txt.includes("DOCTOR PLACE")){
            b.style.display="none";
          }
        });
        langBtn.style.marginLeft="auto";
        langBtn.style.marginRight="12px";
        closeBtn.style.marginLeft="0px";
        const cs=getComputedStyle(closeBtn);
        langBtn.style.height=cs.height||"34px";
        langBtn.style.padding=cs.padding||"6px 14px";
        langBtn.style.border=cs.border||"1px solid rgba(56,189,248,0.4)";
        langBtn.style.borderRadius="0px";
        langBtn.style.background=cs.background||"transparent";
      }
      Array.from(document.querySelectorAll("button")).forEach(b=>{
        const t=(b.textContent||"").trim();
        const al=(b.getAttribute("aria-label")||"").toLowerCase();
        if(t==="\u266a"||t==="\u266b"||al.includes("musica")||al.includes("sonido")||al.includes("audio")||al.includes("descargar")){
          b.style.display="none";
        }
      });
    }
    setInterval(applyLayout,250);
    setTimeout(applyLayout,30);
  
  (function refineChatInterface(){
    function applyLayout(){
      const allBtns=Array.from(document.querySelectorAll("button"));
      const closeBtn=allBtns.find(b=>(b.textContent||"").trim()==="Cerrar");
      const langBtn=allBtns.find(b=>b!==closeBtn&&(b.id==="lang-btn"||/\b(ES|EN|FR|PT|DE|IT|RU|ZH|JA|KO|AR|HI)\b/.test((b.textContent||"").trim())));
      if(closeBtn&&langBtn){
        const header=closeBtn.closest("header")||closeBtn.parentElement;
        if(header){
          header.style.display="flex";
          header.style.alignItems="center";
          Array.from(header.querySelectorAll("button")).forEach(b=>{
            const t=(b.textContent||"").trim();
            if(b!==closeBtn&&b!==langBtn&&!t.includes("DOCTOR PLACE")){
              b.style.setProperty("display","none","important");
            }
          });
        }
        const cs=getComputedStyle(closeBtn);
        langBtn.style.setProperty("margin-left","auto","important");
        langBtn.style.setProperty("margin-right","12px","important");
        closeBtn.style.setProperty("margin-left","0px","important");
        langBtn.style.setProperty("height",cs.height||"36px","important");
        langBtn.style.setProperty("padding",cs.padding||"6px 14px","important");
        langBtn.style.setProperty("border",cs.border||"1px solid rgba(56,189,248,0.45)","important");
        langBtn.style.setProperty("border-radius","0px","important");
        langBtn.style.setProperty("background",cs.background||"transparent","important");
      }
      allBtns.forEach(b=>{
        const t=(b.textContent||"").trim();
        const id=(b.id||"").toLowerCase();
        const al=(b.getAttribute("aria-label")||"").toLowerCase();
        if(t==="\u266a"||t==="\u266b"||id.includes("sound")||id.includes("audio")||id.includes("music")||id.includes("download")||al.includes("sonido")||al.includes("audio")||al.includes("musica")||al.includes("descargar")){
          b.style.setProperty("display","none","important");
        }
      });
    }
    setInterval(applyLayout,200);
    setTimeout(applyLayout,20);
  
  setInterval(()=>{
    const btns=Array.from(document.querySelectorAll("button"));
    const closeB=btns.find(b=>(b.textContent||"").trim()==="Cerrar");
    const langB=btns.find(b=>b!==closeB&&/ES|EN|FR|PT|DE|IT/.test((b.textContent||"").trim()));
    if(closeB&&langB){
      const hdr=closeB.parentElement;
      if(hdr){
        hdr.style.display="flex";hdr.style.alignItems="center";hdr.style.gap="12px";
        Array.from(hdr.querySelectorAll("button")).forEach(x=>{
          if(x!==closeB&&x!==langB&&!(x.textContent||"").includes("DOCTOR PLACE"))x.style.setProperty("display","none","important");
        });
      }
      const cs=getComputedStyle(closeB);
      langB.style.setProperty("margin-left","auto","important");
      langB.style.setProperty("margin-right","0px","important");
      langB.style.setProperty("height",cs.height,"important");
      langB.style.setProperty("padding",cs.padding,"important");
      langB.style.setProperty("border",cs.border,"important");
      langB.style.setProperty("border-radius","0px","important");
    }
    btns.forEach(b=>{
      const t=(b.textContent||"").trim();
      if(t==="\u266a"||t==="\u266b"||t==="\u2193"||t==="\u2b07")b.style.setProperty("display","none","important");
    });
  },150);

})();


  setInterval(()=>{
    const btns=Array.from(document.querySelectorAll("button"));
    const closeB=btns.find(b=>(b.textContent||"").trim()==="Cerrar");
    const langB=btns.find(b=>b!==closeB&&/ES|EN|FR|PT|DE|IT/.test((b.textContent||"").trim()));
    if(closeB&&langB){
      const hdr=closeB.parentElement;
      if(hdr){
        hdr.style.display="flex";hdr.style.alignItems="center";hdr.style.gap="12px";
        Array.from(hdr.querySelectorAll("button")).forEach(x=>{
          if(x!==closeB&&x!==langB&&!(x.textContent||"").includes("DOCTOR PLACE"))x.style.setProperty("display","none","important");
        });
      }
      const cs=getComputedStyle(closeB);
      langB.style.setProperty("margin-left","auto","important");
      langB.style.setProperty("margin-right","0px","important");
      langB.style.setProperty("height",cs.height,"important");
      langB.style.setProperty("padding",cs.padding,"important");
      langB.style.setProperty("border",cs.border,"important");
      langB.style.setProperty("border-radius","0px","important");
    }
    btns.forEach(b=>{
      const t=(b.textContent||"").trim();
      if(t==="\u266a"||t==="\u266b"||t==="\u2193"||t==="\u2b07")b.style.setProperty("display","none","important");
    });
  },150);

})();


  (function refineChatInterface(){
    function applyLayout(){
      const allBtns=Array.from(document.querySelectorAll("button"));
      const closeBtn=allBtns.find(b=>(b.textContent||"").trim()==="Cerrar");
      const langBtn=allBtns.find(b=>b!==closeBtn&&(b.id==="lang-btn"||/\b(ES|EN|FR|PT|DE|IT|RU|ZH|JA|KO|AR|HI)\b/.test((b.textContent||"").trim())));
      if(closeBtn&&langBtn){
        const header=closeBtn.closest("header")||closeBtn.parentElement;
        if(header){
          header.style.display="flex";
          header.style.alignItems="center";
          Array.from(header.querySelectorAll("button")).forEach(b=>{
            const t=(b.textContent||"").trim();
            if(b!==closeBtn&&b!==langBtn&&!t.includes("DOCTOR PLACE")){
              b.style.setProperty("display","none","important");
            }
          });
        }
        const cs=getComputedStyle(closeBtn);
        langBtn.style.setProperty("margin-left","auto","important");
        langBtn.style.setProperty("margin-right","12px","important");
        closeBtn.style.setProperty("margin-left","0px","important");
        langBtn.style.setProperty("height",cs.height||"36px","important");
        langBtn.style.setProperty("padding",cs.padding||"6px 14px","important");
        langBtn.style.setProperty("border",cs.border||"1px solid rgba(56,189,248,0.45)","important");
        langBtn.style.setProperty("border-radius","0px","important");
        langBtn.style.setProperty("background",cs.background||"transparent","important");
      }
      allBtns.forEach(b=>{
        const t=(b.textContent||"").trim();
        const id=(b.id||"").toLowerCase();
        const al=(b.getAttribute("aria-label")||"").toLowerCase();
        if(t==="\u266a"||t==="\u266b"||id.includes("sound")||id.includes("audio")||id.includes("music")||id.includes("download")||al.includes("sonido")||al.includes("audio")||al.includes("musica")||al.includes("descargar")){
          b.style.setProperty("display","none","important");
        }
      });
    }
    setInterval(applyLayout,200);
    setTimeout(applyLayout,20);
  
  setInterval(()=>{
    const btns=Array.from(document.querySelectorAll("button"));
    const closeB=btns.find(b=>(b.textContent||"").trim()==="Cerrar");
    const langB=btns.find(b=>b!==closeB&&/ES|EN|FR|PT|DE|IT/.test((b.textContent||"").trim()));
    if(closeB&&langB){
      const hdr=closeB.parentElement;
      if(hdr){
        hdr.style.display="flex";hdr.style.alignItems="center";hdr.style.gap="12px";
        Array.from(hdr.querySelectorAll("button")).forEach(x=>{
          if(x!==closeB&&x!==langB&&!(x.textContent||"").includes("DOCTOR PLACE"))x.style.setProperty("display","none","important");
        });
      }
      const cs=getComputedStyle(closeB);
      langB.style.setProperty("margin-left","auto","important");
      langB.style.setProperty("margin-right","0px","important");
      langB.style.setProperty("height",cs.height,"important");
      langB.style.setProperty("padding",cs.padding,"important");
      langB.style.setProperty("border",cs.border,"important");
      langB.style.setProperty("border-radius","0px","important");
    }
    btns.forEach(b=>{
      const t=(b.textContent||"").trim();
      if(t==="\u266a"||t==="\u266b"||t==="\u2193"||t==="\u2b07")b.style.setProperty("display","none","important");
    });
  },150);

})();


  setInterval(()=>{
    const btns=Array.from(document.querySelectorAll("button"));
    const closeB=btns.find(b=>(b.textContent||"").trim()==="Cerrar");
    const langB=btns.find(b=>b!==closeB&&/ES|EN|FR|PT|DE|IT/.test((b.textContent||"").trim()));
    if(closeB&&langB){
      const hdr=closeB.parentElement;
      if(hdr){
        hdr.style.display="flex";hdr.style.alignItems="center";hdr.style.gap="12px";
        Array.from(hdr.querySelectorAll("button")).forEach(x=>{
          if(x!==closeB&&x!==langB&&!(x.textContent||"").includes("DOCTOR PLACE"))x.style.setProperty("display","none","important");
        });
      }
      const cs=getComputedStyle(closeB);
      langB.style.setProperty("margin-left","auto","important");
      langB.style.setProperty("margin-right","0px","important");
      langB.style.setProperty("height",cs.height,"important");
      langB.style.setProperty("padding",cs.padding,"important");
      langB.style.setProperty("border",cs.border,"important");
      langB.style.setProperty("border-radius","0px","important");
    }
    btns.forEach(b=>{
      const t=(b.textContent||"").trim();
      if(t==="\u266a"||t==="\u266b"||t==="\u2193"||t==="\u2b07")b.style.setProperty("display","none","important");
    });
  },150);

})();