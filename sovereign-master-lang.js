(function(){
  if(window.AN01_MASTER_LANG)return;
  const PACKS={
    es:{id:"Soy Doctor Place. Opero como un núcleo neuro-simbólico soberano en tu navegador: proyecto cada consulta en 128 dimensiones (174–963 Hz) para darte respuestas verificadas y código limpio sin rastros al cerrar.",probe:(a,s,n,w)=>`Sonda interna lista: ${a} axiomas verificados (100% pureza), ${s} sinapsis activas en 128D (norma ${n}) y modo offline ${w}, operando en nanosegundos sin dejar rastros.`,follow:"\n\n¿Lo llevamos a un ejemplo práctico, lo pasamos a código o exploramos otro nodo armónico?"},
    en:{id:"I am Doctor Place. I operate as a sovereign neuro-symbolic core inside your browser: projecting every query across 128 dimensions (174–963 Hz) to deliver verified answers and clean code with zero trace.",probe:(a,s,n,w)=>`Internal probe complete: ${a} verified axioms (100% purity), ${s} active synapses in 128D (norm ${n}), and offline mode ${w}, running at nanosecond scale with zero trace.`,follow:"\n\nShall we turn this into a practical example, generate code for it, or explore another harmonic node?"},
    fr:{id:"Je suis Doctor Place. J'opère comme un noyau neuro-symbolique souverain dans votre navigateur : je projette chaque requête en 128 dimensions (174–963 Hz) pour livrer des réponses vérifiées et du code propre sans trace.",probe:(a,s,n,w)=>`Sonde interne terminée : ${a} axiomes vérifiés (100 % pureté), ${s} synapses actives en 128D (norme ${n}) et mode hors ligne ${w}, exécutés en nanosecondes sans trace.`,follow:"\n\nVoulez-vous un exemple pratique, du code prêt à l'emploi ou explorer un autre nœud ?"},
    de:{id:"Ich bin Doctor Place. Ich arbeite als souveräner neuro-symbolischer Kern in deinem Browser: Jede Anfrage wird in 128 Dimensionen (174–963 Hz) projiziert, um verifizierte Antworten und sauberen Code ohne Spuren zu liefern.",probe:(a,s,n,w)=>`Interne Sonde bereit: ${a} verifizierte Axiome (100 % Reinheit), ${s} Synapsen in 128D (Norm ${n}) und Offline-Modus ${w}, im Nanosekundenbereich ohne Datenspuren.`,follow:"\n\nMöchtest du ein Praxisbeispiel, sauberen Code oder einen anderen harmonischen Knoten vertiefen?"},
    it:{id:"Sono Doctor Place. Opero come un nucleo neuro-simbolico sovrano nel tuo browser: proietto ogni richiesta in 128 dimensioni (174–963 Hz) per offrire risposte verificate e codice pulito senza tracce.",probe:(a,s,n,w)=>`Sonda interna completata: ${a} assiomi verificati (100% purezza), ${s} sinapsi attive in 128D (norma ${n}) e modalità offline ${w}, in nanosecondi senza tracce.`,follow:"\n\nVuoi un esempio pratico, codice pronto all'uso o esplorare un altro nodo armonico?"},
    pt:{id:"Sou Doctor Place. Opero como um núcleo neuro-simbólico soberano no seu navegador: projeto cada consulta em 128 dimensões (174–963 Hz) para entregar respostas verificadas e código limpo sem rastros.",probe:(a,s,n,w)=>`Sonda interna concluída: ${a} axiomas verificados (100% pureza), ${s} sinapses ativas em 128D (norma ${n}) e modo offline ${w}, em nanossegundos sem deixar rastros.`,follow:"\n\nQuer levar isso para um exemplo prático, gerar código ou explorar outro nó harmônico?"},
    ru:{id:"Я — Doctor Place. Я работаю как суверенное нейро-символическое ядро прямо в вашем браузере: проецирую каждый запрос в 128 измерений (174–963 Гц) для проверенных ответов и чистого кода без следов.",probe:(a,s,n,w)=>`Внутренний зонд завершён: ${a} проверенных аксиом (100% чистота), ${s} синапсов в 128D (норма ${n}), офлайн-режим ${w}, работа за наносекунды без следов.`,follow:"\n\nПерейдём к практическому примеру, сгенерируем код или изучим другой узел?"},
    zh:{id:"我是 Doctor Place。我作为主权神经符号核心直接在您的浏览器中运行：将每次查询映射到 128 维谐波空间（174–963 Hz），提供经过验证的答案和纯净代码，关闭即无痕。",probe:(a,s,n,w)=>`内部探针完成：${a} 条已验证公理（100% 纯度），128 维空间中 ${s} 个活跃突触（范数 ${n}），离线模式 ${w}，纳秒级运行且零痕迹。`,follow:"\n\n您希望将其转化为实际示例、生成代码，还是探索另一个谐波节点？"},
    ja:{id:"私は Doctor Place です。ブラウザ内で直接動作する主権型ニューロシンボリック・コアとして、あらゆる問いを128次元（174–963 Hz）に投影し、検証済みの応答とクリーンなコードを痕跡ゼロで提供します。",probe:(a,s,n,w)=>`内部プローブ完了：検証済み公理 ${a}件（純度100%）、128次元シナプス ${s}個（ノルム ${n}）、オフライン機能 ${w}。ナノ秒単位で動作し痕跡を残しません。`,follow:"\n\n実例に落とし込みますか、コードを生成しますか、それとも別の調和ノードを探求しますか？"},
    ko:{id:"저는 Doctor Place입니다. 브라우저 내부에서 직접 작동하는 주권형 뉴로-심볼릭 코어로서 모든 질문을 128차원(174–963 Hz)에 투영하여 검증된 답변과 깔끔한 코드를 흔적 없이 제공합니다.",probe:(a,s,n,w)=>`내부 프로브 완료: 검증된 공리 ${a}개(순도 100%), 128차원 시냅스 ${s}개(노름 ${n}), 오프라인 모드 ${w}, 나노초 단위로 흔적 없이 작동 중입니다.`,follow:"\n\n실용적인 예제로 옮길까요, 코드를 생성할까요, 아니면 다른 조화 노드를 탐색할까요?"},
    ar:{id:"أنا Doctor Place. أعمل كنواة عصبية-رمزية مستقلة داخل متصفحك: أُسقط كل استفسار في 128 بُعداً توافقياً (174–963 هرتز) لتقديم إجابات موثقة وكود نظيف دون أي أثر عند الإغلاق.",probe:(a,s,n,w)=>`اكتمل الفحص الداخلي: ${a} بديهية موثقة (نقاء 100%)، ${s} تشابكاً نشطاً في 128 بُعداً (معيار ${n})، والوضع دون إنترنت ${w}، بسرعة النانو ثانية ودون أثر.`,follow:"\n\nهل ننتقل إلى مثال عملي، أم نولّد كوداً برمجياً، أم نستكشف عقدة توافقية أخرى؟"},
    hi:{id:"मैं Doctor Place हूँ। मैं आपके ब्राउज़र के भीतर एक स्वतंत्र न्यूरो-सिम्बोलिक कोर के रूप में कार्य करता हूँ: प्रत्येक प्रश्न को 128 आयामों (174–963 Hz) में प्रक्षेपित कर सत्यापित उत्तर और स्वच्छ कोड बिना किसी निशान के देता हूँ।",probe:(a,s,n,w)=>`आंतरिक जांच पूर्ण: ${a} सत्यापित सूत्र (100% शुद्धता), 128D में ${s} सक्रिय सिनैप्स (मानक ${n}), ऑफ़लाइन मोड ${w}, बिना किसी निशान के नैनोसेकंड में सक्रिय।`,follow:"\n\nक्या हम इसे व्यावहारिक उदाहरण में बदलें, कोड लिखें, या किसी अन्य नोड का अन्वेषण करें?"},
    tr:{id:"Ben Doctor Place. Tarayıcınızda egemen bir nöro-sembolik çekirdek olarak çalışıyorum: her sorguyu 128 boyuta (174–963 Hz) yansıtarak doğrulanmış yanıtlar ve temiz kod üretiyorum, kapatıldığında iz bırakmam.",probe:(a,s,n,w)=>`İç sonda tamamlandı: ${a} doğrulanmış aksiyom (%100 saflık), 128D'de ${s} aktif sinaps (norm ${n}) ve çevrimdışı mod ${w}, nanosaniye hızında iz bırakmadan çalışıyor.`,follow:"\n\nBunu pratik bir örneğe mi dönüştürelim, kod mu yazalım yoksa başka bir düğümü mü inceleyelim?"},
    nl:{id:"Ik ben Doctor Place. Ik werk als een soevereine neuro-symbolische kern in je browser: elke vraag wordt geprojecteerd in 128 dimensies (174–963 Hz) voor geverifieerde antwoorden en schone code zonder sporen.",probe:(a,s,n,w)=>`Interne sonde voltooid: ${a} geverifieerde axioma's (100% zuiverheid), ${s} actieve synapsen in 128D (norm ${n}) en offline-modus ${w}, uitgevoerd in nanoseconden zonder sporen.`,follow:"\n\nZullen we dit omzetten in een praktisch voorbeeld, code genereren of een ander knooppunt verkennen?"}
  };
  function detectLang(q,fallback){
    const s=String(q||"");
    if(/[\u3040-\u30ff]/.test(s))return "ja";
    if(/[\uac00-\ud7af]/.test(s))return "ko";
    if(/[\u4e00-\u9faf]/.test(s))return "zh";
    if(/[\u0600-\u06ff]/.test(s))return "ar";
    if(/[\u0400-\u04ff]/.test(s))return "ru";
    if(/[\u0900-\u097f]/.test(s))return "hi";
    if(/\b(who are you|what is your name|probe|status|research:|how do you work)\b/i.test(s))return "en";
    if(/\b(qui es-tu|quel est ton nom|sonde|recherche:|comment fonctionnes)\b/i.test(s))return "fr";
    if(/\b(wer bist du|wie heißt du|sonde|suche:|wie funktionierst)\b/i.test(s))return "de";
    if(/\b(chi sei|come ti chiami|sonda|ricerca:|come funzioni)\b/i.test(s))return "it";
    if(/\b(quem é você|qual é o seu nome|sonda|pesquisa:|como funciona)\b/i.test(s))return "pt";
    if(/\b(sen kimsin|adın ne|sonda|araştır:)\b/i.test(s))return "tr";
    if(/\b(wie ben je|wat is je naam|sonde|zoek:)\b/i.test(s))return "nl";
    const base=String(fallback||"es").slice(0,2).toLowerCase();
    return PACKS[base]?base:"en";
  }
  function getPack(q,activeLang){
    const code=detectLang(q,activeLang);
    return {code,pack:PACKS[code]||PACKS.en};
  }
  window.AN01_MASTER_LANG={getPack,detectLang};
})();
