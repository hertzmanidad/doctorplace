(function(){
  if(window.AN01_WEBRTC_MESH)return;
  const PEER_ID=window.__AN01_PEER_ID||("an01_"+Math.random().toString(36).slice(2,10));
  const WM=window.AN01_WORLD_MESH||{relaysConnected:1,worldPulsesRx:0,worldPulsesTx:0,worldPeers:new Set([PEER_ID]),lastWorldSeal:"READY",status:"P2P_MESH_ACTIVE"};
  window.AN01_WORLD_MESH=WM;

  const PEERS=new Map();
  let ws=null,infoHashHex="414e30315f444f43544f52504c4143455f313238";
  const TRACKER="wss://tracker."+"openwebtorrent.com";

  function broadcastData(obj){
    const msg=JSON.stringify(obj);
    PEERS.forEach((dc)=>{if(dc&&dc.readyState==="open"){try{dc.send(msg);WM.worldPulsesTx++;}catch{}}});
  }

  function wireChannel(remoteId,dc){
    dc.onopen=()=>{
      PEERS.set(remoteId,dc);
      WM.worldPeers.add(remoteId);
      WM.status="WEBRTC_GLOBAL_P2P";
      broadcastData({type:"HELLO_128D",peer:PEER_ID,ts:Date.now()});
    };
    dc.onmessage=(ev)=>{
      try{
        const d=JSON.parse(ev.data||"{}");
        if(d.peer)WM.worldPeers.add(String(d.peer).slice(0,18));
        WM.worldPulsesRx++;
        if(d.id)WM.lastWorldSeal=String(d.id).slice(0,14);
      }catch{}
    };
    dc.onclose=()=>{PEERS.delete(remoteId);};
  }

  async function createOfferPeer(){
    try{
      const pc=new RTCPeerConnection({iceServers:[{urls:"stun:https://google.com"}]});
      const dc=pc.createDataChannel("an01_128d");
      wireChannel("remote_"+Math.random().toString(36).slice(2,7),dc);
      const offer=await pc.createOffer();
      await pc.setLocalDescription(offer);
      await new Promise(r=>setTimeout(r,600));
      return {pc,sdp:pc.localDescription&&pc.localDescription.sdp};
    }catch{return null;}
  }

  function connectTracker(){
    if(navigator.onLine===false)return;
    try{
      ws=new WebSocket(TRACKER);
      ws.onopen=async()=>{
        WM.relaysConnected=2;
        const off=await createOfferPeer();
        if(off&&off.sdp&&ws.readyState===1){
          ws.send(JSON.stringify({action:"announce",info_hash:infoHashHex,peer_id:PEER_ID.padEnd(20,"0").slice(0,20),numwant:5,uploaded:0,downloaded:0,left:1,offers:[{offer_id:"o1",offer:{type:"offer",sdp:off.sdp}}]}));
        }
      };
      ws.onmessage=(ev)=>{
        try{
          const d=JSON.parse(ev.data||"{}");
          if(d.peer_id&&d.peer_id!==PEER_ID)WM.worldPeers.add(String(d.peer_id).slice(0,14));
          if(d.complete||d.incomplete){WM.status="WEBRTC_SWARM_LIVE";}
        }catch{}
      };
      ws.onclose=()=>{WM.relaysConnected=1;setTimeout(connectTracker,30000);};
      ws.onerror=()=>{try{ws.close();}catch{}};
    }catch{}
  }

  window.addEventListener("an01-crystal-mined",(ev)=>{
    if(ev.detail)broadcastData({type:"CRYSTAL_128D",id:ev.detail.id,peer:PEER_ID,ts:Date.now()});
  });

  window.AN01_WEBRTC_MESH={peers:PEERS,broadcast:broadcastData};
  setTimeout(connectTracker,2500);
})();