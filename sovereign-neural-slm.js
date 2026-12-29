(function(){
  if(window.AN01_NEURAL&&window.AN01_NEURAL.__ADAPTIVE)return;
  const hasGpu=("gpu" in navigator);
  const ram=Number(navigator.deviceMemory||4);
  const tierModel=(hasGpu&&ram>=6)?"onnx-community/Qwen2.5-1.5B-Instruct":"HuggingFaceTB/SmolLM2-360M-Instruct";
  const STATE={ready:false,loading:false,progress:0,modelId:tierModel,tier:(hasGpu&&ram>=6)?"1.5B-WebGPU":"360M-Edge",error:""};
  let pipe=null;

  async function enable(){
    if(pipe){STATE.ready=true;return true;}
    if(STATE.loading)return false;
    STATE.loading=true;STATE.error="";
    try{
      const cdnUrl="https://jsdelivr.net"+"/npm/@huggingface/transformers@3.0.2";
      const mod=await import(cdnUrl);
      mod.env.allowLocalModels=false;
      const device=hasGpu?"webgpu":"wasm";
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
      const ctx=(contextAxioms||[]).slice(0,5).map(x=>"- "+String(x).slice(0,200)).join("\n");
      const lang=window.__DP_ACTIVE_LANG||"es";
      const msgs=[
        {role:"system",content:"Eres SALVAVIDAS (AN/01), motor neuro-simbolico soberano ("+STATE.tier+"). Responde con maxima precision en idioma '"+lang+"' sintetizando estos axiomas verificados:\n"+ctx},
        {role:"user",content:String(query||"").slice(0,800)}
      ];
      const out=await pipe(msgs,{max_new_tokens:240,temperature:0.3,do_sample:true});
      const gen=out&&out[0]&&out[0].generated_text;
      if(Array.isArray(gen)){
        const last=gen[gen.length-1];
        return String(last&&last.content||"").trim();
      }
      return String(gen||"").trim();
    }catch{return "";}
  }

  window.AN01_NEURAL={__ADAPTIVE:true,state:STATE,enable,generate};
  if(document.readyState==="complete"){setTimeout(enable,1500);}
  else{window.addEventListener("load",()=>setTimeout(enable,1500));}
})();