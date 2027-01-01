// GoreDoll: 11 точек, кости, лимиты суставов, «мышцы», урон по зонам.
const POSE=[[0,1.78,0],[0,1.45,.01],[0,1,-.005],[-.29,1.19,-.01],[-.31,.9,.02],[.29,1.19,-.01],[.31,.9,.02],[-.11,.55,.015],[-.125,.09,0],[.11,.55,.015],[.125,.09,0]];
const SKIN=[.85,.62,.48],PANTS=[.16,.18,.28];
// [a,b,толщина,зона,цвет]
const BONES=[[1,2,.17,'torso'],[1,3,.07,'arm'],[3,4,.06,'arm',SKIN],[1,5,.07,'arm'],[5,6,.06,'arm',SKIN],[2,7,.09,'leg',PANTS],[7,8,.075,'leg',PANTS],[2,9,.09,'leg',PANTS],[9,10,.075,'leg',PANTS]];
const MULT={head:2.5,torso:1,arm:.6,leg:.7};
const LINKS=[...[[0,1],[1,2],[1,3],[3,4],[1,5],[5,6],[2,7],[7,8],[2,9],[9,10]].map(([a,b])=>[a,b,V.len(V.sub(POSE[a],POSE[b]))]),
 [0,2,.74,1],[1,4,.3,1],[1,6,.3,1],[2,8,.52,1],[2,10,.52,1],[7,9,.18,1],[8,10,.17,1],[3,5,.4,1],[1,7,.7,1],[1,9,.7,1],[0,3,.3,1],[0,5,.3,1]];
class GoreDoll{
 constructor(pos){this.pts=POSE.map((q,i)=>new Pt(V.add(pos,q),i===0?.16:i<3?.15:.09));
  this.shirt=[Math.random()*.6+.1,Math.random()*.5+.1,Math.random()*.6+.15];
  Object.assign(this,{hp:100,legs:60,arms:60,down:0,power:1,stun:0,blind:0,shock:0,frozen:false,wounds:[],yaw:Math.random()*6.3,think:0,walk:0,phase:0,bleed:0,root:[pos[0],pos[1],pos[2]],fear:0,fs:null,car:null,look:0,goal:null,bad:[],ft:0,seatSide:1,look_:makeLook(),brave:Math.random()<.5,gun:null,noGun:false,job:null,st:null,stT:0,hitT:0,clutching:false,pool:null})}
 get dead(){return this.hp<=0}
 get standing(){return!this.dead&&this.down<=0&&this.power>.6&&this.legs>0}
 knock(t){this.down=Math.max(this.down,t);this.power=0}
 damage(part,dmg,point,dir,impulse,bloodN){
  const zone=part===0?'head':BONES.find(b=>b[0]===part||b[1]===part)?.[3]||'torso';
  const finisher=this.down>0&&!this.dead?1.6:1,d=dmg*MULT[zone]*finisher;
  this.hp-=d;if(!this.car)this.scare();if(zone==='leg')this.legs-=dmg;if(zone==='arm')this.arms-=dmg;
  const P=this.pts[part];P.push(V.mul(dir,impulse));this.pts[1].push(V.mul(dir,impulse*.35));
  if(bloodN){FX.blood(point,dir,bloodN);this.bleed=Math.min(8,this.bleed+dmg/15);if(this.wounds.length<12)this.wounds.push({part,off:V.sub(point,P.p),t:4+Math.min(8,dmg/8),power:Math.min(1.6,.35+d/60)})}
  if(this.dead)this.knock(999);else if(impulse>=6||d>=40||(zone==='leg'&&this.legs<=0&&this.legs+dmg>0))this.knock(1.5+d/40);else this.stun=Math.max(this.stun,.35)}
 update(dt,player){
  this.tg=null;
  if(this.gun&&(this.dead||this.down>0||this.car))this.dropGun(player);
  if(this.down>0)this.job=null;
  if(!this.frozen)this.bleedFx(dt,player);
  npcThink(this,dt,player);
  this.bodyThink(dt,player);
  if(this.car){if(!this.frozen)this.autopilot(dt,player);return}
  if(this.frozen){for(const a of this.pts)a.o=[...a.p];return}
  this.stun-=dt;this.blind-=dt;this.down-=dt;
  if(this.shock>0){this.shock-=dt;this.knock(1.5);for(const a of this.pts)a.push([(Math.random()-.5)*3,(Math.random()-.5)*3,(Math.random()-.5)*3])}
  if(this.bleed>0){this.bleed-=dt;const c=this.pts[2].p;if(Math.random()<dt*4)FX.blood(c,[0,-.3,0],1)}
  integrate(this.pts,dt);
  if(!this.dead&&this.down<=0){
   const pel=this.pts[2].p;
   if(this.power===0){this.root=[pel[0],Math.max(0,pel[1]-1),pel[2]];const g=rayWorld([pel[0],pel[1]+.3,pel[2]],[0,-1,0],6);if(g)this.root[1]=pel[1]+.3-g.t}
   this.power=Math.min(1,this.power+dt*(this.fear>0?1.4:.7));if(this.stun<=0&&this.blind<=0&&this.power>.8&&this.act(dt,player)){}else if(this.fear>0&&this.fs&&this.stun<=0&&this.blind<=0){if(this.power>.8)this.panic(dt,player);if(this.car)return}else this.ai(dt,player);
   const gh=rayWorld([this.root[0],this.root[1]+.55,this.root[2]],[0,-1,0],40);if(!gh||gh.t>1.1)this.knock(1);else this.root[1]+=.55-gh.t;
   const c=Math.cos(this.yaw),s=Math.sin(this.yaw),k=.3*this.power*this.power,sw=Math.sin(this.phase)*this.walk;
   POSE.forEach((q,i)=>{if(this.cut?.pts.has(i))return;let[x,y,z]=q;
    if(i===7||i===8){z+=sw*(i===8?.32:.16);if(i===8)y+=Math.max(0,Math.cos(this.phase))*.09*this.walk}if(i===9||i===10){z-=sw*(i===10?.32:.16);if(i===10)y+=Math.max(0,-Math.cos(this.phase))*.09*this.walk}
    if(i===4||i===3){z-=sw*(i===4?.22:.08)}if(i===6||i===5){z+=sw*(i===6?.22:.08)}
    if(this.blind>0&&(i===4||i===6)){x*=.2;y=1.65;z=.22}
    if(this.blind>0&&i<2){z+=.2+Math.sin(this.phase*3)*.08;y-=.12}
    const fs=this.blind>0?null:this.fs;
    if(fs==='handle'){if(i===6){x=.12;y=.9+Math.sin(this.ft*22)*.04;z=.42+Math.sin(this.ft*(this.clumsy?26:14))*.16}if(i===5){x=.3;y=1.1;z=.22}if(i<2)z+=.1}
    if(fs==='open'&&i===6){x=.3;y=.95;z=.2}
    if(fs==='enter'){y*=1-Math.min(.35,this.ft);if(i<2)z+=.3}
    if(fs==='surrender'){const tr=Math.sin(this.ft*40+i)*.015;x+=tr;if(i===3||i===5){x*=1.35;z=-.08}if(i===4||i===6){x*=1.5;y=1.0;z=-.15}if(i<2){z-=.1;y-=.08}if(i===7||i===9){y-=.04;z+=.14}if(i===2)y-=.08}
    if(!fs||fs==='flee'||fs==='run')[x,y,z]=this.poseHook(i,x,y,z);
    const t=[this.root[0]+x*c+z*s,this.root[1]+y,this.root[2]-x*s+z*c],a=this.pts[i];
    (this.tg??=[])[i]=t;for(let j=0;j<3;j++){const d=(t[j]-a.p[j])*k;a.p[j]+=d;a.o[j]+=d*.85}});
   // потеря равновесия: таз увело далеко от опоры
   if(this.power>.9&&Math.hypot(pel[0]-this.root[0],pel[2]-this.root[2])>.65)this.knock(1.5);
  }else this.power=0;
  for(let n=0;n<8;n++){if(this.pin)this.pts[this.pin.i].p=[...this.pin.p];solve(this.pts,this.links||LINKS);for(const a of this.pts)collide(a)}
  if(this.pin){this.pts[this.pin.i].p=[...this.pin.p];this.pin=null}
  if(this.tg&&this.power>.9){const k=(this.power-.9)*10*.75;this.tg.forEach((t,i)=>{if(!t)return;const a=this.pts[i];for(let j=0;j<3;j++){a.p[j]+=(t[j]-a.p[j])*k;a.o[j]+=(a.p[j]-a.o[j])*k}})}
  for(const a of this.pts)if(a.hit>.2){FX.blood(a.p,[0,1,0],4);this.hp-=a.hit*30}}
 ai(dt,player){
  this.think-=dt;this.phase+=dt*(this.blind>0?5:8);
  if(this.think<=0){this.think=1+Math.random()*3;this.walk=Math.random()<.6?1:0;this.yaw+=(Math.random()-.5)*3}
  if(this.stun>0||this.power<.9){this.walk=0;return}
  if(this.blind>0){this.yaw+=(Math.random()-.5)*dt*12;if(Math.random()<dt*2)FX.puff(this.pts[0].p,[0,.4,0],[.9,.9,.9],.4,.1)}
  if(!this.walk)return;const sp=(this.blind>0?.5:1.1)*(this.legs<30?.45:1)*dt,dir=[Math.sin(this.yaw),0,Math.cos(this.yaw)];
  if(rayWorld(V.add(this.root,[0,.7,0]),dir,.6)||!rayWorld(V.add(V.add(this.root,V.mul(dir,.4)),[0,.3,0]),[0,-1,0],.9)){this.yaw+=2.2;return}
  this.root=V.add(this.root,V.mul(dir,sp))}
}
