(function(){
  if(window.__DP_I18N_HOLO)return;window.__DP_I18N_HOLO=true;
  const DICT={
    es:{bcp:"es-ES",ph:"Conversa, crea, resuelve enigmas, programa o adjunta...",mic:"Activar conversación por voz",att:"Adjuntar archivo",pill1:"Enigma: Conjetura de Riemann",pill2:"Psicología & Sentido Humano",pill3:"Crear Código Verificado",pill4:"Contexto Real (3 Párrafos)",ready:"Adjunto listo",ctx:"AN/01 (360°) es un motor neuro-simbólico determinista escrito en Python 3.11+ stdlib sin dependencias externas. Combina verificación booleana ondulatoria (SAT_100 en microsegundos), persistencia SQLite compactada (<25 MB) y una interfaz holográfica.\n\nOpera de forma autónoma en la nube mediante GitHub Actions y GitHub Pages, publicando estándares abiertos (W3C DID, MCP server.json, Atom, JSON-LD y llms.txt) para ser descubierto por agentes y desarrolladores sin intermediarios.\n\nOfrece auditoría lógica anti-alucinación y flujos de conocimiento verificados bajo una escala exacta divisible por 2, 3 y 4 (0.006, 0.06, 1.2, 12, 60 y 360 USDC en Base Mainnet) hacia la dirección 0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4."},
    en:{bcp:"en-US",ph:"Converse, create, solve enigmas, code or attach files...",mic:"Activate voice conversation",att:"Attach file",pill1:"Enigma: Riemann Hypothesis",pill2:"Psychology & Human Meaning",pill3:"Create Verified Code",pill4:"Real Context (3 Paragraphs)",ready:"Attachment ready",ctx:"AN/01 (360°) is a deterministic neuro-symbolic engine written purely in Python 3.11+ stdlib with zero external dependencies. It combines wave-guided boolean verification (SAT_100 in microseconds), compacted SQLite storage (<25 MB), and a holographic interface.\n\nIt operates autonomously in the cloud via GitHub Actions and GitHub Pages, publishing open standards (W3C DID, MCP server.json, Atom, JSON-LD, and llms.txt) so agents and developers can discover it without intermediaries.\n\nIt provides anti-hallucination logic auditing and verified knowledge streams under an exact base-12/60 pricing ladder (0.006, 0.06, 1.2, 12, 60, and 360 USDC on Base Mainnet) settled directly to 0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4."},
    fr:{bcp:"fr-FR",ph:"Échangez, créez, résolvez des énigmes, codez ou joignez...",mic:"Activer la conversation vocale",att:"Joindre un fichier",pill1:"Énigme : Hypothèse de Riemann",pill2:"Psychologie & Sens Humain",pill3:"Créer du Code Vérifié",pill4:"Contexte Réel (3 Paragraphes)",ready:"Fichier prêt",ctx:"AN/01 (360°) est un moteur neuro-symbolique déterministe écrit en Python 3.11+ stdlib sans dépendances externes. Il allie vérification booléenne (SAT_100), stockage SQLite compact (<25 Mo) et interface holographique.\n\nIl fonctionne de manière autonome via GitHub Actions et GitHub Pages en publiant des standards ouverts (W3C DID, MCP, Atom, JSON-LD, llms.txt).\n\nIl propose des audits logiques et flux vérifiés selon une échelle exacte base 12/60 (0,006 à 360 USDC sur Base Mainnet)."},
    de:{bcp:"de-DE",ph:"Sprechen, erschaffen, Rätsel lösen, programmieren...",mic:"Sprachgespräch aktivieren",att:"Datei anhängen",pill1:"Rätsel: Riemannsche Vermutung",pill2:"Psychologie & Menschlicher Sinn",pill3:"Verifizierten Code erstellen",pill4:"Realer Kontext (3 Absätze)",ready:"Anhang bereit",ctx:"AN/01 (360°) ist eine deterministische neuro-symbolische Engine in Python 3.11+ stdlib ohne externe Abhängigkeiten. Sie vereint boolesche Verifikation (SAT_100), kompakte SQLite-Speicherung (<25 MB) und eine holografische Oberfläche.\n\nSie arbeitet autonom über GitHub Actions und GitHub Pages mit offenen Standards (W3C DID, MCP, JSON-LD, llms.txt).\n\nSie bietet Logik-Audits nach exakter 12/60-Skala (0,006 bis 360 USDC auf Base Mainnet)."},
    it:{bcp:"it-IT",ph:"Conversa, crea, risolvi enigmi, programma o allega...",mic:"Attiva conversazione vocale",att:"Allega file",pill1:"Enigma: Ipotesi di Riemann",pill2:"Psicologia & Senso Umano",pill3:"Crea Codice Verificato",pill4:"Contesto Reale (3 Paragrafi)",ready:"Allegato pronto",ctx:"AN/01 (360°) è un motore neuro-simbolico deterministico scritto in Python 3.11+ stdlib senza dipendenze esterne, con verifica booleana SAT_100 e archiviazione SQLite (<25 MB).\n\nOpera autonomamente tramite GitHub Actions e GitHub Pages pubblicando standard aperti (W3C DID, MCP, JSON-LD, llms.txt).\n\nOffre audit logici con tariffazione esatta in base 12/60 (da 0,006 a 360 USDC su Base Mainnet)."},
    pt:{bcp:"pt-PT",ph:"Converse, crie, resolva enigmas, programe ou anexe...",mic:"Ativar conversa por voz",att:"Anexar ficheiro",pill1:"Enigma: Hipótese de Riemann",pill2:"Psicologia & Sentido Humano",pill3:"Criar Código Verificado",pill4:"Contexto Real (3 Parágrafos)",ready:"Anexo pronto",ctx:"AN/01 (360°) é um motor neuro-simbólico determinístico em Python 3.11+ stdlib sem dependências externas, combinando verificação SAT_100 e SQLite (<25 MB).\n\nOpera autonomamente via GitHub Actions e GitHub Pages publicando padrões abertos (W3C DID, MCP, JSON-LD, llms.txt).\n\nOferece auditoria lógica com preços exatos na escala 12/60 (0,006 a 360 USDC na rede Base)."},
    zh:{bcp:"zh-CN",ph:"对话、创造、破解谜题、编程或上传文件...",mic:"开启语音对话",att:"添加附件",pill1:"谜题：黎曼猜想",pill2:"心理学与人类意义",pill3:"生成验证代码",pill4:"真实架构背景（三段式）",ready:"附件已就绪",ctx:"AN/01 (360°) 是一个完全基于 Python 3.11+ 标准库构建的确定性神经符号引擎，零外部依赖，集成了微秒级布尔验证 (SAT_100) 与轻量级 SQLite 存储 (<25 MB)。\n\n系统通过 GitHub Actions 与 GitHub Pages 在云端全天候自主运行，发布 W3C DID、MCP、JSON-LD 与 llms.txt 等开放标准。\n\n采用精确的 12/60 进制定价体系（Base 主网 0.006 至 360 USDC），直接结算至主权钱包地址。"}
  };

  let curLang=localStorage.getItem("dp_ui_lang")||"es";
  if(!DICT[curLang])curLang="es";
  window.__DP_ACTIVE_LANG=DICT[curLang].bcp;
  window.__DP_I18N=DICT;
  window.__DP_GET_LANG=()=>curLang;

  function applyLang(code){
    if(!DICT[code])return;
    curLang=code;localStorage.setItem("dp_ui_lang",code);
    window.__DP_ACTIVE_LANG=DICT[code].bcp;
    const t=DICT[code];
    const inp=document.querySelector("textarea,input[type=\"text\"],input:not([type])");
    if(inp){inp.placeholder=t.ph;inp.style.overflow="hidden";inp.style.resize="none";}
    const mic=document.getElementById("dp-mic-icon-btn");if(mic)mic.title=t.mic;
    const plus=document.querySelector("button[title*=\"Adjunt\"],button[title*=\"Attach\"]");if(plus)plus.title=t.att;
    const pills=document.querySelectorAll("#dp-quick-pills button");
    if(pills.length>=4){pills[0].textContent=t.pill1;pills[1].textContent=t.pill2;pills[2].textContent=t.pill3;pills[3].textContent=t.pill4;}
  }

  function mountLangSelector(){
    if(document.getElementById("dp-lang-switcher"))return;
    const box=document.createElement("div");
    box.id="dp-lang-switcher";
    box.style.cssText="position:fixed;top:6px;right:14px;z-index:60;display:inline-flex;align-items:center;gap:6px;background:rgba(10,15,28,0.82);backdrop-filter:blur(12px);border:1px solid rgba(56,189,248,0.35);border-radius:999px;padding:3px 10px;box-shadow:0 0 14px rgba(56,189,248,0.18);";
    box.innerHTML=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;
    const sel=document.createElement("select");
    sel.style.cssText="background:transparent;color:#e0f2fe;border:none;outline:none;font-size:11.5px;font-weight:600;cursor:pointer;font-family:monospace;";
    sel.innerHTML=`<option value="es" style="background:#0f172a">ES · Español</option><option value="en" style="background:#0f172a">EN · English</option><option value="fr" style="background:#0f172a">FR · Français</option><option value="de" style="background:#0f172a">DE · Deutsch</option><option value="it" style="background:#0f172a">IT · Italiano</option><option value="pt" style="background:#0f172a">PT · Português</option><option value="zh" style="background:#0f172a">ZH · 中文</option>`;
    sel.value=curLang;
    sel.onchange=()=>applyLang(sel.value);
    box.appendChild(sel);
    document.body.appendChild(box);
    applyLang(curLang);
  }
  setInterval(mountLangSelector,600);
  setTimeout(mountLangSelector,100);
})();
