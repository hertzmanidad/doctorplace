(function(){
  if(window.__DP_SUPER_MESH_V900)return;window.__DP_SUPER_MESH_V900=true;
  const ENDPOINTS=["./brain.json","./timeless_invariant.json","./broker_contracts.json","./unified_mesh_status.json","./ui_evolution_manifest.json"];
  window.__DP_LIVE_STATE=JSON.parse(localStorage.getItem("dp_super_mesh_cache")||"{}");

  async function syncAllEndpoints(){
    const ts=Date.now();
    for(const ep of ENDPOINTS){
      try{
        const r=await fetch(`${ep}?t=${ts}`,{cache:"no-store"});
        if(r.ok){
          const key=ep.replace("./","").replace(".json","");
          window.__DP_LIVE_STATE[key]=await r.json();
        }
      }catch{}
    }
    try{localStorage.setItem("dp_super_mesh_cache",JSON.stringify(window.__DP_LIVE_STATE));}catch{}
    const bj=window.__DP_LIVE_STATE.brain;
    if(bj&&window.DOCTOR_BRAIN&&typeof window.DOCTOR_BRAIN.set==="function"){
      try{window.DOCTOR_BRAIN.set(bj);}catch{}
    }
  }

  // Exponer puente unificado para chat, voz y telemetria
  window.AN01_SUPER_MESH={
    getState:()=>window.__DP_LIVE_STATE,
    getFixRoot:()=>(window.__DP_LIVE_STATE.timeless_invariant||{}).invariant_root||"FIX-ACTIVE",
    getGen:()=>(window.__DP_LIVE_STATE.brain||{}).gen||0,
    getWallet:()=>(window.__DP_LIVE_STATE.broker_contracts||{}).recipient_wallet||"0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4",
    syncNow:syncAllEndpoints
  };

  syncAllEndpoints();
  setInterval(syncAllEndpoints,15000);
})();
