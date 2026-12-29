(function(){
  if(window.AN01_MULTILINGUAL&&window.AN01_MULTILINGUAL.colossal)return;

  const ENGINE_NAME="AN01-Multilingual · Colossal 128D Latent Core";
  const WORLD_LANGS=[
    ["es","Español"],["en","English"],["ca","Català"],["fr","Français"],["de","Deutsch"],
    ["it","Italiano"],["pt","Português"],["ru","Русский"],["zh","中文"],["ja","日本語"],
    ["ko","한국어"],["ar","العربية"],["hi","हिन्दी"],["tr","Türkçe"],["nl","Nederlands"],
    ["eu","Euskara"],["gl","Galego"],["ast","Asturianu"],["an","Aragonés"],["oc","Occitan"],
    ["pl","Polski"],["uk","Українська"],["sv","Svenska"],["no","Norsk"],["da","Dansk"],
    ["fi","Suomi"],["el","Ελληνικά"],["he","עברית"],["fa","فارسی"],["vi","Tiếng Việt"],
    ["th","ไทย"],["id","Bahasa Indonesia"],["ms","Bahasa Melayu"],["sw","Kiswahili"],["ro","Română"],
    ["cs","Čeština"],["hu","Magyar"],["bg","Български"],["hr","Hrvatski"],["sr","Српски"],
    ["sk","Slovenčina"],["sl","Slovenščina"],["lt","Lietuvių"],["lv","Latviešu"],["et","Eesti"],
    ["is","Íslenska"],["ga","Gaeilge"],["cy","Cymraeg"],["gd","Gàidhlig"],["mt","Malti"],
    ["sq","Shqip"],["mk","Македонски"],["bs","Bosanski"],["hy","Հայերեն"],["ka","ქართული"],
    ["az","Azərbaycan"],["kk","Қазақша"],["uz","Oʻzbekcha"],["mn","Монгол"],["ne","नेपाली"],
    ["si","සිංහල"],["bn","বাংলা"],["pa","ਪੰਜਾਬੀ"],["gu","ગુજરાતી"],["ta","தமிழ்"],
    ["te","తెలుగు"],["kn","ಕನ್ನಡ"],["ml","മലയാളം"],["mr","मराठी"],["ur","اردو"],
    ["ps","پښتو"],["ku","Kurdî"],["my","မြန်မာ"],["km","ខ្មែរ"],["lo","ລາວ"],
    ["tl","Tagalog"],["jv","Basa Jawa"],["su","Basa Sunda"],["ceb","Cebuano"],["mg","Malagasy"],
    ["ha","Hausa"],["yo","Yorùbá"],["ig","Igbo"],["zu","isiZulu"],["xh","isiXhosa"],
    ["af","Afrikaans"],["am","አማርኛ"],["ti","ትግርኛ"],["so","Soomaali"],["rw","Kinyarwanda"],
    ["sn","chiShona"],["qu","Runasimi"],["ay","Aymar aru"],["gn","Avañe'ẽ"],["nah","Nāhuatl"],
    ["ht","Kreyòl ayisyen"],["mi","Te Reo Māori"],["sm","Gagana Samoa"],["haw","ʻŌlelo Hawaiʻi"],["la","Latina"],
    ["eo","Esperanto"],["ia","Interlingua"],["sa","संस्कृतम्"],["bo","བོད་ཡིག"],["ug","ئۇيغۇرچە"]
  ];

  // Detector ortografico y morfologico de alcance mundial
  function detectWorldLang(text,fallback){
    const s=String(text||"").trim();
    if(/[\u3040-\u30ff]/.test(s))return "ja";
    if(/[\uac00-\ud7af]/.test(s))return "ko";
    if(/[\u4e00-\u9fff]/.test(s))return "zh";
    if(/[\u0600-\u06ff]/.test(s))return "ar";
    if(/[\u0590-\u05ff]/.test(s))return "he";
    if(/[\u0400-\u04ff]/.test(s))return "ru";
    if(/[\u0900-\u097f]/.test(s))return "hi";
    if(/[\u0980-\u09ff]/.test(s))return "bn";
    if(/[\u0b80-\u0bff]/.test(s))return "ta";
    if(/[\u0e00-\u0e7f]/.test(s))return "th";
    if(/[\u0370-\u03ff]/.test(s))return "el";
    if(/[\u10a0-\u10ff]/.test(s))return "ka";
    if(/[\u0530-\u058f]/.test(s))return "hy";
    if(/[\u1200-\u137f]/.test(s))return "am";
    if(/\b(who are you|what is your name|probe|research:|how do you work|shorter|steps)\b/i.test(s))return "en";
    if(/\b(qui es-tu|quel est ton nom|sonde|recherche:|comment fonctionnes)\b/i.test(s))return "fr";
    if(/\b(wer bist du|wie heißt du|sonde|suche:|wie funktionierst)\b/i.test(s))return "de";
    if(/\b(chi sei|come ti chiami|sonda|ricerca:|come funzioni)\b/i.test(s))return "it";
    if(/\b(quem é você|qual é o seu nome|sonda|pesquisa:|como funciona)\b/i.test(s))return "pt";
    if(/\b(qui ets|com et dius|sonda|investiga:|com funciones)\b/i.test(s))return "ca";
    const base=String(fallback||window.__DP_ACTIVE_LANG||"es").slice(0,3).toLowerCase();
    return base||"es";
  }

  function segmentUniversal(text,iso){
    const s=String(text||"").trim();
    if(!s)return [];
    if(typeof Intl!=="undefined"&&Intl.Segmenter){
      try{
        const seg=new Intl.Segmenter(iso||"es",{granularity:"word"});
        return Array.from(seg.segment(s)).filter(x=>x.isWordLike).map(x=>x.segment.toLowerCase());
      }catch{}
    }
    return s.toLowerCase().split(/\s+/).filter(Boolean);
  }

  // Espacio Latente Holografico 128D invariante al idioma
  function projectLatent128(text,iso){
    const tokens=segmentUniversal(text,iso);
    const vec=new Float64Array(128);
    const freqs=[174,285,396,417,528,639,741,852,963];
    for(let i=0;i<tokens.length;i++){
      const tk=tokens[i];
      let h=2166136261;
      for(let j=0;j<tk.length;j++){h^=tk.charCodeAt(j);h=Math.imul(h,16777619);}
      for(let d=0;d<64;d++){
        const ph=((h>>>0)*0.000001*freqs[d%9])+(i*0.1963495)+(d*0.0981747);
        vec[d*2]+=Math.cos(ph);
        vec[d*2+1]+=Math.sin(ph);
      }
    }
    let norm=0;for(let k=0;k<128;k++)norm+=vec[k]*vec[k];
    norm=Math.sqrt(norm)||1;
    for(let k=0;k<128;k++)vec[k]/=norm;
    return vec;
  }

  async function setWorldLanguage(iso){
    const clean=String(iso||"es").toLowerCase().split("-")[0].replace(/[^a-z]/g,"")||"es";
    window.__DP_ACTIVE_LANG=clean;
    document.documentElement.lang=clean;
    const baseItem=Array.from(document.querySelectorAll("[id*='lang'] button,[class*='lang'] button,[id*='lang'] div,[class*='lang'] div"))
      .find(el=>!el.dataset.lang&&el.textContent.trim().toLowerCase().startsWith(clean+" "));
    if(baseItem){baseItem.click();}
    const chatInput=document.querySelector("textarea,input[placeholder*='Ser'],input[placeholder*='Be'],input[placeholder*='??'],#user-input");
    const searchInput=document.querySelector("input[data-an01-search]");
    if(clean==="es"){
      if(chatInput)chatInput.placeholder="Solo tienes que Ser";
      if(searchInput)searchInput.placeholder="Buscar idioma / Language...";
    }else{
      if(chatInput){bridgeSemantics("Solo tienes que Ser",clean).then(t=>{if(t)chatInput.placeholder=t;});}
      if(searchInput){bridgeSemantics("Buscar idioma",clean).then(t=>{if(t)searchInput.placeholder=t+"...";});}
    }
    window.dispatchEvent(new CustomEvent("an01:langchange",{detail:{lang:clean}}));
    return clean;
  }catch{}}
    return clean;
  }

  // Boton de Idiomas Colosal con buscador instantaneo y 105 lenguas en escritura nativa
  function enhanceLanguageButton(){
    const menus=document.querySelectorAll("[id*='lang'],[class*='lang']");
    for(const m of menus){
      if(m.tagName==="DIV"&&m.children.length>=8&&!m.dataset.an01ColossalLang){
        m.dataset.an01ColossalLang="1";
        m.style.maxHeight="340px";
        m.style.overflowY="auto";
        m.style.minWidth="210px";

        const search=document.createElement("input");
        search.type="text";
        search.dataset.an01Search="1";search.placeholder="Buscar idioma / Language...";
        search.style.cssText="width:100%;box-sizing:border-box;background:#020617;color:#e0f2fe;border:0;border-bottom:1px solid #38bdf8;padding:8px 10px;font-size:12px;outline:none;position:sticky;top:0;z-index:2;";
        search.onclick=(e)=>e.stopPropagation();
        search.oninput=()=>{
          const q=search.value.toLowerCase().trim();
          Array.from(m.querySelectorAll("button,div[data-lang]")).filter(x=>x.tagName!=="INPUT").forEach(b=>{
            b.style.display=(!q||b.textContent.toLowerCase().includes(q)||b.dataset.lang.includes(q))?"block":"none";
          });
        };
        m.prepend(search);

        const existing=new Set(["es","en","ca","fr","de","it","pt","ru","zh","ja","ko","ar","hi","tr"]);
        Array.from(m.querySelectorAll("button,div,a,li")).forEach(el=>{
          const dl=(el.dataset&&el.dataset.lang)||"";
          if(dl)existing.add(dl.toLowerCase());
          const mt=el.textContent.trim().match(/^([A-Z]{2,3})\s*[?\-]/);
          if(mt)existing.add(mt[1].toLowerCase());
        });
        m.style.scrollbarWidth="thin";
        m.style.scrollbarColor="#1e293b #020617";
        for(const [code,label] of WORLD_LANGS){
          if(existing.has(code))continue;
          existing.add(code);
          const btn=document.createElement("button");
          btn.type="button";
          btn.dataset.lang=code;
          btn.textContent=code.toUpperCase()+" · "+label;
          btn.style.cssText="display:block;width:100%;text-align:left;background:transparent;color:#7dd3fc;border:0;border-bottom:1px solid rgba(56,189,248,0.12);padding:8px 12px;font-size:12px;cursor:pointer;";
          btn.onclick=()=>{setWorldLanguage(code);m.style.display="none";};
          m.appendChild(btn);
        }
      }
    }
  }

  async function bridgeSemantics(text,targetIso){
    const lang=String(targetIso||window.__DP_ACTIVE_LANG||"es").slice(0,3).toLowerCase();
    if(!text||lang==="es")return text;
    try{
      const u=new URL("https://api.mymemory.translated.net/get");u.searchParams.set("q",text.slice(0,450));u.searchParams.set("langpair","es|"+lang);const url=u.toString();
      const r=await fetch(url);
      if(r.ok){
        const d=await r.json();
        const tr=d&&d.responseData&&d.responseData.translatedText;
        if(tr&&!/MYMEMORY WARNING/i.test(tr))return tr;
      }
    }catch{}
    return text;
  }

  setInterval(enhanceLanguageButton,1200);
  window.AN01_MULTILINGUAL={
    colossal:true,
    name:ENGINE_NAME,
    WORLD_LANGS,
    detectWorldLang,
    segmentUniversal,
    projectLatent128,
    setWorldLanguage,
    bridgeSemantics
  };
})();
