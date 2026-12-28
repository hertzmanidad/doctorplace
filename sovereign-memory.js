(function(){
  if(window.AN01_MEMORY)return;
  const DB="AN01_Sovereign_Mind",ST="episodes";
  function openDB(){return new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST,{keyPath:"id",autoIncrement:true});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
  async function save(role,text,meta){try{const db=await openDB();const tx=db.transaction(ST,"readwrite");tx.objectStore(ST).add({ts:Date.now(),role,text:String(text||"").slice(0,2000),meta:meta||{}});return true;}catch{return false;}}
  async function recall(query,limit){try{const db=await openDB();return await new Promise((res)=>{const req=db.transaction(ST,"readonly").objectStore(ST).getAll();req.onsuccess=()=>{const all=req.result||new Array();const ws=String(query||"").toLowerCase().split(/\s+/).filter(w=>w.length>=4);const hits=ws.length?all.filter(x=>ws.some(w=>x.text.toLowerCase().includes(w))):all;res((hits.length?hits:all).slice(-(limit||6)));};req.onerror=()=>res(new Array());});}catch{return new Array();}}
  async function stats(){const all=await recall("",9999);return {episodes:all.length,since:all.length?new Date(all[0].ts).toLocaleDateString():"hoy"};}
  window.AN01_MEMORY={save,recall,stats};
})();