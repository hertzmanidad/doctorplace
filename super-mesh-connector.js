(function(){
  if(window.__AN01_MESH_CORE_V1)return;
  window.__AN01_MESH_CORE_V1=true;
  const PEER_ID="an01_"+Math.random().toString(36).slice(2,10);
  window.__AN01_PEER_ID=PEER_ID;
  window.__DP_LIVE_STATE=JSON.parse(localStorage.getItem("dp_super_mesh_cache")||"{}");
  const WORLD=window.AN01_WORLD_MESH||{relaysConnected:1,worldPulsesRx:0,worldPulsesTx:0,worldPeers:new Set([PEER_ID]),lastWorldSeal:"READY",status:"P2P_MESH_ACTIVE"};
  window.AN01_WORLD_MESH=WORLD;
  let p2pBus=null;
  try{
    p2pBus=new BroadcastChannel("an01_doctorplace_p2p_128d");
    p2pBus.onmessage=(ev)=>{
      const d=ev.data||{};
      if(d.peer)WORLD.worldPeers.add(String(d.peer).slice(0,16));
      if(d.peer&&d.peer!==PEER_ID)WORLD.worldPulsesRx++;
      if(d.id)WORLD.lastWorldSeal=String(d.id).slice(0,14);
    };
  }catch{}
  let worker=null;const pending=new Map();
  try{
    worker=new Worker("./sovereign-worker.js?v=clean1");
    worker.onmessage=(e)=>{
      const d=e.data||{};
      if(d.type==="RESULT"&&pending.has(d.id)){pending.get(d.id)(d.answer||"");pending.delete(d.id);}
      else if(d.type==="CRYSTAL_MINED"&&d.axiom){
        window.__AN01_CRYSTAL_COUNT=(window.__AN01_CRYSTAL_COUNT||0)+1;
        if(p2pBus){try{p2pBus.postMessage({type:"CRYSTAL_SYNC",id:d.axiom.id,chakra:d.axiom.chakra,peer:PEER_ID,ts:Date.now()});WORLD.worldPulsesTx++;}catch{}}
        window.dispatchEvent(new CustomEvent("an01-crystal-mined",{detail:d.axiom}));
      }else if(d.type==="SUPERQUESTION_EVOLVED"&&d.question){
        window.__AN01_LIVE_SQ=d.question;window.__AN01_SQ_BRIDGE=String(d.bridge||"128D");
      }
    };
  }catch{}
  window.AN01_FAST_QUERY=(q)=>new Promise((res)=>{if(!worker){res("");return;}const id=Math.random().toString(36).slice(2);pending.set(id,res);setTimeout(()=>{if(pending.has(id)){pending.delete(id);res("");}},90);worker.postMessage({type:"QUERY",id,q});});
  window.AN01_SET_SUPERQUESTION=(q)=>{window.__AN01_LIVE_SQ=String(q||"").trim();window.__AN01_SQ_BRIDGE="SALVAVIDAS_128D";if(worker)worker.postMessage({type:"SET_ATTRACTOR",question:window.__AN01_LIVE_SQ});};
  window.AN01_MUTATE_SUPERQUESTION=()=>{if(worker)worker.postMessage({type:"MUTATE_SQ"});};
  function reconcileVault(){try{const req=indexedDB.open("AN01_CRYSTAL_VAULT_128D",1);req.onsuccess=(e)=>{const db=e.target.result;if(!db.objectStoreNames.contains("crystals")){db.close();return;}const cnt=db.transaction("crystals","readonly").objectStore("crystals").count();cnt.onsuccess=()=>{window.__AN01_CRYSTAL_COUNT=cnt.result||0;db.close();};cnt.onerror=()=>db.close();};}catch{}}
  const ENDPOINTS=["./brain.json","./public_proofs_feed.json","./timeless_invariant.json","./broker_contracts.json","./swarm_reactor_status.json"];
  async function syncAllEndpoints(){
    const ts=Date.now();
    await Promise.all(ENDPOINTS.map(async(ep)=>{try{const r=await fetch(ep+"?t="+ts,{cache:"no-store"});if(r.ok)window.__DP_LIVE_STATE[ep.replace("./","").replace(".json","")]=await r.json();}catch{}}));
    try{localStorage.setItem("dp_super_mesh_cache",JSON.stringify(window.__DP_LIVE_STATE));}catch{}
    const bj=window.__DP_LIVE_STATE.brain;
    if(bj){if(window.DOCTOR_BRAIN&&typeof window.DOCTOR_BRAIN.set==="function"){try{window.DOCTOR_BRAIN.set(bj);}catch{}}if(worker&&Array.isArray(bj.axioms))worker.postMessage({type:"INIT",axioms:bj.axioms});}
    reconcileVault();
  }
  window.AN01_SUPER_MESH={getState:()=>window.__DP_LIVE_STATE,getFixRoot:()=>(window.__DP_LIVE_STATE.timeless_invariant||{}).invariant_root||"FIX-ACTIVE",getGen:()=>window.__AN01_LIVE_GEN||(window.__DP_LIVE_STATE.brain||{}).gen||286962,getWallet:()=>(window.__DP_LIVE_STATE.broker_contracts||{}).recipient_wallet||"0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4",syncNow:syncAllEndpoints,sync:syncAllEndpoints};
  syncAllEndpoints();setInterval(syncAllEndpoints,15000);
})();