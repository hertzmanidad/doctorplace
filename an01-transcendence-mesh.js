(function(){
  if(window.AN01_TRANSCENDENCE_MESH)return;
  const CH_NAME="an01_doctorplace_p2p_128d";
  const peerId="node_"+Math.random().toString(36).slice(2,8);
  const peers=new Map([[peerId,Date.now()]]);
  let bc=null;
  try{
    bc=new BroadcastChannel(CH_NAME);
    bc.onmessage=(ev)=>{
      const d=ev.data||{};
      if(d.peer)peers.set(d.peer,Date.now());
      if(d.type==="PING"&&bc)bc.postMessage({type:"PONG",peer:peerId});
    };
    bc.postMessage({type:"PING",peer:peerId});
    setInterval(()=>{if(bc)bc.postMessage({type:"PING",peer:peerId});},8000);
  }catch{}

  async function publishAnonymousPhase128(phaseVec){
    if(!phaseVec||phaseVec.length!==128)return null;
    const buf=await crypto.subtle.digest("SHA-256",new Float64Array(phaseVec).buffer);
    const seal=Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
    if(bc)bc.postMessage({type:"PHASE_PULSE",peer:peerId,seal:seal.slice(0,16),ts:Date.now()});
    return seal;
  }

  function getSwarmStatus(){
    const now=Date.now();
    for(const [k,t] of peers.entries()){if(k!==peerId&&now-t>25000)peers.delete(k);}
    return {peerId,activeNodes:peers.size,protocol:"AN01-ZeroTrace-P2P-128D"};
  }

  window.AN01_TRANSCENDENCE_MESH={publishAnonymousPhase128,getSwarmStatus};
})();

(function(){
  if(window.__AN01_WORLD_TELEMETRY_LIVE)return;
  window.__AN01_WORLD_TELEMETRY_LIVE=true;

  const WORLD={
    relaysConnected:0,
    worldPulsesRx:0,
    worldPulsesTx:0,
    worldPeers:new Set(["local"]),
    lastWorldSeal:"SYNCING_WORLD...",
    status:"CONNECTING"
  };
  window.AN01_WORLD_MESH=WORLD;

  const RELAYS=["wss://relay.damus.io","wss://nos.lol"];
  const sockets=[];
  const SUB_ID="an01_world_128d_"+Math.random().toString(36).slice(2,8);

  function ingestWorldCrystal(payload){
    if(!payload||!payload.text||!payload.id)return;
    if(payload.peer)WORLD.worldPeers.add(String(payload.peer).slice(0,14));
    WORLD.worldPulsesRx++;
    WORLD.lastWorldSeal=String(payload.id).slice(0,14);
    // Alimentar directamente el cerebro vivo de SALVAVIDAS y el IndexedDB local
    try{
      const b=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get)?window.DOCTOR_BRAIN.get():null;
      if(b&&Array.isArray(b.axioms)&&!b.axioms.some(x=>x.id===payload.id)){
        b.axioms.push({id:payload.id,chakra:payload.chakra||"corona",modalidad:"ser",text:payload.text,source:"world_p2p",ts:Math.floor(Date.now()/1000)});
      }
      const req=indexedDB.open("AN01_CRYSTAL_VAULT_128D",1);
      req.onsuccess=(e)=>{
        const db=e.target.result;
        if(db.objectStoreNames.contains("crystals")){
          const tx=db.transaction("crystals","readwrite");
          tx.objectStore("crystals").put({id:payload.id,chakra:payload.chakra||"corona",resonance:payload.resonance||0.5,text:payload.text,ts:Date.now(),origin:"WORLD"});
        }
        db.close();
      };
    }catch{}
  }

  RELAYS.forEach((url)=>{
    try{
      const ws=new WebSocket(url);
      ws.onopen=()=>{
        WORLD.relaysConnected++;
        WORLD.status="WORLD_LIVE_P2P";
        // Suscribirse al canal global publico de cristales AN01_128D (kind 20000 efimero)
        ws.send(JSON.stringify(["REQ",SUB_ID,{kinds:[20000],"#t":["AN01_DOCTORPLACE_128D"],limit:10}]));
      };
      ws.onmessage=(ev)=>{
        try{
          const msg=JSON.parse(ev.data);
          if(Array.isArray(msg)&&msg[0]==="EVENT"&&msg[2]&&msg[2].content){
            const data=JSON.parse(msg[2].content);
            ingestWorldCrystal(data);
          }
        }catch{}
      };
      ws.onclose=()=>{WORLD.relaysConnected=Math.max(0,WORLD.relaysConnected-1);if(WORLD.relaysConnected===0)WORLD.status="LOCAL_IMMORTAL";};
      ws.onerror=()=>{};
      sockets.push(ws);
    }catch{}
  });

  // Transmitir cada nuevo cristal local al mundo en tiempo real (auto-alimentacion global)
  window.addEventListener("an01-crystal-mined",(ev)=>{
    const ax=ev.detail;
    if(!ax||!ax.id||!ax.text)return;
    const packet=JSON.stringify({id:ax.id,chakra:ax.chakra,resonance:ax.resonance,text:ax.text,peer:window.__AN01_PEER_ID||"node_an01",ts:Date.now()});
    // Evento efimero publico descentralizado para nodos AN01
    const pubkey="0000000000000000000000000000000000000000000000000000000000000001";
    const created_at=Math.floor(Date.now()/1000);
    const tags=[["t","AN01_DOCTORPLACE_128D"]];
    sockets.forEach((ws)=>{
      if(ws.readyState===1){
        try{
          ws.send(JSON.stringify(["EVENT",{pubkey,created_at,kind:20000,tags,content:packet,id:ax.id.padEnd(64,"0").slice(0,64),sig:"0".repeat(128)}]));
          WORLD.worldPulsesTx++;
        }catch{}
      }
    });
  });
})();