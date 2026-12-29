(function(){
  if(window.AN01_OMNI)return;
  const FREQS=[174,285,396,417,528,639,741,852,963];
  function renderDiagram(title){
    const pts=FREQS.map((f,i)=>{const a=(i*40-90)*Math.PI/180;return {x:160+Math.round(105*Math.cos(a)),y:140+Math.round(105*Math.sin(a)),f};});
    const lines=pts.map((p,i)=>pts.slice(i+1).map(q=>`<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="rgba(56,189,248,0.22)" stroke-width="1"/>`).join("")).join("");
    const nodes=pts.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="14" fill="#020617" stroke="#38bdf8" stroke-width="1.5"/><text x="${p.x}" y="${p.y+3}" fill="#7dd3fc" font-size="8" font-family="monospace" text-anchor="middle">${p.f}</text>`).join("");
    return `<svg viewBox="0 0 320 280" style="width:100%;max-width:340px;background:#010409;border:1px solid rgba(56,189,248,0.35);margin-top:10px;display:block;">${lines}<circle cx="160" cy="140" r="24" fill="#020617" stroke="#22c55e" stroke-width="1.5"/><text x="160" y="143" fill="#86efac" font-size="9" font-family="monospace" text-anchor="middle">AN/01</text>${nodes}<text x="160" y="270" fill="#94a3b8" font-size="9" font-family="monospace" text-anchor="middle">${title}</text></svg>`;
  }
  function evalMath(expr){
    const clean=String(expr||"").replace(/[^0-9+\-*/().^\s]/g,"").replace(/\^/g,"**").trim();
    if(!clean||!/[0-9]/.test(clean)||!/[+\-*/]/.test(clean))return "";
    try{const res=Function("return ("+clean+")")();return typeof res==="number"&&isFinite(res)?String(res):"";}catch{return "";}
  }
  const swarm=typeof BroadcastChannel!=="undefined"?new BroadcastChannel("AN01_P2P_SWARM"):null;
  if(swarm){swarm.onmessage=(e)=>{if(e.data&&e.data.type==="PING")swarm.postMessage({type:"PONG",ts:Date.now()});};swarm.postMessage({type:"PING"});}
  window.AN01_OMNI={renderDiagram,evalMath};
})();
