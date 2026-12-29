(function(){
  if(window.__DP_SUPER_MESH_UNIFIED)return;window.__DP_SUPER_MESH_UNIFIED=true;
  const ENDPOINTS=["./brain.json","./timeless_invariant.json","./broker_contracts.json","./unified_mesh_status.json","./ui_evolution_manifest.json","./public_proofs_feed.json","./swarm_reactor_status.json"];
  window.__DP_LIVE_STATE=JSON.parse(localStorage.getItem("dp_super_mesh_cache")||"{}");
  let __savedSnap={};try{__savedSnap=JSON.parse(localStorage.getItem("an01_telemetry_snapshot_v2")||"{}");}catch{}
  window.__AN01_NODE_DELTA=Object.assign({base:0,regeneracion:0,raiz:0,sacro:0,plexo:0,corazon:0,garganta:0,ajna:0,corona:0},__savedSnap.nodeDelta||{});
  window.__AN01_SESSION_CRYSTALS=Number(__savedSnap.crystals||0);
  window.__AN01_LIVE_CRYSTALS_RING=[];

  let mainWorker=null;
  const pending=new Map();

  try{
    mainWorker=new Worker("./sovereign-worker.js?v=301");
    mainWorker.onmessage=(e)=>{
      const d=e.data||{};
      if(d.type==="RESULT"&&pending.has(d.id)){
        pending.get(d.id)(d.answer||"");
        pending.delete(d.id);
      }else if(d.type==="CRYSTAL_MINED"&&d.axiom){
        window.__AN01_SESSION_CRYSTALS++;
        const k=String(d.axiom.chakra||"corona").toLowerCase();
        if(window.__AN01_NODE_DELTA[k]!==undefined)window.__AN01_NODE_DELTA[k]++;
        window.__AN01_LIVE_CRYSTALS_RING.unshift(d.axiom);
        if(window.__AN01_LIVE_CRYSTALS_RING.length>12)window.__AN01_LIVE_CRYSTALS_RING.pop();
        window.dispatchEvent(new CustomEvent("an01-crystal-mined",{detail:d.axiom}));
      }else if(d.type==="SUPERQUESTION_EVOLVED"&&d.question){
        window.__AN01_LIVE_SQ=d.question;
        window.__AN01_SQ_BRIDGE=String(d.bridge||"128D");
        window.dispatchEvent(new CustomEvent("an01-sq-evolved",{detail:d}));
      }
    };
  }catch{}

  window.AN01_FAST_QUERY=(q)=>new Promise((res)=>{
    if(!mainWorker){res("");return;}
    const id=Math.random().toString(36).slice(2);
    pending.set(id,res);
    setTimeout(()=>{if(pending.has(id)){pending.delete(id);res("");}},90);
    mainWorker.postMessage({type:"QUERY",id,q});
  });

  window.AN01_SET_SUPERQUESTION=(q)=>{
    window.__AN01_LIVE_SQ=String(q||"").trim();
    window.__AN01_SQ_BRIDGE="SALVAVIDAS_128D";
    if(mainWorker)mainWorker.postMessage({type:"SET_ATTRACTOR",question:window.__AN01_LIVE_SQ});
  };
  window.AN01_MUTATE_SUPERQUESTION=()=>{if(mainWorker)mainWorker.postMessage({type:"MUTATE_SQ"});};

  async function syncAllEndpoints(){
    const ts=Date.now();
    await Promise.all(ENDPOINTS.map(async(ep)=>{
      try{
        const r=await fetch(ep+"?t="+ts,{cache:"no-store"});
        if(r.ok){
          const key=ep.replace("./","").replace(".json","");
          window.__DP_LIVE_STATE[key]=await r.json();
        }
      }catch{}
    }));
    try{localStorage.setItem("dp_super_mesh_cache",JSON.stringify(window.__DP_LIVE_STATE));}catch{}
    const bj=window.__DP_LIVE_STATE.brain;
    if(bj){
      if(window.DOCTOR_BRAIN&&typeof window.DOCTOR_BRAIN.set==="function"){
        try{window.DOCTOR_BRAIN.set(bj);}catch{}
      }
      if(mainWorker&&Array.isArray(bj.axioms)){
        mainWorker.postMessage({type:"INIT",axioms:bj.axioms});
      }
    }
    window.dispatchEvent(new CustomEvent("an01-mesh-sync",{detail:window.__DP_LIVE_STATE}));
  }

  window.AN01_SUPER_MESH={
    getState:()=>window.__DP_LIVE_STATE,
    getFixRoot:()=>(window.__DP_LIVE_STATE.timeless_invariant||{}).invariant_root||"FIX-ACTIVE",
    getGen:()=>window.__AN01_LIVE_GEN||(window.__DP_LIVE_STATE.brain||{}).gen||282302,
    getWallet:()=>(window.__DP_LIVE_STATE.broker_contracts||{}).recipient_wallet||"0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4",
    syncNow:syncAllEndpoints,
    sync:syncAllEndpoints
  };

  syncAllEndpoints();
  setInterval(syncAllEndpoints,15000);
})();

(function(){
  if(window.__AN01_EXACT_IDB_RECONCILE)return;
  window.__AN01_EXACT_IDB_RECONCILE=true;

  // 1. Reconciliar conteo fisico exacto por cada uno de los 9 nodos desde IndexedDB
  function reconcileFromVault(){
    try{
      const req=indexedDB.open("AN01_CRYSTAL_VAULT_128D",1);
      req.onsuccess=(e)=>{
        const db=e.target.result;
        if(!db.objectStoreNames.contains("crystals")){db.close();return;}
        const tx=db.transaction("crystals","readonly");
        const all=tx.objectStore("crystals").getAll();
        all.onsuccess=()=>{
          const items=all.result||[];
          const counts={base:0,regeneracion:0,raiz:0,sacro:0,plexo:0,corazon:0,garganta:0,ajna:0,corona:0};
          for(const it of items){
            const k=String(it.chakra||"corona").toLowerCase();
            if(counts[k]!==undefined)counts[k]++;
          }
          window.__AN01_NODE_DELTA=counts;
          window.__AN01_SESSION_CRYSTALS=items.length;
          window.__AN01_CRYSTAL_COUNT=items.length;
          if(items.length>0){
            const latest=items.reduce((a,b)=>(b.ts||0)>(a.ts||0)?b:a,items[0]);
            window.__AN01_LAST_CRYSTAL_ID=latest.id||"";
          }
          db.close();
        };
        all.onerror=()=>db.close();
      };
    }catch{}
  }

  // 2. Sincronizar al instante cualquier cristal nuevo entre todas las pestanas abiertas
  try{
    const syncBc=new BroadcastChannel("an01_doctorplace_p2p_128d");
    window.addEventListener("an01-crystal-mined",(ev)=>{
      const ax=ev.detail||{};
      try{syncBc.postMessage({type:"CRYSTAL_SYNC",chakra:ax.chakra,id:ax.id,ts:Date.now()});}catch{}
    });
    syncBc.onmessage=(ev)=>{
      const d=ev.data||{};
      if(d.type==="CRYSTAL_SYNC")reconcileFromVault();
    };
  }catch{}

  reconcileFromVault();
  setInterval(reconcileFromVault,2000);
})();

(function(){
  if(window.__AN01_CANONICAL_ELEVATOR)return;
  window.__AN01_CANONICAL_ELEVATOR=true;

  // Extrae los cristales de mayor resonancia (r >= 0.42) de LOCAL + WORLD listos para elevar a NUBE
  window.AN01_GET_CANONICAL_CANDIDATES=function(limit){
    return new Promise((resolve)=>{
      try{
        const req=indexedDB.open("AN01_CRYSTAL_VAULT_128D",1);
        req.onsuccess=(e)=>{
          const db=e.target.result;
          if(!db.objectStoreNames.contains("crystals")){db.close();resolve([]);return;}
          const all=db.transaction("crystals","readonly").objectStore("crystals").getAll();
          all.onsuccess=()=>{
            const top=(all.result||[])
              .filter(c=>Number(c.resonance||0)>=0.42&&c.text)
              .sort((a,b)=>(b.resonance||0)-(a.resonance||0))
              .slice(0,limit||8);
            db.close();
            resolve(top);
          };
          all.onerror=()=>{db.close();resolve([]);};
        };
        req.onerror=()=>resolve([]);
      }catch{resolve([]);}
    });
  };

  // Dispara pulso instantaneo a GitHub Actions (repository_dispatch: an01-instant-pulse) si hay token local
  window.AN01_ELEVATE_TO_CLOUD=async function(optionalToken){
    const tok=optionalToken||localStorage.getItem("an01_gh_dispatch_token")||"";
    if(optionalToken)try{localStorage.setItem("an01_gh_dispatch_token",optionalToken);}catch{}
    const candidates=await window.AN01_GET_CANONICAL_CANDIDATES(8);
    if(!tok)return {ok:false,reason:"NO_LOCAL_TOKEN",candidates_ready:candidates.length,candidates};
    const r=await fetch("https://github.com",{
      method:"POST",
      headers:{
        "Accept":"application/vnd.github+json",
        "Authorization":"Bearer "+tok,
        "Content-Type":"application/json"
      },
      body:JSON.stringify({event_type:"an01-instant-pulse",client_payload:{source:"LOCAL_WORLD_128D",crystals:candidates}})
    });
    return {ok:r.status===204,status:r.status,elevated:candidates.length};
  };
})();