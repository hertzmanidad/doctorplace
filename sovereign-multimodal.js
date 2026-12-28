(function(){
  if(window.__DP_MM_V8)return;window.__DP_MM_V8=true;
  const st=document.createElement("style");
  st.textContent="#chat-header{display:flex!important;align-items:center!important;gap:12px!important;}#chat-header>*:first-child{margin-right:auto!important;}#chat-header #lang-btn,#chat-header .dp-lang-btn,#chat-header .dp-lang-wrap{display:inline-flex!important;align-items:center!important;margin:0!important;border-radius:0!important;position:relative!important;z-index:9999!important;}#close-ritual{margin-left:0!important;border-radius:0!important;}#sound-btn,#music-btn,[id*='music'],[id*='sound']{display:none!important;}";
  document.head.appendChild(st);

  const SER={
    es:"Solo tienes que Ser",en:"You just have to Be",fr:"Il te suffit d'\u00catre",
    de:"Du musst nur Sein",pt:"Voc\u00ea s\u00f3 precisa Ser",it:"Devi solo Essere",
    tr:"Sadece Olman yeterli",ru:"\u0422\u0435\u0431\u0435 \u043d\u0443\u0436\u043d\u043e \u0442\u043e\u043b\u044c\u043a\u043e \u0411\u044b\u0442\u044c",zh:"\u4f60\u53ea\u9700\u5b58\u5728",
    ja:"\u305f\u3060\u5728\u308b\u3060\u3051\u3067\u3044\u3044",ko:"\uadf8\uc800 \uc874\uc7ac\ud558\uae30\ub9cc \ud558\uba74 \ub429\ub2c8\ub2e4",ar:"\u0639\u0644\u064a\u0643 \u0641\u0642\u0637 \u0623\u0646 \u062a\u0643\u0648\u0646",
    hi:"\u0924\u0941\u092e\u094d\u0939\u0947\u0902 \u092c\u0938 \u0939\u094b\u0928\u093e \u0939\u0948",nl:"Je hoeft alleen maar te Zijn"
  };

  function getSer(){
    const el=document.querySelector(".dp-lang-wrap,#lang-btn");
    const raw=(el?el.textContent:document.documentElement.lang||"ES");
    const m=raw.match(/\b(ES|EN|FR|DE|PT|IT|TR|RU|ZH|JA|KO|AR|HI|NL)\b/i);
    return SER[m?m[1].toLowerCase():"es"]||SER.es;
  }

  const desc=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"placeholder");
  if(desc&&desc.set){
    Object.defineProperty(HTMLTextAreaElement.prototype,"placeholder",{
      get:function(){return desc.get.call(this);},
      set:function(v){
        const val=(this.id==="ta"&&String(v||"").length>24)?getSer():v;
        desc.set.call(this,val);
      }
    });
  }

  function clean(){
    const ta=document.getElementById("ta");if(ta)ta.placeholder=getSer();
    const hdr=document.getElementById("chat-header"),cb=document.getElementById("close-ritual");
    const le=document.querySelector(".dp-lang-wrap")||document.getElementById("lang-btn");
    if(hdr&&cb&&le&&le.parentElement!==hdr)hdr.insertBefore(le,cb);
    Array.from(document.querySelectorAll("button")).forEach(b=>{
      const t=(b.textContent||"").trim();
      if(t==="\u266a"||t==="\u266b"||b.id.includes("music")||b.id.includes("sound"))b.remove();
    });
  }
  clean();setTimeout(clean,200);setTimeout(clean,800);
})();
