(function(){
  if(window.__DP_I18N_V50)return;window.__DP_I18N_V50=true;
  const D={
    es:{b:"es-ES",n:"Espa\u00f1ol",c:"Cerrar",t:"Cuando uno Es y Est\u00e1, el sendero se teje al explorar...",p:"Conversa, crea, resuelve enigmas, programa o adjunta cualquier archivo"},
    en:{b:"en-US",n:"English",c:"Close",t:"When one Is and Stands present, the path weaves itself as you explore...",p:"Converse, create, solve enigmas, code or attach any file"},
    fr:{b:"fr-FR",n:"Fran\u00e7ais",c:"Fermer",t:"Lorsque l'on Est et Demeure pr\u00e9sent, le chemin se tisse en explorant...",p:"\u00c9changez, cr\u00e9ez, r\u00e9solvez des \u00e9nigmes, codez ou joignez un fichier"},
    de:{b:"de-DE",n:"Deutsch",c:"Schlie\u00dfen",t:"Wenn man Ist und Verweilt, webt sich der Pfad beim Erkunden...",p:"Sprechen, erschaffen, R\u00e4tsel l\u00f6sen oder Datei anh\u00e4ngen"},
    it:{b:"it-IT",n:"Italiano",c:"Chiudi",t:"Quando si \u00c8 e si Sta, il sentiero si tesse esplorando...",p:"Conversa, crea, risolvi enigmi, programma o allega un file"},
    pt:{b:"pt-PT",n:"Portugu\u00eas",c:"Fechar",t:"Quando se \u00c9 e se Est\u00e1, o caminho tece-se ao explorar...",p:"Converse, crie, resolva enigmas, programe ou anexe um ficheiro"},
    ca:{b:"ca-ES",n:"Catal\u00e0",c:"Tancar",t:"Quan hom \u00c9s i Est\u00e0, el sender es teixeix en explorar...",p:"Conversa, crea, resol enigmes, programa o adjunta un fitxer"},
    ru:{b:"ru-RU",n:"\u0420\u0443\u0441\u0441\u043a\u0438\u0439",c:"\u0417\u0430\u043a\u0440\u044b\u0442\u044c",t:"\u041a\u043e\u0433\u0434\u0430 \u0421\u0443\u0449\u043d\u043e\u0441\u0442\u044c \u0438 \u041f\u0440\u0438\u0441\u0443\u0442\u0441\u0442\u0432\u0438\u0435 \u0435\u0434\u0438\u043d\u044b, \u043f\u0443\u0442\u044c \u0442\u043a\u0451\u0442\u0441\u044f \u0432 \u043f\u043e\u0438\u0441\u043a\u0435...",p:"\u041e\u0431\u0449\u0430\u0439\u0442\u0435\u0441\u044c, \u0441\u043e\u0437\u0434\u0430\u0432\u0430\u0439\u0442\u0435, \u0440\u0435\u0448\u0430\u0439\u0442\u0435 \u0437\u0430\u0434\u0430\u0447\u0438..."},
    ar:{b:"ar-SA",n:"\u0627\u0644\u0639\u0631\u0628\u064a\u0629",c:"\u0625\u063a\u0644\u0627\u0642",t:"\u062d\u064a\u0646 \u064a\u062a\u062d\u062f \u0627\u0644\u0643\u064a\u0646\u0648\u0646\u0629 \u0648\u0627\u0644\u062d\u0636\u0648\u0631\u060c \u064a\u064f\u0646\u0633\u062c \u0627\u0644\u0637\u0631\u064a\u0642 \u0628\u0627\u0644\u0627\u0633\u062a\u0643\u0634\u0627\u0641...",p:"\u062a\u062d\u062f\u062b\u060c \u0627\u0628\u062a\u0643\u0631\u060c \u062d\u0644 \u0627\u0644\u0623\u0644\u063a\u0627\u0632 \u0623\u0648 \u0623\u0631\u0641\u0642 \u0645\u0644\u0641\u0627\u064b..."},
    zh:{b:"zh-CN",n:"\u4e2d\u6587",c:"\u5173\u95ed",t:"\u5f53\u5b58\u5728\u4e0e\u4e34\u5728\u5408\u4e00\uff0c\u9053\u8def\u4fbf\u5728\u63a2\u7d22\u4e2d\u7f16\u7ec7\u800c\u6210...",p:"\u5bf9\u8bdd\u3001\u521b\u9020\u3001\u7834\u89e3\u8c1c\u9898\u3001\u7f16\u7a0b\u6216\u4e0a\u4f20\u6587\u4ef6"},
    ja:{b:"ja-JP",n:"\u65e5\u672c\u8a9e",c:"\u9589\u3058\u308b",t:"\u5728\u308b\u3053\u3068\u3068\u81e8\u5728\u304c\u4e00\u3064\u306b\u306a\u308b\u3068\u304d\u3001\u9053\u306f\u63a2\u7a76\u306e\u4e2d\u3067\u7d21\u304c\u308c\u308b...",p:"\u5bfe\u8a71\u3001\u5275\u9020\u3001\u8b0e\u89e3\u304d\u3001\u30d7\u30ed\u30b0\u30e9\u30df\u30f3\u30b0..."},
    ko:{b:"ko-KR",n:"\ud55c\uad6d\uc5b4",c:"\ub2eb\uae30",t:"\uc874\uc7ac\uc640 \ud604\uc874\uc774 \ud558\ub098 \ub420 \ub54c, \uae38\uc740 \ud0d0\uad6c \uc18d\uc5d0\uc11c \uc5ee\uc778\ub2e4...",p:"\ub300\ud654, \ucc3d\uc870, \uc218\uc218\uaed8\ub07c \ud574\uacb0, \ucf54\ub529..."},
    hi:{b:"hi-IN",n:"\u0939\u093f\u0928\u094d\u0926\u0940",c:"\u092c\u0902\u0926 \u0915\u0930\u0947\u0902",t:"\u091c\u092c \u0905\u0938\u094d\u0924\u093f\u0924\u094d\u0935 \u0914\u0930 \u0909\u092a\u0938\u094d\u0925\u093f\u0924\u093f \u090f\u0915 \u0939\u094b\u0924\u0947 \u0939\u0948\u0902, \u0924\u094b \u092e\u093e\u0930\u094d\u0917 \u0938\u094d\u0935\u092f\u0902 \u092c\u0941\u0928\u0924\u093e \u0939\u0948...",p:"\u0938\u0902\u0935\u093e\u0926 \u0915\u0930\u0947\u0902, \u0928\u093f\u0930\u094d\u092e\u093e\u0923 \u0915\u0930\u0947\u0902, \u092a\u0939\u0947\u0932\u093f\u092f\u093e\u0901 \u0938\u0941\u0932\u091d\u093e\u090f\u0902..."},
    tr:{b:"tr-TR",n:"T\u00fcrk\u00e7e",c:"Kapat",t:"Varl\u0131k ve Bulunu\u015f bir oldu\u011funda, yol ke\u015ffettik\u00e7e \u00f6r\u00fcl\u00fcr...",p:"Konu\u015f, yarat, gizemleri \u00e7\u00f6z, kodla..."}
  };
  const CTS=Object.values(D).map(x=>x.t),CLS=Object.values(D).map(x=>x.c.toLowerCase()).concat(["limpiar","clear","cerrar","close"]);
  let cur=localStorage.getItem("dp_ui_lang")||"es";if(!D[cur])cur="es";
  window.__DP_ACTIVE_LANG=D[cur].b;window.__DP_I18N=D;window.__DP_GET_LANG=()=>cur;
  function getCB(){return Array.from(document.querySelectorAll("button")).find(b=>b.id!=="dp-lang-hud-btn"&&CLS.includes((b.textContent||"").trim().toLowerCase()));}
  function sync(){
    const o=D[cur],inp=document.querySelector("textarea,input[type=text],input:not([type])");
    if(inp&&!window.__DP_IS_LISTENING)inp.placeholder=o.p;
    const cb=getCB();if(cb&&cb.textContent.trim()!==o.c)cb.textContent=o.c;
    const lb=document.getElementById("dp-lang-cur");if(lb)lb.textContent=cur.toUpperCase();
    const hasChat=document.querySelectorAll(".dp-open-msg,.dp-user-msg,[data-role=user]").length>0||(inp&&(inp.value||"").trim().length>0)||Array.from(document.querySelectorAll("div,span")).some(e=>e.children.length===0&&/Adjunto listo:/i.test((e.textContent||"").trim()));
    document.querySelectorAll("p,div,span").forEach(el=>{if(el.children.length>0)return;const r=(el.textContent||"").trim();if(r==="[Ser/Estar]"||r.includes("DOCTOR PLACE"))return;if(CTS.includes(r)){el.style.display=hasChat?"none":"";if(!hasChat)el.textContent=o.t;}});
  }
  function mount(){
    const cb=getCB();if(!cb||!cb.parentElement)return;
    let w=document.getElementById("dp-lang-hud-wrap");
    if(!w){
      w=document.createElement("div");w.id="dp-lang-hud-wrap";
      const b=document.createElement("button");b.id="dp-lang-hud-btn";b.type="button";
      b.innerHTML=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg><span id="dp-lang-cur">${cur.toUpperCase()}</span><span style="font-size:9px;">\u25bc</span>`;
      const m=document.createElement("div");m.id="dp-lang-hud-menu";
      m.style.cssText="display:none;position:absolute;top:100%;right:0;margin-top:4px;z-index:99;background:#02060c;border:1px solid rgba(56,189,248,0.45);min-width:130px;max-height:240px;overflow-y:auto;";
      Object.keys(D).forEach(k=>{const it=document.createElement("div");it.textContent=`${k.toUpperCase()} \u00b7 ${D[k].n}`;it.style.cssText="padding:6px 10px;font-size:11.5px;font-family:serif;color:#7dd3fc;cursor:pointer;border-bottom:1px solid rgba(56,189,248,0.16);background:#02060c;";it.onclick=(e)=>{e.stopPropagation();m.style.display="none";cur=k;localStorage.setItem("dp_ui_lang",k);window.__DP_ACTIVE_LANG=D[k].b;sync();};m.appendChild(it);});
      b.onclick=(e)=>{e.stopPropagation();m.style.display=m.style.display==="none"?"block":"none";};
      document.addEventListener("click",()=>m.style.display="none");w.appendChild(b);w.appendChild(m);
    }
    const cs=getComputedStyle(cb),r=cb.getBoundingClientRect(),pr=cb.parentElement.getBoundingClientRect();
    w.style.cssText=`position:relative;display:inline-flex;align-items:center;margin-right:${Math.max(8,Math.round(pr.right-r.right))}px;`;
    const b=document.getElementById("dp-lang-hud-btn");
    b.style.cssText=`height:${cb.offsetHeight}px;padding:0 12px;display:inline-flex;align-items:center;gap:6px;background:${cs.backgroundColor};border:${cs.border};color:${cs.color};font-family:${cs.fontFamily};font-size:${cs.fontSize};cursor:pointer;`;
    if(w.parentElement!==cb.parentElement||w.nextElementSibling!==cb)cb.parentElement.insertBefore(w,cb);
    sync();
  }
  document.addEventListener("input",sync,true);
  setInterval(mount,250);setTimeout(mount,50);
})();