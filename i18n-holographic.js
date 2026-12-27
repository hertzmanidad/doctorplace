(function(){
  if(window.__DP_I18N_V40)return;window.__DP_I18N_V40=true;
  const D={es:{b:"es-ES",n:"Español",c:"Cerrar",t:"Cuando uno Es y Está, el sendero se teje al explorar...",p:"Conversa, crea, resuelve enigmas, programa o adjunta cualquier archivo"},en:{b:"en-US",n:"English",c:"Close",t:"When one Is and Stands present, the path weaves itself as you explore...",p:"Converse, create, solve enigmas, code or attach any file"},fr:{b:"fr-FR",n:"Français",c:"Fermer",t:"Lorsque l'on Est et Demeure présent, le chemin se tisse en explorant...",p:"Échangez, créez, résolvez des énigmes, codez ou joignez un fichier"},de:{b:"de-DE",n:"Deutsch",c:"Schließen",t:"Wenn man Ist und Verweilt, webt sich der Pfad beim Erkunden...",p:"Sprechen, erschaffen, Rätsel lösen oder Datei anhängen"},it:{b:"it-IT",n:"Italiano",c:"Chiudi",t:"Quando si È e si Sta, il sentiero si tesse esplorando...",p:"Conversa, crea, risolvi enigmi, programma o allega un file"},pt:{b:"pt-PT",n:"Português",c:"Fechar",t:"Quando se É e se Está, o caminho tece-se ao explorar...",p:"Converse, crie, resolva enigmas, programe ou anexe um ficheiro"},ca:{b:"ca-ES",n:"Català",c:"Tancar",t:"Quan hom És i Està, el sender es teixeix en explorar...",p:"Conversa, crea, resol enigmes, programa o adjunta un fitxer"},ru:{b:"ru-RU",n:"Русский",c:"Закрыть",t:"Когда Сущность и Присутствие едины, путь ткётся в поиске...",p:"Общайтесь, создавайте, решайте задачи..."},ar:{b:"ar-SA",n:"العربية",c:"إغلاق",t:"حين يتحد الكينونة والحضور، يُنسج الطريق بالاستكشاف...",p:"تحدث، ابتكر، حل الألغاز أو أرفق ملفاً..."},zh:{b:"zh-CN",n:"中文",c:"关闭",t:"当存在与临在合一，道路便在探索中编织而成...",p:"对话、创造、破解谜题、编程或上传文件"},ja:{b:"ja-JP",n:"日本語",c:"閉じる",t:"在ることと臨在が一つになるとき、道は探究の中で紡がれる...",p:"対話、創造、謎解き、プログラミング..."},ko:{b:"ko-KR",n:"한국어",c:"닫기",t:"존재와 현존이 하나 될 때, 길은 탐구 속에서 엮인다...",p:"대화, 창조, 수수께끼 해결, 코딩..."},hi:{b:"hi-IN",n:"हिन्दी",c:"बंद करें",t:"जब अस्तित्व और उपस्थिति एक होते हैं, तो मार्ग स्वयं बुनता है...",p:"संवाद करें, निर्माण करें, पहेलियाँ सुलझाएं..."},tr:{b:"tr-TR",n:"Türkçe",c:"Kapat",t:"Varlık ve Bulunuş bir olduğunda, yol keşfettikçe örülür...",p:"Konuş, yarat, gizemleri çöz, kodla..."}};
  const CTS=Object.values(D).map(x=>x.t),CLS=Object.values(D).map(x=>x.c.toLowerCase()).concat(["limpiar","clear","cerrar","close"]);
  let cur=localStorage.getItem("dp_ui_lang")||"es";if(!D[cur])cur="es";
  window.__DP_ACTIVE_LANG=D[cur].b;window.__DP_I18N=D;window.__DP_GET_LANG=()=>cur;
  function getCB(){return Array.from(document.querySelectorAll("button")).find(b=>b.id!=="dp-lang-hud-btn"&&CLS.includes((b.textContent||"").trim().toLowerCase()));}
  function sync(){
    const o=D[cur],inp=document.querySelector("textarea,input[type=text],input:not([type])");
    if(inp&&!window.__DP_IS_LISTENING)inp.placeholder=o.p;
    const cb=getCB();if(cb&&cb.textContent.trim()!==o.c)cb.textContent=o.c;
    const lb=document.getElementById("dp-lang-cur");if(lb)lb.textContent=cur.toUpperCase();
    const hide=(inp&&(inp.value||"").trim().length>0)||document.querySelectorAll(".dp-open-msg,.dp-user-msg,[data-role=user]").length>0||Array.from(document.querySelectorAll("div,span")).some(e=>e.children.length===0&&/^Adjunto listo:/i.test((e.textContent||"").trim()));
    document.querySelectorAll("p,div,span").forEach(el=>{if(el.children.length>0)return;const r=(el.textContent||"").trim();if(r==="[Ser/Estar]"||r.includes("DOCTOR PLACE"))return;if(CTS.includes(r)){el.style.display=hide?"none":"";if(!hide)el.textContent=o.t;}});
  }
  function mount(){
    const cb=getCB();if(!cb||!cb.parentElement)return;
    let w=document.getElementById("dp-lang-hud-wrap");
    if(!w){
      w=document.createElement("div");w.id="dp-lang-hud-wrap";
      const b=document.createElement("button");b.id="dp-lang-hud-btn";b.type="button";
      b.innerHTML=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg><span id="dp-lang-cur">${cur.toUpperCase()}</span><span style="font-size:9px;">▼</span>`;
      const m=document.createElement("div");m.id="dp-lang-hud-menu";
      m.style.cssText="display:none;position:absolute;top:100%;right:0;margin-top:4px;z-index:99;background:#02060c;border:1px solid rgba(56,189,248,0.45);min-width:130px;max-height:240px;overflow-y:auto;";
      Object.keys(D).forEach(k=>{const it=document.createElement("div");it.textContent=`${k.toUpperCase()} · ${D[k].n}`;it.style.cssText="padding:6px 10px;font-size:11.5px;font-family:serif;color:#7dd3fc;cursor:pointer;border-bottom:1px solid rgba(56,189,248,0.16);background:#02060c;";it.onclick=(e)=>{e.stopPropagation();m.style.display="none";cur=k;localStorage.setItem("dp_ui_lang",k);window.__DP_ACTIVE_LANG=D[k].b;sync();};m.appendChild(it);});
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
  setInterval(mount,250);setTimeout(mount,50);
})();
