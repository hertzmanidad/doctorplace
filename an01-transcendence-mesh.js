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
