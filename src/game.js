const $=id=>document.getElementById(id);
const G={cam:{pos:[0,1.65,8],yaw:0,pitch:0},vy:0,dolls:[],props:[],shots:[],map:0,firing:false,sticky:false,shake:0,kick:0,flash:0,hitstop:0,swing:0,keys:{},move:[0,0],
load(i){this.map=(i+MAPS.length)%MAPS.length;const m=MAPS[this.map];W.boxes=m.boxes;FX.clear();RCV4.held=null;this.shots=[];
 this.dolls=m.dolls.map(p=>new GoreDoll(p));this.props=[new Prop('crate',V.add(m.spawn,[-3,0,-6])),new Prop('barrel',V.add(m.spawn,[3,0,-7]))];
 this.cam={pos:V.add(m.spawn,[0,1.65,0]),yaw:0,pitch:-.1};this.vy=0},
dir(){const{yaw:y,pitch:p}=this.cam;return[-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)]},
eye(){return[...this.cam.pos]},
muzzle(){const y=this.cam.yaw;return V.add(this.cam.pos,V.add(V.mul(this.dir(),.7),[Math.cos(y)*.22,-.18,-Math.sin(y)*.22]))},
pick(o,d,max,pierce){const wh=rayWorld(o,d,max),lim=wh?wh.t:max,all=[];
 for(const doll of this.dolls){let best=null;doll.pts.forEach((a,i)=>{const t=raySphere(o,d,a.p,i<3?.24:.17);if(t!==null&&t<lim&&(!best||t<best.t))best={t,obj:doll,part:i}});if(best)all.push(best)}
 for(const pr of this.props){const t=raySphere(o,d,pr.center(),pr.radius);if(t!==null&&t<lim){let part=0,b=9e9;const q=V.add(o,V.mul(d,t));pr.pts.forEach((a,i)=>{const l=V.len(V.sub(a.p,q));if(l<b){b=l;part=i}});all.push({t,obj:pr,part})}}
 all.sort((a,b)=>a.t-b.t);all.forEach(h=>h.point=V.add(o,V.mul(d,h.t)));
 const h=all[0]||{t:lim,point:V.add(o,V.mul(d,lim)),world:!!wh,n:wh?wh.n:[0,1,0]};h.n=h.n||V.mul(d,-1);return Object.assign({},h,{all:pierce?all:[h]})},
hit(h,dmg,dir,imp,blood){const o=h.obj;if(o.frozen)return;
 if(o instanceof GoreDoll){o.damage(h.part,dmg,h.point,dir,imp,blood);$('hit').style.opacity=1;setTimeout(()=>$('hit').style.opacity=0,90)}
 else{o.pts[h.part].push(V.mul(dir,imp*1.5));o.hp-=dmg;if(o.hp<=0){this.remove(o);if(o.d.boom)this.explode(o.center(),o.d.boom,120,16)}}},
remove(o){this.dolls=this.dolls.filter(x=>x!==o);this.props=this.props.filter(x=>x!==o);if(RCV4.held?.obj===o)RCV4.held=null},
explode(p,r,dmg,imp){this.flash=1.5;this.flashAt=p;this.shake=Math.max(this.shake,Math.max(0,.6-V.len(V.sub(p,this.cam.pos))*.02));
 for(let i=0;i<40;i++)FX.puff(p,[(Math.random()-.5)*9,Math.random()*6,(Math.random()-.5)*9],i<20?[1,.55,.1]:[.2,.2,.2],.3+Math.random()*.6,.4);
 FX.decal([p[0],Math.max(0,p[1]-.3),p[2]],[0,1,0],r*.35,[.03,.03,.03]);
 for(const d of[...this.dolls]){const to=V.sub(d.pts[1].p,p),l=V.len(to);if(l<r&&!d.frozen){const k=1-l/r,n=V.norm(V.add(to,[0,1,0]));d.damage(1,dmg*k,d.pts[1].p,n,imp*k,30*k);d.knock(2);for(const a of d.pts)a.push(V.mul(n,imp*k*.8))}}
 for(const o of[...this.props]){if(!this.props.includes(o))continue;const to=V.sub(o.center(),p),l=V.len(to);if(l<r&&!o.frozen){for(const a of o.pts)a.push(V.mul(V.norm(V.add(to,[0,1,0])),imp*(1-l/r)));o.hp-=dmg*(1-l/r);if(o.hp<=0){this.remove(o);if(o.d.boom)this.explode(o.center(),o.d.boom,120,16)}}}},
player(dt){const k=this.keys,c=this.cam,m=MAPS[this.map];
 let f=this.move[1]+(k.KeyW?1:0)-(k.KeyS?1:0),s=this.move[0]+(k.KeyD?1:0)-(k.KeyA?1:0);const sp=(k.ShiftLeft?8:4.8)*dt;
 const sy=Math.sin(c.yaw),cy=Math.cos(c.yaw),feet=c.pos[1]-1.65;
 const free=(x,z,y)=>!W.boxes.some(b=>Math.abs(x-b[0])<b[3]/2+.3&&Math.abs(z-b[2])<b[5]/2+.3&&y+.02<b[1]+b[4]/2&&y+1.7>b[1]-b[4]/2);
 for(const[axis,d]of[[0,(-sy*f+cy*s)*sp],[2,(-cy*f-sy*s)*sp]]){const p=[...c.pos];p[axis]+=d;
  if(free(p[0],p[2],feet))c.pos=p;else if(free(p[0],p[2],feet+.36)&&this.ground){c.pos=[p[0],p[1]+.36,p[2]]}}
 this.vy-=W.grav*dt;if((k.Space||this.jump)&&this.ground)this.vy=7;this.jump=false;
 let y=c.pos[1]-1.65+this.vy*dt;this.ground=false;
 if(!free(c.pos[0],c.pos[2],y)){if(this.vy<0){let top=-99;for(const b of W.boxes)if(Math.abs(c.pos[0]-b[0])<b[3]/2+.3&&Math.abs(c.pos[2]-b[2])<b[5]/2+.3){const t=b[1]+b[4]/2;if(t<=c.pos[1]-1.65+.05&&t>top)top=t}y=top>-99?top:c.pos[1]-1.65;this.ground=true}else y=c.pos[1]-1.65;this.vy=0}
 c.pos[1]=y+1.65;if(y<-10)this.load(this.map)},
step(dt){this.player(dt);ARSENAL.update(dt,this);RCV4.update(this);
 for(const d of this.dolls){d.update(dt,this);for(const z of MAPS[this.map].hazards){const p=d.pts[2].p;if(!d.frozen&&Math.abs(p[0]-z.x)<z.w/2&&Math.abs(p[2]-z.z)<z.d/2&&p[1]<1.2){d.hp-=z.dps*dt;if(d.dead)d.knock(999);if(Math.random()<dt*20)FX.puff(p,[0,1.5,0],z.c,.7,.18)}}}
 for(const o of this.props)o.update(dt);
 // куклы не проходят сквозь пропы
 for(const o of this.props){const c=o.center(),r=o.radius;for(const d of this.dolls)for(const a of d.pts){const to=V.sub(a.p,c),l=V.len(to),m=r+a.r;if(l<m&&l>0){a.p=V.add(c,V.mul(to,m/l))}}}
 for(const s of this.shots){s.life-=dt;s.v[1]-=s.w.projectile.gravity*dt;const l=V.len(s.v)*dt,d=V.norm(s.v),h=this.pick(s.p,d,l);
  if(h.obj||h.world){s.life=0;this.explode(V.sub(h.point,V.mul(d,.15)),s.w.projectile.radius,s.w.dmg,s.w.impulse)}else{s.p=V.add(s.p,V.mul(s.v,dt));FX.puff(s.p,[0,0,0],[.7,.7,.7],.35,.1)}}
 this.shots=this.shots.filter(s=>s.life>0);FX.update(dt)},
render(){const m=MAPS[this.map],sh=this.shake,c={pos:V.add(this.cam.pos,[(Math.random()-.5)*sh*.3,(Math.random()-.5)*sh*.3,0]),yaw:this.cam.yaw,pitch:this.cam.pitch};
 const w=ARSENAL.w,zoom=this.aim&&w?.zoom?w.zoom:1;
 R.begin(c,(1.2+this.kick*.12)*zoom,m.env);R.light(this.flashAt&&this.flash>1?this.flashAt:this.muzzle(),Math.max(0,this.flash));
 for(const b of m.boxes)R.box(...b);
 for(const z of m.hazards)R.box(z.x,.02,z.z,z.w,.04,z.d,z.c);
 for(const d of this.dolls)d.draw();for(const o of this.props)o.draw();for(const s of this.shots)R.box(...s.p,.18,.18,.18,[.25,.3,.15]);
 FX.draw();this.viewmodel();R.flush(false);
 // тени-пятна, затем прозрачное
 for(const o of[...this.dolls,...this.props]){const p=o.center?o.center():o.pts[2].p,h=rayWorld(p,[0,-1,0],8);if(!h)continue;const y=p[1]-h.t+.012,r=o.type==='car'?1.7:.55,a=[0,0,0,.35*(1-h.t/8)];
  for(let i=0;i<10;i++){const q=j=>[p[0]+Math.cos(j*.628)*r,y,p[2]+Math.sin(j*.628)*r];R.vert([p[0],y,p[2]],[0,0,0],a);R.vert(q(i),[0,0,0],a);R.vert(q(i+1),[0,0,0],a)}}
 FX.drawAlpha();R.flush(true)},
viewmodel(){const w=ARSENAL.w,d=this.dir(),y=this.cam.yaw,r=[Math.cos(y),0,-Math.sin(y)],u=V.cross(r,d),e=this.cam.pos;
 const at=(x,h,z)=>V.add(e,V.add(V.mul(r,x),V.add(V.mul(u,h),V.mul(d,z)))),k=this.kick*.08,sw=this.swing;
 if(!w){R.bone(at(.2,-.2,.3),at(.16,-.16,.55),.035,[.15,.16,.2]);R.bone(at(.16,-.12,.5),at(.16,-.12,.57),.018,[.1,.9,1]);return}
 if(w.range&&!w.kind){R.bone(at(.25-sw*.3,-.25,.45),at(.22-sw*.4,-.25+w.len*.4*(1-sw),.45+w.len*(.2+sw*.5)),.018,[.75,.76,.8]);return}
 const big=ARSENAL.cat===3,L=big?.45:.22;R.bone(at(.2,-.2,.4-k),at(.17,-.17,.4+L-k),big?.035:.025,[.13,.13,.14]);R.bone(at(.2,-.3,.38-k),at(.2,-.21,.42-k),.022,[.3,.2,.12])},
hud(){const a=ARSENAL,w=a.w,al=this.dolls.filter(d=>!d.dead).length;
 $('info').textContent=`${MAPS[this.map].name} · живых ${al}/${this.dolls.length} · кровь ${FX.gore} · ${this.fps|0} FPS`;
 $('wep').textContent=w?`${a.names[a.cat]}: ${w.name}${w.mag?'  '+(a.rel?'перезарядка…':a.rounds()+'/'+w.mag):''}`:`RCV4 ▸ ${RCV4.modes[RCV4.mode][1]}`},
frame(t){const real=Math.min(.1,(t-(this.last||t))/1000);this.last=t;this.fps=(this.fps||60)*.95+(real?1/real:60)*.05;
 if(this.hitstop>0)this.hitstop-=real;else{this.acc=Math.min((this.acc||0)+real,.05);while(this.acc>=1/60){this.step(1/60);this.acc-=1/60}}
 this.shake=Math.max(0,this.shake-real*1.5);this.kick*=Math.pow(.002,real);this.flash=Math.max(0,this.flash-real*12);this.swing=Math.max(0,this.swing-real*5);
 this.render();this.hud();requestAnimationFrame(t=>this.frame(t))}};
