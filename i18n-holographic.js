(function(){
  if(window.__DP_I18N_V1500)return;window.__DP_I18N_V1500=true;
  const DICT={
    es:{bcp:"es-ES",name:"Español",close:"Cerrar",center:"Cuando uno Es y Está, el sendero se teje al explorar...",ph:"Conversa, crea, resuelve enigmas, programa o adjunta...",waveL:"ESCUCHANDO",waveS:"AN/01 · VOZ"},
    en:{bcp:"en-US",name:"English",close:"Close",center:"When one Is and Stands present, the path weaves itself as you explore...",ph:"Converse, create, solve enigmas, code or attach files...",waveL:"LISTENING",waveS:"AN/01 · VOICE"},
    fr:{bcp:"fr-FR",name:"Français",close:"Fermer",center:"Lorsque l'on Est et Demeure présent, le chemin se tisse en explorant...",ph:"Échangez, créez, résolvez des énigmes, codez...",waveL:"ÉCOUTE",waveS:"AN/01 · VOIX"},
    de:{bcp:"de-DE",name:"Deutsch",close:"Schließen",center:"Wenn man Ist und Verweilt, webt sich der Pfad beim Erkunden...",ph:"Sprechen, erschaffen, Rätsel lösen...",waveL:"HÖRT ZU",waveS:"AN/01 · STIMME"},
    it:{bcp:"it-IT",name:"Italiano",close:"Chiudi",center:"Quando si È e si Sta, il sentiero si tesse esplorando...",ph:"Conversa, crea, risolvi enigmi, programma...",waveL:"IN ASCOLTO",waveS:"AN/01 · VOCE"},
    pt:{bcp:"pt-PT",name:"Português",close:"Fechar",center:"Quando se É e se Está, o caminho tece-se ao explorar...",ph:"Converse, crie, resolva enigmas, programe...",waveL:"A OUVIR",waveS:"AN/01 · VOZ"},
    ca:{bcp:"ca-ES",name:"Català",close:"Tancar",center:"Quan hom És i Està, el sender es teixeix en explorar...",ph:"Conversa, crea, resol enigmes, programa...",waveL:"ESCOLTANT",waveS:"AN/01 · VEU"},
    ru:{bcp:"ru-RU",name:"Русский",close:"Закрыть",center:"Когда Сущность и Присутствие едины, путь ткётся в поиске...",ph:"Общайтесь, создавайте, решайте задачи...",waveL:"СЛУШАЮ",waveS:"AN/01 · ГОЛОС"},
    ar:{bcp:"ar-SA",name:"العربية",close:"إغلاق",center:"حين يتحد الكينونة والحضور، يُنسج الطريق بالاستكشاف...",ph:"تحدث، ابتكر، حل الألغاز أو أرفق ملفاً...",waveL:"جاري الاستماع",waveS:"AN/01 · صوت"},
    zh:{bcp:"zh-CN",name:"中文",close:"关闭",center:"当存在与临在合一，道路便在探索中编织而成...",ph:"对话、创造、破解谜题、编程或上传文件...",waveL:"正在聆听",waveS:"AN/01 · 语音"},
    ja:{bcp:"ja-JP",name:"日本語",close:"閉じる",center:"在ることと臨在が一つになるとき、道は探究の中で紡がれる...",ph:"対話、創造、謎解き、プログラミング...",waveL:"聴取中",waveS:"AN/01 · 音声"},
    ko:{bcp:"ko-KR",name:"한국어",close:"닫기",center:"존재와 현존이 하나 될 때, 길은 탐구 속에서 엮인다...",ph:"대화, 창조, 수수께끼 해결, 코딩...",waveL:"듣는 중",waveS:"AN/01 · 음성"},
    hi:{bcp:"hi-IN",name:"हिन्दी",close:"बंद करें",center:"जब अस्तित्व और उपस्थिति एक होते हैं, तो मार्ग स्वयं बुनता है...",ph:"संवाद करें, निर्माण करें, पहेलियाँ सुलझाएं...",waveL:"सुन रहा है",waveS:"AN/01 · आवाज़"},
    tr:{bcp:"tr-TR",name:"Türkçe",close:"Kapat",center:"Varlık ve Bulunuş bir olduğunda, yol keşfettikçe örülür...",ph:"Konuş, yarat, gizemleri çöz, kodla...",waveL:"DİNLİYOR",waveS:"AN/01 · SES"}
  };
  const CENTERS=Object.values(DICT).map(d=>d.center);
  const CLOSES=Object.values(DICT).map(d=>d.close.toLowerCase()).concat(["limpiar","clear","cerrar","close"]);
  let cur=localStorage.getItem("dp_ui_lang")||"es";if(!DICT[cur])cur="es";
  window.__DP_ACTIVE_LANG=DICT[cur].bcp;window.__DP_I18N=DICT;window.__DP_GET_LANG=()=>cur;
  function findCloseBtn(){return Array.from(document.querySelectorAll("button")).find(b=>b.id!=="dp-lang-hud-btn"&&CLOSES.includes((b.textContent||"").trim().toLowerCase()));}
  function applyLang(c){
    if(!DICT[c])return;cur=c;localStorage.setItem("dp_ui_lang",c);window.__DP_ACTIVE_LANG=DICT[c].bcp;
    const t=DICT[c];const inp=document.querySelector("textarea,input[type=\"text\"],input:not([type])");
    if(inp&&!window.__DP_IS_LISTENING)inp.placeholder=t.ph;
    const lbl=document.getElementById("dp-lang-cur");if(lbl)lbl.textContent=c.toUpperCase();
    const cb=findCloseBtn();if(cb)cb.textContent=t.close;
    document.querySelectorAll("p,div,span").forEach(el=>{if(el.children.length>0)return;const r=(el.textContent||"").trim();if(r==="[Ser/Estar]"||r.includes("DOCTOR PLACE · ES · ESTÁ"))return;if(CENTERS.includes(r))el.textContent=t.center;});
  }
  function mountHUDLang(){
    const cb=findCloseBtn();if(!cb||!cb.parentElement)return;
    let wrap=document.getElementById("dp-lang-hud-wrap");
    if(!wrap){
      wrap=document.createElement("div");wrap.id="dp-lang-hud-wrap";
      const btn=document.createElement("button");btn.id="dp-lang-hud-btn";btn.type="button";
      btn.innerHTML=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg><span id="dp-lang-cur">${cur.toUpperCase()}</span><span style="font-size:9px;">▼</span>`;
      const menu=document.createElement("div");menu.id="dp-lang-hud-menu";
      menu.style.cssText="display:none;position:absolute;top:100%;right:0;margin-top:4px;z-index:95;background:#02060c;border:1px solid rgba(56,189,248,0.45);border-radius:0px;min-width:132px;max-height:260px;overflow-y:auto;";
      Object.keys(DICT).forEach(code=>{const it=document.createElement("div");it.textContent=`${code.toUpperCase()} · ${DICT[code].name}`;it.style.cssText="padding:6px 10px;font-size:11.5px;font-family:serif;color:#7dd3fc;cursor:pointer;border-bottom:1px solid rgba(56,189,248,0.16);background:#02060c;";it.onmouseenter=()=>{it.style.background="rgba(56,189,248,0.16)";it.style.color="#e0f2fe";};it.onmouseleave=()=>{it.style.background="#02060c";it.style.color="#7dd3fc";};it.onclick=(e)=>{e.stopPropagation();menu.style.display="none";applyLang(code);};menu.appendChild(it);});
      btn.onclick=(e)=>{e.stopPropagation();menu.style.display=(menu.style.display==="none")?"block":"none";};
      document.addEventListener("click",()=>{menu.style.display="none";});
      wrap.appendChild(btn);wrap.appendChild(menu);
    }
    const cs=getComputedStyle(cb);const rect=cb.getBoundingClientRect();
    const parentRect=cb.parentElement.getBoundingClientRect();
    const gap=Math.max(8,Math.round(parentRect.right-rect.right));
    wrap.style.cssText=`position:relative;display:inline-flex;align-items:center;margin-right:${gap}px;`;
    const btn=document.getElementById("dp-lang-hud-btn");
    btn.style.cssText=`height:${cb.offsetHeight}px;padding:0 12px;display:inline-flex;align-items:center;gap:6px;border-radius:0px;background:${cs.backgroundColor};border:${cs.border};color:${cs.color};font-family:${cs.fontFamily};font-size:${cs.fontSize};letter-spacing:${cs.letterSpacing};cursor:pointer;`;
    if(wrap.parentElement!==cb.parentElement||wrap.nextElementSibling!==cb)cb.parentElement.insertBefore(wrap,cb);
    applyLang(cur);
  }
  setInterval(mountHUDLang,300);setTimeout(mountHUDLang,50);
})();
