(function(){
  if(window.__DP_MM_V7)return;window.__DP_MM_V7=true;
  const st=document.createElement("style");
  st.textContent="#chat-header{display:flex!important;align-items:center!important;gap:12px!important;}#chat-header>*:first-child{margin-right:auto!important;}#chat-header #lang-btn,#chat-header .dp-lang-btn,#chat-header .dp-lang-wrap{display:inline-flex!important;align-items:center!important;margin:0!important;border-radius:0!important;position:relative!important;z-index:9999!important;}#close-ritual{margin-left:0!important;border-radius:0!important;}#input-row>button:nth-child(3),#sound-btn,#music-btn,[id*='music'],[id*='sound']{display:none!important;}";
  document.head.appendChild(st);

  const PH={
    es:{ph:"Solo tienes que Ser",cl:"Cerrar"},
    en:{ph:"You just have to Be",cl:"Close"},
    fr:{ph:"Il te suffit d'\u00catre",cl:"Fermer"},
    de:{ph:"Du musst nur Sein",cl:"Schlie\u00dfen"},
    pt:{ph:"Voc\u00ea s\u00f3 precisa Ser",cl:"Fechar"},
    it:{ph:"Devi solo Essere",cl:"Chiudi"},
    tr:{ph:"Sadece Olman yeterli",cl:"Kapat"},
    ru:{ph:"\u0422\u0435\u0431\u0435 \u043d\u0443\u0436\u043d\u043e \u0442\u043e\u043b\u044c\u043a\u043e \u0411\u044b\u0442\u044c",cl:"\u0417\u0430\u043a\u0440\u044b\u0442\u044c"},
    zh:{ph:"\u4f60\u53ea\u9700\u5b58\u5728",cl:"\u5173\u95ed"},
    ja:{ph:"\u305f\u3060\u5728\u308b\u3060\u3051\u3067\u3044\u3044",cl:"\u9589\u3058\u308b"},
    ko:{ph:"\uadf8\uc800 \uc874\uc7ac\ud558\uae30\ub9cc \ud558\uba74 \ub429\ub2c8\ub2e4",cl:"\ub2eb\uae30"},
    ar:{ph:"\u0639\u0644\u064a\u0643 \u0641\u0642\u0637 \u0623\u0646 \u062a\u0643\u0648\u0646",cl:"\u0625\u063a\u0644\u0627\u0642"},
    hi:{ph:"\u0924\u0941\u092e\u094d\u0939\u0947\u0902 \u092c\u0938 \u0939\u094b\u0928\u093e \u0939\u0948",cl:"\u092c\u0902\u0926 \u0915\u0930\u0947\u0902"},
    nl:{ph:"Je hoeft alleen maar te Zijn",cl:"Sluiten"}
  };

  function syncLabels(){
    const hdr=document.getElementById("chat-header");
    const closeB=document.getElementById("close-ritual");
    const langEl=document.querySelector(".dp-lang-wrap")||document.getElementById("lang-btn");
    if(hdr&&closeB&&langEl&&langEl.parentElement!==hdr)hdr.insertBefore(langEl,closeB);
    const btn=langEl?(langEl.tagName==="BUTTON"?langEl:langEl.querySelector("button")):null;
    const raw=(btn?btn.textContent:document.documentElement.lang||"ES");
    const m=raw.match(/\b(ES|EN|FR|DE|PT|IT|TR|RU|ZH|JA|KO|AR|HI|NL)\b/i);
    const code=m?m[1].toLowerCase():"es";
    const dict=PH[code]||PH.es;
    const ta=document.getElementById("ta");
    if(ta)ta.placeholder=dict.ph;
    if(closeB)closeB.textContent=dict.cl;
    Array.from(document.querySelectorAll("button")).forEach(b=>{
      const t=(b.textContent||"").trim();
      if(t==="\u266a"||t==="\u266b"||b.id.includes("music")||b.id.includes("sound"))b.remove();
    });
  }

  syncLabels();
  setTimeout(syncLabels,250);
  setTimeout(syncLabels,900);
  document.addEventListener("click",e=>{
    if(e.target&&e.target.closest(".dp-lang-wrap,#lang-btn,.dp-lang-menu")){
      setTimeout(syncLabels,40);
      setTimeout(syncLabels,180);
    }
  },false);
})();
