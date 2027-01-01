// Кровь, декали, гильзы, трассеры. Всё в пулах фиксированного размера.
class Pool{constructor(n){this.a=Array.from({length:n},()=>({life:0}));this.i=0}
 get(){const o=this.a[this.i];this.i=(this.i+1)%this.a.length;return o}clear(){this.a.forEach(o=>o.life=0)}}
const FX={gore:2,drops:new Pool(600),decals:new Pool(900),
drop(p,v){Object.assign(this.drops.get(),{p:[...p],v,life:2,w:.004+Math.random()*.005,c:[.26+Math.random()*.24,0,.008]})},casings:new Pool(60),tracers:new Pool(60),puffs:new Pool(200),skids:new Pool(360),bits:new Pool(20),
skid(p){Object.assign(this.skids.get(),{p,life:20})},debris(p,v,c){Object.assign(this.bits.get(),{p,v,c,life:12})},
clear(){for(const k of['drops','decals','casings','tracers','puffs','skids','bits'])this[k].clear()},
blood(p,dir,n){n=Math.round(n*[0,.5,1,2][this.gore]);for(let i=0;i<n;i++){const r=()=>(Math.random()-.5)*4;this.drop(p,[dir[0]*3+r(),dir[1]*3+r()+1.5,dir[2]*3+r()])}},
decal(p,n,s,c){return Object.assign(this.decals.get(),{p:V.add(p,V.mul(n,.006+Math.random()*.008)),n,s,c:c||[.2+Math.random()*.1,0,0],a:Math.random()*6.3,life:45})},
puff(p,v,c,life,s){Object.assign(this.puffs.get(),{p:[...p],v,c,life,max:life,s})},
casing(p,v){Object.assign(this.casings.get(),{p:[...p],v,life:4})},
tracer(a,b){Object.assign(this.tracers.get(),{a:[...a],b:[...b],life:.06})},
update(dt){
 for(const d of this.drops.a){if(d.life<=0)continue;d.life-=dt;d.v[1]-=W.grav*dt;const s=V.len(d.v),dir=V.mul(d.v,1/(s||1)),h=rayWorld(d.p,dir,s*dt+.02);
  if(h){this.decal(V.add(d.p,V.mul(dir,h.t)),h.n,.06+Math.random()*.14);d.life=0}else d.p=V.add(d.p,V.mul(d.v,dt))}
 for(const d of this.casings.a){if(d.life<=0)continue;d.life-=dt;d.v[1]-=W.grav*dt;const q=V.add(d.p,V.mul(d.v,dt));if(q[1]<.03){q[1]=.03;d.v=V.mul(d.v,.4);d.v[1]=Math.abs(d.v[1])}d.p=q}
 for(const d of this.skids.a)d.life-=dt;
 for(const d of this.bits.a){if(d.life<=0)continue;d.life-=dt;d.v[1]-=W.grav*dt;const q=V.add(d.p,V.mul(d.v,dt));if(q[1]<.03){q[1]=.03;d.v=V.mul(d.v,.5);d.v[1]=Math.abs(d.v[1])}d.p=q}
 for(const d of this.puffs.a)if(d.life>0){d.life-=dt;d.p=V.add(d.p,V.mul(d.v,dt))}
 for(const d of this.tracers.a)d.life-=dt;for(const d of this.decals.a)d.life-=dt},
draw(){for(const d of this.bits.a)if(d.life>0)R.box(...d.p,.05,.05,.17,d.c);for(const d of this.drops.a)if(d.life>0){const m=V.sub(d.p,V.mul(d.v,.006)),t=V.sub(d.p,V.mul(d.v,.03));R.tube(d.p,m,[1,0,0],d.w*.8,d.w*.8,d.c,d.w*2.2,d.w*2.2);R.tube(m,t,[1,0,0],d.w*2.2,d.w*2.2,d.c,.001,.001)}
 for(const d of this.casings.a)if(d.life>0)R.box(...d.p,.03,.03,.08,[.9,.7,.2])},
drawAlpha(){for(const d of this.skids.a)if(d.life>0)R.box(d.p[0],d.p[1],d.p[2],.2,.004,.2,[.03,.03,.03,Math.min(.6,d.life/10)]);
 for(const d of this.decals.a){if(d.life<=0)continue;const n=d.n,t=V.norm(V.cross(n,Math.abs(n[1])>.9?[1,0,0]:[0,1,0])),b=V.cross(n,t),c=Math.cos(d.a)*d.s,s=Math.sin(d.a)*d.s,u=V.add(V.mul(t,c),V.mul(b,s)),w=V.add(V.mul(t,-s),V.mul(b,c)),col=[...d.c,Math.min(.85,d.life/8)];
  const k=[];for(let i=0;i<9;i++){const a=i*.698,m=.62+.55*Math.abs(Math.sin(d.a*7+i*2.3));k.push(V.add(d.p,V.add(V.mul(u,Math.cos(a)*m),V.mul(w,Math.sin(a)*m))))}
  for(let i=0;i<9;i++){R.vert(d.p,n,col);R.vert(k[i],n,col);R.vert(k[(i+1)%9],n,col)}
  if(d.s>.09&&d.c[1]===0&&d.c[0]>0){const q=V.add(d.p,V.add(V.mul(u,1.7),V.mul(w,.6))),e=.22;R.quad(V.add(q,V.mul(u,e)),V.add(q,V.mul(w,e)),V.sub(q,V.mul(u,e)),V.sub(q,V.mul(w,e)),col,n)}}
 for(const d of this.puffs.a)if(d.life>0)R.box(...d.p,d.s,d.s,d.s,[...d.c,.5*d.life/d.max]);
 for(const d of this.tracers.a)if(d.life>0)R.bone(d.a,d.b,.008,[1,.85,.4,.8])}};
