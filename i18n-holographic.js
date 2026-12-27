(function(){
  if(window.__DP_I18N_V600)return;window.__DP_I18N_V600=true;
  const DICT={
    es:{bcp:"es-ES",center:"Cuando uno Es y Está, el sendero se teje al explorar...",ph:"Conversa, crea, resuelve enigmas, programa o adjunta...",waveL:"ESCUCHANDO",waveS:"AN/01 · VOZ",gBtn:"Guía",gTitle:"GUÍA · 𒀭 AN/01 (360°)",gBody:"1. CHAT: Escribe y pulsa ↑.\n2. VOZ ROBÓTICA: Pulsa el micrófono, habla y espera la respuesta.\n3. ADJUNTAR (+): Pulsa (+) o arrastra un archivo.\n4. TELEMETRÍA: Escribe /D o pulsa Alt + Shift + D.",ctx:"AN/01 (360°) es un motor neuro-simbólico determinista escrito en Python 3.11+ stdlib sin dependencias externas, con verificación SAT_100 y SQLite (<25 MB).\n\nOpera autónomamente en la nube mediante GitHub Actions y GitHub Pages publicando estándares abiertos (W3C DID, MCP, Atom, JSON-LD, llms.txt).\n\nTarifas exactas en escala 12/60 (0.006 a 360 USDC en Base Mainnet) hacia 0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4.",reply:(q)=>`Mensaje recibido: "${q}". Modo soberano (SAT_100) activo.`},
    en:{bcp:"en-US",center:"When one Is and Stands present, the path weaves itself as you explore...",ph:"Converse, create, solve enigmas, code or attach files...",waveL:"LISTENING",waveS:"AN/01 · VOICE",gBtn:"Guide",gTitle:"GUIDE · 𒀭 AN/01 (360°)",gBody:"1. CHAT: Type and press ↑.\n2. ROBOTIC VOICE: Click the mic, speak, and wait for reply.\n3. ATTACH (+): Click (+) or drag a file.\n4. TELEMETRY: Type /D or press Alt + Shift + D.",ctx:"AN/01 (360°) is a deterministic neuro-symbolic engine in Python 3.11+ stdlib with zero external dependencies.",reply:(q)=>`Message received: "${q}". Sovereign mode (SAT_100) active.`},
    fr:{bcp:"fr-FR",center:"Lorsque l'on Est et Demeure présent, le chemin se tisse en explorant...",ph:"Échangez, créez, résolvez des énigmes, codez...",waveL:"ÉCOUTE",waveS:"AN/01 · VOIX",gBtn:"Guide",gTitle:"GUIDE · 𒀭 AN/01 (360°)",gBody:"1. CHAT : Écrivez et appuyez sur ↑.\n2. VOIX : Cliquez sur le micro.\n3. JOINDRE (+) : Glissez un fichier.\n4. TÉLÉMÉTRIE : Tapez /D ou Alt + Shift + D.",ctx:"AN/01 (360°) est un moteur neuro-symbolique déterministe sans dépendances externes.",reply:(q)=>`Message reçu : « ${q} ».`},
    de:{bcp:"de-DE",center:"Wenn man Ist und Verweilt, webt sich der Pfad beim Erkunden...",ph:"Sprechen, erschaffen, Rätsel lösen...",waveL:"HÖRT ZU",waveS:"AN/01 · STIMME",gBtn:"Hilfe",gTitle:"HILFE · 𒀭 AN/01 (360°)",gBody:"1. CHAT: Schreiben und ↑ drücken.\n2. STIMME: Mikrofon klicken.\n3. DATEI (+): Datei hineinziehen.\n4. TELEMETRIE: /D oder Alt + Shift + D.",ctx:"AN/01 (360°) ist eine deterministische neuro-symbolische Engine.",reply:(q)=>`Nachricht empfangen: „${q}“.`},
    it:{bcp:"it-IT",center:"Quando si È e si Sta, il sentiero si tesse esplorando...",ph:"Conversa, crea, risolvi enigmi, programma...",waveL:"IN ASCOLTO",waveS:"AN/01 · VOCE",gBtn:"Guida",gTitle:"GUIDA · 𒀭 AN/01 (360°)",gBody:"1. CHAT: Scrivi e premi ↑.\n2. VOCE: Clicca sul microfono.\n3. ALLEGATI (+): Trascina un file.\n4. TELEMETRIA: Scrivi /D o Alt + Shift + D.",ctx:"AN/01 (360°) è un motore neuro-simbolico deterministico.",reply:(q)=>`Messaggio ricevuto: "${q}".`},
    pt:{bcp:"pt-PT",center:"Quando se É e se Está, o caminho tece-se ao explorar...",ph:"Converse, crie, resolva enigmas, programe...",waveL:"A OUVIR",waveS:"AN/01 · VOZ",gBtn:"Guia",gTitle:"GUIA · 𒀭 AN/01 (360°)",gBody:"1. CHAT: Escreva e prima ↑.\n2. VOZ: Clique no microfone.\n3. ANEXAR (+): Arraste um ficheiro.\n4. TELEMETRIA: Escreva /D ou Alt + Shift + D.",ctx:"AN/01 (360°) é um motor neuro-simbólico determinístico.",reply:(q)=>`Mensagem recebida: "${q}".`},
    zh:{bcp:"zh-CN",center:"当存在与临在合一，道路便在探索中编织而成...",ph:"对话、创造、破解谜题、编程或上传文件...",waveL:"正在聆听",waveS:"AN/01 · 语音",gBtn:"指南",gTitle:"指南 · 𒀭 AN/01 (360°)",gBody:"1. 对话：输入并按 ↑。\n2. 语音：点击麦克风说话。\n3. 附件 (+)：拖入文件。\n4. 遥测：输入 /D 或按 Alt + Shift + D。",ctx:"AN/01 (360°) 是一个零外部依赖的确定性神经符号引擎。",reply:(q)=>`已收到讯息：“${q}”。`}
  };
  const CENTERS=Object.values(DICT).map(d=>d.center);
  let cur=localStorage.getItem("dp_ui_lang")||"es";if(!DICT[cur])cur="es";
  window.__DP_ACTIVE_LANG=DICT[cur].bcp;window.__DP_I18N=DICT;window.__DP_GET_LANG=()=>cur;
  function showGuide(){
    let m=document.getElementById("dp-visitor-guide");if(m){m.remove();return;}
    const t=DICT[cur]||DICT.es;m=document.createElement("div");m.id="dp-visitor-guide";
    m.style.cssText="position:fixed;inset:0;z-index:95;background:rgba(0,0,0,0.8);display:flex;align-items:center;justify-content:center;padding:16px;";
    m.innerHTML=`<div style="max-width:460px;width:100%;background:#020805;border:1px solid #38bdf8;border-radius:0px;padding:18px;color:#e0f2fe;"><div style="display:flex;justify-content:space-between;border-bottom:1px solid rgba(56,189,248,0.3);padding-bottom:8px;margin-bottom:10px;"><strong style="font-family:monospace;font-size:12px;color:#38bdf8;">${t.gTitle}</strong><button id="dp-cg" style="background:transparent;border:1px solid #38bdf8;color:#e0f2fe;padding:1px 7px;cursor:pointer;border-radius:0px;">×</button></div><div style="font-size:13.5px;line-height:1.6;white-space:pre-line;">${t.gBody}</div></div>`;
    document.body.appendChild(m);m.onclick=(e)=>{if(e.target===m||e.target.id==="dp-cg")m.remove();};
  }
  function applyLang(c){
    if(!DICT[c])return;cur=c;localStorage.setItem("dp_ui_lang",c);window.__DP_ACTIVE_LANG=DICT[c].bcp;
    const t=DICT[c];const inp=document.querySelector("textarea,input[type=\"text\"],input:not([type])");
    if(inp&&!window.__DP_IS_LISTENING)inp.placeholder=t.ph;
    const gb=document.getElementById("dp-guide-btn");if(gb)gb.textContent=t.gBtn;
    document.querySelectorAll("p,div,span").forEach(el=>{if(el.children.length>0)return;const r=(el.textContent||"").trim();if(r==="[Ser/Estar]"||r.includes("DOCTOR PLACE · ES · ESTÁ"))return;if(CENTERS.includes(r))el.textContent=t.center;});
  }
  function mountTop(){
    const clr=Array.from(document.querySelectorAll("button")).find(b=>/limpiar|clear/i.test((b.textContent||"").trim()));
    const h=clr?Math.max(24,clr.offsetHeight):28;
    let gb=document.getElementById("dp-guide-btn"),box=document.getElementById("dp-lang-switcher");
    if(!gb){gb=document.createElement("button");gb.id="dp-guide-btn";gb.type="button";gb.style.cssText=`height:${h}px;padding:0 10px;margin-right:6px;background:rgba(2,8,5,0.92);border:1px solid rgba(56,189,248,0.45);border-radius:0px;color:#38bdf8;font-size:12px;cursor:pointer;display:inline-flex;align-items:center;`;gb.onclick=showGuide;}
    if(!box){box=document.createElement("div");box.id="dp-lang-switcher";box.style.cssText=`height:${h}px;display:inline-flex;align-items:center;gap:4px;background:rgba(2,8,5,0.92);border:1px solid rgba(56,189,248,0.45);border-radius:0px;padding:0 7px;margin-right:6px;`;box.innerHTML=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;const s=document.createElement("select");s.style.cssText="background:transparent;color:#e0f2fe;border:none;outline:none;font-size:12px;cursor:pointer;border-radius:0px;";s.innerHTML=`<option value="es" style="background:#020617">ES</option><option value="en" style="background:#020617">EN</option><option value="fr" style="background:#020617">FR</option><option value="de" style="background:#020617">DE</option><option value="it" style="background:#020617">IT</option><option value="pt" style="background:#020617">PT</option><option value="zh" style="background:#020617">ZH</option>`;s.value=cur;s.onchange=()=>applyLang(s.value);box.appendChild(s);}
    gb.style.height=h+"px";box.style.height=h+"px";
    if(clr&&clr.parentElement){if(gb.parentElement!==clr.parentElement)clr.parentElement.insertBefore(gb,clr);if(box.parentElement!==clr.parentElement)clr.parentElement.insertBefore(box,clr);}
    else if(!box.parentElement){box.style.position="fixed";box.style.top="10px";box.style.right="10px";document.body.appendChild(gb);document.body.appendChild(box);}
    applyLang(cur);
  }
  setInterval(mountTop,400);setTimeout(mountTop,60);
})();
