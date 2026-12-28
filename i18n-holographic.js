(function(){
  if(window.__DP_I18N_V19)return;window.__DP_I18N_V19=true;
  const D={
    es:{b:"es-ES",n:"Espa\u00f1ol",c:"Cerrar",p:"Solo tienes que Ser"},
    en:{b:"en-US",n:"English",c:"Close",p:"You just have to Be"},
    fr:{b:"fr-FR",n:"Fran\u00e7ais",c:"Fermer",p:"Il te suffit d'\u00catre"},
    de:{b:"de-DE",n:"Deutsch",c:"Schlie\u00dfen",p:"Du musst nur Sein"},
    it:{b:"it-IT",n:"Italiano",c:"Chiudi",p:"Devi solo Essere"},
    pt:{b:"pt-PT",n:"Portugu\u00eas",c:"Fechar",p:"Voc\u00ea s\u00f3 precisa Ser"},
    ca:{b:"ca-ES",n:"Catal\u00e0",c:"Tancar",p:"Nom\u00e9s has de Ser"},
    ru:{b:"ru-RU",n:"\u0420\u0443\u0441\u0441\u043a\u0438\u0439",c:"\u0417\u0430\u043a\u0440\u044b\u0442\u044c",p:"\u0422\u0435\u0431\u0435 \u043d\u0443\u0436\u043d\u043e \u0442\u043e\u043b\u044c\u043a\u043e \u0411\u044b\u0442\u044c"},
    ar:{b:"ar-SA",n:"\u0627\u0644\u0639\u0631\u0628\u064a\u0629",c:"\u0625\u063a\u0644\u0627\u0642",p:"\u0639\u0644\u064a\u0643 \u0641\u0642\u0637 \u0623\u0646 \u062a\u0643\u0648\u0646"},
    zh:{b:"zh-CN",n:"\u4e2d\u6587",c:"\u5173\u95ed",p:"\u4f60\u53ea\u9700\u5b58\u5728"},
    ja:{b:"ja-JP",n:"\u65e5\u672c\u8a9e",c:"\u9589\u3058\u308b",p:"\u305f\u3060\u5728\u308b\u3060\u3051\u3067\u3044\u3044"},
    ko:{b:"ko-KR",n:"\ud55c\uad6d\uc5b4",c:"\ub2eb\uae30",p:"\uadf8\uc800 \uc874\uc7ac\ud558\uae30\ub9cc \ud558\uba74 \ub429\ub2c8\ub2e4"},
    hi:{b:"hi-IN",n:"\u0939\u093f\u0928\u094d\u0926\u0940",c:"\u092c\u0902\u0926 \u0915\u0930\u0947\u0902",p:"\u0924\u0941\u092e\u094d\u0939\u0947\u0902 \u092c\u0938 \u0939\u094b\u0928\u093e \u0939\u0948"},
    tr:{b:"tr-TR",n:"T\u00fcrk\u00e7e",c:"Kapat",p:"Sadece Olman yeterli"}
  };
  let cur=localStorage.getItem("dp_ui_lang")||"es";if(!D[cur])cur="es";
  window.__DP_ACTIVE_LANG=D[cur].b;window.__DP_I18N=D;window.__DP_GET_LANG=()=>cur;

  function applyLang(){
    const cb=document.getElementById("close-ritual");
    if(!cb||!cb.parentElement)return;
    const hdr=cb.parentElement;
    if(cb.textContent.trim()!==D[cur].c)cb.textContent=D[cur].c;
    const inp=document.getElementById("ta")||document.querySelector("textarea");
    if(inp&&!window.__DP_IS_LISTENING)inp.placeholder=D[cur].p;

    let w=document.getElementById("dp-lang-hud-wrap");
    if(!w){
      w=document.createElement("div");w.id="dp-lang-hud-wrap";
      w.style.cssText="position:relative;display:inline-flex;align-items:center;margin-left:auto;margin-right:0px;z-index:9999;";
      const b=document.createElement("button");b.id="dp-lang-hud-btn";b.type="button";
      b.innerHTML=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg><span id="dp-lang-cur">${cur.toUpperCase()}</span><span style="font-size:9px;">\u25bc</span>`;
      const m=document.createElement("div");m.id="dp-lang-hud-menu";
      m.style.cssText="display:none;position:absolute;top:100%;right:0;margin-top:4px;z-index:99999;background:#02060c;border:1px solid rgba(56,189,248,0.45);min-width:140px;max-height:260px;overflow-y:auto;";
      Object.keys(D).forEach(k=>{
        const it=document.createElement("div");
        it.textContent=`${k.toUpperCase()} \u00b7 ${D[k].n}`;
        it.style.cssText="padding:7px 11px;font-size:11.5px;color:#7dd3fc;cursor:pointer;border-bottom:1px solid rgba(56,189,248,0.16);background:#02060c;";
        it.onmouseenter=()=>it.style.background="rgba(56,189,248,0.18)";
        it.onmouseleave=()=>it.style.background="#02060c";
        it.onclick=(e)=>{
          e.stopPropagation();
          m.style.display="none";
          cur=k;
          localStorage.setItem("dp_ui_lang",k);
          window.__DP_ACTIVE_LANG=D[k].b;
          const lbl=document.getElementById("dp-lang-cur");if(lbl)lbl.textContent=k.toUpperCase();
          applyLang();
        };
        m.appendChild(it);
      });
      b.onclick=(e)=>{e.stopPropagation();m.style.display=m.style.display==="none"?"block":"none";};
      document.addEventListener("click",()=>{m.style.display="none";});
      w.appendChild(b);w.appendChild(m);
      hdr.style.display="flex";hdr.style.alignItems="center";hdr.style.gap="12px";
      hdr.insertBefore(w,cb);
    }
    const cs=getComputedStyle(cb);
    const b=document.getElementById("dp-lang-hud-btn");
    if(b){
      b.style.cssText=`width:auto;height:${cb.offsetHeight||32}px;padding:0 12px;display:inline-flex;align-items:center;gap:6px;background:${cs.backgroundColor};border:${cs.border};border-radius:0px;color:${cs.color};font-family:${cs.fontFamily};font-size:${cs.fontSize};cursor:pointer;`;
    }
  }
  applyLang();
  setTimeout(applyLang,150);
  setTimeout(applyLang,600);
})();
