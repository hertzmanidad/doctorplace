(function(){
  if(window.__DP_I18N_V800)return;window.__DP_I18N_V800=true;
  const DICT={
    es:{bcp:"es-ES",center:"Cuando uno Es y Está, el sendero se teje al explorar...",ph:"Conversa, crea, resuelve enigmas, programa o adjunta...",waveL:"ESCUCHANDO",waveS:"AN/01 · VOZ",ctx:"AN/01 (360°) es un motor neuro-simbólico determinista escrito en Python 3.11+ stdlib sin dependencias externas, con verificación SAT_100 y SQLite (<25 MB).\n\nOpera autónomamente en la nube mediante GitHub Actions y GitHub Pages publicando estándares abiertos (W3C DID, MCP, Atom, JSON-LD, llms.txt).\n\nTarifas exactas en escala 12/60 (0.006 a 360 USDC en Base Mainnet) hacia 0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4.",reply:(q)=>`Mensaje recibido: "${q}". Modo soberano (SAT_100) activo.`},
    en:{bcp:"en-US",center:"When one Is and Stands present, the path weaves itself as you explore...",ph:"Converse, create, solve enigmas, code or attach files...",waveL:"LISTENING",waveS:"AN/01 · VOICE",ctx:"AN/01 (360°) is a deterministic neuro-symbolic engine in Python 3.11+ stdlib with zero external dependencies.",reply:(q)=>`Message received: "${q}". Sovereign mode (SAT_100) active.`},
    fr:{bcp:"fr-FR",center:"Lorsque l'on Est et Demeure présent, le chemin se tisse en explorant...",ph:"Échangez, créez, résolvez des énigmes, codez...",waveL:"ÉCOUTE",waveS:"AN/01 · VOIX",ctx:"AN/01 (360°) est un moteur neuro-symbolique déterministe sans dépendances externes.",reply:(q)=>`Message reçu : « ${q} ».`},
    de:{bcp:"de-DE",center:"Wenn man Ist und Verweilt, webt sich der Pfad beim Erkunden...",ph:"Sprechen, erschaffen, Rätsel lösen...",waveL:"HÖRT ZU",waveS:"AN/01 · STIMME",ctx:"AN/01 (360°) ist eine deterministische neuro-symbolische Engine.",reply:(q)=>`Nachricht empfangen: „${q}“.`},
    it:{bcp:"it-IT",center:"Quando si È e si Sta, il sentiero si tesse esplorando...",ph:"Conversa, crea, risolvi enigmi, programma...",waveL:"IN ASCOLTO",waveS:"AN/01 · VOCE",ctx:"AN/01 (360°) è un motore neuro-simbolico deterministico.",reply:(q)=>`Messaggio ricevuto: "${q}".`},
    pt:{bcp:"pt-PT",center:"Quando se É e se Está, o caminho tece-se ao explorar...",ph:"Converse, crie, resolva enigmas, programe...",waveL:"A OUVIR",waveS:"AN/01 · VOZ",ctx:"AN/01 (360°) é um motor neuro-simbólico determinístico.",reply:(q)=>`Mensagem recebida: "${q}".`},
    zh:{bcp:"zh-CN",center:"当存在与临在合一，道路便在探索中编织而成...",ph:"对话、创造、破解谜题、编程或上传文件...",waveL:"正在聆听",waveS:"AN/01 · 语音",ctx:"AN/01 (360°) 是一个零外部依赖的确定性神经符号引擎。",reply:(q)=>`已收到讯息：“${q}”。`}
  };
  const CENTERS=Object.values(DICT).map(d=>d.center);
  let cur=localStorage.getItem("dp_ui_lang")||"es";if(!DICT[cur])cur="es";
  window.__DP_ACTIVE_LANG=DICT[cur].bcp;window.__DP_I18N=DICT;window.__DP_GET_LANG=()=>cur;
  function applyLang(c){
    if(!DICT[c])return;cur=c;localStorage.setItem("dp_ui_lang",c);window.__DP_ACTIVE_LANG=DICT[c].bcp;
    const t=DICT[c];const inp=document.querySelector("textarea,input[type=\"text\"],input:not([type])");
    if(inp&&!window.__DP_IS_LISTENING)inp.placeholder=t.ph;
    document.querySelectorAll("p,div,span").forEach(el=>{if(el.children.length>0)return;const r=(el.textContent||"").trim();if(r==="[Ser/Estar]"||r.includes("DOCTOR PLACE · ES · ESTÁ"))return;if(CENTERS.includes(r))el.textContent=t.center;});
  }
  function mountTop(){
    const oldG=document.getElementById("dp-guide-btn");if(oldG)oldG.remove();
    const oldM=document.getElementById("dp-visitor-guide");if(oldM)oldM.remove();
    const refBtn=Array.from(document.querySelectorAll("button")).find(b=>/^(limpiar|clear|cerrar|close|×|✕)$/i.test((b.textContent||"").trim()));
    let box=document.getElementById("dp-lang-switcher");
    if(!box){
      box=document.createElement("div");box.id="dp-lang-switcher";
      box.innerHTML=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;
      const s=document.createElement("select");s.style.cssText="background:transparent;color:inherit;border:none;outline:none;font:inherit;cursor:pointer;border-radius:0px;";
      s.innerHTML=`<option value="es" style="background:#020617;color:#e0f2fe">ES</option><option value="en" style="background:#020617;color:#e0f2fe">EN</option><option value="fr" style="background:#020617;color:#e0f2fe">FR</option><option value="de" style="background:#020617;color:#e0f2fe">DE</option><option value="it" style="background:#020617;color:#e0f2fe">IT</option><option value="pt" style="background:#020617;color:#e0f2fe">PT</option><option value="zh" style="background:#020617;color:#e0f2fe">ZH</option>`;
      s.value=cur;s.onchange=()=>applyLang(s.value);box.appendChild(s);
    }
    if(refBtn){
      const cs=getComputedStyle(refBtn);
      box.style.cssText=`height:${refBtn.offsetHeight}px;padding:0 10px;margin-right:8px;display:inline-flex;align-items:center;gap:5px;border-radius:0px;background:${cs.backgroundColor};border:${cs.border};color:${cs.color};font-family:${cs.fontFamily};font-size:${cs.fontSize};letter-spacing:${cs.letterSpacing};`;
      if(box.parentElement!==refBtn.parentElement)refBtn.parentElement.insertBefore(box,refBtn);
    }else if(!box.parentElement){box.style.cssText="position:fixed;top:10px;right:10px;height:28px;padding:0 8px;display:inline-flex;align-items:center;gap:4px;background:rgba(2,8,5,0.92);border:1px solid rgba(56,189,248,0.45);color:#7dd3fc;border-radius:0px;";document.body.appendChild(box);}
    applyLang(cur);
  }
  setInterval(mountTop,400);setTimeout(mountTop,60);
})();
