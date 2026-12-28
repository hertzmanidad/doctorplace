(function(){
  if(window.AN01_MEMORY)return;
  const DB="AN01_Sovereign_Mind",ST="episodes";
  function openDB(){return new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST,{keyPath:"id",autoIncrement:true});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
  async function save(role,text,meta){try{const db=await openDB();const tx=db.transaction(ST,"readwrite");tx.objectStore(ST).add({ts:Date.now(),role,text:String(text||"").slice(0,2000),meta:meta||{}});return true;}catch{return false;}}
  window.AN01_MEMORY={save,recall,stats};
})();
