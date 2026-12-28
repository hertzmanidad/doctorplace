(function(){
  if(window.__DP_MM_V11)return;window.__DP_MM_V11=true;
  const SER={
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

  function getCode(){
    const le=document.querySelector("#chat-header .dp-lang-wrap,#chat-header #lang-btn");
    const raw=(le?le.textContent:document.documentElement.lang||"ES");
    const m=String(raw).match(/\b(ES|EN|FR|DE|PT|IT|TR|RU|ZH|JA|KO|AR|HI|NL)\b/i);
    return m?m[1].toLowerCase():"es";
  }

  const origSetAttr=Element.prototype.setAttribute;
  Element.prototype.setAttribute=function(name,val){
    if(this.id==="ta"&&String(name).toLowerCase()==="placeholder"&&String(val||"").length>24){
      const d=SER[getCode()]||SER.es;
      return origSetAttr.call(this,name,d.ph);
    }
    return origSetAttr.call(this,name,val);
  };

  function mountAndSync(){
    const hdr=document.getElementById("chat-header"),cb=document.getElementById("close-ritual");
    const le=document.querySelector(".dp-lang-wrap")||document.getElementById("lang-btn");
    if(hdr&&cb&&le&&le.parentElement!==hdr)hdr.insertBefore(le,cb);
    const d=SER[getCode()]||SER.es;
    const ta=document.getElementById("ta");if(ta)origSetAttr.call(ta,"placeholder",d.ph);
    if(cb)cb.textContent="\u2715";
  }

  mountAndSync();
  setTimeout(mountAndSync,250);
  document.addEventListener("click",e=>{
    if(e.target&&e.target.closest(".dp-lang-wrap,#lang-btn")){
      setTimeout(mountAndSync,50);
      setTimeout(mountAndSync,200);
    }
  },false);

  (function initMobilePlusMenu(){
    const row=document.getElementById("input-row");
    if(!row)return;
    const plusBtn=Array.from(row.querySelectorAll("button")).find(b=>(b.textContent||"").trim()==="+");
    const camBtn=row.querySelectorAll("button")[1];
    if(!plusBtn||!camBtn)return;
    const menu=document.createElement("div");
    menu.id="dp-plus-menu";
    menu.innerHTML='<button type="button" id="dp-opt-file">+ Archivo</button><button type="button" id="dp-opt-cam">Camara</button>';
    row.style.position="relative";
    row.appendChild(menu);
    plusBtn.addEventListener("click",e=>{
      if(window.innerWidth<=640){
        e.preventDefault();e.stopImmediatePropagation();
        menu.style.display=menu.style.display==="block"?"none":"block";
      }
    },true);
    menu.querySelector("#dp-opt-file").onclick=(e)=>{e.stopPropagation();menu.style.display="none";window.__DP_FORCE_FILE=true;plusBtn.click();};
    menu.querySelector("#dp-opt-cam").onclick=(e)=>{e.stopPropagation();menu.style.display="none";camBtn.click();};
    document.addEventListener("click",()=>{menu.style.display="none";});
  })();

})();
