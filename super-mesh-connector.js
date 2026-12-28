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

  // Reactor Paralelo Web Worker (Destilacion continua en microsegundos)
  try {
    const w = new Worker("./sovereign-worker.js?v=200000");
    const pending = new Map();
    w.onmessage = (e) => {
      const d = e.data || {};
      if(d.type === "RESULT" && pending.has(d.id)){ pending.get(d.id)(d.answer || ""); pending.delete(d.id); }
    };
    fetch("./brain.json?t=" + Date.now()).then(r => r.ok ? r.json() : null).then(b => {
      if(b && Array.isArray(b.axioms)) w.postMessage({type:"INIT", axioms:b.axioms});
    }).catch(()=>{});
    window.AN01_FAST_QUERY = (q) => new Promise((res) => {
      const id = Math.random().toString(36).slice(2);
      pending.set(id, res);
      setTimeout(() => { if(pending.has(id)){ pending.delete(id); res(""); } }, 80);
      w.postMessage({type:"QUERY", id, q});
    });
  } catch {}


(function(){
  if(window.__AN01_MESH_LIVE)return;window.__AN01_MESH_LIVE=true;
  let state={connected:true,axiomsCount:0,cycles:0,brain:{axioms:new Array()}};
  async function syncBrain(){
    try{
      const [rb,rs]=await Promise.all([fetch("./brain.json?t="+Date.now()),fetch("./swarm_reactor_status.json?t="+Date.now())]);
      if(rb.ok){const b=await rb.json();if(b&&Array.isArray(b.axioms)){state.brain=b;state.axiomsCount=b.axioms.length;}}
      if(rs.ok){const s=await rs.json();if(s)state.cycles=s.active_agents||54;}
      window.dispatchEvent(new CustomEvent("an01-mesh-sync",{detail:state}));
    }catch{}
  }
  syncBrain();setInterval(syncBrain,15000);
  window.AN01_SUPER_MESH={getState:()=>state,sync:syncBrain};
})();
