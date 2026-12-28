(function(){
  if(window.__DP_UX_PRO_V220)return;window.__DP_UX_PRO_V220=true;
  function exportChat(){
    const msgs=Array.from(document.querySelectorAll(".dp-user-msg,.dp-open-msg"));
    if(!msgs.length){alert("No hay mensajes en esta sesi\u00f3n para exportar.");return;}
    const lines=["# Sesi\u00f3n AN/01 (360\u00b0) - "+new Date().toLocaleString(),""];
    msgs.forEach(m=>{const isU=m.classList.contains("dp-user-msg");const clone=m.cloneNode(true);clone.querySelectorAll("button").forEach(b=>b.remove());lines.push((isU?"**T\u00fa:** ":"**AN/01:** ")+clone.textContent.trim(),"");});
    const bl=new Blob([lines.join("\n")],{type:"text/markdown;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(bl);a.download="sesion_an01_"+Date.now()+".md";a.click();
  }
  function mountExportBtn(){return;
    const cb=Array.from(document.querySelectorAll("button")).find(b=>/^(cerrar|limpiar|close|clear|fermer|chiudi|fechar|tancar)$/i.test((b.textContent||"").trim()));
    if(!cb||!cb.parentElement||document.getElementById("dp-export-btn"))return;
    const cs=getComputedStyle(cb),eb=document.createElement("button");eb.id="dp-export-btn";eb.type="button";eb.title="Descargar sesi\u00f3n limpia (.md)";
    eb.innerHTML=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
    eb.style.cssText=`height:${cb.offsetHeight||30}px;padding:0 10px;display:inline-flex;align-items:center;justify-content:center;background:${cs.backgroundColor};border:${cs.border};color:${cs.color};cursor:pointer;`;
    eb.onclick=(e)=>{e.stopPropagation();exportChat();};
    const lw=document.getElementById("dp-lang-hud-wrap");cb.parentElement.insertBefore(eb,lw||cb);
  }
  function enhanceBubbles(){
    document.querySelectorAll(".dp-open-msg").forEach(b=>{
      if(b.dataset.uxDone)return;b.dataset.uxDone="1";b.style.position="relative";
      const sb=document.createElement("button");sb.type="button";sb.title="Escuchar este bloque";
      sb.style.cssText="position:absolute;top:6px;right:6px;background:rgba(2,6,12,0.85);border:1px solid rgba(56,189,248,0.35);color:#7dd3fc;padding:2px 6px;font-size:10px;cursor:pointer;opacity:0.65;";
      sb.textContent="";sb.remove();sb.onmouseenter=()=>sb.style.opacity="1";sb.onmouseleave=()=>sb.style.opacity="0.65";
      sb.onclick=(e)=>{e.stopPropagation();const cl=b.cloneNode(true);cl.querySelectorAll("button,pre,svg").forEach(x=>x.remove());const tx=cl.textContent.trim();if(tx&&"speechSynthesis" in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(tx);u.lang=window.__DP_ACTIVE_LANG||"es-ES";u.pitch=0.72;u.rate=0.95;speechSynthesis.speak(u);}};
      b.appendChild(sb);
    });
    document.querySelectorAll(".dp-user-msg").forEach(u=>{
      if(u.dataset.uxEdit)return;u.dataset.uxEdit="1";u.title="Clic para editar y reenviar desde aqu\u00ed";u.style.cursor="pointer";
      u.onclick=()=>{const inp=document.querySelector("textarea,input[type=text],input:not([type])");if(!inp)return;const pr=inp.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,d=Object.getOwnPropertyDescriptor(pr,"value");if(d&&d.set)d.set.call(inp,u.textContent.trim());else inp.value=u.textContent.trim();inp.dispatchEvent(new Event("input",{bubbles:true}));inp.focus();let row=u.parentElement;while(row){const nxt=row.nextElementSibling;row.remove();row=nxt;}};
    });
  }
  document.addEventListener("input",(e)=>{const el=e.target;if(el&&(el.tagName==="TEXTAREA"||el.tagName==="INPUT")){el.style.boxShadow="0 0 12px rgba(56,189,248,0.28)";clearTimeout(el.__pt);el.__pt=setTimeout(()=>{el.style.boxShadow="none";},450);}},true);
  setInterval(()=>{mountExportBtn();enhanceBubbles();},350);
  window.AN01_EXPORT_CHAT=exportChat;
})();