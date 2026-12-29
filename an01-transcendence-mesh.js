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
  if(window.__AN01_WORLD_MAX_P2P)return;
  window.__AN01_WORLD_MAX_P2P=true;

  const PEER_ID="an01_"+Math.random().toString(36).slice(2,10);
  window.__AN01_PEER_ID=PEER_ID;
  const WORLD={
    relaysConnected:0,
    worldPulsesRx:0,
    worldPulsesTx:0,
    worldPeers:new Set([PEER_ID]),
    lastWorldSeal:"INIT_WORLD",
    status:"CONNECTING"
  };
  window.AN01_WORLD_MESH=WORLD;

  // Bus P2P en tiempo real (BroadcastChannel local + WebSocket Echo/Relay abierto sin bloqueo de firma)
  let localBus=null;
  try{
    localBus=new BroadcastChannel("an01_world_global_128d");
    localBus.onmessage=(ev)=>ingestWorldPacket(ev.data);
  }catch{}

  function ingestWorldPacket(raw){
    try{
      const data=(typeof raw==="string")?JSON.parse(raw):raw;
      if(!data||data.ns!=="AN01_DOCTORPLACE_128D"||!data.id||!data.text)return;
      if(data.peer)WORLD.worldPeers.add(String(data.peer).slice(0,16));
      if(data.peer!==PEER_ID)WORLD.worldPulsesRx++;
      WORLD.lastWorldSeal=String(data.id).slice(0,14);
      const b=(window.DOCTOR_BRAIN&&window.DOCTOR_BRAIN.get)?window.DOCTOR_BRAIN.get():null;
      if(b&&Array.isArray(b.axioms)&&!b.axioms.some(x=>x.id===data.id)){
        b.axioms.push({id:data.id,chakra:data.chakra||"corona",modalidad:"ser",text:data.text,source:"world_p2p",ts:Math.floor(Date.now()/1000)});
      }
    }catch{}
  }

  // Conectar 2 canales WebSocket abiertos en paralelo para latido mundial sub-segundo
  const ENDPOINTS=["wss://https://postman-echo.com","wss://echo.websocket.events"];
  const sockets=[];
  ENDPOINTS.forEach((url)=>{
    try{
      const ws=new WebSocket(url);
      ws.onopen=()=>{
        WORLD.relaysConnected++;
        WORLD.status="WORLD_MAX_LIVE";
        ws.send(JSON.stringify({ns:"AN01_DOCTORPLACE_128D",type:"HELLO",peer:PEER_ID,ts:Date.now()}));
      };
      ws.onmessage=(ev)=>ingestWorldPacket(ev.data);
      ws.onclose=()=>{WORLD.relaysConnected=Math.max(0,WORLD.relaysConnected-1);if(WORLD.relaysConnected===0)WORLD.status="LOCAL_IMMORTAL";};
      ws.onerror=()=>{};
      sockets.push(ws);
    }catch{}
  });

  // Transmitir cada cristal 128D minado en tiempo real a toda la malla mundial y pestanas
  window.addEventListener("an01-crystal-mined",(ev)=>{
    const ax=ev.detail;
    if(!ax||!ax.id||!ax.text)return;
    const pkt=JSON.stringify({ns:"AN01_DOCTORPLACE_128D",id:ax.id,chakra:ax.chakra,resonance:ax.resonance,text:ax.text,peer:PEER_ID,ts:Date.now()});
    if(localBus){try{localBus.postMessage(pkt);}catch{}}
    sockets.forEach((ws)=>{
      if(ws.readyState===1){
        try{ws.send(pkt);WORLD.worldPulsesTx++;}catch{}
      }
    });
  });
})();