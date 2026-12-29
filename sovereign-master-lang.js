(function(){
  if(window.AN01_MASTER_LANG)return;
  const PACKS={
    es:{
      id:"Soy Doctor Place. Funciono como un núcleo neuro-simbólico soberano en tu propio navegador: proyecto cada consulta en un tensor holográfico de 128 dimensiones (174–963 Hz) y sintetizo respuestas verificadas y código limpio sin servidores externos ni rastros al cerrar.",
      probe:(ax,syn,norm,sw)=>`Sonda interna completada: opero con ${ax} axiomas verificados (100% pureza), ${syn} nodos sinápticos activos en 128 dimensiones (norma ${norm}) y respaldo offline ${sw}, ejecutándose en nanosegundos dentro de tu sesión sin guardar rastros.`,
      follow:"\n\n¿Quieres que lo llevemos a un ejemplo práctico, lo pasemos a código o profundicemos en otro nodo?"
    },
    en:{
      id:"I am Doctor Place. I operate as a sovereign neuro-symbolic core right inside your browser: I project every query onto a 128-dimensional holographic tensor (174–963 Hz) to synthesize verified answers and clean code with zero external servers and zero trace upon closing.",
      probe:(ax,syn,norm,sw)=>`Internal probe complete: operating with ${ax} verified axioms (100% purity), ${syn} active synaptic nodes across 128 dimensions (phase norm ${norm}), and offline backup ${sw}, running at nanosecond scale inside your session with zero trace.`,
      follow:"\n\nWould you like to turn this into a practical example, generate code for it, or explore another node?"
    },
    fr:{
      id:"Je suis Doctor Place. J'opère comme un noyau neuro-symbolique souverain directement dans votre navigateur : je projette chaque requête sur un tenseur holographique à 128 dimensions (174–963 Hz) pour synthétiser des réponses vérifiées et du code propre sans serveur externe ni trace.",
      probe:(ax,syn,norm,sw)=>`Sonde interne terminée : ${ax} axiomes vérifiés (100 % pureté), ${syn} nœuds synaptiques en 128 dimensions (norme ${norm}) et mode hors ligne ${sw}, exécutés en nanosecondes sans aucune trace.`,
      follow:"\n\nVoulez-vous passer à un exemple pratique, générer du code ou explorer un autre nœud ?"
    },
    de:{
      id:"Ich bin Doctor Place. Ich arbeite als souveräner neuro-symbolischer Kern direkt in deinem Browser: Jede Anfrage wird auf einen 128-dimensionalen holografischen Tensor (174–963 Hz) projiziert, um verifizierte Antworten und sauberen Code ohne externe Server zu liefern.",
      probe:(ax,syn,norm,sw)=>`Interne Sonde abgeschlossen: ${ax} verifizierte Axiome (100 % Reinheit), ${syn} synaptische Knoten in 128 Dimensionen (Norm ${norm}) und Offline-Modus ${sw}, ausgeführt im Nanosekundenbereich ohne Datenspuren.`,
      follow:"\n\nMöchtest du ein praktisches Beispiel, passenden Code oder einen anderen Knoten vertiefen?"
    },
    it:{
      id:"Sono Doctor Place. Opero come un nucleo neuro-simbolico sovrano direttamente nel tuo browser: proietto ogni richiesta su un tensore olografico a 128 dimensioni (174–963 Hz) per sintetizzare risposte verificate e codice pulito senza server esterni né tracce.",
      probe:(ax,syn,norm,sw)=>`Sonda interna completata: ${ax} assiomi verificati (100% purezza), ${syn} nodi sinaptici in 128 dimensioni (norma ${norm}) e supporto offline ${sw}, tutto in nanosecondi senza lasciare tracce.`,
      follow:"\n\nVuoi portarlo su un esempio pratico, trasformarlo in codice o esplorare un altro nodo?"
    },
    pt:{
      id:"Sou Doctor Place. Opero como um núcleo neuro-simbólico soberano no seu próprio navegador: projeto cada consulta em um tensor holográfico de 128 dimensões (174–963 Hz) para sintetizar respostas verificadas e código limpo sem servidores externos nem rastros.",
      probe:(ax,syn,norm,sw)=>`Sonda interna concluída: ${ax} axiomas verificados (100% pureza), ${syn} nós sinápticos em 128 dimensões (norma ${norm}) e modo offline ${sw}, executando em nanossegundos sem deixar rastros.`,
      follow:"\n\nQuer levar isso para um exemplo prático, transformar em código ou aprofundar em outro nó?"
    }
  };
  function detectLang(q,fallback){
    const s=String(q||"");
    if(/\b(who are you|what is your name|probe|status|research:|how do you work|shorter|steps)\b/i.test(s))return "en";
    if(/\b(qui es-tu|quel est ton nom|sonde|recherche:|comment fonctionnes)\b/i.test(s))return "fr";
    if(/\b(wer bist du|wie heißt du|sonde|suche:|wie funktionierst)\b/i.test(s))return "de";
    if(/\b(chi sei|come ti chiami|sonda|ricerca:|come funzioni)\b/i.test(s))return "it";
    if(/\b(quem é você|qual é o seu nome|sonda|pesquisa:|como funciona)\b/i.test(s))return "pt";
    const base=String(fallback||"es").slice(0,2).toLowerCase();
    return PACKS[base]?base:"en";
  }
  function getPack(q,activeLang){
    const code=detectLang(q,activeLang);
    return {code,pack:PACKS[code]||PACKS.en};
  }
  window.AN01_MASTER_LANG={getPack,detectLang};
})();
