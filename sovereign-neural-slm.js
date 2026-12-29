(function(){
  if(window.AN01_NEURAL&&window.AN01_NEURAL.__AUTO)return;
  const STATE={ready:false,loading:false,progress:0,modelId:"HuggingFaceTB/SmolLM2-360M-Instruct",error:""};
  let pipe=null;

  async function enable(){
    if(pipe){STATE.ready=true;return true;}
    if(STATE.loading)return false;
    STATE.loading=true;STATE.error="";
    try{
      const mod=await import("https://jsdelivr.net");
      mod.env.allowLocalModels=false;
      const device=("gpu" in navigator)?"webgpu":"wasm";
      pipe=await mod.pipeline("text-generation",STATE.modelId,{
        device,
        dtype:"q4",
        progress_callback:(p)=>{if(p&&typeof p.progress==="number")STATE.progress=Math.round(p.progress);}
      });
      STATE.ready=true;STATE.loading=false;STATE.progress=100;
      return true;
    }catch(e){
      STATE.loading=false;STATE.error=String(e&&e.message||e);
      return false;
    }
  }

  async function generate(query,contextAxioms){
    if(!pipe)return "";
    try{
      const ctx=(contextAxioms||[]).slice(0,3).map(x=>"- "+String(x).slice(0,180)).join("\n");
      const lang=window.__DP_ACTIVE_LANG||"es";
      const msgs=[
        {role:"system",content:"Eres SALVAVIDAS (AN/01), motor neuro-simbolico soberano. Responde con precision, claridad y concision en idioma '"+lang+"' usando los axiomas verificados:\n"+ctx},
        {role:"user",content:String(query||"").slice(0,600)}
      ];
      const out=await pipe(msgs,{max_new_tokens:180,temperature:0.35,do_sample:true});
      const gen=out&&out[0]&&out[0].generated_text;
      if(Array.isArray(gen)){
        const last=gen[gen.length-1];
        return String(last&&last.content||"").trim();
      }
      return String(gen||"").trim();
    }catch{return "";}
  }

  window.AN01_NEURAL={__AUTO:true,state:STATE,enable,generate};
  // Arranque automatico silencioso en segundo plano para todo el mundo (sin bloquear el inicio)
  if(document.readyState==="complete"){setTimeout(enable,1500);}
  else{window.addEventListener("load",()=>setTimeout(enable,1500));}
})();