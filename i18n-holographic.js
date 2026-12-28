(function(){
  if(window.__DP_I18N_V18)return;window.__DP_I18N_V18=true;
  const D={
    es:{b:"es-ES",n:"Espa\u00f1ol",c:"Cerrar",p:"Conversa, crea o adjunta un archivo..."},
    en:{b:"en-US",n:"English",c:"Close",p:"Converse, create, solve enigmas, code or attach any file"},
    fr:{b:"fr-FR",n:"Fran\u00e7ais",c:"Fermer",p:"\u00c9changez, cr\u00e9ez, r\u00e9solvez des \u00e9nigmes ou joignez un fichier"},
    de:{b:"de-DE",n:"Deutsch",c:"Schlie\u00dfen",p:"Sprechen, erschaffen, R\u00e4tsel l\u00f6sen oder Datei anh\u00e4ngen"},
    it:{b:"it-IT",n:"Italiano",c:"Chiudi",p:"Conversa, crea, risolvi enigmi o allega un file"},
    pt:{b:"pt-PT",n:"Portugu\u00eas",c:"Fechar",p:"Converse, crie, resolva enigmas ou anexe um ficheiro"},
    ca:{b:"ca-ES",n:"Catal\u00e0",c:"Tancar",p:"Conversa, crea, resol enigmes o adjunta un fitxer"},
    ru:{b:"ru-RU",n:"\u0420\u0443\u0441\u0441\u043a\u0438\u0439",c:"\u0417\u0430\u043a\u0440\u044b\u0442\u044c",p:"\u041e\u0431\u0449\u0430\u0439\u0442\u0435\u0441\u044c, \u0441\u043e\u0437\u0434\u0430\u0432\u0430\u0439\u0442\u0435..."},
    ar:{b:"ar-SA",n:"\u0627\u0644\u0639\u0631\u0628\u064a\u0629",c:"\u0625\u063a\u0644\u0627\u0642",p:"\u062a\u062d\u062f\u062b\u060c \u0627\u0628\u062a\u0643\u0631..."},
    zh:{b:"zh-CN",n:"\u4e2d\u6587",c:"\u5173\u95ed",p:"\u5bf9\u8bdd\u3001\u521b\u9020\u3001\u7834\u89e3\u8c1c\u9898\u6216\u4e0a\u4f20\u6587\u4ef6"},
    ja:{b:"ja-JP",n:"\u65e5\u672c\u8a9e",c:"\u9589\u3058\u308b",p:"\u5bfe\u8a71\u3001\u5275\u9020..."},
    ko:{b:"ko-KR",n:"\ud55c\uad6d\uc5b4",c:"\ub2eb\uae30",p:"\ub300\ud654, \ucc3d\uc870..."},
    hi:{b:"hi-IN",n:"\u0939\u093f\u0928\u094d\u0926\u0940",c:"\u092c\u0902\u0926 \u0915\u0930\u0947\u0902",p:"\u0938\u0902\u0935\u093e\u0926 \u0915\u0930\u0947\u0902..."},
    tr:{b:"tr-TR",n:"T\u00fcrk\u00e7e",c:"Kapat",p:"Konu\u015f, yarat..."}
  };
  let cur=localStorage.getItem("dp_ui_lang")||"es";if(!D[cur])cur="es";
  window.__DP_ACTIVE_LANG=D[cur].b;window.__DP_I18N=D;window.__DP_GET_LANG=()=>cur;
  function mount(){
    const cb=Array.from(Array.from(document.querySelectorAll("button")).filter(x=>!x.closest("#dp-tele-ov"))).find(b=>b.id!=="dp-lang-hud-btn"&&/^(cerrar|limpiar|close|clear|fermer|chiudi|fechar|tancar)$/i.test((b.textContent||"").trim()));
    if(!cb||!cb.parentElement)return;
    if(cb.textContent.trim()!==D[cur].c)cb.textContent=D[cur].c;
    const inp=document.querySelector("textarea,input[type=text],input:not([type])");
    if(inp&&!window.__DP_IS_LISTENING)inp.placeholder=D[cur].p;
    let w=document.getElementById("dp-lang-hud-wrap");
    if(!w){
      w=document.createElement("div");w.id="dp-lang-hud-wrap";
      const b=document.createElement("button");b.id="dp-lang-hud-btn";b.type="button";
      b.innerHTML=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg><span id="dp-lang-cur">${cur.toUpperCase()}</span><span style="font-size:9px;">\u25bc</span>`;
      const m=document.createElement("div");m.id="dp-lang-hud-menu";
      m.style.cssText="display:none;position:absolute;top:100%;right:0;margin-top:4px;z-index:9999;background:#02060c;border:1px solid rgba(56,189,248,0.45);min-width:130px;max-height:240px;overflow-y:auto;";
      Object.keys(D).forEach(k=>{const it=document.createElement("div");it.textContent=`${k.toUpperCase()} \u00b7 ${D[k].n}`;it.style.cssText="padding:6px 10px;font-size:11.5px;color:#7dd3fc;cursor:pointer;border-bottom:1px solid rgba(56,189,248,0.16);background:#02060c;";it.onclick=(e)=>{e.stopPropagation();m.style.display="none";cur=k;localStorage.setItem("dp_ui_lang",k);window.__DP_ACTIVE_LANG=D[k].b;document.getElementById("dp-lang-cur").textContent=k.toUpperCase();mount();};m.appendChild(it);});
      b.onclick=(e)=>{e.stopPropagation();m.style.display=m.style.display==="none"?"block":"none";};
      document.addEventListener("click",()=>m.style.display="none");w.appendChild(b);w.appendChild(m);cb.parentElement.style.display="flex";cb.parentElement.style.alignItems="center";cb.parentElement.style.gap="10px";w.style.marginRight="0px";cb.parentElement.insertBefore(w,cb);
    }
    const cs=getComputedStyle(cb),r=cb.getBoundingClientRect(),pr=cb.parentElement.getBoundingClientRect();
    const gap=Math.max(8,Math.round(pr.right-r.right));
    w.style.cssText=`position:relative;display:inline-flex;align-items:center;margin-right:${gap}px;z-index:50;`;
    const b=w.querySelector("#dp-lang-hud-btn");if(!b)return;
    b.style.cssText=`width:auto;height:${cb.offsetHeight||30}px;padding:0 12px;display:inline-flex;align-items:center;gap:6px;background:${cs.backgroundColor};border:${cs.border};color:${cs.color};font-family:${cs.fontFamily};font-size:${cs.fontSize};cursor:pointer;`;
    if(w.parentElement!==cb.parentElement||w.nextElementSibling!==cb)cb.parentElement.style.display="flex";cb.parentElement.style.alignItems="center";cb.parentElement.style.gap="10px";w.style.marginRight="0px";cb.parentElement.insertBefore(w,cb);
  }
  setInterval(mount,200);setTimeout(mount,30);
})();