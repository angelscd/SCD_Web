const rad = d => d * Math.PI / 180;
export function crestas(id){
  let semilla=11;const azar=()=>(semilla=(semilla*16807)%2147483647)/2147483647;
  const paths=[];
  for(let k=0;k<16;k++){
    const rx=5+k*5.3, ry=7+k*7.1, cx=100+Math.sin(k*.7)*1.5, cy=122+k*.8;
    const abre=k<3?0:Math.min(38,(k-2)*3.5), a0=90+abre, a1=450-abre;
    let tramos=[[a0,a1]];
    const nh=k<3?0:1+Math.floor(azar()*2);
    for(let i=0;i<nh;i++){const c=a0+(a1-a0)*(.15+azar()*.7),c1=c+5+azar()*8;tramos=tramos.flatMap(([s,e])=>c>s&&c1<e?[[s,c],[c1,e]]:[[s,e]]);}
    for(const [s,e] of tramos){
      if(e-s<6)continue;
      let d='';for(let a=s;a<=e+.01;a+=4){const r=rad(a);d+=(d?'L':'M')+(cx+rx*Math.cos(r)).toFixed(1)+' '+(cy+ry*Math.sin(r)).toFixed(1);}
      paths.push(`<path d="${d}" pathLength="1" style="--i:${k}"/>`);
    }
  }
  return `<svg viewBox="0 0 200 260"><defs><clipPath id="${id}"><ellipse cx="100" cy="128" rx="76" ry="112"/></clipPath></defs><g clip-path="url(#${id})">${paths.join('')}</g></svg>`;
}
