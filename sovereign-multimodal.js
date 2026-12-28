(function(){
  if(window.__DP_MM_V6)return;window.__DP_MM_V6=true;
  const st=document.createElement("style");
  st.textContent="#chat-header{display:flex!important;align-items:center!important;gap:12px!important;}#chat-header>*:first-child{margin-right:auto!important;}#chat-header #lang-btn,#chat-header .dp-lang-btn,#chat-header .dp-lang-wrap{display:inline-flex!important;align-items:center!important;margin:0!important;border-radius:0!important;}#close-ritual{margin-left:0!important;border-radius:0!important;}#sound-btn,#music-btn,[id*='music'],[id*='sound']{display:none!important;}";
  document.head.appendChild(st);

  const PH={
    es:{ph:"Solo tienes que Ser",cl:"Cerrar"},
    en:{ph:"You just have to Be",cl:"Close"},
    fr:{ph:"Il te suffit d'Etre",cl:"Fermer"},
    de:{ph:"Du musst nur Sein",cl:"SchlieBen"},
    pt:{ph:"Voce so precisa Ser",cl:"Fechar"},
    it:{ph:"Devi solo Essere",cl:"Chiudi"},
    tr:{ph:"Sadece Olman yeterli",cl:"Kapat"},
    ru:{ph:"Tebe nuzhno tolko Byt",cl:"Zakryt"},
    zh:{ph:"你只需存在",cl:"关闭"},
    ja:{ph:"ただ在るだけでいい",cl:"閉じる"},
    ko:{ph:"그저 존재하기만 하면 됩니다",cl:"닫기"},
    ar:{ph:"عليك فقط أن تكون",cl:"إغلاق"},
    hi:{ph:"तुम्हें बस होना है",cl:"बंद करें"},
    nl:{ph:"Je hoeft alleen maar te Zijn",cl:"Sluiten"}
  };

  let busy=false;
  function syncUI(){
    if(busy)return;busy=true;
    try{
      const hdr=document.getElementById("chat-header");
      const closeB=document.getElementById("close-ritual");
      const langEl=document.querySelector(".dp-lang-wrap")||document.getElementById("lang-btn");
      if(hdr&&closeB&&langEl&&langEl.parentElement!==hdr)hdr.insertBefore(langEl,closeB);
      const raw=(langEl?langEl.textContent:document.documentElement.lang||"ES");
      const m=raw.match(/\b(ES|EN|FR|DE|PT|IT|TR|RU|ZH|JA|KO|AR|HI|NL)\b/i);
      const code=m?m[1].toLowerCase():"es";
      const dict=PH[code]||PH.es;
      const ta=document.getElementById("ta");
      if(ta&&ta.placeholder!==dict.ph)ta.placeholder=dict.ph;
      if(closeB&&closeB.textContent.trim()!==dict.cl)closeB.textContent=dict.cl;
      Array.from(document.querySelectorAll("button")).forEach(b=>{
        const t=(b.textContent||"").trim();
        if(t==="\u266a"||t==="\u266b")b.style.setProperty("display","none","important");
      });
    }finally{busy=false;}
  }
  syncUI();
  setTimeout(syncUI,200);
  new MutationObserver(syncUI).observe(document.body,{childList:true,subtree:true,characterData:true});
})();
