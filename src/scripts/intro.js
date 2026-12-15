import { v3, suma, resta, esc, largo, unit, mezcla, lerp, limita, rad, grados, eSin, eCub, eOut, eIn, P, OJO, MIRA, LENTE, apunta, puntoMundo, pintaCamara } from './camara3d.js';

window.__intro=true;
const raiz=document.documentElement, sitio=document.getElementById('inicio');
const intro=document.getElementById('intro'), lienzoIntro=document.getElementById('lienzoIntro');
const btnSaltar=document.getElementById('saltar'), pista=document.getElementById('pista');
const detras=[document.getElementById('encabezado'),document.getElementById('contenido')];
pista.textContent=matchMedia('(hover:none)').matches?pista.dataset.toque:pista.dataset.raton;

let vuelta=0;
let camActual=null;
const cursor={x:0,y:0,mov:0,dentro:false};
addEventListener('pointermove',ev=>{cursor.x=ev.clientX;cursor.y=ev.clientY;cursor.mov++;cursor.dentro=true;},{passive:true});
addEventListener('pointerout',ev=>{if(!ev.relatedTarget)cursor.dentro=false;});
addEventListener('pointerup',ev=>{if(ev.pointerType!=='mouse')cursor.dentro=false;});

function revelarSitio(){sitio.classList.remove('lejos');sitio.classList.add('revelado');}
function cerrarIntro(n,fundido){
  if(n!==vuelta)return;
  revelarSitio();camActual=null;intro.classList.remove('listo');
  detras.forEach(x=>x.inert=false);
  try{localStorage.setItem('scd-intro','1');}catch(_){}
  const fin=()=>{if(n===vuelta)raiz.classList.remove('con-intro');};
  if(!fundido){fin();return;}
  intro.classList.add('fundido');setTimeout(fin,850);
}
function abrir(modo,texto){
  const n=++vuelta;
  intro.className='';lienzoIntro.classList.remove('visible');btnSaltar.textContent=texto;
  detras.forEach(x=>x.inert=true);
  raiz.classList.add('con-intro');
  camaraIntro(n,modo);
}
export const entrar=()=>abrir('intro',btnSaltar.dataset.saltar);
export function volverCamara(ev){
  if(ev&&ev.pointerType==='mouse'){cursor.x=ev.clientX;cursor.y=ev.clientY;cursor.dentro=true;}
  scrollTo({top:0,behavior:'instant'});
  abrir('libre',btnSaltar.dataset.volver);
}
btnSaltar.onclick=()=>{const n=++vuelta;cerrarIntro(n,true);};
intro.addEventListener('pointerdown',ev=>{if(ev.target.closest('button'))return;if(camActual)camActual.quiere=true;});
addEventListener('keydown',ev=>{
  if(!camActual)return;
  if(ev.key==='Escape')btnSaltar.click();
  else if((ev.key==='Enter'||ev.key===' ')&&!ev.target.closest('button')){ev.preventDefault();camActual.quiere=true;}
});

const DUR={negro:.35,aparece:.7,busca:Infinity,nota:.55,enfoca:.4,zoom:1.05,iris:.8,cierra:.75,retrocede:1.05};
const SIGUE={negro:'aparece',aparece:'busca',busca:'nota',nota:'enfoca',enfoca:'zoom',zoom:'iris',iris:null,cierra:'retrocede',retrocede:'busca'};
const BARRIDO=3.5;
const QUIETO=1.5;
const ENCUENTRA=1.4;
const PLANO_RATON=5.2;
function barridoInicial(s,yawFin){
  const u=s/BARRIDO, corte=.66;
  const yaw=u<corte?lerp(80,-40,eSin(u/corte)):lerp(-40,yawFin,eSin(limita((u-corte)/(1-corte))));
  return {yaw:rad(yaw),pitch:rad(6+1.5*Math.sin(s*1.4))};
}
const VAIVEN=7;
const vaiven=s=>({yaw:rad(20+60*Math.cos(2*Math.PI*s/VAIVEN)),pitch:rad(6+1.5*Math.sin(s*1.1))});

function camaraIntro(n,modo){
  const ctx=lienzoIntro.getContext('2d');
  const e={ojo:OJO,mira:MIRA,yaw:rad(80),pitch:rad(6),F:1,cx:.5,cy:.5,led:0,pupila:1,brillo:1,grosor:1,relleno:'#000',fondo:true};
  const c={n,modo,e,fase:null,t:0,tBusca:0,quiere:false,inicio:null,metaZoom:null,dist0:1,W:1,H:1,dpr:1,
    movVisto:cursor.mov,quieto:0,conRaton:modo==='libre'&&cursor.dentro,
    avance:0,
    fijo:0,
    listo:false};
  camActual=c;
  const medir=()=>{c.dpr=Math.min(devicePixelRatio||1,2);c.W=intro.clientWidth;c.H=intro.clientHeight;lienzoIntro.width=Math.round(c.W*c.dpr);lienzoIntro.height=Math.round(c.H*c.dpr);e.F=Math.min((c.W<600?.98:.78)*c.W*8.4/5.6,.58*c.H*8.4/3.1);};
  medir();addEventListener('resize',medir);
  const alOjo=apunta(OJO);

  function metaZoom(){
    e.yaw=alOjo.yaw;e.pitch=alOjo.pitch;
    const cy=Math.cos(e.yaw),sy=Math.sin(e.yaw),cp=Math.cos(e.pitch),sp=Math.sin(e.pitch);
    const rot=p=>{const y1=p.y*cp-p.z*sp,z1=p.y*sp+p.z*cp;return v3(p.x*cy+z1*sy,y1,-p.x*sy+z1*cy);};
    const cF=suma(P,rot(v3(0,LENTE.y,LENTE.frente)));
    c.metaZoom={cF,fin:suma(cF,esc(rot(v3(0,0,1)),.09))};c.dist0=largo(resta(OJO,cF));
  }
  function entra(f){
    c.fase=f;c.t=0;
    switch(f){
      case 'aparece':lienzoIntro.classList.add('visible');break;
      case 'busca':{
        c.quiere=false;
        if(c.modo==='libre'){const a=limita((grados(e.yaw)-20)/60,-1,1);c.tBusca=Math.acos(a)*VAIVEN/(2*Math.PI);}else c.tBusca=0;
        break;}
      case 'nota':lienzoIntro.classList.add('visible');c.inicio={yaw:e.yaw,pitch:e.pitch};break;
      case 'zoom':metaZoom();break;
      case 'iris':intro.classList.add('transparente');revelarSitio();break;
      case 'cierra':
        metaZoom();intro.classList.add('transparente');
        lienzoIntro.style.transition='none';lienzoIntro.classList.add('visible');void lienzoIntro.offsetWidth;lienzoIntro.style.transition='';
        sitio.classList.remove('revelado');sitio.classList.add('lejos');break;
      case 'retrocede':intro.classList.remove('transparente');break;
    }
  }
  function aplica(dt){
    const s=c.t, p=limita(s/DUR[c.fase]);
    switch(c.fase){
      case 'negro':case 'aparece':e.yaw=rad(80);e.pitch=rad(6);e.led=0;break;
      case 'busca':{
        c.tBusca+=dt;
        const sigue=c.conRaton&&(c.modo==='libre'?cursor.dentro&&c.quieto<QUIETO:c.t>=BARRIDO);
        c.avance=limita(c.avance+(sigue?dt:-dt)/ENCUENTRA);
        const mz=eSin(c.avance);
        let m=c.modo==='libre'?vaiven(c.tBusca):barridoInicial(c.tBusca,grados(alOjo.yaw));
        if(mz>0){
          const q=apunta(puntoMundo(e,c.W,c.H,cursor.x,cursor.y,PLANO_RATON));
          m={yaw:lerp(m.yaw,limita(q.yaw,rad(-80),rad(100)),mz),pitch:lerp(m.pitch,limita(q.pitch,rad(-25),rad(30)),mz)};
        }
        c.fijo=c.avance>=1?c.fijo+dt:0;
        const k=1-Math.exp(-dt*5);
        e.yaw+=(m.yaw-e.yaw)*k;e.pitch+=(m.pitch-e.pitch)*k;
        e.led=c.avance>=1?1:.3+.7*(.5+.5*Math.sin(c.tBusca*Math.PI*2*.8-1.5));e.pupila=1;e.brillo=1;
        break;}
      case 'nota':{const k=eCub(p);e.yaw=lerp(c.inicio.yaw,alOjo.yaw,k);e.pitch=lerp(c.inicio.pitch,alOjo.pitch,k);e.led=p<.5?.3+.7*(.5+.5*Math.sin(p*20)):1;break;}
      case 'enfoca':e.yaw=alOjo.yaw;e.pitch=alOjo.pitch;e.led=1;e.pupila=1+.9*Math.sin(Math.PI*p);break;
      case 'zoom':case 'iris':case 'cierra':case 'retrocede':{
        const q=c.fase==='zoom'?p:c.fase==='retrocede'?1-p:1;
        e.pupila=1;e.led=1;e.brillo=1-limita((q-.35)/.4);
        e.ojo=mezcla(OJO,c.metaZoom.fin,eIn(q));
        e.mira=mezcla(MIRA,c.metaZoom.cF,eSin(limita(q*1.6)));
        e.grosor=Math.min(3.2,Math.pow(c.dist0/largo(resta(e.ojo,c.metaZoom.cF)),.45));
        break;}
    }
  }
  function avanza(dt){
    c.t+=dt;
    if(cursor.mov!==c.movVisto){c.movVisto=cursor.mov;c.quieto=0;c.conRaton=true;}else c.quieto+=dt;
    const listo=c.fase==='busca'&&(c.modo==='libre'||c.t>=BARRIDO);
    if(listo!==c.listo){c.listo=listo;intro.classList.toggle('listo',listo);}
    if(c.quiere){c.quiere=false;if(listo){aplica(0);entra('nota');}}
    if(c.fase==='busca'&&c.modo!=='libre'&&c.t>=BARRIDO&&(!c.conRaton||Math.min(c.quieto,c.fijo)>=QUIETO)){aplica(0);entra('nota');}
    let dur=DUR[c.fase];
    while(c.t>=dur){
      const sobra=c.t-dur;c.t=dur;aplica(0);
      const sig=SIGUE[c.fase];
      if(!sig)return false;
      entra(sig);c.t=sobra;dur=DUR[c.fase];
    }
    aplica(dt);
    return true;
  }
  function dibuja(){
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,lienzoIntro.width,lienzoIntro.height);ctx.setTransform(c.dpr,0,0,c.dpr,0,0);
    pintaCamara(ctx,c.W,c.H,e);
    if(c.fase==='iris'||c.fase==='cierra'){
      const p=limita(c.t/DUR[c.fase]), k=c.fase==='iris'?p:1-p;
      const o=e.salida||{x:c.W/2,y:c.H/2,r:10}, R=lerp(o.r,Math.hypot(c.W,c.H)*.62,eCub(k)), giro=rad(55)*eOut(k);
      const vs=[...Array(6)].map((_,i)=>({x:o.x+R*Math.cos(giro+i*Math.PI/3),y:o.y+R*Math.sin(giro+i*Math.PI/3)}));
      const hex=()=>{ctx.beginPath();vs.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.closePath();};
      ctx.save();ctx.globalCompositeOperation='destination-out';hex();ctx.fill();ctx.restore();
      ctx.save();ctx.strokeStyle='rgba(238,241,246,.55)';ctx.lineWidth=2;hex();ctx.stroke();
      ctx.strokeStyle='rgba(238,241,246,.3)';ctx.lineWidth=1.5;const L=Math.hypot(c.W,c.H);
      for(let i=0;i<6;i++){const a=vs[i],b=vs[(i+1)%6],d=unit(v3(b.x-a.x,b.y-a.y,0));ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x+d.x*L,b.y+d.y*L);ctx.stroke();}
      ctx.restore();
    }
  }
  const limpia=()=>removeEventListener('resize',medir);

  entra(modo==='libre'?'cierra':'negro');
  let antes=null;
  function cuadro(ahora){
    if(n!==vuelta){limpia();return;}
    const dt=antes==null?0:Math.min(.1,(ahora-antes)/1000);antes=ahora;
    if(!avanza(dt)){cerrarIntro(n,false);limpia();return;}
    dibuja();
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);
}
