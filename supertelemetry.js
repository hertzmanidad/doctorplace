(function(){
  if(window.__DP_TELEMETRY_V5)return;window.__DP_TELEMETRY_V5=true;
  const WALLET="0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4";
  const USDC_BASE="0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
  let rafId=null;
  async function fetchBaseBalances(){
    try{
      const pad=WALLET.toLowerCase().replace("0x","").padStart(64,"0");
      const r=await fetch("https://base.org",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify([{jsonrpc:"2.0",id:1,method:"eth_call",params:[{to:USDC_BASE,data:"0x70a08231"+pad},"latest"]},{jsonrpc:"2.0",id:2,method:"eth_getBalance",params:[WALLET,"latest"]}])});
      const res=await r.json();
      return {usdc:(Number(BigInt((res[0]&&res[0].result)||"0x0"))/1e6).toFixed(4),eth:(Number(BigInt((res[1]&&res[1].result)||"0x0"))/1e18).toFixed(6)};
    }catch{return {usdc:"0.0000",eth:"0.000000"};}
  }
  function startLiveGlobe(cv,gen,peersCount){
    if(!cv)return;const ctx=cv.getContext("2d");
    const nodes=[{name:"AN/01 (EU)",lat:41.6,lon:0.6,c:"#38bdf8",h:1},{name:"BASE USDC",lat:37.7,lon:-122.4,c:"#34d399"},{name:"MCP REGISTRY",lat:40.7,lon:-74.0,c:"#a78bfa"},{name:"IPFS MESH",lat:35.6,lon:139.7,c:"#fbbf24"},{name:"WEBSUB A2A",lat:51.5,lon:-0.1,c:"#f472b6"}];
    const proj=(lat,lon,rot,cx,cy,R)=>{const p=lat*Math.PI/180,l=lon*Math.PI/180+rot;return{x:cx+R*Math.cos(p)*Math.sin(l),y:cy-R*Math.sin(p),z:Math.cos(p)*Math.cos(l)};};
    function frame(ms){
      if(!document.body.contains(cv)){rafId=null;return;}
      const w=cv.width=cv.offsetWidth||560,h=cv.height=cv.offsetHeight||220;ctx.clearRect(0,0,w,h);
      const t=ms*0.001,rot=t*0.38,cx=w*0.5,cy=h*0.53,R=Math.min(w*0.33,h*0.41);
      ctx.strokeStyle="rgba(56,189,248,0.18)";ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy,R,0,Math.PI*2);ctx.stroke();
      for(let m=0;m<8;m++){const a=(m/8)*Math.PI+rot;ctx.beginPath();for(let s=0;s<=32;s++){const p=(s/32)*Math.PI-Math.PI/2,px=cx+R*Math.cos(p)*Math.sin(a),py=cy-R*Math.sin(p);s===0?ctx.moveTo(px,py):ctx.lineTo(px,py);}ctx.stroke();}
      const pts=nodes.map(n=>({...n,...proj(n.lat,n.lon,rot,cx,cy,R)})),o=pts[0];
      pts.slice(1).forEach((d,i)=>{const u=(t*0.7+i*0.24)%1,mx=(o.x+d.x)*0.5,my=(o.y+d.y)*0.5-22;ctx.strokeStyle="rgba(167,139,250,0.3)";ctx.beginPath();ctx.moveTo(o.x,o.y);ctx.quadraticCurveTo(mx,my,d.x,d.y);ctx.stroke();const bx=(1-u)*(1-u)*o.x+2*(1-u)*u*mx+u*u*d.x,by=(1-u)*(1-u)*o.y+2*(1-u)*u*my+u*u*d.y;ctx.fillStyle=d.c;ctx.beginPath();ctx.arc(bx,by,3,0,Math.PI*2);ctx.fill();});
      pts.forEach(p=>{ctx.globalAlpha=p.z>=0?1:0.3;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.h?4.5:3.2,0,Math.PI*2);ctx.fill();if(p.z>=0){ctx.font="10px monospace";ctx.fillStyle="#e2e8f0";ctx.fillText(p.name,p.x+6,p.y+3);}ctx.globalAlpha=1;});
      ctx.font="10.5px monospace";ctx.fillStyle="#38bdf8";ctx.fillText("RADAR PLANETARIO EN VIVO · GEN #"+gen+" · PARES: "+peersCount+" · SAT_100",10,16);
      rafId=requestAnimationFrame(frame);
    }
    if(rafId)cancelAnimationFrame(rafId);rafId=requestAnimationFrame(frame);
  }
