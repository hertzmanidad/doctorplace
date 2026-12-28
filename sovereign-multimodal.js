(function(){
  if(window.__DP_MM_V4)return;window.__DP_MM_V4=true;
  const st=document.createElement("style");
  st.textContent="#chat-header{display:flex!important;align-items:center!important;gap:12px!important;}#chat-header>*:first-child{margin-right:auto!important;}#chat-header #lang-btn,#chat-header .dp-lang-btn,#chat-header .dp-lang-wrap{display:inline-flex!important;align-items:center!important;margin:0!important;border-radius:0!important;}#close-ritual{margin-left:0!important;border-radius:0!important;}";
  document.head.appendChild(st);
  function anchorLang(){
    const ta=document.getElementById("ta");if(ta)ta.placeholder="Conversa, crea o adjunta un archivo...";
    const hdr=document.getElementById("chat-header");
    const closeB=document.getElementById("close-ritual");
    const langEl=document.querySelector(".dp-lang-wrap")||document.getElementById("lang-btn")||Array.from(document.querySelectorAll("button")).find(b=>/\b(ES|EN|DE|FR|PT|IT|TR|RU|ZH|JA|KO|AR|HI|NL|PL)\b/.test((b.textContent||"").trim()));
    if(hdr&&closeB&&langEl&&langEl.parentElement!==hdr){
      hdr.insertBefore(langEl,closeB);
    }
    if(closeB&&langEl){
      const cs=getComputedStyle(closeB);
      const btn=langEl.tagName==="BUTTON"?langEl:langEl.querySelector("button");
      if(btn){btn.style.height=cs.height;btn.style.padding=cs.padding;btn.style.border=cs.border;btn.style.borderRadius="0px";}
    }
    Array.from(document.querySelectorAll("#chat-header button")).forEach(b=>{
      const t=(b.textContent||"").trim();
      if(!t&&b.id!=="close-ritual"&&b.id!=="lang-btn"&&!b.closest(".dp-lang-wrap"))b.style.display="none";
    });
  }
  anchorLang();setTimeout(anchorLang,200);setTimeout(anchorLang,800);
})();
