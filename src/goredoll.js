// GoreDoll: 11 точек, кости, лимиты суставов, «мышцы», урон по зонам.
const POSE=[[0,1.72,0],[0,1.38,0],[0,.95,0],[-.34,1.15,0],[-.42,.85,0],[.34,1.15,0],[.42,.85,0],[-.15,.52,0],[-.17,.1,0],[.15,.52,0],[.17,.1,0]];
const SKIN=[.85,.62,.48],PANTS=[.16,.18,.28];
// [a,b,толщина,зона,цвет]
const BONES=[[1,2,.17,'torso'],[1,3,.07,'arm'],[3,4,.06,'arm',SKIN],[1,5,.07,'arm'],[5,6,.06,'arm',SKIN],[2,7,.09,'leg',PANTS],[7,8,.075,'leg',PANTS],[2,9,.09,'leg',PANTS],[9,10,.075,'leg',PANTS]];
const MULT={head:2.5,torso:1,arm:.6,leg:.7};
const LINKS=[...[[0,1],[1,2],[1,3],[3,4],[1,5],[5,6],[2,7],[7,8],[2,9],[9,10]].map(([a,b])=>[a,b,V.len(V.sub(POSE[a],POSE[b]))]),
 [0,2,.68,1],[1,4,.3,1],[1,6,.3,1],[2,8,.5,1],[2,10,.5,1],[7,9,.22,1],[8,10,.2,1],[3,5,.4,1],[1,7,.7,1],[1,9,.7,1],[0,3,.3,1],[0,5,.3,1]];
class GoreDoll{
 constructor(pos){this.pts=POSE.map((q,i)=>new Pt(V.add(pos,q),i===0?.16:i<3?.15:.09));
  this.shirt=[Math.random()*.6+.1,Math.random()*.5+.1,Math.random()*.6+.15];
  Object.assign(this,{hp:100,legs:60,arms:60,down:0,power:1,stun:0,blind:0,shock:0,frozen:false,wounds:[],yaw:Math.random()*6.3,think:0,walk:0,phase:0,bleed:0,root:[pos[0],pos[1],pos[2]],fear:0,fs:null,car:null,look:0,goal:null,bad:[],ft:0,seatSide:1})}
 get dead(){return this.hp<=0}
 get standing(){return!this.dead&&this.down<=0&&this.power>.6}
 knock(t){this.down=Math.max(this.down,t);this.power=0}
 damage(part,dmg,point,dir,impulse,bloodN){
  const zone=part===0?'head':BONES.find(b=>b[0]===part||b[1]===part)?.[3]||'torso';
  const finisher=this.down>0&&!this.dead?1.6:1,d=dmg*MULT[zone]*finisher;
  this.hp-=d;if(!this.car)this.scare();if(zone==='leg')this.legs-=dmg;if(zone==='arm')this.arms-=dmg;
  const P=this.pts[part];P.push(V.mul(dir,impulse));this.pts[1].push(V.mul(dir,impulse*.35));
  if(bloodN){FX.blood(point,dir,bloodN);this.bleed=Math.min(8,this.bleed+dmg/15);if(this.wounds.length<12)this.wounds.push({part,off:V.sub(point,P.p)})}
  if(this.dead)this.knock(999);else if(impulse>=6||d>=40||this.legs<=0)this.knock(1.5+d/40);else this.stun=Math.max(this.stun,.35)}
 update(dt,player){
  if(this.car){if(!this.frozen)this.autopilot(dt,player);return}
  if(this.frozen){for(const a of this.pts)a.o=[...a.p];return}
  this.stun-=dt;this.blind-=dt;this.down-=dt;
  if(this.shock>0){this.shock-=dt;this.knock(1.5);for(const a of this.pts)a.push([(Math.random()-.5)*3,(Math.random()-.5)*3,(Math.random()-.5)*3])}
  if(this.bleed>0){this.bleed-=dt;const c=this.pts[2].p;if(Math.random()<dt*4)FX.blood(c,[0,-.3,0],1)}
  integrate(this.pts,dt);
  if(!this.dead&&this.down<=0&&this.legs>0){
   const pel=this.pts[2].p;
   if(this.power===0){this.root=[pel[0],Math.max(0,pel[1]-.95),pel[2]];const g=rayWorld([pel[0],pel[1]+.3,pel[2]],[0,-1,0],6);if(g)this.root[1]=pel[1]+.3-g.t}
   this.power=Math.min(1,this.power+dt*(this.fear>0?1.4:.7));if(this.fear>0&&this.fs&&this.stun<=0&&this.blind<=0){if(this.power>.8)this.panic(dt,player);if(this.car)return}else this.ai(dt,player);
   const c=Math.cos(this.yaw),s=Math.sin(this.yaw),k=.22*this.power*this.power,sw=Math.sin(this.phase)*this.walk;
   POSE.forEach((q,i)=>{let[x,y,z]=q;
    if(i===7||i===8){z+=sw*(i===8?.35:.18)}if(i===9||i===10){z-=sw*(i===10?.35:.18)}
    if(this.blind>0&&(i===4||i===6)){x*=.2;y=1.65;z=.22}
    if(this.blind>0&&i<2){z+=.2+Math.sin(this.phase*3)*.08;y-=.12}
    const fs=this.blind>0?null:this.fs;
    if(fs==='handle'){if(i===6){x=.12;y=.9+Math.sin(this.ft*22)*.04;z=.42+Math.sin(this.ft*(this.clumsy?26:14))*.16}if(i===5){x=.3;y=1.1;z=.22}if(i<2)z+=.1}
    if(fs==='open'&&i===6){x=.3;y=.95;z=.2}
    if(fs==='enter'){y*=1-Math.min(.35,this.ft);if(i<2)z+=.3}
    if(fs==='surrender'){const tr=Math.sin(this.ft*40+i)*.015;x+=tr;if(i===3||i===5){x*=1.35;z=-.08}if(i===4||i===6){x*=1.5;y=1.0;z=-.15}if(i<2){z-=.1;y-=.08}if(i===7||i===9){y-=.04;z+=.14}if(i===2)y-=.08}
    const t=[this.root[0]+x*c+z*s,this.root[1]+y,this.root[2]-x*s+z*c],a=this.pts[i];
    for(let j=0;j<3;j++){const d=(t[j]-a.p[j])*k;a.p[j]+=d;a.o[j]+=d*.85}});
   // потеря равновесия: таз увело далеко от опоры
   if(this.power>.9&&Math.hypot(pel[0]-this.root[0],pel[2]-this.root[2])>.65)this.knock(1.5);
  }else this.power=0;
  for(let n=0;n<5;n++){solve(this.pts,LINKS);for(const a of this.pts)collide(a)}
  for(const a of this.pts)if(a.hit>.2){FX.blood(a.p,[0,1,0],4);this.hp-=a.hit*30}}
 ai(dt,player){
  this.think-=dt;this.phase+=dt*(this.blind>0?5:8);
  if(this.think<=0){this.think=1+Math.random()*3;this.walk=Math.random()<.6?1:0;this.yaw+=(Math.random()-.5)*3}
  if(this.stun>0||this.power<.9){this.walk=0;return}
  if(this.blind>0){this.yaw+=(Math.random()-.5)*dt*12;if(Math.random()<dt*2)FX.puff(this.pts[0].p,[0,.4,0],[.9,.9,.9],.4,.1)}
  if(!this.walk)return;const sp=(this.blind>0?.5:1.1)*(this.legs<30?.45:1)*dt,dir=[Math.sin(this.yaw),0,Math.cos(this.yaw)];
  if(rayWorld(V.add(this.root,[0,.7,0]),dir,.6)||!rayWorld(V.add(V.add(this.root,V.mul(dir,.4)),[0,.3,0]),[0,-1,0],.9)){this.yaw+=2.2;return}
  this.root=V.add(this.root,V.mul(dir,sp))}
 face(p,up,tint){let f;if(this.car||this.standing){const a=this.yaw+this.look;f=[Math.sin(a),0,Math.cos(a)]}else f=V.norm(V.cross(V.sub(p[5],p[3]),up));
  const r=V.norm(V.cross(up,f)),at=(x,y,z=.148)=>V.add(p[0],V.add(V.mul(r,x),V.add(V.mul(up,y),V.mul(f,z)))),ln=(a,b,t,c)=>R.bone(a,b,t,c);
  const scared=this.fear>0&&!this.dead,white=[.97,.97,.97],ink=[.04,.02,.02];
  ln(at(-.13,.13,.02),at(.13,.13,.02),.06,tint([.22,.13,.07]));
  for(const s of[-1,1]){const x=s*.058;
   if(this.dead){ln(at(x-.028,.055),at(x+.028,.005),.007,ink);ln(at(x-.028,.005),at(x+.028,.055),.007,ink);continue}
   const h=scared?.036:.018;ln(at(x,.03-h),at(x,.03+h),scared?.033:.024,white);ln(at(x,.022,.178),at(x,.04,.178),scared?.009:.012,ink);
   ln(at(x-s*.035,.085+(scared?.035:0)),at(x+s*.035,.085),.007,ink)}
  if(scared){ln(at(0,-.095),at(0,-.04),.032,ink);if(Math.sin(this.ft*5)>0)ln(at(.12,.09),at(.12,.05),.012,[.5,.75,1])}else ln(at(-.035,-.065),at(.035,-.065),.008,ink)}
 draw(){
  const p=this.pts.map(a=>a.p),pale=this.dead?.75:1;
  const tint=c=>this.frozen?[c[0]*.5,c[1]*.7,c[2]*.5+.5]:V.mul(c,pale);
  const shirt=tint(this.shirt),shirtDark=tint(this.shirt.map(v=>v*.58));
  const skin=tint(this.shock>0?[.6,.8,1]:this.blind>0?[.95,.35,.3]:SKIN);
  const pants=tint(PANTS),shoe=tint([.055,.065,.085]),belt=tint([.07,.075,.09]);
  // Chunky torso, collar and waist details in the same angular low-poly style.
  R.bone(p[1],p[2],.235,shirt);
  R.bone(V.add(p[1],[0,-.045,0]),V.add(p[2],[0,.055,0]),.245,shirt);
  R.bone(V.add(p[1],[0,-.26,0]),V.add(p[1],[0,-.31,0]),.19,belt);
  R.bone(V.add(p[1],[-.13,-.04,.015]),V.add(p[1],[.13,-.04,.015]),.025,shirtDark);
  R.bone(V.add(p[1],[-.16,-.16,.02]),V.add(p[1],[-.09,-.25,.02]),.035,shirtDark);
  R.bone(V.add(p[1],[.16,-.16,.02]),V.add(p[1],[.09,-.25,.02]),.035,shirtDark);
  // Separate upper arms, forearms, cuffs and blocky hands.
  for(const [shoulder,hand] of [[3,4],[5,6]]){
   R.bone(p[1],p[shoulder],.09,shirt);
   const mid=V.add(p[shoulder],V.mul(V.sub(p[hand],p[shoulder]),.52));
   R.bone(p[shoulder],mid,.071,shirt);
   R.bone(mid,p[hand],.061,skin);
   const dir=V.norm(V.sub(p[hand],mid));
   R.bone(V.add(mid,V.mul(dir,.02)),V.add(mid,V.mul(dir,.16)),.066,shirtDark);
   R.bone(p[hand],V.add(p[hand],V.mul(dir,.11)),.052,skin);
  }
  // Trouser legs and squared boots.
  for(const [hip,knee,ankle,side] of [[2,7,8,-1],[2,9,10,1]]){
   const h=V.add(p[hip],[side*.075,0,0]);
   R.bone(h,p[knee],.105,pants);
   R.bone(p[knee],p[ankle],.082,pants);
   const foot=V.add(p[ankle],[0,-.035,.10]);
   R.bone(p[ankle],foot,.085,shoe);
   R.bone(V.add(p[knee],[0,-.025,0]),V.add(p[knee],[0,-.085,0]),.088,shirtDark);
  }
  // Neck and a cuboid head replace the old thin head bar.
  R.bone(p[1],p[0],.09,skin);
  R.box(p[0][0],p[0][1],p[0][2],.34,.38,.31,skin);
  const hair=tint(this.shirt.map((v,i)=>i===0?v*.42:i===1?v*.34:v*.3));
  R.box(p[0][0],p[0][1]+.19,p[0][2]+.015,.35,.085,.33,hair);
  R.box(p[0][0]-.17,p[0][1]+.075,p[0][2],.045,.17,.29,hair);
  R.box(p[0][0]+.17,p[0][1]+.075,p[0][2],.045,.17,.29,hair);
  this.face(p,V.norm(V.sub(p[0],p[1])),tint);
  for(const w of this.wounds)R.box(...V.add(p[w.part],w.off),.08,.08,.08,[.4,0,0]);
 }