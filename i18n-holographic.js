(function(){
  if(window.__DP_I18N_V990)return;window.__DP_I18N_V990=true;
  const DICT={
    es:{bcp:"es-ES",name:"Español",center:"Cuando uno Es y Está, el sendero se teje al explorar...",ph:"Conversa, crea, resuelve enigmas, programa o adjunta...",waveL:"ESCUCHANDO",waveS:"AN/01 · VOZ"},
    en:{bcp:"en-US",name:"English",center:"When one Is and Stands present, the path weaves itself as you explore...",ph:"Converse, create, solve enigmas, code or attach files...",waveL:"LISTENING",waveS:"AN/01 · VOICE"},
    fr:{bcp:"fr-FR",name:"Français",center:"Lorsque l'on Est et Demeure présent, le chemin se tisse en explorant...",ph:"Échangez, créez, résolvez des énigmes, codez...",waveL:"ÉCOUTE",waveS:"AN/01 · VOIX"},
    de:{bcp:"de-DE",name:"Deutsch",center:"Wenn man Ist und Verweilt, webt sich der Pfad beim Erkunden...",ph:"Sprechen, erschaffen, Rätsel lösen...",waveL:"HÖRT ZU",waveS:"AN/01 · STIMME"},
    it:{bcp:"it-IT",name:"Italiano",center:"Quando si È e si Sta, il sentiero si tesse esplorando...",ph:"Conversa, crea, risolvi enigmi, programma...",waveL:"IN ASCOLTO",waveS:"AN/01 · VOCE"},
    pt:{bcp:"pt-PT",name:"Português",center:"Quando se É e se Está, o caminho tece-se ao explorar...",ph:"Converse, crie, resolva enigmas, programe...",waveL:"A OUVIR",waveS:"AN/01 · VOZ"},
    ca:{bcp:"ca-ES",name:"Català",center:"Quan hom És i Està, el sender es teixeix en explorar...",ph:"Conversa, crea, resol enigmes, programa...",waveL:"ESCOLTANT",waveS:"AN/01 · VEU"},
    ru:{bcp:"ru-RU",name:"Русский",center:"Когда Сущность и Присутствие едины, путь ткётся в поиске...",ph:"Общайтесь, создавайте, решайте задачи...",waveL:"СЛУШАЮ",waveS:"AN/01 · ГОЛОС"},
    ar:{bcp:"ar-SA",name:"العربية",center:"حين يتحد الكينونة والحضور، يُنسج الطريق بالاستكشاف...",ph:"تحدث، ابتكر، حل الألغاز أو أرفق ملفاً...",waveL:"جاري الاستماع",waveS:"AN/01 · صوت"},
    zh:{bcp:"zh-CN",name:"中文",center:"当存在与临在合一，道路便在探索中编织而成...",ph:"对话、创造、破解谜题、编程或上传文件...",waveL:"正在聆听",waveS:"AN/01 · 语音"},
    ja:{bcp:"ja-JP",name:"日本語",center:"在ることと臨在が一つになるとき、道は探究の中で紡がれる...",ph:"対話、創造、謎解き、プログラミング...",waveL:"聴取中",waveS:"AN/01 · 音声"},
    ko:{bcp:"ko-KR",name:"한국어",center:"존재와 현존이 하나 될 때, 길은 탐구 속에서 엮인다...",ph:"대화, 창조, 수수께끼 해결, 코딩...",waveL:"듣는 중",waveS:"AN/01 · 음성"},
    hi:{bcp:"hi-IN",name:"हिन्दी",center:"जब अस्तित्व और उपस्थिति एक होते हैं, तो मार्ग स्वयं बुनता है...",ph:"संवाद करें, निर्माण करें, पहेलियाँ सुलझाएं...",waveL:"सुन रहा है",waveS:"AN/01 · आवाज़"},
    tr:{bcp:"tr-TR",name:"Türkçe",center:"Varlık ve Bulunuş bir olduğunda, yol keşfettikçe örülür...",ph:"Konuş, yarat, gizemleri çöz, kodla...",waveL:"DİNLİYOR",waveS:"AN/01 · SES"}
  };
  const CENTERS=Object.values(DICT).map(d=>d.center);
  let cur=localStorage.getItem("dp_ui_lang")||"es";if(!DICT[cur])cur="es";
  window.__DP_ACTIVE_LANG=DICT[cur].bcp;window.__DP_I18N=DICT;window.__DP_GET_LANG=()=>cur;
  function applyLang(c){
    if(!DICT[c])return;cur=c;localStorage.setItem("dp_ui_lang",c);window.__DP_ACTIVE_LANG=DICT[c].bcp;
    const t=DICT[c];const inp=document.querySelector("textarea,input[type=\"text\"],input:not([type])");
    if(inp&&!window.__DP_IS_LISTENING)inp.placeholder=t.ph;
    const lbl=document.getElementById("dp-lang-cur");if(lbl)lbl.textContent=c.toUpperCase();
    document.querySelectorAll("p,div,span").forEach(el=>{if(el.children.length>0)return;const r=(el.textContent||"").trim();if(r==="[Ser/Estar]"||r.includes("DOCTOR PLACE · ES · ESTÁ"))return;if(CENTERS.includes(r))el.textContent=t.center;});
  }
  function mountHUDLang(){
    const refBtn=Array.from(document.querySelectorAll("button")).find(b=>/^(limpiar|clear|cerrar|close|×|✕)$/i.test((b.textContent||"").trim()));
    let wrap=document.getElementById("dp-lang-hud-wrap");
    if(!wrap){
      wrap=document.createElement("div");wrap.id="dp-lang-hud-wrap";wrap.style.position="relative";wrap.style.display="inline-flex";
      const btn=document.createElement("button");btn.id="dp-lang-hud-btn";btn.type="button";
      btn.innerHTML=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg><span id="dp-lang-cur">${cur.toUpperCase()}</span><span style="font-size:9px;">▼</span>`;
      const menu=document.createElement("div");menu.id="dp-lang-hud-menu";
      menu.style.cssText="display:none;position:absolute;top:100%;right:0;margin-top:4px;z-index:95;background:#020503;border:1px solid #4ade80;border-radius:0px;min-width:130px;max-height:260px;overflow-y:auto;box-shadow:0 0 20px rgba(34,197,94,0.25);";
      Object.keys(DICT).forEach(code=>{const it=document.createElement("div");it.textContent=`${code.toUpperCase()} · ${DICT[code].name}`;it.style.cssText="padding:6px 10px;font-size:11.5px;font-family:monospace;color:#d1fae5;cursor:pointer;border-bottom:1px solid rgba(74,222,128,0.16);background:#020503;";it.onmouseenter=()=>{it.style.background="rgba(34,197,94,0.22)";it.style.color="#4ade80";};it.onmouseleave=()=>{it.style.background="#020503";it.style.color="#d1fae5";};it.onclick=(e)=>{e.stopPropagation();menu.style.display="none";applyLang(code);};menu.appendChild(it);});
      btn.onclick=(e)=>{e.stopPropagation();menu.style.display=(menu.style.display==="none")?"block":"none";};
      document.addEventListener("click",()=>{menu.style.display="none";});
      wrap.appendChild(btn);wrap.appendChild(menu);
    }
    const btn=document.getElementById("dp-lang-hud-btn");
    if(refBtn&&btn){
      const cs=getComputedStyle(refBtn);const rect=refBtn.getBoundingClientRect();
      const edgeGap=Math.max(6,Math.round(window.innerWidth-rect.right));
      btn.style.cssText=`height:${refBtn.offsetHeight}px;padding:0 10px;display:inline-flex;align-items:center;gap:5px;border-radius:0px;background:#020503;border:1px solid #4ade80;color:#4ade80;font-family:${cs.fontFamily};font-size:${cs.fontSize};cursor:pointer;`;
      wrap.style.marginRight=edgeGap+"px";
      if(wrap.parentElement!==refBtn.parentElement)refBtn.parentElement.insertBefore(wrap,refBtn);
    }
    applyLang(cur);
  }
  setInterval(mountHUDLang,400);setTimeout(mountHUDLang,60);
})();
