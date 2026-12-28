(function(){
  if(window.__DP_SALVAVIDAS_V2)return;
  window.__DP_SALVAVIDAS_V2=true;
  window.SALVAVIDAS_ENGINE={
    name:"SALVAVIDAS",version:"2.1-Multilingual",status:"ACTIVE"
  };
  const NODE_ORDER=["base","regeneracion","raiz","sacro","plexo","corazon","garganta","ajna","corona"];
  let currentNodeStep=0;
  function pulseTorusNode(chakraName){
    const idx=NODE_ORDER.indexOf(String(chakraName||"").toLowerCase());
    const target=idx>=0?idx:currentNodeStep;
    currentNodeStep=(target+1)%9;
    try{if(typeof selectedNode!=="undefined")selectedNode=target;}catch{}
  }
  let CTX={subject:"",userName:"",history:[],
    ssm:{topic:"",goal:"",facts:[]}};
  try{
    const sv=JSON.parse(sessionStorage.getItem("an01_ctx")||"null");
    if(sv&&typeof sv==="object")CTX=Object.assign(CTX,sv);
  }catch{}
  function saveCtx(){
    try{sessionStorage.setItem("an01_ctx",JSON.stringify(CTX));}catch{}
  }
  let DIALOG_RULES=[];
  fetch("dialog_rules.json?t="+Date.now()).then(r=>r.ok?r.json():null).then(d=>{if(d&&Array.isArray(d.profiles))DIALOG_RULES=d.profiles;}).catch(()=>{});
  function matchProfile(q){
    for(const p of DIALOG_RULES){
      try{if(new RegExp(p.pattern,"i").test(q))return p.reply.replace(/\{subject\}/g,CTX.lastTopic||"esto");}catch{}
    }
    return "";
  }
  let BRAIN_AX=[];
  fetch("brain.json?t="+Date.now())
    .then(r=>r.ok?r.json():null)
    .then(d=>{if(d&&Array.isArray(d.axioms))BRAIN_AX=d.axioms;})
    .catch(()=>{});

  function getActiveLang(){
    const btns=Array.from(document.querySelectorAll("#chat-header button"));
    const lb=btns.find(b=>/\b(ES|EN|DE|FR|PT|IT|RU|ZH|JA|KO|AR|HI|NL|PL)\b/.test((b.textContent||"").trim()));
    const raw=window.__DP_GET_LANG?window.__DP_GET_LANG():(lb?lb.getAttribute("data-lang")||lb.textContent:"ES");
    const m=raw.match(/\b(ES|EN|DE|FR|PT|IT|RU|ZH|JA|KO|AR|HI|NL|PL)\b/i);
    return m?m[1].toLowerCase():"es";
  }

  const I18N={
        tr:{hi:"Baris seninle olsun{u}. Ben Doctor Place (SALVAVIDAS Motoru). Bugun aklinda ne var?",steps:"\"{t}\" icin net adimlar{u}:\n1. Bugun en onemli olani belirle.\n2. Bagimsiz kucuk bir test yap.\n3. Sonucu sakinlikle degerlendir.",cmp:"\"{t}\" karsilastirmasi{u}:\n• Dogrudan Yol: aninda istikrar.\n• Sistemik Yol: daha genis olcek.",core:"\"{t}\" hakkinda{u}:{ev}{mem}\n• Temel isik: ilerlemek icin gercegi gereksiz olandan ayir.",c1:"Adimlari goster",c2:"Senaryolari karsilastir",ev:"\n• Dogrulanmis temel: ",mem:"\n• Kayitli baglam: "},
    ru:{hi:"Mir tebe{u}. Ya Doctor Place (Dvizhok SALVAVIDAS). Rasskazhi, chto u tebya na ume segodnya.",steps:"Chetkiye shagi po \"{t}\"{u}:\n1. Opredeli glavnoe segodnya.\n2. Provedi minimalnyy test.\n3. Spokoyno otseni rezultat.",cmp:"Sravneniye \"{t}\"{u}:\n• Pryamoy put: stabilnost.\n• Sistemnyy put: masshtab.",core:"O \"{t}\"{u}:{ev}{mem}\n• Sut: otdeli istinnoye ot vtorostepennogo.",c1:"Pokazat shagi",c2:"Sravnit stsenarii",ev:"\n• Baza: ",mem:"\n• Kontekst: "},
    zh:{hi:"愿平安与你同在{u}。我是 Doctor Place（SALVAVIDAS 引擎）。告诉我你今天在思考什么。",steps:"关于“{t}”的清晰步骤{u}：\n1. 明确今天的核心目标。\n2. 运行无依赖的最小测试。\n3. 冷静评估结果。",cmp:"关于“{t}”的对比{u}：\n• 直接路径：即时稳定。\n• 系统路径：更广规模。",core:"关于“{t}”{u}：{ev}{mem}\n• 核心洞见：去伪存真，清晰前行。",c1:"显示步骤",c2:"对比方案",ev:"\n• 已验证基础：",mem:"\n• 记忆上下文："},
    ja:{hi:"平安がありますように{u}。私は Doctor Place（SALVAVIDAS エンジン）です。今日心に留めていることを教えてください。",steps:"「{t}」の明確なステップ{u}：\n1. 今日の本質を定める。\n2. 依存のない最小テストを実行する。\n3. 冷静に結果を評価する。",cmp:"「{t}」の比較{u}：\n• 直接ルート：即時の安定性。\n• システムルート：より広い拡張性。",core:"「{t}」について{u}：{ev}{mem}\n• 本質の光：真実と付属物を分けて明確に進みましょう。",c1:"ステップを表示",c2:"シナリオを比較",ev:"\n• 検証済み基盤：",mem:"\n• 保持された文脈："},
    ko:{hi:"평화가 함께하기를{u}. 저는 Doctor Place(SALVAVIDAS 엔진)입니다. 오늘 마음속에 있는 이야기를 들려주세요.",steps:"\"{t}\"에 대한 명확한 단계{u}:\n1. 오늘 핵심을 정의하세요.\n2. 의존성 없는 최소 테스트를 실행하세요.\n3. 결과를 차분히 평가하세요.",cmp:"\"{t}\" 비교{u}:\n• 직접 경로: 즉각적 안정성.\n• 시스템 경로: 더 넓은 확장성.",core:"\"{t}\"에 관하여{u}:{ev}{mem}\n• 본질의 빛: 진실과 부수적인 것을 구분하여 명확히 나아가세요.",c1:"단계 보기",c2:"시나리오 비교",ev:"\n• 검증된 기반: ",mem:"\n• 유지된 맥락: "},
    ar:{hi:"السلام عليك{u}. أنا Doctor Place (محرك SALVAVIDAS). أخبرني بما يدور في ذهنك اليوم.",steps:"خطوات واضحة حول \"{t}\"{u}:\n1. حدد الجوهر اليوم.\n2. نفذ اختباراً مصغراً.\n3. قيّم النتيجة بهدوء.",cmp:"مقارنة حول \"{t}\"{u}:\n• المسار المباشر: استقرار فوري.\n• المسار المنهجي: نطاق أوسع.",core:"بخصوص \"{t}\"{u}:{ev}{mem}\n• النور الجوهري: افصل الحقيقة عن الزوائد للمضي بوضوح.",c1:"أظهر الخطوات",c2:"قارن السيناريوهات",ev:"\n• قاعدة موثقة: ",mem:"\n• سياق محفوظ: "},
    hi:{hi:"शांति तुम्हारे साथ हो{u}। मैं Doctor Place (SALVAVIDAS इंजन) हूँ। बताओ आज तुम्हारे मन में क्या है।",steps:"\"{t}\" पर स्पष्ट चरण{u}:\n1. आज मुख्य लक्ष्य तय करें।\n2. बिना निर्भरता एक छोटा परीक्षण करें।\n3. शांति से परिणाम देखें।",cmp:"\"{t}\" की तुलना{u}:\n• सीधा मार्ग: तत्काल स्थिरता।\n• व्यवस्थित मार्ग: व्यापक विस्तार।",core:"\"{t}\" के बारे में{u}:{ev}{mem}\n• मूल प्रकाश: स्पष्ट रूप से आगे बढ़ने के लिए सत्य को अलग करें।",c1:"चरण दिखाएं",c2:"परिदृश्यों की तुलना करें",ev:"\n• सत्यापित आधार: ",mem:"\n• सहेजा गया संदर्भ: "},
    nl:{hi:"Vrede zij met je{u}. Ik ben Doctor Place (SALVAVIDAS-engine). Vertel me wat je vandaag bezighoudt.",steps:"Duidelijke stappen voor \"{t}\"{u}:\n1. Bepaal vandaag de kern.\n2. Voer een minimale test uit.\n3. Evalueer het resultaat rustig.",cmp:"Vergelijking voor \"{t}\"{u}:\n• Directe weg: directe stabiliteit.\n• Systemische weg: grotere schaal.",core:"Over \"{t}\"{u}:{ev}{mem}\n• Essentieel licht: scheid het ware van bijzaak om helder vooruit te gaan.",c1:"Toon stappen",c2:"Vergelijk scenario's",ev:"\n• Geverifieerde basis: ",mem:"\n• Onthouden context: "},    es:{hi:"La paz sea contigo{u}. Soy Doctor Place (Motor SALVAVIDAS). Cuentame que llevas hoy en tu mente.",
        steps:"Pasos claros sobre \"{t}\"{u}:\n1. Define lo esencial hoy.\n2. Ejecuta una prueba minima.\n3. Evalua el fruto con calma.",
        cmp:"Contraste sobre \"{t}\"{u}:\n• Via Directa: estabilidad inmediata.\n• Via Sistemica: mayor alcance.",
        core:"Acerca de \"{t}\"{u}:{ev}{mem}\n• Luz esencial: separa lo verdadero de lo accesorio.",
        c1:"Dime los pasos",c2:"Contrastar escenarios",ev:"\n• Base verificada: ",mem:"\n• Contexto: "},
    en:{hi:"Peace be with you{u}. I am Doctor Place (SALVAVIDAS Engine). Tell me what is on your mind today.",
        steps:"Clear steps on \"{t}\"{u}:\n1. Define what is essential today.\n2. Run a minimal test.\n3. Observe the outcome calmly.",
        cmp:"Contrast on \"{t}\"{u}:\n• Direct Path: immediate stability.\n• Systemic Path: broader scale.",
        core:"Regarding \"{t}\"{u}:{ev}{mem}\n• Essential light: separate what is true from what is accessory.",
        c1:"Show steps",c2:"Compare scenarios",ev:"\n• Verified base: ",mem:"\n• Context: "},
    de:{hi:"Friede sei mit dir{u}. Ich bin Doctor Place (SALVAVIDAS-Engine). Erzahl mir, was dich heute bewegt.",
        steps:"Klare Schritte zu \"{t}\"{u}:\n1. Definiere das Wesentliche.\n2. Fuhre einen minimalen Test durch.\n3. Bewerte das Ergebnis.",
        cmp:"Gegenuberstellung zu \"{t}\"{u}:\n• Direkter Weg: sofortige Stabilitat.\n• Systemischer Weg: groBere Reichweite.",
        core:"Zu \"{t}\"{u}:{ev}{mem}\n• Wesentliches Licht: Trenne das Wahre vom Nebensachlichen.",
        c1:"Schritte zeigen",c2:"Szenarien vergleichen",ev:"\n• Verifizierte Basis: ",mem:"\n• Kontext: "},
    fr:{hi:"La paix soit avec toi{u}. Je suis Doctor Place (Moteur SALVAVIDAS). Dis-moi ce qui t'occupe aujourd'hui.",
        steps:"Etapes claires sur \"{t}\"{u}:\n1. Definis l'essentiel.\n2. Execute un test minimal.\n3. Evalue le resultat.",
        cmp:"Contraste sur \"{t}\"{u}:\n• Voie Directe: stabilite immediate.\n• Voie Systemique: portee elargie.",
        core:"A propos de \"{t}\"{u}:{ev}{mem}\n• Lumiere essentielle: separe le vrai de l'accessoire.",
        c1:"Voir les etapes",c2:"Comparer les scenarios",ev:"\n• Base verifiee: ",mem:"\n• Contexte: "},
    pt:{hi:"A paz esteja contigo{u}. Sou Doctor Place (Motor SALVAVIDAS). Conta-me o que trazes hoje.",
        steps:"Passos claros sobre \"{t}\"{u}:\n1. Define o essencial.\n2. Executa um teste minimo.\n3. Avalia o fruto.",
        cmp:"Contraste sobre \"{t}\"{u}:\n• Via Direta: estabilidade imediata.\n• Via Sistemica: maior alcance.",
        core:"Sobre \"{t}\"{u}:{ev}{mem}\n• Luz essencial: separa o verdadeiro do acessorio.",
        c1:"Diga os passos",c2:"Contrastar cenarios",ev:"\n• Base verificada: ",mem:"\n• Contexto: "},
    it:{hi:"La pace sia con te{u}. Sono Doctor Place (Motore SALVAVIDAS). Raccontami cosa porti oggi.",
        steps:"Passi chiari su \"{t}\"{u}:\n1. Definisci l'essenziale.\n2. Esegui un test minimo.\n3. Valuta il risultato.",
        cmp:"Confronto su \"{t}\"{u}:\n• Via Diretta: stabilita immediata.\n• Via Sistemica: portata maggiore.",
        core:"Riguardo a \"{t}\"{u}:{ev}{mem}\n• Luce essenziale: separa il vero dall'accessorio.",
        c1:"Mostra i passi",c2:"Confronta scenari",ev:"\n• Base verificata: ",mem:"\n• Contesto: "}
  };
  const STOP=new Set(["que","como","para","pero","dime","crea","haz","quiero","hola","buenas","puedes","estoy","tengo","sobre","este","esta","esto","the","and","for","with","this","that","from","what","how","can","you","der","die","das","und","mit","wie","was","ist","les","des","pour","avec","dans"]);
  function gateTokens(t){
    return String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(w=>w.length>=3&&!STOP.has(w));
  }
  function attentionScore(qTks,docText){
    if(!qTks.length)return 0;const dTks=new Set(gateTokens(docText));if(!dTks.size)return 0;
    let hit=0;for(const w of qTks)if(dTks.has(w))hit++;return hit/Math.sqrt(qTks.length*dTks.size);
  }
  function updateSSM(q,tks){
    const low=q.toLowerCase();
    const nm=q.match(/(?:me llamo|soy|my name is|i am|ich heiBe|je m'appelle)\s+([a-zA-Z\u00c0-\u017f]{2,20})/i);
    if(nm&&!/^(un|una|el|la|de|del|muy|bien|mal|aqui|here|gut)$/i.test(nm[1]))CTX.userName=nm[1].charAt(0).toUpperCase()+nm[1].slice(1);
    const fm=q.match(/(?:recuerda que|mi proyecto es|remember that|my project is|merke dir)\s+(.{6,120})/i);
    if(fm){const f=fm[1].replace(/[.!?]+$/,"").trim();if(!CTX.ssm.facts.includes(f))CTX.ssm.facts.push(f);if(CTX.ssm.facts.length>6)CTX.ssm.facts.shift();}
    const isPro=/^(eso|esto|dime los pasos|contrasta|show steps|compare|schritte|szenarien|voir les etapes|comparer|mostra i passi|confronta)\b/i.test(low)||tks.length<=1;
    if(!isPro&&tks.length>=2){const cl=q.replace(/^(hola|buenas|dime|explica|hello|hi|hallo|bonjour|ola|ciao)\s+/i,"").replace(/[?]+$/,"").trim();if(cl.length>=3)CTX.ssm.topic=cl.slice(0,80);}
    CTX.ssm.goal=/como|pasos|steps|how|schritte|wie|etapes|comment|passi/i.test(low)?"accion":(/compara|contrasta|compare|szenarien|vergleich|scenarios|confronta/i.test(low)?"contraste":"sintesis");
  }
  function retrieveKnowledge(qTks){
    if(!BRAIN_AX.length||!qTks.length)return "";let best=null,bestS=0;
    for(let i=BRAIN_AX.length-1;i>=Math.max(0,BRAIN_AX.length-400);i--){const ax=BRAIN_AX[i];const txt=String(ax.text||"");if(txt.length<30)continue;const s=attentionScore(qTks,txt+(ax.topic?" "+ax.topic:""));if(s>bestS){bestS=s;best=txt;}}
    return bestS>=0.22?best:"";
  }
  function getStream(){
    const host=document.getElementById("messages")||document.body;const emp=host.querySelector(".empty-msg");if(emp)emp.remove();
    let box=document.getElementById("dp-salvavidas-stream");
    if(!box){box=document.createElement("div");box.id="dp-salvavidas-stream";box.style.cssText="display:flex;flex-direction:column;gap:12px;width:100%;padding:8px 0;box-sizing:border-box;text-align:left;";host.appendChild(box);}
    return box;
  }
  function appendUser(txt){
    const box=getStream();const u=document.createElement("div");
    u.style.cssText="margin:4px 0 4px auto;max-width:78%;padding:10px 14px;border:1px solid rgba(56,189,248,.45);background:rgba(15,23,42,.85);color:#f8fafc;white-space:pre-wrap;font-size:14px;text-align:right;";
    u.textContent=txt;box.appendChild(u);const host=document.getElementById("messages");if(host)host.scrollTop=host.scrollHeight;
  }
  function renderBot(text,chips){
    const box=getStream();const d=document.createElement("div");
    d.style.cssText="margin:4px 0;padding:12px 14px;border-left:2px solid #38bdf8;background:rgba(2,6,23,.8);color:#e0f2fe;white-space:pre-wrap;line-height:1.55;font-size:14px;";
    d.textContent=text;
    if(Array.isArray(chips)&&chips.length){
      const row=document.createElement("div");row.style.cssText="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;";
      chips.forEach(ch=>{const c=document.createElement("button");c.textContent=ch;c.style.cssText="padding:4px 10px;background:transparent;border:1px solid rgba(56,189,248,.5);color:#7dd3fc;cursor:pointer;font-size:12px;";c.onclick=()=>{appendUser(ch);deliberateAndReply(ch);};row.appendChild(c);});
      d.appendChild(row);
    }
    box.appendChild(d);const host=document.getElementById("messages");if(host)host.scrollTop=host.scrollHeight;
    if(window.__DP_MIC_TURN&&window.DOCTOR_VOICE&&window.DOCTOR_VOICE.speak){window.__DP_MIC_TURN=false;try{window.DOCTOR_VOICE.speak(text);}catch{}}
  }
  async function deliberateAndReply(rawQ){
    const q=String(rawQ||"").trim();if(!q)return;
    const lang=getActiveLang();const L=I18N[lang]||I18N.en;
    CTX.history.push({r:"u",t:q,ts:Date.now()});const low=q.toLowerCase();const tks=gateTokens(q);updateSSM(q,tks);
    const uName=CTX.userName?", "+CTX.userName:"";
    if(/^(verifica|verify|prufen|verifier|prueba|sella)\s*:?\s*/i.test(low)){
      const prop=q.replace(/^(verifica|verify|prufen|verifier|prueba|sella)\s*:?\s*/i,"").trim()||CTX.ssm.topic||"LOGOS AND VERITAS";
      const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(prop));
      const hex=Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
      renderBot("SAT_100 · SHA-256\n• "+prop+"\n• "+hex,[L.c1]);return;
    }
    if(/^(hola|buenas|hey|saludos|hello|hi|hallo|guten tag|bonjour|salut|ola|ciao)\b[!.,\s]*$/i.test(low)){
      renderBot(L.hi.replace("{u}",uName),[L.c1,L.c2]);return;
    }
    const topic=CTX.ssm.topic||q;const axHit=retrieveKnowledge(gateTokens(topic+" "+q));
    const mem=CTX.ssm.facts.length?L.mem+CTX.ssm.facts[CTX.ssm.facts.length-1]:"";
    const ev=axHit?L.ev+axHit:"";
    const tpl=CTX.ssm.goal==="accion"?L.steps:(CTX.ssm.goal==="contraste"?L.cmp:L.core);
    const rep=tpl.replace("{t}",topic).replace("{u}",uName).replace("{ev}",ev).replace("{mem}",mem);
    saveCtx();renderBot(rep,[L.c1,L.c2]);
  }
  function sendFromUI(){
    const inp=document.getElementById("ta")||document.querySelector("textarea");
    const val=inp?(inp.value||"").trim():"";
    const med=window.__DP_PENDING_MEDIA;
    if(!val&&!med)return;
    if(val==="/d"||val==="/D"||val.toLowerCase()==="/telemetria"){
      if(inp)inp.value="";
      document.dispatchEvent(new KeyboardEvent("keydown",{key:"D",code:"KeyD",altKey:true,shiftKey:true,bubbles:true}));
      return;
    }
    if(inp)inp.value="";
    if(med){
      window.__DP_PENDING_MEDIA=null;
      if(window.__DP_RENDER_TRAY)window.__DP_RENDER_TRAY();
      const box=getStream();
      const u=document.createElement("div");
      u.style.cssText="margin:4px 0 4px auto;max-width:85%;padding:10px 14px;border:1px solid rgba(56,189,248,.45);background:rgba(15,23,42,.85);color:#f8fafc;white-space:pre-wrap;font-size:14px;text-align:right;";
      u.textContent=(val?val+"\n":"")+med.name+" ("+med.mb+" MB)";
      if(med.url){
        const el=document.createElement(med.kind==="video"?"video":"img");
        el.src=med.url;
        if(med.kind==="video"){el.controls=true;el.playsInline=true;}
        el.style.cssText="display:block;max-width:100%;max-height:220px;margin-top:8px;border:1px solid #38bdf8;";
        u.appendChild(el);
      }
      box.appendChild(u);
      const host=document.getElementById("messages");if(host)host.scrollTop=host.scrollHeight;
      CTX.ssm.topic=med.name;
      CTX.ssm.facts.push("Adjunto: "+med.name+" ("+med.mb+" MB, SHA256:"+med.hex.slice(0,12)+")");
      deliberateAndReply(val||("Analiza "+med.name+(med.textPreview?": "+med.textPreview:"")));
      return;
    }
    appendUser(val);deliberateAndReply(val);
  }
  window.AN01_BRAIN_BRIDGE={send:deliberateAndReply,sendFromUI:sendFromUI,getContext:()=>CTX,getLang:getActiveLang};
  document.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&document.activeElement?.id==="ta"&&(document.activeElement.value.trim()||window.__DP_PENDING_MEDIA)){e.preventDefault();e.stopImmediatePropagation();sendFromUI();}},true);
  document.addEventListener("click",e=>{const b=e.target?.closest("button");if(b&&(b.id==="send-btn"||(b.textContent||"").trim()==="\u2191")&&!b.closest("#dp-plus-menu")){e.preventDefault();e.stopImmediatePropagation();if(!e.isTrusted)window.__DP_MIC_TURN=true;sendFromUI();}},true);
})();
