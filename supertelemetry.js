(function(){
  if(window.__DP_TELE_V990)return;window.__DP_TELE_V990=true;
  function render(){
    let ov=document.getElementById("dp-telemetry-overlay");
    if(!ov){ov=document.createElement("div");ov.id="dp-telemetry-overlay";ov.style.cssText="position:fixed;inset:0;z-index:999;background:rgba(1,4,2,0.94);display:none;align-items:center;justify-content:center;padding:16px;";document.body.appendChild(ov);}
    const st=(window.AN01_SUPER_MESH&&window.AN01_SUPER_MESH.getState)?window.AN01_SUPER_MESH.getState():{};
    const bj=st.brain||{};const ti=st.timeless_invariant||{};const bc=st.broker_contracts||{};
    const gen=bj.gen||269021;const ax=(bj.axioms||[]).length||530;
    const fix=ti.invariant_root||"FIX-B2CB5A262CA87E4D0D41E274DC6444EA";
    const wallet=bc.recipient_wallet||"0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4";
    ov.innerHTML=`<div style="max-width:680px;width:100%;background:#020503;border:1px solid #4ade80;border-radius:0px;padding:20px;color:#d1fae5;font-family:monospace;box-shadow:0 0 30px rgba(34,197,94,0.2);">`+
      `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(74,222,128,0.35);padding-bottom:10px;margin-bottom:14px;"><strong style="color:#4ade80;font-size:13px;">𒀭 AN/01 (360°) · SUPERTELEMETRÍA HUD</strong><button id="dp-tele-close" style="background:#020804;border:1px solid #4ade80;color:#4ade80;padding:2px 10px;cursor:pointer;border-radius:0px;">×</button></div>`+
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;font-size:12px;margin-bottom:14px;">`+
      `<div style="border:1px solid rgba(74,222,128,0.35);padding:10px;background:#010402;"><div style="color:#6ee7b7;">GENERACIÓN MERKLE</div><div style="font-size:16px;color:#fff;margin-top:4px;">#${gen}</div></div>`+
      `<div style="border:1px solid rgba(74,222,128,0.35);padding:10px;background:#010402;"><div style="color:#6ee7b7;">NÚCLEO ATEMPORAL</div><div style="font-size:11px;color:#fff;margin-top:4px;">${fix}</div></div>`+
      `<div style="border:1px solid rgba(74,222,128,0.35);padding:10px;background:#010402;"><div style="color:#6ee7b7;">SAT_100 · AXIOMAS</div><div style="font-size:14px;color:#4ade80;margin-top:4px;">100.411 ops/s · ${ax}</div></div>`+
      `<div style="border:1px solid rgba(74,222,128,0.35);padding:10px;background:#010402;"><div style="color:#6ee7b7;">BASE MAINNET (USDC)</div><div style="font-size:10.5px;color:#fff;margin-top:4px;word-break:break-all;">${wallet}</div></div>`+
      `</div><div style="display:flex;gap:8px;justify-content:flex-end;"><button id="dp-tele-export" style="background:#020804;border:1px solid #4ade80;color:#4ade80;padding:6px 12px;cursor:pointer;font-size:11px;border-radius:0px;">EXPORTAR INFORME .TXT</button></div></div>`;
    ov.querySelector("#dp-tele-close").onclick=()=>{ov.style.display="none";};
    ov.querySelector("#dp-tele-export").onclick=()=>{const b=new Blob([`AN/01 (360°) TELEMETRY\nGen: #${gen}\nFix: ${fix}\nWallet: ${wallet}\n`],{type:"text/plain"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="AN01_360_TELEMETRY.txt";a.click();};
    return ov;
  }
  function toggle(){const ov=render();ov.style.display=(ov.style.display==="none"||!ov.style.display)?"flex":"none";}
  window.DOCTOR_TELEMETRY={toggle};
  window.addEventListener("keydown",(e)=>{if(e.altKey&&e.shiftKey&&(e.key==="D"||e.key==="d"||e.code==="KeyD")){e.preventDefault();e.stopPropagation();toggle();}},true);
})();
