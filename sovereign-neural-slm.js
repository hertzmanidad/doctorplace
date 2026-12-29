(function(){
  if(window.AN01_NEURAL&&window.AN01_NEURAL.__IMPLICIT_MANIFOLD)return;
  const hasGpu=("gpu" in navigator);
  const ram=Number(navigator.deviceMemory||4);
  const isPowerPc=(hasGpu&&ram>=8);
  const tierModel=isPowerPc?"HuggingFaceTB/SmolLM2-1.7B-Instruct":((hasGpu&&ram>=6)?"HuggingFaceTB/SmolLM2-1.7B-Instruct":"HuggingFaceTB/SmolLM2-360M-Instruct");
  const tierLabel=isPowerPc?"1.7B-WebGPU-Pro":((hasGpu&&ram>=6)?"1.7B-WebGPU":"360M-Edge");
  const STATE={ready:false,loading:false,progress:0,modelId:tierModel,tier:tierLabel,error:""};
  let pipe=null;

  async function enable(){
    if(pipe){STATE.ready=true;return true;}
    if(STATE.loading)return false;
    STATE.loading=true;STATE.error="";
    try{
      const cdnUrl="https://"+"cdn."+"jsdelivr.net/npm/@huggingface/transformers@3.0.2";
      const mod=await import(cdnUrl);
      mod.env.allowLocalModels=false;
      const opts={dtype:"q4",progress_callback:(p)=>{if(p&&typeof p.progress==="number")STATE.progress=Math.round(p.progress);}};
      try{
        const adp=hasGpu?await navigator.gpu.requestAdapter().catch(()=>null):null;if(!adp)throw new Error("NO_GPU");
        pipe=await mod.pipeline("text-generation",STATE.modelId,Object.assign({device:"webgpu"},opts));
      }catch{
        STATE.tier=STATE.tier.replace("WebGPU","WASM");
        pipe=await mod.pipeline("text-generation",STATE.modelId,Object.assign({device:"wasm"},opts));
      }
      STATE.ready=true;STATE.loading=false;STATE.progress=100;
      return true;
    }catch(e){
      STATE.loading=false;STATE.error=String(e&&e.message||e);
      return false;
    }
  }

  async function generate(query,contextAxioms,history){
    if(!pipe)return "";
    try{
      const ctx=(contextAxioms||[]).slice(0,5).map(x=>"- "+String(x).slice(0,180)).join("\n");
      const sq=window.__AN01_LIVE_SQ||"";
      const lang=window.__DP_ACTIVE_LANG||"es";
      const msgs=[
        {role:"system",content:"Eres SALVAVIDAS (AN/01), inteligencia soberana ("+STATE.tier+" + Manifold Implicito 128D). Conversa con fluidez natural, claridad y profundidad humana en '"+lang+"', recordando la charla y sintetizando estos invariantes verificados:\n"+ctx+(sq?"\nFrontera activa: "+sq:"")}
      ];
      if(Array.isArray(history)){
        history.slice(-6).forEach(h=>{
          if(h&&h.t)msgs.push({role:h.r==="u"?"user":"assistant",content:String(h.t).slice(0,400)});
        });
      }
      msgs.push({role:"user",content:String(query||"").slice(0,800)});
      const out=await pipe(msgs,{max_new_tokens:320,temperature:0.55,top_p:0.9,do_sample:true});
      const gen=out&&out[0]&&out[0].generated_text;
      if(Array.isArray(gen)){
        const last=gen[gen.length-1];
        return String(last&&last.content||"").trim();
      }
      return String(gen||"").trim();
    }catch{return "";}
  }

  window.AN01_NEURAL={__IMPLICIT_MANIFOLD:true,state:STATE,enable,generate};
  if(document.readyState==="complete"){setTimeout(enable,1200);}
  else{window.addEventListener("load",()=>setTimeout(enable,1200));}
})();