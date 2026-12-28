(function(){
  if(window.__DP_MM_V3)return;window.__DP_MM_V3=true;
  const st=document.createElement("style");st.textContent="#chat-header{display:flex!important;align-items:center!important;gap:12px!important;}#chat-header>*:first-child{margin-right:auto!important;}#chat-header>*:nth-child(2){display:none!important;}#lang-btn,.dp-lang-btn{border-radius:0!important;}#close-ritual{margin-left:0!important;}";document.head.appendChild(st);function polish(){
    const ta=document.getElementById("ta");if(ta)ta.placeholder="Conversa, crea o adjunta un archivo...";
    const btns=Array.from(document.querySelectorAll("button"));
    const cb=btns.find(b=>(b.textContent||"").trim()==="Cerrar");
    const lb=btns.find(b=>b!==cb&&/ES|EN|FR|PT|DE|IT/.test((b.textContent||"").trim()));
    if(cb&&lb){
      const h=cb.parentElement;if(h){h.style.display="flex";h.style.alignItems="center";h.style.gap="12px";Array.from(h.querySelectorAll("button")).forEach(x=>{if(x!==cb&&x!==lb&&!(x.textContent||"").includes("DOCTOR PLACE"))x.style.setProperty("display","none","important");});}
      const cs=getComputedStyle(cb);const wrap=lb.parentElement&&lb.parentElement!==h?lb.parentElement:lb;wrap.style.setProperty("margin-left","auto","important");wrap.style.setProperty("margin-right","0px","important");lb.style.setProperty("height",cs.height,"important");lb.style.setProperty("padding",cs.padding,"important");lb.style.setProperty("border",cs.border,"important");lb.style.setProperty("border-radius","0px","important");
    }
    btns.forEach(b=>{const t=(b.textContent||"").trim();if(t==="\u266a"||t==="\u266b"||t==="\u2193"||t==="\u2b07")b.style.setProperty("display","none","important");});
  }
  polish();setTimeout(polish,200);setTimeout(polish,800);
})();
