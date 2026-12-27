(function(){
  if(window.__DP_I18N_HUD_V32)return;window.__DP_I18N_HUD_V32=true;
  const D={
    es:{bcp:"es-ES",n:"Español",cl:"Cerrar",ct:"Cuando uno Es y Está, el sendero se teje al explorar...",ph:"Conversa, crea, resuelve enigmas, programa o adjunta cualquier archivo",wL:"ESCUCHANDO",wS:"AN/01 · VOZ"},
    en:{bcp:"en-US",n:"English",cl:"Close",ct:"When one Is and Stands present, the path weaves itself as you explore...",ph:"Converse, create, solve enigmas, code or attach any file",wL:"LISTENING",wS:"AN/01 · VOICE"},
    fr:{bcp:"fr-FR",n:"Français",cl:"Fermer",ct:"Lorsque l'on Est et Demeure présent, le chemin se tisse en explorant...",ph:"Échangez, créez, résolvez des énigmes, codez ou joignez un fichier",wL:"ÉCOUTE",wS:"AN/01 · VOIX"},
    de:{bcp:"de-DE",n:"Deutsch",cl:"Schließen",ct:"Wenn man Ist und Verweilt, webt sich der Pfad beim Erkunden...",ph:"Sprechen, erschaffen, Rätsel lösen, programmieren oder Datei anhängen",wL:"HÖRT ZU",wS:"AN/01 · STIMME"},
    it:{bcp:"it-IT",n:"Italiano",cl:"Chiudi",ct:"Quando si È e si Sta, il sentiero si tesse esplorando...",ph:"Conversa, crea, risolvi enigmi, programma o allega qualsiasi file",wL:"IN ASCOLTO",wS:"AN/01 · VOCE"},
    pt:{bcp:"pt-PT",n:"Português",cl:"Fechar",ct:"Quando se É e se Está, o caminho tece-se ao explorar...",ph:"Converse, crie, resolva enigmas, programe ou anexe qualquer ficheiro",wL:"A OUVIR",wS:"AN/01 · VOZ"},
    ca:{bcp:"ca-ES",n:"Català",cl:"Tancar",ct:"Quan hom És i Està, el sender es teixeix en explorar...",ph:"Conversa, crea, resol enigmes, programa o adjunta qualsevol fitxer",wL:"ESCOLTANT",wS:"AN/01 · VEU"},
    ru:{bcp:"ru-RU",n:"Русский",cl:"Закрыть",ct:"Когда Сущность и Присутствие едины, путь ткётся в поиске...",ph:"Общайтесь, создавайте, решайте задачи или прикрепите файл",wL:"СЛУШАЮ",wS:"AN/01 · ГОЛОС"},
    ar:{bcp:"ar-SA",n:"العربية",cl:"إغلاق",ct:"حين يتحد الكينونة والحضور، يُنسج الطريق بالاستكشاف...",ph:"تحدث، ابتكر، حل الألغاز، برمج أو أرفق أي ملف",wL:"جاري الاستماع",wS:"AN/01 · صوت"},
    zh:{bcp:"zh-CN",n:"中文",cl:"关闭",ct:"当存在与临在合一，道路便在探索中编织而成...",ph:"对话、创造、破解谜题、编程或上传任意文件",wL:"正在聆听",wS:"AN/01 · 语音"},
    ja:{bcp:"ja-JP",n:"日本語",cl:"閉じる",ct:"在ることと臨在が一つになるとき、道は探究の中で紡がれる...",ph:"対話、創造、謎解き、プログラミング、ファイル添付",wL:"聴取中",wS:"AN/01 · 音声"},
    ko:{bcp:"ko-KR",n:"한국어",cl:"닫기",ct:"존재와 현존이 하나 될 때, 길은 탐구 속에서 엮인다...",ph:"대화, 창조, 수수께끼 해결, 코딩 또는 파일 첨부",wL:"듣는 중",wS:"AN/01 · 음성"},
    hi:{bcp:"hi-IN",n:"हिन्दी",cl:"बंद करें",ct:"जब अस्तित्व और उपस्थिति एक होते हैं, तो मार्ग स्वयं बुनता है...",ph:"संवाद करें, निर्माण करें, पहेलियाँ सुलझाएं या फ़ाइल संलग्न करें",wL:"सुन रहा है",wS:"AN/01 · आवाज़"},
    tr:{bcp:"tr-TR",n:"Türkçe",cl:"Kapat",ct:"Varlık ve Bulunuş bir olduğunda, yol keşfettikçe örülür...",ph:"Konuş, yarat, gizemleri çöz, kodla veya dosya ekle",wL:"DİNLİYOR",wS:"AN/01 · SES"}
  };
  const CTS=Object.values(D).map(x=>x.ct);
  const CLS=Object.values(D).map(x=>x.cl.toLowerCase()).concat(["limpiar","clear","cerrar","close"]);
  let cur=localStorage.getItem("dp_ui_lang")||"es";if(!D[cur])cur="es";
  window.__DP_ACTIVE_LANG=D[cur].bcp;window.__DP_I18N=D;window.__DP_GET_LANG=()=>cur;
  function getCloseBtn(){return Array.from(document.querySelectorAll("button")).find(b=>b.id!=="dp-lang-hud-btn"&&CLS.includes((b.textContent||"").trim().toLowerCase()));}
  function syncUI(){
    const t=D[cur];const inp=document.querySelector("textarea,input[type=text],input:not([type])");
    if(inp&&!window.__DP_IS_LISTENING)inp.placeholder=t.ph;
    const cb=getCloseBtn();if(cb&&cb.textContent.trim()!==t.cl)cb.textContent=t.cl;
    const lbl=document.getElementById("dp-lang-cur");if(lbl)lbl.textContent=cur.toUpperCase();
    const started=(inp&&(inp.value||"").trim().length>0)||document.querySelectorAll(".dp-open-msg,.dp-user-msg,[data-role=user],[data-role=assistant]").length>0;
    document.querySelectorAll("p,div,span").forEach(el=>{if(el.children.length>0)return;const r=(el.textContent||"").trim();if(r==="[Ser/Estar]"||r.includes("DOCTOR PLACE"))return;if(CTS.includes(r)){el.style.display=started?"none":"";if(!started)el.textContent=t.ct;}});
  }
  function applyLang(c){if(!D[c])return;cur=c;localStorage.setItem("dp_ui_lang",c);window.__DP_ACTIVE_LANG=D[c].bcp;syncUI();}
  function mount(){
    const cb=getCloseBtn();if(!cb||!cb.parentElement)return;
    let w=document.getElementById("dp-lang-hud-wrap");
    if(!w){
      w=document.createElement("div");w.id="dp-lang-hud-wrap";
      const b=document.createElement("button");b.id="dp-lang-hud-btn";b.type="button";
      b.innerHTML=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg><span id="dp-lang-cur">${cur.toUpperCase()}</span><span style="font-size:9px;">▼</span>`;
      const m=document.createElement("div");m.id="dp-lang-hud-menu";
      m.style.cssText="display:none;position:absolute;top:100%;right:0;margin-top:4px;z-index:99;background:#02060c;border:1px solid rgba(56,189,248,0.45);border-radius:0px;min-width:132px;max-height:250px;overflow-y:auto;";
      Object.keys(D).forEach(k=>{const it=document.createElement("div");it.textContent=`${k.toUpperCase()} · ${D[k].n}`;it.style.cssText="padding:6px 10px;font-size:11.5px;font-family:serif;color:#7dd3fc;cursor:pointer;border-bottom:1px solid rgba(56,189,248,0.16);background:#02060c;";it.onmouseenter=()=>{it.style.background="rgba(56,189,248,0.16)";it.style.color="#e0f2fe";};it.onmouseleave=()=>{it.style.background="#02060c";it.style.color="#7dd3fc";};it.onclick=(e)=>{e.stopPropagation();m.style.display="none";applyLang(k);};m.appendChild(it);});
      b.onclick=(e)=>{e.stopPropagation();m.style.display=m.style.display==="none"?"block":"none";};
      document.addEventListener("click",()=>{m.style.display="none";});
      w.appendChild(b);w.appendChild(m);
    }
    const cs=getComputedStyle(cb);const r=cb.getBoundingClientRect();const pr=cb.parentElement.getBoundingClientRect();
    const gap=Math.max(8,Math.round(pr.right-r.right));
    w.style.cssText=`position:relative;display:inline-flex;align-items:center;margin-right:${gap}px;`;
    const b=document.getElementById("dp-lang-hud-btn");
    b.style.cssText=`height:${cb.offsetHeight}px;padding:0 12px;display:inline-flex;align-items:center;gap:6px;border-radius:0px;background:${cs.backgroundColor};border:${cs.border};color:${cs.color};font-family:${cs.fontFamily};font-size:${cs.fontSize};letter-spacing:${cs.letterSpacing};cursor:pointer;`;
    if(w.parentElement!==cb.parentElement||w.nextElementSibling!==cb)cb.parentElement.insertBefore(w,cb);
    syncUI();
  }
  document.addEventListener("input",syncUI,true);
  setInterval(mount,250);setTimeout(mount,50);
})();
