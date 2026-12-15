const v3=(x,y,z)=>({x,y,z});
const suma=(a,b)=>v3(a.x+b.x,a.y+b.y,a.z+b.z);
const resta=(a,b)=>v3(a.x-b.x,a.y-b.y,a.z-b.z);
const esc=(a,s)=>v3(a.x*s,a.y*s,a.z*s);
const punto=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const cruz=(a,b)=>v3(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
const largo=a=>Math.hypot(a.x,a.y,a.z);
const unit=a=>esc(a,1/largo(a));
const mezcla=(a,b,t)=>v3(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);
const centro=ps=>esc(ps.reduce(suma,v3(0,0,0)),1/ps.length);
const lerp=(a,b,t)=>a+(b-a)*t;
const limita=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const rad=d=>d*Math.PI/180, grados=r=>r*180/Math.PI;
const eSin=t=>-(Math.cos(Math.PI*t)-1)/2;
const eCub=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const eOut=t=>1-Math.pow(1-t,3);
const eIn=t=>t*t*t;

const LINEA='#eef1f6', REC='#ff3d4f';

const P=v3(.1,-.15,1.9);
const OJO=v3(-.25,1.3,9.6);
const MIRA=v3(-.45,.02,1.3);
const LENTE={y:.6,atras:1.74,frente:1.88,r:.29,vidrio:.21};
const CARAS=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[0,3,7,4],[1,2,6,5]];
const caja=(x0,x1,y0,y1,z0,z1)=>({vs:[v3(x0,y0,z0),v3(x1,y0,z0),v3(x1,y1,z0),v3(x0,y1,z0),v3(x0,y0,z1),v3(x1,y0,z1),v3(x1,y1,z1),v3(x0,y1,z1)],caras:CARAS});
function prisma(pol,h0,h1,eje){
  const m=eje==='z'?(u,v,h)=>v3(u,v,h):eje==='y'?(u,v,h)=>v3(u,h,v):(u,v,h)=>v3(h,v,u);
  const n=pol.length, vs=[...pol.map(([u,v])=>m(u,v,h0)),...pol.map(([u,v])=>m(u,v,h1))];
  const caras=[[...Array(n).keys()],[...Array(n).keys()].map(i=>n+i)];
  for(let i=0;i<n;i++){const j=(i+1)%n;caras.push([i,j,n+j,n+i]);}
  return {vs,caras};
}
const SEC_CUERPO=[[-.5,1],[-.5,.3],[-.42,.2],[.42,.2],[.5,.3],[.5,1]];
const SEC_TAPAS=[[-.52,1],[-.52,.28],[-.44,.17],[.44,.17],[.52,.28],[.52,1]];
const CUERPO=prisma(SEC_CUERPO,-1.4,1.6,'z');
const TAPA_TRASERA=prisma(SEC_TAPAS,-1.52,-1.4,'z');
const TAPA_FRONTAL=prisma(SEC_TAPAS,1.6,1.74,'z');
const SOL={atras:-1.72,frente:2.32,frenteAbajo:1.78,abajo:.72,arriba:1.06,x:.63,xAbajo:.565,grueso:.04};
const PARASOL=(()=>{
  const {atras:A,frente:FT,frenteAbajo:FB,abajo:yb,arriba:yt,x:xo,xAbajo:xob,grueso:g}=SOL;
  const xt=xo+(xo-xob)/(1-yb)*(yt-1), xi=xo-g, xib=xob-g;
  const placa=prisma([[-xo,1],[-xi,1],[xi,1],[xo,1],[xt,yt],[-xt,yt]],A,FT,'z');
  const faldon=s=>({vs:[v3(s*xib,yb,A),v3(s*xob,yb,A),v3(s*xo,1,A),v3(s*xi,1,A),v3(s*xib,yb,FB),v3(s*xob,yb,FB),v3(s*xo,1,FT),v3(s*xi,1,FT)],caras:CARAS});
  return [placa,faldon(1),faldon(-1)];
})();
const SOPORTE=caja(-.16,.16,.15,.2,-.55,.35);
const ROTULA=.15;
const PLACA=caja(-3.05,-2.2,-2.6,-.8,0,.14);
const BRAZO=(()=>{
  const ini=v3(-2.62,-1.7,.14), a=unit(resta(P,ini)), s1=unit(cruz(a,v3(0,1,0))), s2=cruz(s1,a);
  const rect=(c,h1,h2)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>suma(c,suma(esc(s1,i*h1),esc(s2,j*h2))));
  return {vs:[...rect(ini,.13,.16),...rect(P,.1,.1)],caras:CARAS};
})();

function envolvente(pts){
  const p=pts.slice().sort((a,b)=>a.x-b.x||a.y-b.y);
  const cr=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x);
  const lo=[],hi=[];
  for(const q of p){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0)lo.pop();lo.push(q);}
  for(let i=p.length-1;i>=0;i--){const q=p[i];while(hi.length>=2&&cr(hi[hi.length-2],hi[hi.length-1],q)<=0)hi.pop();hi.push(q);}
  hi.pop();lo.pop();return lo.concat(hi);
}
function normal(pts){let x=0,y=0,z=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];x+=(a.y-b.y)*(a.z+b.z);y+=(a.z-b.z)*(a.x+b.x);z+=(a.x-b.x)*(a.y+b.y);}return unit(v3(x,y,z));}

function costuras(piezas){
  const caras=piezas.map(p=>{const c=centro(p.vs);return p.caras.map(idx=>{
    const pts=idx.map(k=>p.vs[k]), w=normal(pts);let n=w;if(punto(n,resta(centro(pts),c))<0)n=esc(n,-1);
    return {idx,pts,n,d:punto(n,pts[0]),giro:punto(w,n)>0?1:-1};});});
  const sobre=(q,G)=>Math.abs(punto(G.n,q)-G.d)<1e-6&&G.pts.every((a,i)=>{const b=G.pts[(i+1)%G.pts.length];return G.giro*punto(cruz(resta(b,a),resta(q,a)),G.n)>-1e-6;});
  return piezas.map((p,i)=>{
    const fuera=new Set();
    caras[i].forEach((F,fi)=>F.idx.forEach((ka,k)=>{
      const kb=F.idx[(k+1)%F.idx.length], a=p.vs[ka], b=p.vs[kb];
      const llana=caras.some((cs,j)=>cs.some((G,gi)=>(j!==i||gi!==fi)&&largo(resta(G.n,F.n))<1e-6&&Math.abs(G.d-F.d)<1e-6&&sobre(a,G)&&sobre(b,G)));
      if(llana)fuera.add(Math.min(ka,kb)+'-'+Math.max(ka,kb));
    }));
    return fuera;
  });
}
const COSTURAS_SOL=costuras(PARASOL);

function separa(A,B,ojo){
  const EPS=1e-3;
  for(const pl of A.planos)if(B.vs.every(v=>punto(pl.n,v)-pl.d>=-EPS))return punto(pl.n,ojo)-pl.d>0?-1:1;
  for(const pl of B.planos)if(A.vs.every(v=>punto(pl.n,v)-pl.d>=-EPS))return punto(pl.n,ojo)-pl.d>0?1:-1;
  return 0;
}
function ordena(objs,ojo){
  const n=objs.length, despues=objs.map(()=>[]), grado=new Array(n).fill(0);
  const tocan=(a,b)=>!a.caja||!b.caja||!(a.caja[2]<b.caja[0]||b.caja[2]<a.caja[0]||a.caja[3]<b.caja[1]||b.caja[3]<a.caja[1]);
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
    if(!tocan(objs[i],objs[j]))continue;
    const s=separa(objs[i],objs[j],ojo);
    if(s<0){despues[i].push(j);grado[j]++;}else if(s>0){despues[j].push(i);grado[i]++;}
  }
  const hecho=new Array(n).fill(false), orden=[];
  while(orden.length<n){
    let k=-1;
    for(let i=0;i<n;i++)if(!hecho[i]&&grado[i]===0&&(k<0||objs[i].z>objs[k].z))k=i;
    if(k<0)for(let i=0;i<n;i++)if(!hecho[i]&&(k<0||objs[i].z>objs[k].z))k=i;
    hecho[k]=true;orden.push(objs[k]);
    for(const j of despues[k])grado[j]--;
  }
  return orden;
}

function apunta(Q){
  const D=resta(Q,P), h=Math.hypot(D.x,D.z);
  const s=Math.sqrt(Math.max(1e-4,D.y*D.y+h*h-LENTE.y*LENTE.y));
  return {yaw:Math.atan2(D.x,D.z), pitch:Math.atan2(h,D.y)-Math.atan2(s,LENTE.y)};
}
function puntoMundo(e,W,H,px,py,zPlano=6.5){
  const f=unit(resta(e.mira,e.ojo)), r=unit(cruz(f,v3(0,1,0))), u=cruz(r,f);
  const dir=suma(f,suma(esc(r,(px-W*e.cx)/e.F),esc(u,-(py-H*e.cy)/e.F)));
  return suma(e.ojo,esc(dir,(zPlano-e.ojo.z)/dir.z));
}

function pintaCamara(ctx,W,H,e){
  const ojo=e.ojo, f=unit(resta(e.mira,ojo)), r=unit(cruz(f,v3(0,1,0))), u=cruz(r,f);
  const F=e.F, cx=W*e.cx, cy=H*e.cy, CERCA=.03;
  const proy=p=>{const d=resta(p,ojo), z=punto(d,f); return {x:cx+F*punto(d,r)/z, y:cy-F*punto(d,u)/z, z};};
  const cyw=Math.cos(e.yaw), syw=Math.sin(e.yaw), cp=Math.cos(e.pitch), sp=Math.sin(e.pitch);
  const rot=p=>{const y1=p.y*cp-p.z*sp, z1=p.y*sp+p.z*cp; return v3(p.x*cyw+z1*syw, y1, -p.x*syw+z1*cyw);};
  const M=p=>suma(P,rot(p)), I=p=>p;
  const lw=e.grosor*Math.max(2.2,Math.min(5.5,Math.min(W,H)/170));

  if(e.fondo){ctx.fillStyle=e.relleno;ctx.fillRect(0,0,W,H);}
  ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=lw;ctx.strokeStyle=LINEA;

  const traza=pp=>{ctx.beginPath();pp.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.closePath();};
  const poli=pp=>{traza(pp);ctx.fillStyle=e.relleno;ctx.fill();ctx.stroke();};
  const poliSin=(pp,idx,fuera)=>{
    traza(pp);ctx.fillStyle=e.relleno;ctx.fill();ctx.beginPath();
    pp.forEach((q,k)=>{const k2=(k+1)%pp.length;if(fuera.has(Math.min(idx[k],idx[k2])+'-'+Math.max(idx[k],idx[k2])))return;ctx.moveTo(q.x,q.y);ctx.lineTo(pp[k2].x,pp[k2].y);});
    ctx.stroke();};
  const circulo=(x,y,rr,relleno,trazo)=>{ctx.beginPath();ctx.arc(x,y,Math.max(rr,.1),0,Math.PI*2);if(relleno){ctx.fillStyle=relleno;ctx.fill();}if(trazo)ctx.stroke();};
  const led=(q,rr)=>{if(e.led<=0)return;ctx.save();ctx.globalAlpha=e.led;ctx.shadowColor=REC;ctx.shadowBlur=rr*2;circulo(q.x,q.y,rr,REC,false);ctx.restore();};

  function solido(s,T,deco,costura){
    const vs=s.vs.map(T), c=centro(vs);
    const caras=s.caras.map((idx,i)=>{const pts=idx.map(k=>vs[k]);let n=normal(pts);if(punto(n,resta(centro(pts),c))<0)n=esc(n,-1);return {pts,n,d:punto(n,pts[0]),i};});
    return {vs,planos:caras,pinta:()=>{
      for(const cara of caras){
        const lado=punto(cara.n,ojo)-cara.d;
        if(lado<=1e-4)continue;
        const pp=cara.pts.map(proy);
        if(pp.some(q=>q.z<CERCA))continue;
        if(costura)poliSin(pp,s.caras[cara.i],costura);else poli(pp);
        if(deco&&deco[cara.i])deco[cara.i](lado/largo(resta(ojo,centro(cara.pts))));
      }
    }};
  }
  const decoLado=sx=>cos=>{
    const x=.5*sx;
    if(cos>.05){
      const y1=.68, y0=.36; let zA=-1.12, zB=-.22;
      let O=proy(M(v3(x,y1,zA))), A=proy(M(v3(x,y1,zB)));
      if(A.x<O.x){[zA,zB]=[zB,zA];O=proy(M(v3(x,y1,zA)));A=proy(M(v3(x,y1,zB)));}
      const B=proy(M(v3(x,y0,zA)));
      ctx.save();ctx.globalAlpha=limita((cos-.05)/.15);
      ctx.transform((A.x-O.x)/100,(A.y-O.y)/100,(B.x-O.x)/40,(B.y-O.y)/40,O.x,O.y);
      ctx.fillStyle=LINEA;ctx.font='800 34px "Segoe UI",system-ui,sans-serif';ctx.textBaseline='middle';
      ctx.fillText('SCD',4,21,92);
      ctx.restore();
    }
    const L=proy(M(v3(x*1.004,.38,1.36)));led(L,F*.04/L.z);
  };
  const decoFrente={1:()=>{const L=proy(M(v3(.43,.86,1.74)));led(L,F*.03/L.z);}};
  const decoPlaca={1:()=>{for(const y of [-1.02,-2.38]){const S=proy(v3(-2.625,y,.14)),rr=F*.085/S.z;circulo(S.x,S.y,rr,e.relleno,true);circulo(S.x,S.y,rr*.34,LINEA,false);}}};

  const placa=solido(PLACA,I,decoPlaca), brazo=solido(BRAZO,I);
  const rotula={pinta:()=>{const J=proy(P);if(J.z<CERCA)return;const R=F*ROTULA/J.z;circulo(J.x,J.y,R,e.relleno,true);circulo(J.x,J.y,R*.36,LINEA,false);}};
  const camara=[solido(SOPORTE,M),solido(CUERPO,M,{2:decoLado(-1),6:decoLado(1)}),solido(TAPA_TRASERA,M),solido(TAPA_FRONTAL,M,decoFrente),
    ...PARASOL.map((pieza,i)=>solido(pieza,M,null,COSTURAS_SOL[i]))];

  {
    const eje=rot(v3(0,0,1)), ex=rot(v3(1,0,0)), ey=rot(v3(0,1,0));
    const cA=M(v3(0,LENTE.y,LENTE.atras)), cF=M(v3(0,LENTE.y,LENTE.frente));
    const anilloW=(rr,z,nn=40)=>{const o=[];for(let k=0;k<nn;k++){const a=k/nn*Math.PI*2;o.push(M(v3(rr*Math.cos(a),LENTE.y+rr*Math.sin(a),z)));}return o;};
    const atrasW=anilloW(LENTE.r,LENTE.atras), frenteW=anilloW(LENTE.r,LENTE.frente);
    const planos=[{n:eje,d:punto(eje,cF)},{n:esc(eje,-1),d:-punto(eje,cA)},...[ex,esc(ex,-1),ey,esc(ey,-1)].map(n=>({n,d:punto(n,cA)+LENTE.r}))];
    camara.push({vs:[...atrasW,...frenteW],planos,pinta:()=>{
      const atras=atrasW.map(proy), frente=frenteW.map(proy);
      if(frente.some(q=>q.z<CERCA))return;
      if(!atras.some(q=>q.z<CERCA))poli(envolvente(atras.concat(frente)));
      if(punto(eje,resta(ojo,cF))<=0)return;
      poli(frente);
      const anillo=(rr,z)=>anilloW(rr,z,48).map(proy);
      const vidrio=anillo(LENTE.vidrio,LENTE.frente);
      traza(vidrio);ctx.stroke();
      ctx.save();traza(vidrio);ctx.clip();
      ctx.lineWidth=lw*.6;ctx.strokeStyle='rgba(238,241,246,.42)';
      for(const [rr,z] of [[.165,1.82],[.12,1.75],[.085,1.68]]){traza(anillo(rr,z));ctx.stroke();}
      const pc=proy(M(v3(0,LENTE.y,1.6))), pr=F*.05*e.pupila/pc.z;
      ctx.lineWidth=lw*.7;ctx.strokeStyle=LINEA;circulo(pc.x,pc.y,pr,'#000',true);
      if(e.brillo>0){const b=proy(M(v3(-.03,LENTE.y+.035,1.62)));ctx.globalAlpha=e.brillo;circulo(b.x,b.y,F*.014/b.z,LINEA,false);ctx.globalAlpha=1;}
      ctx.restore();
      e.salida={x:pc.x,y:pc.y,r:pr};
    }});
  }

  for(const o of camara){
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,zs=0,detras=false;
    for(const v of o.vs){const q=proy(v);if(q.z<CERCA)detras=true;x0=Math.min(x0,q.x);y0=Math.min(y0,q.y);x1=Math.max(x1,q.x);y1=Math.max(y1,q.y);zs+=q.z;}
    o.z=zs/o.vs.length;o.caja=detras?null:[x0,y0,x1,y1];
  }
  const deArriba=punto(rot(v3(0,1,0)),resta(ojo,P))>ROTULA, sosten=[brazo,rotula], cuerpo=ordena(camara,ojo);
  [placa,...(deArriba?[...sosten,...cuerpo]:[...cuerpo,...sosten])].forEach(o=>o.pinta());
}

export { v3, suma, resta, esc, largo, unit, mezcla, lerp, limita, rad, grados, eSin, eCub, eOut, eIn, P, OJO, MIRA, LENTE, apunta, puntoMundo, pintaCamara };
