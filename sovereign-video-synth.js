(function(){
  if(window.AN01_VIDEO_SYNTH)return;
  async function renderMotionVideo(promptText,containerId){
    const box=document.getElementById(containerId);
    if(!box)return;
    const canvas=document.createElement("canvas");
    canvas.width=768;canvas.height=512;
    const ctx=canvas.getContext("2d");
    const imgUrl="https://image."+"pollinations.ai/prompt/"+encodeURIComponent(promptText)+"?width=768&height=512&nologo=true&seed="+(Date.now()%99999);
    const img=new Image();img.crossOrigin="anonymous";
    await new Promise((res)=>{img.onload=res;img.onerror=res;img.src=imgUrl;});

    const stream=canvas.captureStream(30);
    const chunks=[];
    const rec=new MediaRecorder(stream,{mimeType:MediaRecorder.isTypeSupported("video/webm;codecs=vp9")?"video/webm;codecs=vp9":"video/webm"});
    rec.ondataavailable=(e)=>{if(e.data&&e.data.size>0)chunks.push(e.data);};
    rec.onstop=()=>{
      const blob=new Blob(chunks,{type:"video/webm"});
      const url=URL.createObjectURL(blob);
      box.innerHTML='<video src="'+url+'" controls autoplay loop muted style="width:100%;max-width:440px;border:1px solid #22c55e;display:block"></video><div style="margin-top:6px;display:flex;justify-content:space-between;align-items:center"><span style="font-size:11px;color:#86efac">Video HD sintetizado (4s · 30 FPS)</span><a href="'+url+'" download="an01_salvavidas_video.webm" style="font-size:11px;color:#020604;background:#22c55e;padding:3px 8px;text-decoration:none;font-weight:bold">Descargar .WEBM</a></div>';
    };

    rec.start();
    const start=performance.now(),dur=4000;
    function frame(now){
      const t=Math.min(1,(now-start)/dur);
      ctx.fillStyle="#020604";ctx.fillRect(0,0,768,512);
      if(img.complete&&img.naturalWidth>0){
        const z=1+t*0.14;
        const w=768*z,h=512*z;
        ctx.drawImage(img,-(w-768)/2,-(h-512)/2,w,h);
      }
      for(let i=0;i<18;i++){
        const px=(768*((i*53+t*140)%100))/100;
        const py=512*(0.5+0.35*Math.sin(t*6.28+i));
        ctx.fillStyle="rgba(34,197,94,0.45)";
        ctx.beginPath();ctx.arc(px,py,2.5,0,6.28);ctx.fill();
      }
      if(t<1)requestAnimationFrame(frame);
      else rec.stop();
    }
    requestAnimationFrame(frame);
  }
  window.AN01_VIDEO_SYNTH={renderMotionVideo};
})();