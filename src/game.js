const $=id=>document.getElementById(id);
const G={cam:{pos:[0,1.65,8],yaw:0,pitch:0},vy:0,dolls:[],guns:[],hp:100,hurtT:0,props:[],vehicles:[],driving:null,shots:[],map:0,firing:false,sticky:false,shake:0,kick:0,flash:0,hitstop:0,swing:0,keys:{},move:[0,0],
load(i){this.map=(i+MAPS.length)%MAPS.length;const m=MAPS[this.map];W.boxes=m.boxes;FX.clear();GODS.rings=[];GODS.meteors=[];GODS.beams=[];RCV4.held=null;this.shots=[];
 this.dolls=m.dolls.map(p=>new GoreDoll(p));this.props=[new Prop('crate',V.add(m.spawn,[-3,0,-6])),new Prop('barrel',V.add(m.spawn,[3,0,-7]))];
 this.cam={pos:V.add(m.spawn,[0,1.65,0]),yaw:0,pitch:-.1};this.vy=0;this.hp=100;this.guns=[newGun('g17',V.add(m.spawn,[2,.3,-4]),6)];this.driving=null;this.trans=null;
 const free=(x,z)=>V.add(m.spawn,[x,0,z]);this.vehicles=[new Vehicle('zhiga',free(-5,-3),2.6),new Vehicle('pit',free(4,-2),3.6)]},
dir(){const{yaw:y,pitch:p}=this.cam;return[-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)]},
eye(){return[...this.cam.pos]},
muzzle(){const y=this.cam.yaw;return V.add(this.cam.pos,V.add(V.mul(this.dir(),.7),[Math.cos(y)*.22,-.18,-Math.sin(y)*.22]))},
pick(o,d,max,pierce){const wh=rayWorld(o,d,max),lim=wh?wh.t:max,all=[];
 for(const doll of this.dolls){let best=null;doll.pts.forEach((a,i)=>{const t=raySphere(o,d,a.p,i<3?.24:.17);if(t!==null&&t<lim&&(!best||t<best.t))best={t,obj:doll,part:i}});if(best)all.push(best)}
 for(const pr of this.props){const t=raySphere(o,d,pr.center(),pr.radius);if(t!==null&&t<lim){let part=0,b=9e9;const q=V.add(o,V.mul(d,t));pr.pts.forEach((a,i)=>{const l=V.len(V.sub(a.p,q));if(l<b){b=l;part=i}});all.push({t,obj:pr,part})}}
 for(const v of this.vehicles){if(v===this.driving)continue;const t=v.ray(o,d);if(t!==null&&t<lim)all.push({t:v.driver&&o[1]+d[1]*t>.95?t+.5:t,obj:v,part:0})}
 all.sort((a,b)=>a.t-b.t);all.forEach(h=>h.point=V.add(o,V.mul(d,h.t)));
 const h=all[0]||{t:lim,point:V.add(o,V.mul(d,lim)),world:!!wh,n:wh?wh.n:[0,1,0]};h.n=h.n||V.mul(d,-1);return Object.assign({},h,{all:pierce?all:[h]})},
hit(h,dmg,dir,imp,blood){const o=h.obj;if(o.frozen)return;
 if(o instanceof Vehicle){const lp=o.local(h.point),ld=V.sub(o.local(V.add(h.point,dir)),lp);o.dent(lp,ld,Math.min(.16,imp*.012),.45);FX.puff(h.point,[0,.6,0],[1,.8,.3],.15,.05);
  if(o.driver instanceof GoreDoll&&lp[1]>.95)o.driver.damage(1,dmg,o.driver.pts[1].p,dir,0,10);o.damage(dmg*.5,this);return}
 if(o instanceof GoreDoll){o.damage(h.part,dmg,h.point,dir,imp,blood);$('hit').style.opacity=1;setTimeout(()=>$('hit').style.opacity=0,90)}
 else{o.pts[h.part].push(V.mul(dir,imp*1.5));o.hp-=dmg;if(o.hp<=0){this.remove(o);if(o.d.boom)this.explode(o.center(),o.d.boom,120,16)}}},
remove(o){if(o instanceof Vehicle){if(o===this.driving){this.driving=null;this.cam.pos=V.add(o.pos,[0,1.65,0])}else if(o.driver)o.driver.eject(this,o,0);this.vehicles=this.vehicles.filter(x=>x!==o);return}this.dolls=this.dolls.filter(x=>x!==o);this.props=this.props.filter(x=>x!==o);if(RCV4.held?.obj===o)RCV4.held=null},
explode(p,r,dmg,imp){this.flash=1.5;this.flashAt=p;this.shake=Math.max(this.shake,Math.max(0,.6-V.len(V.sub(p,this.cam.pos))*.02));
 for(let i=0;i<40;i++)FX.puff(p,[(Math.random()-.5)*9,Math.random()*6,(Math.random()-.5)*9],i<20?[1,.55,.1]:[.2,.2,.2],.3+Math.random()*.6,.4);
 FX.decal([p[0],Math.max(0,p[1]-.3),p[2]],[0,1,0],r*.35,[.03,.03,.03]);
 for(const d of[...this.dolls]){const to=V.sub(d.pts[1].p,p),l=V.len(to);if(l<r&&!d.frozen){const k=1-l/r,n=V.norm(V.add(to,[0,1,0]));d.damage(1,dmg*k,d.pts[1].p,n,imp*k,30*k);d.knock(2);for(const a of d.pts)a.push(V.mul(n,imp*k*.8))}}
 for(const v of[...this.vehicles]){const to=V.sub(v.center(),p),l=V.len(to);if(l<r+1&&l>.5&&!v.frozen){const k=1-l/(r+1),n=V.norm(to),lp=v.local(V.sub(v.center(),V.mul(n,.9)));v.dent(lp,V.sub(v.local(V.add(v.pos,n)),[0,0,0]),.4*k,1.4);v.v=V.add(v.v,V.mul(V.add(n,[0,.5,0]),imp*.5*k));v.damage(dmg*k*1.5,this)}}
 for(const o of[...this.props]){if(!this.props.includes(o))continue;const to=V.sub(o.center(),p),l=V.len(to);if(l<r&&!o.frozen){for(const a of o.pts)a.push(V.mul(V.norm(V.add(to,[0,1,0])),imp*(1-l/r)));o.hp-=dmg*(1-l/r);if(o.hp<=0){this.remove(o);if(o.d.boom)this.explode(o.center(),o.d.boom,120,16)}}}},
scare(p,r){for(const d of this.dolls)if(!d.frozen&&V.len(V.sub(d.pts[1].p,p))<r)d.scare()},
hurt(d){this.hp-=d;this.hurtT=4;this.shake=Math.max(this.shake,.18);this.red=1;
 if(this.hp<=0){const m=MAPS[this.map];this.hp=100;if(this.driving){this.driving.driver=null;this.driving=null}this.cam.pos=V.add(m.spawn,[0,1.65,0]);this.vy=0;this.note='Тебя вырубили';this.noteT=3;for(const q of this.dolls){q.fear=0;q.fs=null;q.provoked=false;if(q.gun)q.dropGun(this)}}},
dropWeapon(){const w=ARSENAL.w;if(this.driving||!w||!GUNS[w.id]||!gunData(w.id))return;const d=this.dir();this.guns.push(newGun(w.id,this.muzzle(),ARSENAL.rounds(),V.add(V.mul(d,4),[0,1.5,0])));if(this.guns.length>12)this.guns.shift();ARSENAL.ammo[w.id]=w.mag;ARSENAL.cat=1;ARSENAL.idx[1]=0;ARSENAL.rel=0},
items(dt){this.red=Math.max(0,(this.red||0)-dt*2);if((this.hurtT-=dt)<0)this.hp=Math.min(100,this.hp+dt*10);$('red').style.opacity=Math.min(.85,this.red*.5+(100-this.hp)/130);
 for(const g of this.guns){if(g.holder)continue;g.v[1]-=W.grav*dt;const s=V.len(g.v)*dt,h=s>0&&rayWorld(g.p,V.norm(g.v),s+.04);if(h){g.v=V.mul(g.v,.2);if(h.n[1]>0){g.v=[g.v[0],0,g.v[2]];g.p[1]+=Math.max(0,.04-h.t*Math.abs(g.v[1]))}else{g.v[0]*=-1;g.v[2]*=-1}}else g.p=V.add(g.p,V.mul(g.v,dt));if(g.p[1]<-20)g.p=[0,1,0]}},
nearCar(){let b=null,bd=3.2;for(const v of this.vehicles){const d=V.len(V.sub(v.center(),this.cam.pos));if(d<bd){bd=d;b=v}}return b},
lock(){const v=this.driving||this.nearCar();if(v){v.locked=!v.locked;this.note=(v.locked?'Заперто: ':'Открыто: ')+v.s.name;this.noteT=2}},
use(){if(this.trans)return;const v=this.driving;
 if(v){if(v.speed>6){this.note='Сначала притормози';this.noteT=2;return}if(v.type==='zhiga')v.want[0]=1;this.trans={t:.5,v,out:true};return}
 const c=this.nearCar();if(!c||c.dead)return;
 if(c.driver){if(c.speed<3){c.want[0]=1;c.driver.eject(this,c,10)}return}
 if(c.locked){this.note='Заперто (кнопка «Замок»)';this.noteT=2;return}
 if(c.type==='zhiga')c.want[c.local(this.cam.pos)[0]<0?1:0]=1;this.trans={t:c.type==='zhiga'?.55:.1,v:c}},
ride(dt){const t=this.trans;if(t&&(t.t-=dt)<=0){this.trans=null;const v=t.v;
  if(t.out){this.driving=null;v.driver=null;v.want=[0,0,0,0];const at=s=>v.world([s*(v.s.hw+.6),0,0]),free=s=>!rayWorld(v.center(),V.norm(V.sub(V.add(at(s),[0,.7,0]),v.center())),v.s.hw+.6);
   this.cam.pos=V.add(at(free(1)?1:-1),[0,1.65,0]);this.vy=0}
  else if(!v.driver&&!v.dead&&this.vehicles.includes(v)){this.driving=v;v.driver='player';v.want=[0,0,0,0];RCV4.held=null}}
 const v=this.driving;if(!v)return false;if(v.dead){this.driving=null;v.driver=null;this.cam.pos=V.add(v.world([1.6,0,0]),[0,1.65,0]);return false}
 const k=this.keys;v.drive(Math.max(-1,Math.min(1,this.move[1]+(k.KeyW?1:0)-(k.KeyS?1:0))),-Math.max(-1,Math.min(1,this.move[0]+(k.KeyD?1:0)-(k.KeyA?1:0))),!!(k.Space||this.hand));
 const c=this.cam,want=v.yaw+Math.PI;let d=want-c.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));c.yaw+=d*Math.min(1,dt*4);c.pitch+=(-.22-c.pitch)*dt*3;
 const dir=this.dir(),from=V.add(v.pos,[0,1.5,0]),dist=v.type==='zhiga'?6.5:4.5,h=rayWorld(from,V.mul(dir,-1),dist);c.pos=V.sub(from,V.mul(dir,h?h.t-.2:dist));return true},
player(dt){const k=this.keys,c=this.cam,m=MAPS[this.map];
 let f=this.move[1]+(k.KeyW?1:0)-(k.KeyS?1:0),s=this.move[0]+(k.KeyD?1:0)-(k.KeyA?1:0);const sp=(k.ShiftLeft?8:4.8)*dt;
 const sy=Math.sin(c.yaw),cy=Math.cos(c.yaw),feet=c.pos[1]-1.65;
 const free=(x,z,y)=>!W.boxes.some(b=>Math.abs(x-b[0])<b[3]/2+.3&&Math.abs(z-b[2])<b[5]/2+.3&&y+.001<b[1]+b[4]/2&&y+1.7>b[1]-b[4]/2);
 for(const[axis,d]of[[0,(-sy*f+cy*s)*sp],[2,(-cy*f-sy*s)*sp]]){const p=[...c.pos];p[axis]+=d;
  if(free(p[0],p[2],feet))c.pos=p;else if(free(p[0],p[2],feet+.36)&&this.ground){c.pos=[p[0],p[1]+.36,p[2]]}}
 this.vy-=W.grav*dt;if((k.Space||this.jump)&&this.ground)this.vy=7;this.jump=false;
 let y=c.pos[1]-1.65+this.vy*dt;this.ground=false;
 if(!free(c.pos[0],c.pos[2],y)){if(this.vy<0){let top=-99;for(const b of W.boxes)if(Math.abs(c.pos[0]-b[0])<b[3]/2+.3&&Math.abs(c.pos[2]-b[2])<b[5]/2+.3){const t=b[1]+b[4]/2;if(t<=c.pos[1]-1.65+.05&&t>top)top=t}y=top>-99?top:c.pos[1]-1.65;this.ground=true}else y=c.pos[1]-1.65;this.vy=0}
 c.pos[1]=y+1.65;if(y<-10)this.load(this.map)},
step(dt){if(!this.ride(dt)){this.player(dt);ARSENAL.update(dt,this);RCV4.update(this)}this.jump=false;this.noteT-=dt;
 this.items(dt);godsStep(dt,this);
 for(const v of[...this.vehicles]){v.update(dt,this);this.bump(v,dt);if(v.pos[1]<-20)this.remove(v)}
 for(const d of this.dolls){d.update(dt,this);for(const z of MAPS[this.map].hazards){const p=d.pts[2].p;if(!d.frozen&&Math.abs(p[0]-z.x)<z.w/2&&Math.abs(p[2]-z.z)<z.d/2&&p[1]<1.2){d.hp-=z.dps*dt;if(d.dead)d.knock(999);if(Math.random()<dt*20)FX.puff(p,[0,1.5,0],z.c,.7,.18)}}}
 for(const o of this.props)o.update(dt);
 // куклы не проходят сквозь пропы
 for(const o of this.props){const c=o.center(),r=o.radius;for(const d of this.dolls)for(const a of d.pts){const to=V.sub(a.p,c),l=V.len(to),m=r+a.r;if(l<m&&l>0){a.p=V.add(c,V.mul(to,m/l))}}}
 for(const s of this.shots){s.life-=dt;s.v[1]-=s.w.projectile.gravity*dt;const l=V.len(s.v)*dt,d=V.norm(s.v),h=this.pick(s.p,d,l);
  if(h.obj||h.world){s.life=0;this.explode(V.sub(h.point,V.mul(d,.15)),s.w.projectile.radius,s.w.dmg,s.w.impulse)}else{s.p=V.add(s.p,V.mul(s.v,dt));FX.puff(s.p,[0,0,0],[.7,.7,.7],.35,.1)}}
 this.shots=this.shots.filter(s=>s.life>0);FX.update(dt)},
bump(v,dt){const hw=v.s.hw,hl=v.s.hl,sp=v.speed,push=(p,r)=>{const l=v.local(p),ex=hw+r-Math.abs(l[0]),ez=hl+r-Math.abs(l[2]);if(ex<=0||ez<=0||l[1]>v.s.h||l[1]<-.3)return null;
  return V.sub(v.world(ex<ez?[l[0]+Math.sign(l[0]||1)*ex,l[1],l[2]]:[l[0],l[1],l[2]+Math.sign(l[2]||1)*ez]),p)};
 for(const d of this.dolls){if(d.car)continue;let hit=0;for(const a of d.pts){const m=push(a.p,a.r);if(m){a.p=V.add(a.p,m);hit++}}
  if(hit&&sp>4&&!d.frozen&&!(d.cool>0)){d.cool=.6;const n=V.norm(V.add(v.v,[0,3,0]));d.damage(1,sp*3,[...d.pts[1].p],n,sp*.9,sp*2|0);d.knock(2);for(const a of d.pts)a.push(V.mul(n,sp*.6));const q=v.local(d.pts[2].p);v.dent(q,[0,-.3,-Math.sign(q[2])],.08)}
  d.cool-=dt/this.vehicles.length}
 for(const o of this.props)for(const a of o.pts){const m=push(a.p,.05);if(m){a.p=V.add(a.p,m);a.push(V.mul(v.v,.08))}}
 for(const o of this.vehicles){if(o===v)continue;const d=V.sub(v.pos,o.pos);if(Math.abs(d[1])>1.2)continue;
  for(const z of[-hl*.7,0,hl*.7]){const p=v.world([0,.6,z]),l=o.local(p),ex=o.s.hw+hw-Math.abs(l[0]),ez=o.s.hl+.2-Math.abs(l[2]);if(ex<=0||ez<=0)continue;
   const n=V.norm([d[0],0,d[2]]),rel=-V.dot(V.sub(v.v,o.v),n);v.pos=V.add(v.pos,V.mul(n,.04));o.pos=V.sub(o.pos,V.mul(n,.04));
   if(rel>0){v.v=V.add(v.v,V.mul(n,rel*.6));o.v=V.sub(o.v,V.mul(n,rel*.6));if(rel>3){const q=v.local(p);v.dent(q,V.norm([-q[0],0,-q[2]]),rel*.02);o.dent(l,V.norm([-l[0],0,-l[2]]),rel*.02);v.damage(rel*3,this);o.damage(rel*3,this)}}break}}},
render(){const m=MAPS[this.map],sh=this.shake,c={pos:V.add(this.cam.pos,[(Math.random()-.5)*sh*.3,(Math.random()-.5)*sh*.3,0]),yaw:this.cam.yaw,pitch:this.cam.pitch};
 const w=ARSENAL.w,zoom=this.aim&&w?.zoom?w.zoom:1;
 R.begin(c,(1.2+this.kick*.12)*zoom,m.env);if(m.sky)R.sky(c,(1.2+this.kick*.12)*zoom,m.env);R.light(this.flashAt&&this.flash>1?this.flashAt:this.muzzle(),Math.max(0,this.flash));
 for(const b of m.boxes)R.box(...b);
 scenery(m);decor(m);
 for(const z of m.hazards)R.box(z.x,.02,z.z,z.w,.04,z.d,z.c);
 for(const d of this.dolls)d.draw();godsDraw();for(const o of this.props)o.draw();for(const g of this.guns){if(g.holder){const d=g.holder,h=d.pts[6].p,fw=d.job==='aim'?V.norm(V.sub(this.cam.pos,V.add(h,[0,.3,0]))):V.norm(V.add(V.sub(h,d.pts[5].p),[Math.sin(d.yaw)*.3,0,Math.cos(d.yaw)*.3]));drawGun(g.id,V.add(h,V.mul(fw,.03)),fw,[0,1,0])}else drawGun(g.id,g.p,[Math.sin(g.a),0,Math.cos(g.a)],[Math.cos(g.a),0,-Math.sin(g.a)])}for(const v of this.vehicles)v.draw(false);for(const s of this.shots)R.box(...s.p,.18,.18,.18,[.25,.3,.15]);
 FX.draw();R.flush(false);
 // тени-пятна, затем прозрачное
 for(const o of[...this.dolls,...this.props]){const p=o.center?o.center():o.pts[2].p,h=rayWorld(p,[0,-1,0],8);if(!h)continue;const y=p[1]-h.t+.012,r=o.type==='car'?1.7:.55,a=[0,0,0,.35*(1-h.t/8)];
  for(let i=0;i<10;i++){const q=j=>[p[0]+Math.cos(j*.628)*r,y,p[2]+Math.sin(j*.628)*r];R.vert([p[0],y,p[2]],[0,0,0],a);R.vert(q(i),[0,0,0],a);R.vert(q(i+1),[0,0,0],a)}}
 for(const v of this.vehicles){const h=rayWorld(V.add(v.pos,[0,.5,0]),[0,-1,0],8);if(h){const y=v.pos[1]+.5-h.t+.012,q=(x,z)=>{const p=v.world([x*v.s.hw*1.1,0,z*v.s.hl*1.05]);p[1]=y;return p};R.quad(q(-1,-1),q(1,-1),q(1,1),q(-1,1),[0,0,0,.35],[0,0,0])}}
  FX.drawAlpha();beam(this);for(const v of this.vehicles)v.draw(true);R.flush(true);
  if(!this.driving){R.gl.clear(R.gl.DEPTH_BUFFER_BIT);this.viewmodel();R.flush(false)}
  R.bloom();},
viewmodel(){drawViewmodel(this)},
hud(){const a=ARSENAL,w=a.w,al=this.dolls.filter(d=>!d.dead).length;
 $('info').textContent=this.dolls.filter(d=>d.type?.god).map(d=>`${d.type.name}: ${Math.max(0,d.hp/d.type.hp*100|0)}% · `).join('')+`HP ${Math.ceil(this.hp)} · ${MAPS[this.map].name} · живых ${al}/${this.dolls.length} · кровь ${FX.gore} · ${this.fps|0} FPS`;
 $('wep').textContent=w?`${a.names[a.cat]}: ${w.name}${w.mag?'  '+(a.rel?'перезарядка…':a.rounds()+'/'+w.mag):''}`:`RCV4 ▸ ${RCV4.id==='doll'?'NPC: '+NPCS.find(n=>n.id===RCV4.npc).name:RCV4.modes[RCV4.mode][1]}`;
 const v=this.driving||this.nearCar();if(this.driving)$('wep').textContent=`${v.s.name} · ${v.speed*3.6|0} км/ч · ${Math.max(0,v.hp/v.s.hp*100|0)}%`;
 $('note').textContent=this.noteT>0?this.note:v&&!this.driving?`${v.s.name}${v.locked?' · заперто':''}`:''},
frame(t){const real=Math.min(.1,(t-(this.last||t))/1000);this.last=t;this.fps=(this.fps||60)*.95+(real?1/real:60)*.05;
 let idle=false;if(this.paused){}else if(this.hitstop>0)this.hitstop-=real;else{this.acc=Math.min((this.acc||0)+real,.05);idle=this.acc<1/60-.002;while(this.acc>=1/60-.002){this.step(1/60);this.acc=Math.max(0,this.acc-1/60)}}
 if(idle){requestAnimationFrame(t=>this.frame(t));return}
 this.shake=Math.max(0,this.shake-real*1.5);this.kick*=Math.pow(.002,real);this.flash=Math.max(0,this.flash-real*12);this.swing=Math.max(0,this.swing-real*(this.swingRate||5));this.equip=Math.max(0,(this.equip||0)-real*3.5);
 const held=ARSENAL.cat+':'+ARSENAL.idx[ARSENAL.cat];if(held!==this.held_){this.held_=held;this.equip=1;this.swing=0}
 this.render();this.hud();requestAnimationFrame(t=>this.frame(t))}};
