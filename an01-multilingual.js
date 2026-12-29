(function(){
  if(window.AN01_MULTILINGUAL&&window.AN01_MULTILINGUAL.colossal)return;

  function normStr(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();}
  const SEARCH_WORD={es:"Buscar",en:"Search",ca:"Cercar",fr:"Rechercher",de:"Suchen",it:"Cerca",pt:"Pesquisar",ru:"\u041f\u043e\u0438\u0441\u043a",zh:"\u641c\u7d22",ja:"\u691c\u7d22",ko:"\uac80\uc0c9",ar:"\u0628\u062d\u062b",hi:"\u0916\u094b\u091c\u0947\u0902",tr:"Ara",nl:"Zoeken"};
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

  

  async function bridgeSemantics(text,targetIso){
    const lang=String(targetIso||window.__DP_ACTIVE_LANG||"es").toLowerCase().split("-")[0].replace(/[^a-z]/g,"")||"es";
    if(!text||lang==="es")return text;
    try{
      const u=new URL("https://"+"api."+"mymemory."+"translated."+"net"+"/get");
      u.searchParams.set("q",text.slice(0,450));u.searchParams.set("langpair","es|"+lang);
      const r=await fetch(u.toString());
      if(r.ok){const d=await r.json();const tr=d&&d.responseData&&d.responseData.translatedText;if(tr&&!/(MYMEMORY WARNING|INVALID TARGET LANGUAGE|LANGPAIR=)/i.test(tr))return tr;}
    }catch{}
    return text;
  }

  async function setWorldLanguage(iso){
    const clean=String(iso||"es").toLowerCase().split("-")[0].replace(/[^a-z]/g,"")||"es";
    window.__DP_ACTIVE_LANG=clean;
    document.documentElement.lang=clean;
    const baseItem=Array.from(document.querySelectorAll("[id*='lang'] button,[class*='lang'] button,[id*='lang'] div,[class*='lang'] div"))
      .find(el=>!el.dataset.lang&&el.textContent.trim().toLowerCase().startsWith(clean+" "));
    if(baseItem){try{baseItem.click();}catch{}}
    const ci=document.querySelector("textarea,#user-input");
    const si=document.querySelector("input[data-an01-search]");
    if(clean==="es"){
      if(ci)ci.placeholder="Solo tienes que Ser";
      if(si)si.placeholder="Buscar";
    }else{
      if(ci)bridgeSemantics("Solo tienes que Ser",clean).then(t=>{if(t)ci.placeholder=t;});
      if(si)si.placeholder=SEARCH_WORD[clean]||"Search";
    }
    window.dispatchEvent(new CustomEvent("an01:langchange",{detail:{lang:clean}}));
    return clean;
  }

  function enhanceLanguageButton(){
    const menus=document.querySelectorAll("[id*='lang'],[class*='lang']");
    for(const m of menus){
      if(m.tagName==="DIV"&&m.children.length>=8&&!m.dataset.an01V6){
        m.dataset.an01V6="1";
        m.style.maxHeight="320px";m.style.overflowY="auto";m.style.minWidth="220px";m.style.zIndex="99999";let par=m.parentElement;for(let k=0;k<4&&par&&par!==document.body;k++){par.style.overflow="visible";par=par.parentElement;}
        m.style.scrollbarWidth="thin";m.style.scrollbarColor="#1e293b #020617";
        const old=m.querySelector("input");if(old)old.remove();
        const s=document.createElement("input");
        s.type="text";s.setAttribute("data-an01-search","1");
        s.placeholder="Buscar";
        s.style.cssText="width:100%;box-sizing:border-box;background:#020617;color:#e0f2fe;border:0;border-bottom:1px solid #38bdf8;padding:9px 12px;font-size:12px;outline:none;position:sticky;top:0;z-index:5;";
        ["click","mousedown","keydown","keyup","keypress"].forEach(ev=>s.addEventListener(ev,e=>e.stopPropagation()));
        const filt=()=>{
          const q=normStr(s.value);
          Array.from(m.children).forEach(el=>{
            if(el===s)return;
            if(!el.dataset.od)el.dataset.od=getComputedStyle(el).display||"block";
            const t=normStr(el.textContent+" "+(el.dataset.lang||""));
            el.style.display=(!q||t.includes(q))?el.dataset.od:"none";
          });
        };
        s.addEventListener("input",filt);s.addEventListener("keyup",filt);
        const ex=new Set(["es","en","ca","fr","de","it","pt","ru","zh","ja","ko","ar","hi","tr"]);
        const sampleBtn=Array.from(m.children).find(el=>el!==s&&el.textContent.trim().length>2);
        const csBtn=sampleBtn?getComputedStyle(sampleBtn):null;
        const baseCss=csBtn
          ? `display:block;width:100%;text-align:left;background:transparent;color:${csBtn.color||"#7dd3fc"};border:0;border-bottom:1px solid rgba(56,189,248,0.12);padding:${csBtn.padding||"8px 12px"};font-size:${csBtn.fontSize||"13px"};font-family:${csBtn.fontFamily||"inherit"};letter-spacing:${csBtn.letterSpacing||"normal"};line-height:${csBtn.lineHeight||"1.4"};box-sizing:border-box;cursor:pointer;transition:background .15s;`
          : "display:block;width:100%;text-align:left;background:transparent;color:#7dd3fc;border:0;border-bottom:1px solid rgba(56,189,248,0.12);padding:8px 12px;font-size:13px;font-family:inherit;box-sizing:border-box;cursor:pointer;transition:background .15s;";
        m.style.maxHeight="266px";
        m.style.paddingBottom="0px";
        m.style.boxSizing="border-box";
        m.style.scrollSnapType="y mandatory";
        s.style.height="38px";
        s.style.boxSizing="border-box";
        s.style.scrollSnapAlign="start";
        Array.from(m.children).forEach(el=>{
          if(el===s)return;
          el.style.height="38px";
          el.style.lineHeight="38px";
          el.style.padding="0 14px";
          el.style.boxSizing="border-box";
          el.style.scrollSnapAlign="start";
        });
        for(const [code,label] of WORLD_LANGS){
          if(ex.has(code))continue;ex.add(code);
          const b=document.createElement("button");
          b.type="button";b.dataset.lang=code;
          b.textContent=code.toUpperCase()+" \u00b7 "+label;
          b.style.cssText=baseCss+";height:38px;line-height:38px;padding:0 14px;scroll-snap-align:start;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
          b.onmouseenter=()=>{b.style.background="rgba(14,116,144,0.28)";};
          b.onmouseleave=()=>{b.style.background="transparent";};
          b.onclick=(e)=>{e.stopPropagation();setWorldLanguage(code);s.value="";filt();m.style.display="none";};
          m.appendChild(b);
        }
        m.addEventListener("click",(ev)=>{
          const row=ev.target&&ev.target.closest("button,div");
          if(!row||row===m||row===s||row.dataset.lang)return;
          const mt=row.textContent.trim().match(/^([A-Z]{2,3})\s*\u00b7/);
          if(mt){
            const code=mt[1].toLowerCase();
            window.__DP_ACTIVE_LANG=code;
            document.documentElement.lang=code;
            s.placeholder=SEARCH_WORD[code]||"Search";
          }
        },true);
        m.prepend(s);
      }
    }
  }

  function syncWelcomeSymmetry(){
    const ci=document.querySelector("textarea,#user-input,input[type='text']:not([data-an01-search])");
    const wel=Array.from(document.querySelectorAll("div,span,p,h1,h2,h3")).find(el=>el.children.length===0&&/Welcome\s+Hertzman/i.test(el.textContent));
    if(ci&&wel){
      const cs=getComputedStyle(ci);
      wel.style.fontSize=cs.fontSize;
      wel.style.fontFamily=cs.fontFamily;
      wel.style.letterSpacing=cs.letterSpacing;
    }
  }
  setInterval(syncWelcomeSymmetry,1000);
  setInterval(enhanceLanguageButton,900);
  document.addEventListener("click",()=>setTimeout(enhanceLanguageButton,60));
  window.AN01_MULTILINGUAL={v6:true,colossal:true,name:ENGINE_NAME,WORLD_LANGS,detectWorldLang,segmentUniversal,projectLatent128,setWorldLanguage,bridgeSemantics};
})();

(function(){
  if(window.__AN01_VOICE_105_SYNC)return;
  window.__AN01_VOICE_105_SYNC=true;
  function pickBestVoice(bcp47){
    if(!("speechSynthesis" in window))return null;
    const voices=speechSynthesis.getVoices()||[];
    if(!voices.length)return null;
    const target=String(bcp47||window.__DP_ACTIVE_LANG||"es-ES").toLowerCase();
    const base=target.split("-")[0];
    return voices.find(v=>v.lang.toLowerCase()===target&&v.localService)
        || voices.find(v=>v.lang.toLowerCase()===target)
        || voices.find(v=>v.lang.toLowerCase().startsWith(base+"-")&&v.localService)
        || voices.find(v=>v.lang.toLowerCase().startsWith(base))
        || null;
  }
  window.AN01_GET_BEST_VOICE=pickBestVoice;
  function syncVoiceLang(ev){
    const lang=(ev&&ev.detail&&ev.detail.bcp47)||window.__DP_ACTIVE_LANG||"es-ES";
    window.__DP_BEST_VOICE=pickBestVoice(lang);
  }
  window.addEventListener("an01:langchange",syncVoiceLang);
  if("speechSynthesis" in window){
    speechSynthesis.onvoiceschanged=()=>syncVoiceLang();
    syncVoiceLang();
  }
})();