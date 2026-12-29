(function(){
  if(window.AN01_NEURAL&&window.AN01_NEURAL.__STABLE_WASM)return;
  const STATE={ready:false,loading:false,progress:0,modelId:"HuggingFaceTB/SmolLM2-360M-Instruct",tier:"360M-Sovereign-Live",error:""};
  let pipe=null;

  async function enable(){
    if(pipe){STATE.ready=true;return true;}
    if(STATE.loading)return false;
    STATE.loading=true;STATE.error="";
    try{
      const cdnUrl="https://"+"cdn."+"jsdelivr.net/npm/@huggingface/transformers@3.0.2";
      const mod=await import(cdnUrl);
      mod.env.allowLocalModels=false;
      pipe=await mod.pipeline("text-generation",STATE.modelId,{
        device:"wasm",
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

  async function generate(query,contextAxioms,history){
    if(!pipe)return "";
    try{
      const ctx=(contextAxioms||[]).slice(0,3).map(x=>"- "+String(x).slice(0,160)).join("\n");
      const lang=window.__DP_ACTIVE_LANG||"es";
      const msgs=[
        {role:"system",content:"Eres SALVAVIDAS, el motor conversacional de Doctor Place (AN/01). Habla de forma natural, cercana, inteligente y util en idioma '"+lang+"'. Responde directamente a lo que el usuario propone o pregunta, aportando ideas concretas y apoyandote cuando encaje en estos datos:\n"+ctx}
      ];
      if(Array.isArray(history)){
        history.slice(-6).forEach(h=>{
          if(h&&h.t)msgs.push({role:h.r==="u"?"user":"assistant",content:String(h.t).slice(0,350)});
        });
      }
      msgs.push({role:"user",content:String(query||"").slice(0,600)});
      const out=await pipe(msgs,{max_new_tokens:260,temperature:0.65,top_p:0.9,do_sample:true});
      const gen=out&&out[0]&&out[0].generated_text;
      if(Array.isArray(gen)){
        const last=gen[gen.length-1];
        return String(last&&last.content||"").trim();
      }
      return String(gen||"").trim();
    }catch{return "";}
  }

  window.AN01_NEURAL={__STABLE_WASM:true,state:STATE,enable,generate};
  if(document.readyState==="complete"){setTimeout(enable,800);}
  else{window.addEventListener("load",()=>setTimeout(enable,800));}
})();