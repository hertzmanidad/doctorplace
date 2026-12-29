(function(){
  if(window.AN01_ARCHITECT&&window.AN01_ARCHITECT.__UNIFIED)return;
  const ERRORS=[];
  window.addEventListener("error",(e)=>{ERRORS.push({ts:Date.now(),msg:String(e.message||"err"),src:String(e.filename||"").split("/").pop()});if(ERRORS.length>20)ERRORS.shift();});
  window.addEventListener("unhandledrejection",(e)=>{ERRORS.push({ts:Date.now(),msg:String(e.reason||"promise"),src:"async"});if(ERRORS.length>20)ERRORS.shift();});

  function audit(){
    const nodes={
      attach:!!document.getElementById("dp-plus-btn"),
      i18n:!!(window.AN01_MULTILINGUAL||window.__DP_GET_LANG),
      voice:!!window.DOCTOR_VOICE,
      telemetry:!!window.DOCTOR_TELEMETRY,
      memory:!!window.AN01_MEMORY,
      omni:!!window.AN01_OMNI,
      workbench:!!window.AN01_WORKBENCH,
      ux:!!window.__DP_UX_PRO_V220,
      salvavidas:!!(window.__DP_SALVAVIDAS_UNIFIED||window.SALVAVIDAS_ENGINE)
    };
    const active=Object.values(nodes).filter(Boolean).length;
    return {
      architect:"GRAN ARQUITECTO AN/01",
      integrity:ERRORS.length===0?"100%":"DEGRADED",
      active_nodes:active+"/9",
      genesis_invariant:"AN01-GENESIS-LOCKED",
      errors:ERRORS.slice(),
      nodes
    };
  }

  window.AN01_ARCHITECT={__UNIFIED:true,audit,errors:()=>ERRORS.slice()};
})();