(function(){
  if(window.AN01_WORKBENCH)return;
  let content="",title="Mesa de Trabajo AN/01";
  function render(){
    let p=document.getElementById("dp-wb-panel");
    if(!p){
      p=document.createElement("div");p.id="dp-wb-panel";
      p.style.cssText="position:fixed;top:54px;right:16px;bottom:86px;width:min(440px,92vw);z-index:80;background:rgba(2,6,12,0.96);border:1px solid #38bdf8;display:flex;flex-direction:column;font-family:monospace;";
      document.body.appendChild(p);
    }
    p.style.display="flex";
    p.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border-bottom:1px solid rgba(56,189,248,0.35);color:#7dd3fc;font-size:12px;"><span>${title}</span><div style="display:flex;gap:6px;"><button id="dp-wb-cp" style="background:#000;border:1px solid #38bdf8;color:#7dd3fc;padding:2px 8px;cursor:pointer;font-size:11px;">Copiar</button><button id="dp-wb-dl" style="background:#000;border:1px solid #22c55e;color:#86efac;padding:2px 8px;cursor:pointer;font-size:11px;">Guardar</button><button id="dp-wb-cl" style="background:#000;border:1px solid #f87171;color:#fca5a5;padding:2px 8px;cursor:pointer;font-size:11px;">X</button></div></div><textarea id="dp-wb-ed" style="flex:1;background:transparent;border:none;color:#e0f2fe;padding:12px;font-family:monospace;font-size:12.5px;line-height:1.6;resize:none;outline:none;"></textarea>`;
    const ed=p.querySelector("#dp-wb-ed");ed.value=content;ed.oninput=()=>{content=ed.value;};
    p.querySelector("#dp-wb-cp").onclick=()=>navigator.clipboard.writeText(content);
    p.querySelector("#dp-wb-dl").onclick=()=>{const b=new Blob([content],{type:"text/plain;charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="mesa_trabajo_an01.md";a.click();};
    p.querySelector("#dp-wb-cl").onclick=()=>{p.style.display="none";};
  }
  function setDoc(newTitle,newText){if(newTitle)title=newTitle;content=newText;render();}
  function appendDoc(line){content=(content?content+"\n\n":"")+line;render();}
  window.AN01_WORKBENCH={setDoc,appendDoc,get:()=>content,open:render};
})();