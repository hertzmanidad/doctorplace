(function(){
  if(window.__DP_TELE_9NODES_V2100)return;window.__DP_TELE_9NODES_V2100=true;
  let toroidRaf=null;
  const NODES_9=[
    {n:"1",hz:"174 Hz",hex:"#800000",cname:"Granate / Rojo Oscuro",center:"Frecuencia Base (Estrella Tierra)",tag:"[Estar/Aquí]",fn:"Calma, conexión con la tierra y alivio del dolor."},
    {n:"2",hz:"285 Hz",hex:"#FF4500",cname:"Rojo Naranja",center:"Regeneración",tag:"[Estar/Equilibrio]",fn:"Renovación de campos de energía y reordenamiento."},
    {n:"3 (Ut)",hz:"396 Hz",hex:"#FF0000",cname:"Rojo Puro",center:"Chakra Raíz (Muladhara)",tag:"[Estar/Paz]",fn:"Liberación de la culpa y el miedo."},
    {n:"4 (Re)",hz:"417 Hz",hex:"#FFA500",cname:"Naranja",center:"Chakra Sacro (Svadhisthana)",tag:"[Estar/Movimiento]",fn:"Deshacer situaciones y simplificar el cambio."},
    {n:"5 (Mi)",hz:"528 Hz",hex:"#FFFF00",cname:"Amarillo",center:"Chakra Plexo Solar (Manipura)",tag:"[Ser/Vida]",fn:"Transformación y milagros (reparación)."},
    {n:"6 (Fa)",hz:"639 Hz",hex:"#008000",cname:"Verde",center:"Chakra Corazón (Anahata)",tag:"[Ser/Unión]",fn:"Armonizar las relaciones y el equilibrio interior."},
    {n:"7 (Sol)",hz:"741 Hz",hex:"#00BFFF",cname:"Azul Cielo",center:"Chakra Garganta (Vishuddha)",tag:"[Ser/Verdad]",fn:"Vivir más sano e impulsar cambios en el estilo de vida."},
    {n:"8 (La)",hz:"852 Hz",hex:"#4B0082",cname:"Índigo",center:"Chakra Tercer Ojo (Ajna)",tag:"[Ser/Luz]",fn:"Retorno al orden mental y espiritual."},
    {n:"9 (Si)",hz:"963 Hz",hex:"#EE82EE",cname:"Violeta",center:"Chakra Corona (Sahasrara)",tag:"[Ser/Estar]",fn:"Unidad y conexión superior."}
  ];
  function startToroid3D(cv){
    if(!cv)return;if(toroidRaf)cancelAnimationFrame(toroidRaf);
    const ctx=cv.getContext("2d");let ang=0;
    function frame(){
      const ov=document.getElementById("dp-telemetry-overlay");
      if(!ov||ov.style.display==="none")return;
      const w=cv.width,h=cv.height,cx=w/2,cy=h/2;ctx.clearRect(0,0,w,h);
      ctx.strokeStyle="rgba(0,128,0,0.45)";ctx.beginPath();ctx.ellipse(cx,cy,92,42,0,0,Math.PI*2);ctx.stroke();
      const R=46,r=18;ang+=0.018;
      for(let i=0;i<36;i++){
        const u=(i/36)*Math.PI*2+ang;
        ctx.beginPath();
        for(let j=0;j<=28;j++){
          const v=(j/28)*Math.PI*2;
          const x=(R+r*Math.cos(v))*Math.cos(u);
          const y=(R+r*Math.cos(v))*Math.sin(u)*0.50+r*Math.sin(v)*0.82;
          const z=(R+r*Math.cos(v))*Math.sin(u);
          const sc=220/(220+z);const px=cx+x*sc,py=cy+y*sc;
          if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
        }
        ctx.strokeStyle=NODES_9[i%NODES_9.length].hex+"CC";ctx.lineWidth=1.1;ctx.stroke();
      }
      toroidRaf=requestAnimationFrame(frame);
    }
    frame();
  }
  window.DOCTOR_TELEMETRY={toggle};
  window.addEventListener('keydown',(e)=>{if(e.altKey&&e.shiftKey&&(e.key==='D'||e.key==='d'||e.code==='KeyD')){e.preventDefault();e.stopPropagation();toggle();}},true);
})();
