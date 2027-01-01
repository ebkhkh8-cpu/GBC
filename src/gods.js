// Божества: полёт, таран, звуковые волны, сужающиеся круги; у греха ещё лазеры и метеориты.
const GODS={rings:[],meteors:[],beams:[]};
{const P=GoreDoll.prototype,baseUpdate=P.update,baseKnock=P.knock,baseSever=P.sever,baseBody=P.bodyThink;
 const isGod=d=>!!d.type?.god,grabbed=d=>d.pin||RCV4.held?.obj===d;
 P.knock=function(t){if(isGod(this)&&t<999&&!grabbed(this))return;baseKnock.call(this,t)};
 P.sever=function(...a){if(!isGod(this))baseSever.apply(this,a)};
 P.bodyThink=function(dt,G){if(isGod(this)){this.initBody();this.faint=0;return}baseBody.call(this,dt,G)};
 P.update=function(dt,G){if(isGod(this)&&!this.dead&&!this.frozen&&!grabbed(this)&&!this.car){this.initBody();this.godUpdate(dt,G)}else{if(isGod(this))this.fly=null;baseUpdate.call(this,dt,G)}};
 // враги: добро бьёт грех (и игрока, если тот напал), грех бьёт всех
 P.godTarget=function(G){const near=a=>a.sort((x,y)=>V.len(V.sub(x.pts[1].p,this.pts[1].p))-V.len(V.sub(y.pts[1].p,this.pts[1].p)))[0];
  const gods=G.dolls.filter(d=>d!==this&&!d.dead&&isGod(d)&&d.type.god!==this.type.god);if(gods.length)return{doll:near(gods)};
  if(this.type.god==='good')return this.provoked?{player:true}:null;
  const rest=G.dolls.filter(d=>d!==this&&!d.dead&&!isGod(d)),d=near(rest),pl=V.len(V.sub(G.cam.pos,this.pts[1].p));
  return d&&V.len(V.sub(d.pts[1].p,this.pts[1].p))<pl?{doll:d}:{player:true}};
 P.godHit=function(G,t,dmg,dir,imp){if(t.player){G.hurt(dmg);return}const d=t.doll,was=d.provoked,at=[...d.pts[1].p];
  d.damage(1,isGod(d)?dmg*4:dmg*3,at,dir,imp,isGod(d)?10:30);d.provoked=was;if(!isGod(d)){d.knock(2.5);for(const a of d.pts)a.push(V.mul(dir,imp*.7))}};
 P.godUpdate=function(dt,G){const good=this.type.god==='good';
  if(!this.fly)this.fly={pos:[this.pts[2].p[0],Math.max(0,this.pts[2].p[1]-1),this.pts[2].p[2]],vel:[0,0,0],st:'hover',t:0,a:0,cd:1};
  const F=this.fly;F.t+=dt;F.cd-=dt;this.down=0;this.power=1;
  const T=this.godTarget(G),tp=T?(T.player?V.add(G.cam.pos,[0,-.4,0]):[...T.doll.pts[1].p]):null,chest=V.add(F.pos,[0,1.3,0]);
  let want=[F.pos[0],1.2+Math.sin(F.t*2)*.15,F.pos[2]],speed=6,tilt=0;
  const next=(st,cd=0)=>{F.st=st;F.t=0;F.hit=false;F.cd=cd};
  if(!T){if(F.st!=='hover')next('hover');want[1]=.2}
  else{const to=V.sub(tp,chest),dist=V.len(to),n=V.mul(to,1/(dist||1));this.yaw=Math.atan2(to[0],to[2]);
   if(F.st==='hover'){want=V.add(tp,[-n[0]*7,1.6,-n[2]*7]);speed=12;tilt=.35;
    if(F.t>1.1){const list=good?['orbit','dash','wave']:['orbit','dash','wave','laser','meteor','laser'];next(list[Math.random()*list.length|0]);F.a=Math.atan2(chest[0]-tp[0],chest[2]-tp[2]);F.r=9;F.aim=[...tp]}}
   // круги вокруг цели, радиус сужается, в конце добивающий удар
   else if(F.st==='orbit'){F.r=Math.max(1.1,9-F.t*3);F.a+=dt*(3+F.t*2.4);want=V.add(tp,[Math.sin(F.a)*F.r,-1.1+Math.max(0,F.r-2)*.18,Math.cos(F.a)*F.r]);speed=30;tilt=1.25;
    this.yaw=F.a+1.5708;if(F.r<=1.2){this.godHit(G,T,34,V.norm(V.add(n,[0,.4,0])),14);this.shockwave(G,tp,3,good,0);next('hover')}}
   // таран телом на скорости
   else if(F.st==='dash'){if(F.t<.35){want=V.add(chest,[-n[0]*2,-1,-n[2]*2]);speed=8;F.aim=[...tp];F.dir=n}else{want=V.add(F.aim,V.add(V.mul(F.dir,6),[0,-1.3,0]));speed=34;tilt=1.45;this.yaw=Math.atan2(F.dir[0],F.dir[2]);
      if(!F.hit&&dist<1.7){F.hit=true;this.godHit(G,T,28,V.norm(V.add(F.dir,[0,.35,0])),18);G.shake=Math.max(G.shake,.35)}}if(F.t>1.1)next('hover')}
   // звуковая волна
   else if(F.st==='wave'){want=V.add(tp,[-n[0]*3.5,.2,-n[2]*3.5]);speed=14;if(F.t>.7&&!F.hit){F.hit=true;this.shockwave(G,chest,9,good,18)}if(F.t>1.2)next('hover')}
   else if(F.st==='laser'){want=V.add(tp,[-n[0]*6,2,-n[2]*6]);speed=7;
    if(F.t>.4){for(let j=0;j<3;j++)F.aim[j]+=(tp[j]-F.aim[j])*Math.min(1,dt*3.5);const e=this.pts[0].p,side=[Math.cos(this.yaw)*.055,0,-Math.sin(this.yaw)*.055],d=V.norm(V.sub(F.aim,e)),w=rayWorld(e,d,40);
     const len=Math.min(w?w.t:40,V.len(V.sub(F.aim,e))+1.5),end=V.add(e,V.mul(d,len));for(const s of[-1,1])GODS.beams.push([V.add(e,V.mul(side,s)),end]);
     if(Math.random()<.4)FX.puff(end,[0,1,0],[2,.5,.1],.25,.07);if(w&&w.t<=len+.1&&Math.random()<.2)FX.decal(end,w.n,.14,[.03,.02,.02]);
     if(F.cd<=0&&raySphere(e,d,tp,.6)!==null&&!(w&&w.t<V.len(V.sub(tp,e))-.6)){F.cd=.25;this.godHit(G,T,6,d,2)}}if(F.t>2.6)next('hover')}
   else if(F.st==='meteor'){want=[chest[0],3.4,chest[2]];speed=7;if(F.t>.6&&!F.hit){F.hit=true;for(let i=0;i<6;i++){const q=V.add(tp,[(Math.random()-.5)*(i?7:0),0,(Math.random()-.5)*(i?7:0)]),from=V.add(q,[7,22+i*5,-5]);GODS.meteors.push({p:from,v:V.mul(V.norm(V.sub(q,from)),26),life:4,by:this})}}if(F.t>2.2)next('hover')}}
  // движение: плавный разгон, не уходить под землю и за края карты
  const dv=V.sub(want,F.pos),l=V.len(dv),v=V.mul(dv,Math.min(speed,l*6)/(l||1)),k=Math.min(1,dt*(F.st==='dash'||F.st==='orbit'?12:5));
  F.vel=V.add(F.vel,V.mul(V.sub(v,F.vel),k));F.pos=V.add(F.pos,V.mul(F.vel,dt));const lim=W.boxes[0][3]/2-1.4;
  F.pos[0]=Math.max(-lim,Math.min(lim,F.pos[0]));F.pos[2]=Math.max(-lim,Math.min(lim,F.pos[2]));F.pos[1]=Math.max(0,F.pos[1]);
  this.root=[F.pos[0],F.pos[1],F.pos[2]];
  const c=Math.cos(this.yaw),s=Math.sin(this.yaw),ct=Math.cos(tilt),st=Math.sin(tilt),air=F.pos[1]>.4;
  POSE.forEach((q,i)=>{let[x,y,z]=q;if(air&&tilt<.6){if(i===4||i===6){x*=1.6;y+=.08}if(i===7||i===8){z-=.05}if(i===10){y+=.14;z-=.14}if(i===9){y+=.08;z+=.08}}
   if(tilt>1&&(i===6||i===5)){x=i===6?.16:.26;y=i===6?2.08:1.72;z=.06}if(F.st==='wave'&&F.t>.4&&(i===4||i===6)){x*=2.4;y=1.5}if(F.st==='meteor'&&(i===4||i===6)){x*=1.3;y=2}
   const yy=y-1.2,y2=1.2+yy*ct-z*st,z2=yy*st+z*ct,a=this.pts[i],t=[F.pos[0]+x*c+z2*s,F.pos[1]+y2,F.pos[2]-x*s+z2*c];a.o=[...a.p];a.p=t});
  if(l>3&&Math.random()<dt*30)FX.puff(this.pts[2].p,[0,0,0],good?[2,1.6,.4]:[1.6,.05,.02],.4,.09);
  if(F.st==='dash'&&F.t>.35&&T&&!F.hit)for(const a of this.pts){const m=V.len(V.sub(a.p,tp));if(m<1){F.hit=true;this.godHit(G,T,28,V.norm(V.add(F.dir,[0,.35,0])),18);break}}
  npcThink(this,dt,G);this.bleed=0;for(const w of this.wounds)w.t=Math.min(w.t,1)};
 P.shockwave=function(G,p,r,good,dmg){GODS.rings.push({p:[...p],r:.3,max:r,c:good?[2,1.7,.5,.8]:[2,.15,.1,.8]});G.shake=Math.max(G.shake,.25);if(!dmg)return;
  const push=(q)=>V.norm(V.add(V.sub(q,p),[0,.6,0]));
  for(const d of G.dolls){if(d===this||d.dead||d.frozen||d.type?.god===this.type.god||V.len(V.sub(d.pts[1].p,p))>r)continue;this.godHit(G,{doll:d},dmg*.7,push(d.pts[1].p),12)}
  for(const o of[...G.props,...G.vehicles]){const c=o.center();if(o.frozen||V.len(V.sub(c,p))>r)continue;if(o instanceof Vehicle)o.v=V.add(o.v,V.mul(push(c),9));else for(const a of o.pts)a.push(V.mul(push(c),11))}
  if(V.len(V.sub(G.cam.pos,p))<r&&(!good||this.provoked))G.hurt(dmg)};
}
function godsStep(dt,G){GODS.beams=[];for(const r of GODS.rings)r.r+=dt*22;GODS.rings=GODS.rings.filter(r=>r.r<r.max);
 for(const m of[...GODS.meteors]){m.life-=dt;const l=V.len(m.v)*dt,d=V.norm(m.v),w=rayWorld(m.p,d,l);m.p=V.add(m.p,V.mul(m.v,dt));FX.puff(m.p,[0,.5,0],[2,.6,.08],.35,.22);
  if(w||m.p[1]<.1||m.life<=0){m.life=0;const q=[m.p[0],Math.max(.1,m.p[1]),m.p[2]],was=G.dolls.map(x=>[x,x.provoked,x===m.by||x.type?.god===m.by.type.god?x.hp:null]);
   G.explode(q,3.8,90,14);for(const[x,pr,hp]of was){x.provoked=pr;if(hp!==null)x.hp=hp}if(V.len(V.sub(G.cam.pos,q))<3.8)G.hurt(30)}}
 GODS.meteors=GODS.meteors.filter(m=>m.life>0)}
function godsDraw(){for(const m of GODS.meteors){R.box(...m.p,.6,.6,.6,[.16,.09,.06]);R.box(m.p[0]+.1,m.p[1]+.1,m.p[2],.5,.42,.72,[2.2,.5,.05])}
 for(const[a,b]of GODS.beams){R.bone(a,b,.012,[2.6,.08,.04]);R.bone(a,b,.028,[2.4,.05,.02,.35])}
 for(const r of GODS.rings){for(let i=0;i<24;i++){const q=j=>V.add(r.p,[Math.cos(j*.2618)*r.r,0,Math.sin(j*.2618)*r.r]);R.bone(q(i),q(i+1),.05+.08*(1-r.r/r.max),r.c)}}}
