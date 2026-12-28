(function(){
  if(window.__DP_MM_V5)return;window.__DP_MM_V5=true;
  const st=document.createElement("style");
  st.textContent="#chat-header{display:flex!important;align-items:center!important;gap:12px!important;}#chat-header>*:first-child{margin-right:auto!important;}#chat-header #lang-btn,#chat-header .dp-lang-btn,#chat-header .dp-lang-wrap{display:inline-flex!important;align-items:center!important;margin:0!important;border-radius:0!important;}#close-ritual{margin-left:0!important;border-radius:0!important;}";
  document.head.appendChild(st);
  let busy=false;
  function lockLangInChat(){
    if(busy)return;busy=true;
    try{
      const ta=document.getElementById("ta");
      if(ta&&ta.placeholder!=="Conversa, crea o adjunta un archivo...")ta.placeholder="Conversa, crea o adjunta un archivo...";
      const hdr=document.getElementById("chat-header");
      const closeB=document.getElementById("close-ritual");
      const langEl=document.querySelector(".dp-lang-wrap")||document.getElementById("lang-btn");
      if(hdr&&closeB&&langEl&&langEl.parentElement!==hdr){
        hdr.insertBefore(langEl,closeB);
      }
      if(closeB&&langEl){
        const cs=getComputedStyle(closeB);
        const btn=langEl.tagName==="BUTTON"?langEl:langEl.querySelector("button");
        if(btn){btn.style.height=cs.height;btn.style.padding=cs.padding;btn.style.border=cs.border;btn.style.borderRadius="0px";}
      }
    }finally{busy=false;}
  }
  lockLangInChat();
  setTimeout(lockLangInChat,300);
  new MutationObserver(lockLangInChat).observe(document.body,{childList:true,subtree:true});
})();
