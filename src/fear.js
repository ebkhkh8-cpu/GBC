// Паника GoreDoll: бегство к транспорту, ручка двери, посадка, побег за рулём, отчаяние.
const SIT=[[0,1.36,-.16],[0,1.04,-.14],[0,.62,-.08],[-.28,.86,.02],[-.14,.94,.34],[.28,.86,.02],[.14,.94,.34],[-.14,.62,.34],[-.14,.4,.66],[.14,.62,.34],[.14,.4,.66]];
const RIDE=[[0,1.52,.02],[0,1.22,-.06],[0,.9,-.28],[-.3,1.14,.14],[-.33,1.1,.36],[.3,1.14,.14],[.33,1.1,.36],[-.2,.68,.1],[-.2,.4,0],[.2,.68,.1],[.2,.4,0]];
Object.assign(GoreDoll.prototype,{
 scare(t=25){if(this.dead||this.car)return;if(this.fear<=0||!this.fs){this.fs='flee';this.tries=0;this.ft=0;this.bad=[]}this.fear=Math.max(this.fear,t)},
 pickCar(G){let best=null,bd=28;for(const c of G.vehicles){if(c.dead||c.driver||c.speed>2)continue;
   const sides=c.type==='zhiga'?[1,-1].filter(s=>!this.bad.some(b=>b.c===c&&b.s===s)):[this.side(c)];
   if(!sides.length)continue;const d=V.len(V.sub(c.pos,this.root));if(d<bd){bd=d;const near=this.side(c);best={c,s:sides.includes(near)?near:sides[0]}}}return best},
 side(c){return c.local(this.root)[0]<0?-1:1},
 // шаг к точке, обходя препятствия
 go(p,speed,dt,c){if(c){const l=c.local(this.root),t=c.local(p),W2=c.s.hw+.6,L=c.s.hl+.6;
    if(Math.sign(l[0])!==Math.sign(t[0])&&c.type==='zhiga'){const w=Math.abs(l[2])<L-.1?[Math.sign(l[0]||1)*W2,0,Math.sign(l[2]||1)*L]:[Math.sign(t[0])*W2,0,Math.sign(l[2]||1)*L];p=c.world(w)}}
  const d=[p[0]-this.root[0],0,p[2]-this.root[2]],len=V.len(d);if(len<.14)return true;
  let a=Math.atan2(d[0],d[2]);for(const off of[0,.8,-.8,1.6,-1.6]){const dir=[Math.sin(a+off),0,Math.cos(a+off)];if(!rayWorld(V.add(this.root,[0,.7,0]),dir,.45)){this.yaw=a+off;this.root=V.add(this.root,V.mul(dir,Math.min(len,speed*dt)));break}}
  this.walk=1.6;this.phase+=dt*7;return false},
 panic(dt,G){this.fear-=dt;this.ft+=dt;this.walk=0;this.look=0;const next=s=>{this.fs=s;this.ft=0};
  if(this.fear<=0){this.fs=null;return}
  if(this.fs==='surrender'){const c=this.goal.c,s=this.goal.s;if(c.driver||c.speed>1){next('flee');return}
   this.root=c.world([s*(c.s.hw+.2),0,c.type==='pit'?0:-.35]);this.yaw=c.yaw+s*1.5708;this.look=Math.sin(this.ft*1.3)*.25;return}
  if(!this.goal||this.fs==='flee'){this.goal=this.pickCar(G);
   if(!this.goal){const last=this.bad[this.bad.length-1];if(last&&!last.c.dead&&!last.c.driver&&V.len(V.sub(last.c.pos,this.root))<6){this.goal=last;next('surrender');return}
    const a=V.sub(this.root,G.cam.pos),n=V.norm([a[0],0,a[2]]);this.go(V.add(this.root,V.mul(n,2)),3,dt);return}
   next('run')}
  const{c,s}=this.goal;if(c.dead||c.driver||c.speed>3){next('flee');return}
  const spot=c.doorPos(s),door=c.type==='zhiga'?(s>0?0:1):-1;
  if(this.fs==='run'){if(this.go(spot,3.2,dt,c)){next('handle');this.clumsy=door>=0&&Math.random()<.3}else if(this.ft>9)next('flee');return}
  this.root=[spot[0],this.root[1],spot[2]];this.yaw=c.yaw-s*1.5708;
  if(this.fs==='handle'){
   const stuck=c.locked||this.clumsy;
   if(door>=0&&c.noHandle[door]){this.bad.push({c,s});next('flee');return}
   if(!stuck&&this.ft>.8){if(door>=0)c.want[door]=1;next('open')}
   else if(stuck&&this.ft>(this.clumsy?3.4:2.2)){
    if(this.clumsy&&door>=0){c.tearHandle(door);this.fear+=8;this.bad.push({c,s});next(c.locked?'look':'flee')}else next('look')}}
  else if(this.fs==='look'){this.look=Math.sin(this.ft*4)*1.4;
   if(this.ft>2){if(++this.tries<2&&door>=0&&!c.noHandle[door])next('handle');else next('surrender')}}
  else if(this.fs==='open'){if(this.ft>(door>=0?.45:.2))next('enter')}
  else if(this.fs==='enter'){if(this.ft>.45){this.sit(c,s);if(door>=0)c.want[door]=0}}},
 sit(c,s){this.car=c;c.driver=this;this.seatSide=s;this.fs=null;this.down=0;this.stuckT=0;this.rev=0;this.seatPose()},
 seatPose(){const c=this.car,pose=c.type==='pit'?RIDE:SIT,off=c.type==='pit'?0:.37;this.yaw=c.yaw;
  pose.forEach((q,i)=>{const p=c.world([q[0]+off+(c.type==='pit'?-q[1]*Math.sin(c.roll):0),q[1],q[2]]),a=this.pts[i];a.p=p;a.o=[...p]});this.root=[...c.pos]},
 eject(G,c,dmg){c.driver=null;this.car=null;if(G.driving===c)return;const s=this.seatSide||1;if(c.type==='zhiga'){c.want[s>0?0:1]=1}
  const out=c.world([s*(c.s.hw+.35),0,0]),d=V.sub(out,c.pos);for(const a of this.pts){a.p=V.add(a.p,d);a.o=V.sub(a.p,V.mul(c.v,1/60))}
  this.knock(2);this.hp-=dmg*.3;this.fear=20;this.fs='flee';this.ft=0;this.tries=0;this.bad=[]},
 // водитель-кукла удирает от игрока
 autopilot(dt,G){const c=this.car;this.seatPose();if(this.dead){this.eject(G,c,0);return}this.fear=20;
  const away=V.sub(c.pos,G.driving?G.driving.pos:G.cam.pos),free=a=>{const d=[Math.sin(c.yaw+a),0,Math.cos(c.yaw+a)],h=rayWorld(V.add(c.pos,[0,.7,0]),d,14);return h?h.t:14};
  let want=Math.atan2(away[0],away[2])-c.yaw;want=Math.atan2(Math.sin(want),Math.cos(want));
  const f=free(0),l=free(.55),r=free(-.55);let steer=Math.max(-1,Math.min(1,want*1.5));
  if(f<8||l<3||r<3)steer=l>r?1:-1;
  if(c.speed<1&&this.rev<=0){if((this.stuckT+=dt)>.8){this.rev=1.2;this.stuckT=0}}else this.stuckT=0;
  if(this.rev>0){this.rev-=dt;c.drive(-.8,-steer,false)}else c.drive(f<4?.35:.85,steer,Math.abs(want)>1.8&&c.speed>9&&f>6)}
});
