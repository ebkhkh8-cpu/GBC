// Пропы и транспорт: 8 точек, все попарно связаны = жёсткое тело с вращением.
const PROPS={crate:{s:[1,1,1],c:[.6,.42,.2],hp:60},barrel:{s:[.7,1.1,.7],c:[.75,.1,.08],hp:30,boom:4},block:{s:[2,.5,1],c:[.5,.5,.55],hp:999},car:{s:[2,.8,3.8],c:[.1,.35,.7],hp:250,boom:5}};
class Prop{constructor(type,pos){const d=PROPS[type];Object.assign(this,{type,hp:d.hp,frozen:false,d});this.pts=[];
 for(let i=0;i<8;i++)this.pts.push(new Pt(V.add(pos,[((i&1)-.5)*d.s[0],((i>>1&1)-.5)*d.s[1]+d.s[1]/2,((i>>2&1)-.5)*d.s[2]]),.04));
 this.links=[];for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)this.links.push([a,b,V.len(V.sub(this.pts[a].p,this.pts[b].p))])}
 center(){const c=[0,0,0];for(const a of this.pts)for(let i=0;i<3;i++)c[i]+=a.p[i]/8;return c}
 get radius(){return Math.min(...this.d.s)*.6+Math.max(...this.d.s)*.15}
 update(dt){if(this.frozen){for(const a of this.pts)a.o=[...a.p];return}integrate(this.pts,dt);for(let n=0;n<6;n++){solve(this.pts,this.links);for(const a of this.pts)collide(a)}}
 draw(){const k=this.pts.map(a=>a.p),c=this.frozen?[.4,.7,1]:this.d.c;R.hexa(k,c);
  if(this.type==='car'){for(const i of[0,1,4,5])R.box(...k[i],.35,.6,.6,[.05,.05,.05]);const m=(i,j,t)=>V.add(k[i],V.mul(V.sub(k[j],k[i]),t)),cab=[];
   for(let i=0;i<8;i++){const x=i&1,y=i>>1&1,z=i>>2&1,top=V.add(m(2,6,z?.72:.3),V.mul(V.sub(k[3],k[2]),x?.92:.08)),up=V.sub(k[2],k[0]);cab.push(V.add(top,V.mul(up,y*.85)))}R.hexa(cab,[.3,.5,.65])}}
}
