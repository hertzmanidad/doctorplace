(function(){
  if(window.AN01_MULTILINGUAL)return;

  const ENGINE_NAME="AN01-Multilingual";
  const WORLD_LANGS=[
    ["es","Español"],["en","English"],["ca","Català"],["fr","Français"],["de","Deutsch"],
    ["it","Italiano"],["pt","Português"],["ru","Русский"],["zh","中文"],["ja","日本語"],
    ["ko","한국어"],["ar","العربية"],["hi","हिन्दी"],["tr","Türkçe"],["nl","Nederlands"],
    ["eu","Euskara"],["gl","Galego"],["pl","Polski"],["uk","Українська"],["sv","Svenska"],
    ["no","Norsk"],["da","Dansk"],["fi","Suomi"],["el","Ελληνικά"],["he","עברית"],
    ["fa","فارسی"],["vi","Tiếng Việt"],["th","ไทย"],["id","Bahasa Indonesia"],["ms","Bahasa Melayu"],
    ["sw","Kiswahili"],["ro","Română"],["cs","Čeština"],["hu","Magyar"],["bg","Български"],
    ["hr","Hrvatski"],["sr","Српски"],["sk","Slovenčina"],["sl","Slovenščina"],["lt","Lietuvių"],
    ["lv","Latviešu"],["et","Eesti"],["is","Íslenska"],["ga","Gaeilge"],["cy","Cymraeg"],
    ["la","Latina"],["eo","Esperanto"],["bn","বাংলা"],["ta","தமிழ்"],["te","తెలుగు"],
    ["mr","मराठी"],["ur","اردو"],["tl","Tagalog"],["af","Afrikaans"],["am","አማርኛ"]
  ];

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

  function setWorldLanguage(iso){
    const clean=String(iso||"es").toLowerCase().replace(/[^a-z-]/g,"")||"es";
    window.__DP_ACTIVE_LANG=clean;
    document.documentElement.lang=clean;
    if(typeof window.__DP_SET_LANG==="function"){try{window.__DP_SET_LANG(clean);}catch{}}
    return clean;
  }

  function enhanceLanguageButton(){
    const menus=document.querySelectorAll("[id*='lang'],[class*='lang']");
    for(const m of menus){
      if(m.tagName==="DIV"&&m.children.length>=8&&!m.dataset.an01MultilingualReady){
        m.dataset.an01MultilingualReady="1";
        m.style.maxHeight="320px";
        m.style.overflowY="auto";
        const existing=new Set(Array.from(m.querySelectorAll("[data-lang]")).map(el=>el.dataset.lang));
        for(const [code,label] of WORLD_LANGS){
          if(existing.has(code))continue;
          const btn=document.createElement("button");
          btn.type="button";
          btn.dataset.lang=code;
          btn.textContent=label+" ("+code.toUpperCase()+")";
          btn.style.cssText="display:block;width:100%;text-align:left;background:transparent;color:#e0f2fe;border:0;border-bottom:1px solid rgba(56,189,248,0.12);padding:7px 12px;font-size:12px;cursor:pointer;";
          btn.onclick=()=>{setWorldLanguage(code);m.style.display="none";};
          m.appendChild(btn);
        }
      }
    }
  }

  async function bridgeSemantics(text,targetIso){
    const lang=String(targetIso||window.__DP_ACTIVE_LANG||"es").slice(0,2).toLowerCase();
    if(!text||lang==="es")return text;
    try{
      const params=new URLSearchParams({q:text.slice(0,450),langpair:"es|"+lang});
      const r=await fetch("https://translated.net?"+params.toString());
      if(r.ok){
        const d=await r.json();
        const tr=d&&d.responseData&&d.responseData.translatedText;
        if(tr&&!/MYMEMORY WARNING/i.test(tr))return tr;
      }
    }catch{}
    return text;
  }

  setInterval(enhanceLanguageButton,1500);
  window.AN01_MULTILINGUAL={
    name:ENGINE_NAME,
    WORLD_LANGS,
    segmentUniversal,
    projectLatent128,
    setWorldLanguage,
    bridgeSemantics
  };
})();
