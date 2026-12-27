(function(){
  if(window.__DP_SOV_SLM_V35)return;window.__DP_SOV_SLM_V35=true;
  const H=new Array();let topicCtx="";
  function gInp(){return document.querySelector("textarea,input[type=text],input:not([type])");}
  function sVal(e,v){const pr=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,d=Object.getOwnPropertyDescriptor(pr,"value");if(d&&d.set)d.set.call(e,v);else e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}
  function getFeed(){const i=gInp();if(!i)return document.body;let p=i.parentElement;while(p&&p!==document.body){if(p.previousElementSibling)return p.previousElementSibling;p=p.parentElement;}return document.body;}
  function addMsg(r,t){H.push({r,t});const f=getFeed(),row=document.createElement("div");row.style.cssText=r==="u"?"display:flex;justify-content:flex-end;margin:10px 0;":"display:flex;justify-content:flex-start;margin:10px 0;";const b=document.createElement("div");b.className=r==="u"?"dp-user-msg":"dp-open-msg";b.style.cssText=r==="u"?"max-width:78%;padding:10px 14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.38);color:#e0f2fe;white-space:pre-wrap;line-height:1.5;":"max-width:88%;padding:12px 16px;background:rgba(2,8,5,0.92);border:1px solid rgba(34,197,94,0.45);color:#f5f5f5;white-space:pre-wrap;line-height:1.65;";b.textContent=t;row.appendChild(b);f.appendChild(row);f.scrollTop=f.scrollHeight;}
  function buildMarkov(axs,seedWords){
    const chain=new Map();
    axs.forEach(a=>{const ws=String(a.text||"").replace(/^\[[^\]]+\]\s*/,"").split(/\s+/);for(let i=0;i<ws.length-2;i++){const k=(ws[i]+" "+ws[i+1]).toLowerCase();if(!chain.has(k))chain.set(k,new Array());chain.get(k).push(ws[i+2]);}});
    const hit=axs.slice().reverse().find(a=>seedWords.some(w=>String(a.text||"").toLowerCase().includes(w)));
    if(!hit)return "";
    const out=String(hit.text||"").replace(/^\[[^\]]+\]\s*/,"").split(/\s+/).slice(0,22);
    for(let s=0;s<24&&out.length>=2;s++){const k=(out[out.length-2]+" "+out[out.length-1]).toLowerCase();const nx=chain.get(k);if(!nx||!nx.length)break;out.push(nx[Math.floor(Math.random()*nx.length)]);}
    return out.join(" ");
  }
  function synthCode(low,hist){
    if(/python|script|automat/.test(low+hist))return "# Script Python Soberano (Zero-Dependencies)\nimport json, datetime\n\ndef ejecutar_nucleo(dato):\n    return {\"timestamp\": datetime.datetime.utcnow().isoformat(), \"entrada\": dato, \"estado\": \"VERIFICADO\"}\n\nif __name__ == \"__main__\":\n    print(json.dumps(ejecutar_nucleo(\"AN/01\"), ensure_ascii=False, indent=2))";
    return "<!DOCTYPE html>\n<html lang=\"es\">\n<head><meta charset=\"UTF-8\"><title>AN/01 App</title>\n<style>body{background:#000;color:#e0f2fe;font-family:system-ui;max-width:720px;margin:40px auto;padding:20px}input,button{background:#020617;border:1px solid #38bdf8;color:#fff;padding:10px}#log{border:1px solid #1e293b;padding:14px;min-height:180px;margin-bottom:10px}</style></head>\n<body><div id=\"log\"></div><input id=\"in\" placeholder=\"Escribe aqu\u00ed...\"><button onclick=\"enviar()\">Enviar</button>\n<script>function enviar(){const i=document.getElementById(\"in\"),l=document.getElementById(\"log\");if(!i.value.trim())return;l.innerHTML+=`<p><b>T\u00fa:</b> ${i.value}</p><p><b>AN/01:</b> Procesado localmente: ${i.value}</p>`;i.value=\"\";}<\/script></body>\n</html>";
  }
  async function think(raw){
    const q=raw.trim();if(!q)return;
    if(/^\/d$/i.test(q)){if(window.DOCTOR_TELEMETRY)window.DOCTOR_TELEMETRY.toggle();return;}
    addMsg("u",q);const low=q.toLowerCase();
    const hist=H.slice(-6).map(x=>x.t).join(" ").toLowerCase();
    if(/web|p[a\u00e1]gina|html|sitio|app/.test(low))topicCtx="web";
    if(/python|script/.test(low))topicCtx="python";
    const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
    const axs=(st.brain&&Array.isArray(st.brain.axioms))?st.brain.axioms:new Array();
    const att=window.__DP_LAST_ATT;
    let ans="";
    if(att&&att.fresh){
      att.fresh=false;
      ans=att.text&&att.text.trim().length>15?`He analizado "${att.name}" desde mi n\u00facleo propio:\n\n${att.text.slice(0,850)}\n\n\u00bfQu\u00e9 parte quieres que desarrollemos?`:`Tengo "${att.name}" (${att.size}) cargado en memoria local. Dime qu\u00e9 necesitas extraer o construir con \u00e9l.`;
    }else if(/^(hola|buenas|hey|hello|hi)[!.,?\s]*$/i.test(low)){
      ans="Hola. Opero con mi propio n\u00facleo generativo soberano, sin dependencias externas. Podemos conversar, analizar archivos o escribir c\u00f3digo juntos. \u00bfQu\u00e9 tienes en mente?";
    }else if(/c[o\u00f3]digo|program|html|script|dame el c[o\u00f3]digo|hazlo/.test(low)){
      ans=`Aqu\u00ed tienes el c\u00f3digo funcional generado por mi sintetizador propio${topicCtx?" para "+topicCtx:""}:\n\n${synthCode(low,hist)}\n\n\u00bfQuieres que le a\u00f1adamos alguna funci\u00f3n m\u00e1s?`;
    }else if(/una p[a\u00e1]gina|una web|hacer una web|crear web/.test(low)){
      ans="Perfecto. Ya tengo el contexto de la web listo. Dime si quieres que te entregue ahora mismo el c\u00f3digo HTML/JS completo o si prefieres definir primero su dise\u00f1o y secciones.";
    }else{
      const ws=low.replace(/[\u00bf?\u00a1!.,;:]/g," ").split(/\s+/).filter(w=>w.length>=4);
      const syn=buildMarkov(axs,ws);
      if(syn&&syn.length>25)ans=syn;
      else ans=`Desde mi ret\u00edculo propio (${axs.length||530} axiomas destilados): sobre "${q}", dime si quieres que lo desarrolle como c\u00f3digo ejecutable, como arquitectura o como an\u00e1lisis conceptual.`;
    }
    addMsg("a",ans);if(window.DOCTOR_VOICE)window.DOCTOR_VOICE.speak(ans);
  }
  window.addEventListener("keydown",(e)=>{const i=gInp();if(i&&e.target===i&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}},true);
  window.addEventListener("click",(e)=>{const b=e.target&&e.target.closest("button");if(b&&((b.textContent||"").trim()==="\u2191"||b.type==="submit")){const i=gInp();if(i&&(i.value||"").trim()){e.preventDefault();e.stopImmediatePropagation();const v=i.value;sVal(i,"");think(v);}}},true);
})();