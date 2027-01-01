// Логика оружия. Все параметры берутся из config/weapons.json.
const ARSENAL={cats:['rcv4','melee','small','big','special'],names:['RCV4','Холодное','Малое','Большое','Спец'],cat:0,idx:[0,0,0,0,0],ammo:{},cd:0,rel:0,
get w(){return this.cat?WEAPONS[this.cats[this.cat]][this.idx[this.cat]]:null},
select(c){if(c===this.cat&&c)this.idx[c]=(this.idx[c]+1)%WEAPONS[this.cats[c]].length;this.cat=c;this.rel=0;this.cd=.2;RCV4.held=null},
rounds(){const w=this.w;return w?.mag?(this.ammo[w.id]??=w.mag):null},
reload(){const w=this.w;if(w?.mag&&!this.rel&&this.rounds()<w.mag)this.rel=w.reload},
update(dt,G){this.cd-=dt;if(this.rel){this.rel-=dt;if(this.rel<=0){this.rel=0;this.ammo[this.w.id]=this.w.mag}}
 const w=this.w;if(!G.firing||this.cd>0||this.rel)return;
 if(!w){if(!this.latched){this.latched=true;this.cd=.15;RCV4.fire(G)}return}
 if(w.mag&&this.rounds()<=0){this.reload();return}
 const auto=w.auto||w.kind==='spray';if(!auto&&this.latched)return;this.latched=true;this.cd=w.rate;
 if(w.mag)this.ammo[w.id]--;
 const eye=G.eye(),dir=G.dir();
 G.scare(eye,w.silenced?5:w.range?4:18);
 if(w.kind==='spray'){for(let i=0;i<4;i++)FX.puff(G.muzzle(),V.add(V.mul(dir,7),[Math.random()-.5,Math.random()-.5,Math.random()-.5]),[1,.55,.1],.5,.09);
  for(const d of G.dolls){const to=V.sub(d.pts[0].p,eye),l=V.len(to);if(!d.dead&&l<w.range&&V.dot(V.mul(to,1/l),dir)>.9&&!rayWorld(eye,V.mul(to,1/l),l)){d.blind=7;d.stun=1}}return}
 if(w.kind==='taser'){const h=G.pick(eye,dir,w.range);FX.tracer(G.muzzle(),h.point);if(h.obj instanceof GoreDoll){h.obj.damage(h.part,w.dmg,h.point,dir,1,0);h.obj.shock=w.shock}G.shake=.1;return}
 if(w.range){ // ближний бой
  // комбо: каждый 8-й удар — контратака
  G.combo=(G.combo||0)+1;const counter=G.combo%8===0,set=w.id==='fists'?['jabL','jabR','hookL','jabR','upper','jabL','hookR']:['slashL','slashR','over'];
  G.atk=counter?'counter':set[G.combo%set.length];G.swing=1;G.swingRate=counter?2:4.2;const k=counter?3:1;
  if(counter){this.cd=Math.max(w.rate,.6);G.note='КОНТРАТАКА!';G.noteT=.8;G.kick=1}
  const done=new Set(),side=[Math.cos(G.cam.yaw),0,-Math.sin(G.cam.yaw)];
  for(const o of[0,-(w.arc||0),w.arc||0]){const d=V.norm(V.add(dir,V.mul(side,o))),h=G.pick(eye,d,w.range);
   if(!h.obj||done.has(h.obj))continue;done.add(h.obj);G.hit(h,w.dmg*k,counter?V.norm(V.add(d,[0,.5,0])):d,w.impulse*(counter?2.5:1),w.blood*k);if(w.stun&&h.obj.knock&&h.part<2)h.obj.knock(w.stun);G.hitstop=counter?.18:.06;G.shake=counter?.5:.12+w.impulse*.01}
  return}
 // огнестрел
 G.kick=Math.min(1,G.kick+w.recoil*6);G.cam.pitch+=w.recoil*.6;G.cam.yaw+=(Math.random()-.5)*w.recoil*.3;G.flash=w.silenced?.1:1;G.shake=Math.max(G.shake,w.recoil);
 const m=G.muzzle();
 if(!w.noCasing)FX.casing(m,[Math.cos(G.cam.yaw)*2,2,-Math.sin(G.cam.yaw)*2]);
 for(let i=0;i<(w.pellets||1);i++){const s=()=>(Math.random()-.5)*2*w.spread,d=V.norm(V.add(dir,[s(),s(),s()]));
  if(w.projectile){G.shots.push({p:[...m],v:V.mul(d,w.projectile.speed),w,life:6});continue}
  const h=G.pick(eye,d,120,w.pierce);FX.tracer(m,h.point);
  for(const q of w.pierce?h.all:[h])if(q.obj)G.hit(q,w.dmg,d,w.impulse,10);
  if(h.world)FX.decal(h.point,h.n,.045,[.04,.04,.04])}}};
