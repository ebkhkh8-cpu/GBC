// Пропы и транспорт: 8 точек, все попарно связаны = жёсткое тело с вращением.
const PROPS={crate:{s:[1,1,1],c:[.6,.42,.2],hp:60},barrel:{s:[.7,1.1,.7],c:[.75,.1,.08],hp:30,boom:4},block:{s:[2,.5,1],c:[.5,.5,.55],hp:999}};
class Prop{constructor(type,pos){const d=PROPS[type];Object.assign(this,{type,hp:d.hp,frozen:false,d});this.pts=[];
 for(let i=0;i<8;i++)this.pts.push(new Pt(V.add(pos,[((i&1)-.5)*d.s[0],((i>>1&1)-.5)*d.s[1]+d.s[1]/2,((i>>2&1)-.5)*d.s[2]]),.04));
 this.links=[];for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)this.links.push([a,b,V.len(V.sub(this.pts[a].p,this.pts[b].p))])}
 center(){const c=[0,0,0];for(const a of this.pts)for(let i=0;i<3;i++)c[i]+=a.p[i]/8;return c}
 get radius(){return Math.min(...this.d.s)*.6+Math.max(...this.d.s)*.15}
 update(dt){if(this.frozen){for(const a of this.pts)a.o=[...a.p];return}integrate(this.pts,dt);for(let n=0;n<6;n++){solve(this.pts,this.links);for(const a of this.pts)collide(a)}}
 draw(){const k=this.pts.map(a=>a.p),c=this.frozen?[.4,.7,1]:this.d.c;R.hexa(k,c);}
}
