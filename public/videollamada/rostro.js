/* Rostro animado de Joule (gratis, corre en el celular, sin servidor de video).
   La quijada y la barba se abren con la voz; parpadea y respira solo. */
(function(){
const BOCA={x:270,y:351,ancho:36};               // centro de la boca en joule-cara.jpg (520x720)
const QUIJADA={x0:95,x1:445,y0:351,y1:590};       // zona que baja al hablar (barba)
const OJOS=[{x:215,y:219},{x:328,y:224}];
const MAX_ABRE=13;                                // px máximos que baja la quijada
const cv=document.getElementById('cJoule'), g=cv.getContext('2d');
const img=new Image(); img.src='joule-cara.jpg';
const boca=new Image(); boca.src='joule-boca.png';
const SUBE=40, ALTO=900;   // lienzo más alto: la cara queda arriba y los subtítulos no tapan la boca
let W=520,H=ALTO, tira=null, parpado=[], listo=false;
let fuente=null, buf=null, abre=0, objetivo=0, hablaFalso=false, tFalso=0, energia=0;
let sigParpadeo=performance.now()+2500, parpadeo=0;

img.onload=()=>{
  cv.width=W; cv.height=H;
  // prepara la tira de la quijada con bordes difuminados
  const w=QUIJADA.x1-QUIJADA.x0, h=QUIJADA.y1-QUIJADA.y0;
  tira=document.createElement('canvas'); tira.width=w; tira.height=h;
  const t=tira.getContext('2d'); t.drawImage(img,QUIJADA.x0,QUIJADA.y0,w,h,0,0,w,h);
  t.globalCompositeOperation='destination-in';
  const gx=t.createLinearGradient(0,0,w,0); gx.addColorStop(0,'rgba(0,0,0,0)'); gx.addColorStop(.22,'#000'); gx.addColorStop(.78,'#000'); gx.addColorStop(1,'rgba(0,0,0,0)');
  t.fillStyle=gx; t.fillRect(0,0,w,h);
  const gy=t.createLinearGradient(0,0,0,h); gy.addColorStop(0,'#000'); gy.addColorStop(.7,'#000'); gy.addColorStop(1,'rgba(0,0,0,0)');
  t.fillStyle=gy; t.fillRect(0,0,w,h);
  // color de los párpados (piel justo arriba de cada ojo)
  const tmp=document.createElement('canvas'); tmp.width=W; tmp.height=H; const tc=tmp.getContext('2d'); tc.drawImage(img,0,0);
  parpado=OJOS.map(o=>{ const d=tc.getImageData(o.x-6,o.y-13,12,4).data; let r=0,gg=0,b=0,n=d.length/4; for(let i=0;i<d.length;i+=4){r+=d[i];gg+=d[i+1];b+=d[i+2];} return `rgb(${r/n|0},${gg/n|0},${b/n|0})`; });
  listo=true; requestAnimationFrame(dibujar);
};

function dibujar(t){
  // apertura de boca según la voz
  if(fuente){ fuente.getByteFrequencyData(buf); let s=0,n=0; for(let i=3;i<Math.min(buf.length,70);i++){s+=buf[i];n++;} energia=s/n/255; objetivo=Math.max(0,Math.min(.95,(energia-.1)*2.4)); }
  else if(hablaFalso){ tFalso+=.016; objetivo=Math.max(0,Math.sin(tFalso*11)*.5+Math.sin(tFalso*4.3)*.35+.15); }
  else objetivo=0;
  if(window.__f!=null) objetivo=window.__f;
  abre+= (objetivo-abre)*(objetivo>abre?.55:.3);
  const d=abre*MAX_ABRE, ahora=t||performance.now();
  // movimiento de cabeza: respiración + un poco más cuando habla
  const mov=.35+abre*.6;
  const rot=Math.sin(ahora/1700)*.006*mov + Math.sin(ahora/530)*.004*abre;
  const dy=Math.sin(ahora/2100)*3 - abre*2, dx=Math.sin(ahora/2900)*2;
  g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,W,H);
  g.translate(W/2+dx,380+dy); g.rotate(rot); g.scale(1.02,1.02); g.translate(-W/2,-380);
  g.fillStyle='#14100d'; g.fillRect(-20,600,W+40,H); g.translate(0,-SUBE); g.drawImage(img,0,0);
  const fondo=g.createLinearGradient(0,640,0,725); fondo.addColorStop(0,'rgba(20,16,13,0)'); fondo.addColorStop(1,'#14100d'); g.fillStyle=fondo; g.fillRect(-20,640,W+40,90);
  if(d>.4){
    // interior real de la boca (dientes y lengua tomados del video de Joule)
    if(boca.complete&&boca.naturalWidth){ const bw=BOCA.ancho*2.35; g.drawImage(boca,BOCA.x-bw/2,BOCA.y-3,bw,d+7); }
    // la quijada baja por columnas: más en el centro de la boca, nada en los lados; abajo queda fija
    const col=4, alto=QUIJADA.y1-QUIJADA.y0;
    for(let x=QUIJADA.x0;x<QUIJADA.x1;x+=col){
      const u=(x+col/2-BOCA.x)/((QUIJADA.x1-QUIJADA.x0)/2); const h=Math.max(0,Math.cos(Math.min(1,Math.abs(u))*Math.PI/2))**1.4;
      const off=d*h; if(off<.3) continue;
      g.drawImage(img,x,QUIJADA.y0,col,alto,x,QUIJADA.y0+off,col,alto-off);
    }
  }
  // parpadeo
  if(ahora>sigParpadeo){ parpadeo=1; sigParpadeo=ahora+2600+Math.random()*3200; }
  if(parpadeo>0){ const f=Math.sin(Math.PI*(1-parpadeo)); OJOS.forEach((o,i)=>{ g.fillStyle=parpado[i]; g.beginPath(); g.ellipse(o.x,o.y-6+f*5,17,f*8+.1,0,0,Math.PI*2); g.fill(); }); parpadeo-=.12; }
  requestAnimationFrame(dibujar);
}

window.Rostro={
  conAudio(an){ fuente=an; an.fftSize=512; an.smoothingTimeConstant=.35; buf=new Uint8Array(an.frequencyBinCount); hablaFalso=false; },
  simular(on){ hablaFalso=on; fuente=null; },
  callar(){ fuente=null; hablaFalso=false; },
  forzar(v){ window.__f=v; }
};
})();
