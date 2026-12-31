// Внешний вид GoreDoll, руки игрока и модели оружия.
Object.assign(R,{
 // брусок вдоль a→b: w — ширина по side, d — толщина; w2/d2 — размеры у конца b
 limb(a,b,side,w,d,c,w2=w,d2=d){const u=V.norm(V.sub(b,a));let s=V.norm(V.sub(side,V.mul(u,V.dot(side,u))));const f=V.cross(s,u),k=[];
  for(let i=0;i<8;i++){const e=i&2;k.push(V.add(e?b:a,V.add(V.mul(s,((i&1)?.5:-.5)*(e?w2:w)),V.mul(f,((i&4)?.5:-.5)*(e?d2:d)))))}this.hexa(k,c)},
 cyl(a,b,r,c,n=8){const u=V.norm(V.sub(b,a)),s=V.norm(V.cross(u,Math.abs(u[1])>.9?[1,0,0]:[0,1,0])),t=V.cross(u,s),
  p=(o,i)=>V.add(o,V.add(V.mul(s,Math.cos(i/n*6.283)*r),V.mul(t,Math.sin(i/n*6.283)*r)));
  for(let i=0;i<n;i++){this.quad(p(a,i),p(a,i+1),p(b,i+1),p(b,i),c,V.norm(V.sub(p(a,i+.5),a)));for(const[o,m]of[[a,V.mul(u,-1)],[b,u]])for(const q of[o,p(o,i),p(o,i+1)])this.vert(q,m,c)}}});
const SKINS=[[.87,.65,.5],[.93,.76,.62],[.66,.46,.32],[.45,.3,.2]],HAIRS=[[.1,.07,.05],[.3,.16,.07],[.75,.6,.3],[.45,.12,.05],[.55,.55,.55]],
SHIRTS=[[.85,.7,.25],[.09,.09,.11],[.8,.8,.82],[.15,.35,.65],[.6,.1,.12],[.2,.45,.22],[.45,.25,.6]],PANTSC=[[.08,.08,.1],[.17,.22,.36],[.35,.27,.18],[.3,.3,.33]];
const pick1=a=>a[Math.random()*a.length|0];
function makeLook(){return{skin:pick1(SKINS),hair:pick1(HAIRS),shirt:pick1(SHIRTS),pants:pick1(PANTSC),long:Math.random()<.55,style:Math.random()*3|0,jacket:Math.random()<.3}}
GoreDoll.prototype.draw=function(){
 const p=this.pts.map(a=>a.p),L=this.look_,pale=this.dead?.82:1,tint=c=>this.frozen?[c[0]*.5,c[1]*.7,c[2]*.5+.5]:V.mul(c,pale);
 const up=V.norm(V.sub(p[1],p[2])),upright=this.car||this.standing,a=this.yaw+(upright?0:0);
 const f=upright?[Math.sin(a),0,Math.cos(a)]:V.norm(V.cross(V.sub(p[5],p[3]),up)),r=V.norm(V.cross(up,f));
 const on=(o,x,y,z=0)=>V.add(o,V.add(V.mul(r,x),V.add(V.mul(up,y),V.mul(f,z))));
 const shirt=tint(L.shirt),skin=tint(L.skin),pants=tint(L.pants),shoe=tint([.12,.09,.08]);
 // торс: грудь, живот, ремень, таз
 R.limb(on(p[1],0,-.2),on(p[1],0,.17),r,.34,.21,shirt,.46,.24);R.limb(on(p[2],0,.05),on(p[1],0,-.2),r,.33,.2,shirt,.34,.21);
 R.limb(on(p[2],0,-.08),on(p[2],0,.05),r,.34,.215,pants);R.limb(on(p[2],0,.02),on(p[2],0,.065),r,.35,.225,tint([.1,.06,.04]));
 if(L.jacket){R.limb(on(p[1],0,-.18,.122),on(p[1],0,.16,.122),r,.02,.012,tint([.85,.85,.85]),.16,.012);R.limb(on(p[1],0,-.14,.135),on(p[1],0,.14,.135),r,.035,.008,tint([.6,.05,.05]))}
 for(const[s,el,ha,kn,ft]of[[-1,3,4,7,8],[1,5,6,9,10]]){
  const sh=on(p[1],s*.29,.09);R.limb(sh,p[el],r,.13,.13,shirt,.11,.11);R.limb(p[el],p[ha],r,.105,.105,L.long?shirt:skin,.085,.085);
  const d=V.norm(V.sub(p[ha],p[el])),h=V.add(p[ha],V.mul(d,.07));R.limb(p[ha],h,f,.095,.05,skin);
  for(let i=-1.5;i<2;i++){const b=V.add(h,V.mul(f,i*.023));R.limb(b,V.add(b,V.mul(d,.065-Math.abs(i)*.008)),f,.018,.025,skin)}
  R.limb(V.add(p[ha],V.mul(f,.045)),V.add(h,V.mul(f,.085)),f,.024,.024,skin);
  const hip=on(p[2],s*.095,-.04);R.limb(hip,p[kn],r,.16,.17,pants,.13,.13);R.limb(p[kn],p[ft],r,.13,.13,pants,.11,.11);
  R.limb(on(p[ft],0,-.04,-.08),on(p[ft],0,-.04,.17),r,.135,.1,shoe,.125,.07)}
 // голова
 const hu=V.norm(V.sub(p[0],p[1]));let hf=upright?[Math.sin(this.yaw+this.look),0,Math.cos(this.yaw+this.look)]:f;
 const hr=V.norm(V.cross(hu,hf));hf=V.cross(hr,hu);
 const at=(x,y,z=0)=>V.add(p[0],V.add(V.mul(hr,x),V.add(V.mul(hu,y),V.mul(hf,z)))),bx=(x,y,z,w,h,d,c)=>R.limb(at(x,y-h/2,z),at(x,y+h/2,z),hr,w,d,c);
 const face=this.shock>0?[.6,.8,1]:this.blind>0?[.95,.4,.35]:L.skin,hair=tint(L.hair),ink=[.05,.03,.03],scared=this.fear>0&&!this.dead;
 R.limb(on(p[1],0,.15),at(0,-.15),r,.12,.11,skin);
 bx(0,0,0,.3,.31,.28,tint(face));
 bx(0,.17,-.005,.32,.06,.3,hair);bx(0,.04,-.15,.31,.26,.035,hair);bx(0,.14,.145,.3,.04,.012,hair);
 for(const s of[-1,1]){bx(s*.163,.0,-.01,.028,.07,.05,skin);bx(s*.152,.07,-.04,.012,.14,.18,hair)}
 if(L.style===1){bx(0,-.09,-.16,.32,.2,.05,hair);for(const s of[-1,1])bx(s*.155,-.06,-.08,.03,.16,.1,hair)}
 if(L.style===2){bx(0,.22,0,.32,.06,.3,shirt);bx(0,.2,.18,.24,.02,.1,shirt)}
 for(const s of[-1,1]){const x=s*.068;
  if(this.dead){bx(x,.025,.143,.055,.012,.008,ink);continue}
  const h=scared?.062:.034;bx(x,.025,.142,.062,h,.008,[.97,.97,.97]);bx(x,.025,.148,scared?.018:.028,scared?.022:.03,.006,[.15,.2,.3]);
  R.limb(at(x-s*.038,.082+(scared?.04:0),.145),at(x+s*.036,.082,.145),hu,.016,.012,hair)}
 bx(0,-.03,.152,.038,.062,.03,V.mul(tint(face),.92));
 if(scared){bx(0,-.098,.143,.07,.06,.008,ink);bx(0,-.076,.149,.055,.012,.006,[.95,.95,.95]);if(Math.sin(this.ft*5)>0)bx(.12,.07,.148,.02,.045,.01,[.5,.75,1])}
 else bx(0,-.092,.143,.085,.016,.008,[.45,.2,.18]);
 for(const w of this.wounds)R.box(...V.add(p[w.part],w.off),.09,.09,.09,[.42,0,0])};

const M={k:[.07,.07,.08],g:[.23,.24,.27],s:[.62,.64,.68],w:[.5,.29,.13],t:[.66,.55,.36],o:[.25,.3,.16],r:[.75,.08,.06],c:[.1,.9,1],y:[.95,.75,.1],b:[.85,.88,.92]};
// b: брусок [x,y,z,ширина,высота,длина,цвет,наклон]; c: цилиндр [x,y,z0,z1,радиус,цвет]
const b=(...a)=>['b',...a],c=(...a)=>['c',...a];
const rifle=(body,wood)=>[b(0,.04,.1,.06,.09,.34,body),b(0,-.06,0,.045,.13,.06,M.k,.35),b(0,.03,-.17,.05,.09,.2,wood),b(0,.01,-.28,.055,.14,.04,M.k)];
const GUNS={
fists:{m:[]},
g17:{m:[b(0,.04,.08,.05,.065,.23,M.k),b(0,.077,.08,.042,.012,.22,M.g),b(0,-.05,0,.048,.13,.065,M.g,.28),b(0,-.012,.08,.012,.012,.07,M.k),b(0,.092,.18,.01,.018,.012,M.y),c(0,.045,.19,.21,.013,M.k)],l:.21},
deagle:{m:[b(0,.05,.11,.065,.09,.3,M.s),b(0,.103,.12,.03,.016,.28,M.g),b(0,-.06,0,.055,.15,.08,M.k,.28),b(0,-.015,.09,.014,.014,.08,M.g),c(0,.055,.26,.275,.02,M.k)],l:.27},
revolver:{m:[c(0,.045,.03,.13,.048,M.s),c(0,.065,.12,.34,.019,M.s),b(0,.033,.23,.022,.025,.22,M.g),b(0,.06,.02,.035,.06,.12,M.g),b(0,-.05,-.02,.048,.14,.065,M.w,.4),b(0,.098,-.04,.014,.04,.02,M.k)],l:.34},
uzi:{m:[b(0,.04,.08,.065,.1,.28,M.g),b(0,-.09,.03,.045,.2,.06,M.k),b(0,.1,.08,.018,.018,.2,M.k),c(0,.05,.22,.3,.018,M.k),b(0,.03,-.11,.02,.03,.12,M.s)],l:.3},
silenced:{m:[b(0,.04,.07,.05,.068,.22,M.t),b(0,-.05,0,.048,.13,.065,M.k,.28),c(0,.045,.18,.38,.028,M.k),c(0,.045,.22,.24,.031,M.g),b(0,-.012,.11,.03,.03,.05,M.g)],l:.38},
ak:{m:[...rifle(M.g,M.w),b(0,-.07,.17,.04,.11,.075,M.k,-.25),b(0,-.16,.205,.04,.09,.07,M.k,-.6),b(0,.035,.36,.056,.065,.18,M.w),c(0,.06,.45,.68,.014,M.k),c(0,.092,.27,.5,.014,M.g),b(0,.105,.62,.012,.06,.015,M.k),b(0,.1,.2,.02,.025,.04,M.k)],l:.68},
m4:{m:[...rifle(M.k,M.k),b(0,-.09,.19,.04,.17,.07,M.g,-.12),b(0,.04,.39,.062,.07,.24,M.g),...[.31,.36,.41,.46].map(z=>b(0,.078,z,.066,.008,.022,M.k)),c(0,.045,.5,.66,.013,M.k),b(0,.11,.1,.04,.05,.09,M.k),b(0,.115,.146,.022,.022,.006,M.r),b(0,.09,.54,.012,.07,.02,M.k)],l:.66},
bullpup:{m:[b(0,.03,0,.07,.13,.5,M.o),b(0,-.07,.1,.045,.1,.065,M.k,.3),b(0,-.08,-.17,.04,.14,.08,M.g,-.1),b(0,.135,.08,.03,.035,.24,M.k),b(0,.1,.0,.02,.05,.03,M.k),b(0,.1,.17,.02,.05,.03,M.k),c(0,.04,.25,.46,.015,M.k)],l:.46},
pump:{m:[b(0,.04,.06,.06,.09,.24,M.g),b(0,.0,-.14,.055,.09,.2,M.w,-.15),b(0,-.05,-.01,.045,.1,.06,M.w,.4),c(0,.065,.18,.72,.022,M.k),c(0,.02,.18,.62,.019,M.g),b(0,.018,.4,.065,.06,.17,M.w),...[.34,.38,.42,.46].map(z=>b(0,.018,z,.07,.064,.012,M.k))],l:.72},
autoshot:{m:[b(0,.04,.12,.08,.11,.42,M.k),b(0,-.07,0,.05,.13,.065,M.g,.3),c(0,-.07,.14,.26,.08,M.g),c(0,.055,.33,.56,.026,M.g),b(0,.12,.12,.025,.03,.25,M.g),b(0,.02,-.17,.06,.11,.16,M.k)],l:.56},
sniper:{m:[b(0,.02,.06,.065,.09,.42,M.o),b(0,.0,-.23,.055,.13,.2,M.o),b(0,-.07,-.04,.045,.11,.06,M.k,.4),c(0,.05,.26,.92,.016,M.k),c(0,.05,.86,.94,.028,M.g),c(0,.14,-.03,.27,.03,M.k),c(0,.14,.25,.31,.043,M.k),c(0,.14,-.08,-.02,.038,M.k),b(0,.14,.312,.05,.05,.004,M.c),b(0,.09,.03,.02,.05,.03,M.g),b(0,.09,.19,.02,.05,.03,M.g),b(.06,.05,0,.07,.018,.018,M.s)],l:.94},
dmr:{m:[...rifle(M.t,M.t),b(0,-.07,.16,.045,.11,.08,M.k),b(0,.04,.37,.06,.065,.2,M.t),c(0,.045,.46,.76,.014,M.k),c(0,.125,.02,.24,.025,M.k),c(0,.125,.23,.27,.033,M.k),b(0,.095,.12,.02,.03,.05,M.g)],l:.76},
lmg:{m:[b(0,.04,.1,.09,.12,.44,M.g),b(-.095,-.05,.14,.1,.13,.15,M.o),...[0,1,2,3].map(i=>b(-.05+i*.012,.04+i*.014,.14,.018,.025,.1,M.y)),b(0,-.07,0,.05,.12,.06,M.k,.3),b(0,.02,-.22,.06,.13,.22,M.k),c(0,.06,.32,.76,.024,M.k),...[.38,.43,.48,.53].map(z=>c(0,.06,z,z+.02,.036,M.g)),b(-.04,-.08,.52,.015,.2,.02,M.k,.3),b(.04,-.08,.52,.015,.2,.02,M.k,.3),b(0,.14,.1,.02,.02,.2,M.k)],l:.76},
gl:{m:[c(0,.02,.05,.25,.095,M.g),...[0,1,2,3,4,5].map(i=>c(Math.cos(i*1.047)*.06,.02+Math.sin(i*1.047)*.06,.251,.256,.024,M.y)),c(0,.08,.25,.5,.04,M.o),b(0,-.11,.0,.05,.13,.065,M.k,.3),b(0,-.09,.34,.045,.11,.05,M.k),b(0,.03,-.14,.04,.07,.2,M.k)],l:.5},
rpg:{m:[c(0,.06,-.32,.5,.045,M.o),c(0,.06,-.4,-.32,.07,M.g),c(0,.06,-.06,.2,.056,M.w),c(0,.06,.5,.6,.035,M.o),c(0,.06,.58,.72,.075,M.o),c(0,.06,.72,.77,.045,M.r),c(0,.06,.77,.8,.018,M.s),b(0,-.05,0,.045,.13,.06,M.k,.3),b(0,-.05,.2,.04,.12,.055,M.w),b(-.06,.14,.1,.025,.07,.08,M.k)],l:.8},
pepper:{m:[c(0,.0,-.02,.02,.0,M.k),b(0,-.01,.02,.075,.17,.075,M.r),b(0,-.01,.02,.078,.05,.078,M.b),b(0,.09,.02,.055,.035,.055,M.k),b(0,.112,.01,.03,.015,.04,M.y)],l:.07},
taser:{m:[b(0,.04,.07,.07,.09,.2,M.y),b(0,-.06,0,.05,.13,.065,M.k,.3),b(0,.04,.18,.075,.07,.025,M.k),b(-.018,.05,.2,.012,.012,.02,M.s),b(.018,.05,.2,.012,.012,.02,M.s),b(0,.09,.05,.03,.012,.08,M.k)],l:.2},
knife:{m:[b(0,0,0,.035,.04,.12,M.k),b(0,0,.066,.07,.05,.016,M.g),b(0,.005,.19,.008,.045,.23,M.b),b(0,-.005,.32,.008,.025,.05,M.b,-.3)]},
bat:{m:[c(0,0,-.08,.2,.022,M.k),c(0,0,.2,.4,.032,M.w),c(0,0,.4,.72,.047,M.w),c(0,0,-.1,-.08,.035,M.w)]},
crowbar:{m:[c(0,0,-.08,.58,.02,M.r),b(0,.04,.6,.035,.1,.04,M.r,.4),b(0,.1,.57,.035,.035,.09,M.r),b(0,-.02,-.11,.035,.02,.08,M.s,-.4)]},
axe:{m:[c(0,0,-.1,.62,.022,M.w),b(0,.01,.55,.045,.11,.1,M.r),b(0,.1,.55,.02,.09,.15,M.r),b(0,.155,.55,.012,.03,.18,M.b)]},
katana:{m:[c(0,0,-.12,.1,.022,M.k),...[-.08,-.03,.02,.07].map(z=>b(0,0,z,.048,.048,.012,M.r)),c(0,0,.1,.115,.055,M.y),b(0,.008,.42,.009,.038,.6,M.b),b(0,.022,.8,.009,.032,.17,M.b,.1)]},
knuckles:{m:[b(0,.052,.04,.12,.03,.035,M.y),...[-.042,-.014,.014,.042].map(x=>b(x,.072,.045,.022,.024,.028,M.y))]}};

function drawViewmodel(G){
 const w=ARSENAL.w,d=G.dir(),yaw=G.cam.yaw,r=[Math.cos(yaw),0,-Math.sin(yaw)],u=V.cross(r,d),e=G.cam.pos;
 const moving=Math.hypot(...G.move)+(G.keys.KeyW||G.keys.KeyS||G.keys.KeyA||G.keys.KeyD?1:0)>.1;G.bob=(G.bob||0)+(moving?.16:.025);
 const k=G.kick,sw=G.swing,rl=ARSENAL.rel?Math.sin(Math.min(1,ARSENAL.rel/w.reload)*3.14):0;
 const melee=w&&w.range&&!w.kind,fist=w?.id==='knuckles';
 // положение хвата и поворот оружия
 let ox=.2,oy=-.21,oz=.5,pitch=k*.25-rl*.7,yw=0;
 if(melee){pitch=fist?0:.9-sw*1.9;yw=fist?0:-.1-sw*.7;ox=.24-sw*(fist?.1:.22);oz=.5+(fist?sw*.3:sw*.08);oy=-.24+(fist?sw*.08:0)}
 oy+=Math.sin(G.bob)*(moving?.008:.003)-rl*.12-ARSENAL.cd*.0;ox+=Math.cos(G.bob*.5)*(moving?.008:0);oz-=k*.07;
 const cam=(x,y,z)=>V.add(e,V.add(V.mul(r,x),V.add(V.mul(u,y),V.mul(d,z))));
 const P=(x,y,z)=>{const y1=y*Math.cos(pitch)+z*Math.sin(pitch),z1=z*Math.cos(pitch)-y*Math.sin(pitch);return cam(ox+x*Math.cos(yw)+z1*Math.sin(yw),oy+y1,oz+z1*Math.cos(yw)-x*Math.sin(yw))};
 const box=(x,y,z,W2,H,D,col,tilt=0)=>{const q=[];for(let i=0;i<8;i++){const dy=((i&2)?H:-H)/2,dz=((i&4)?D:-D)/2;q.push(P(x+((i&1)?W2:-W2)/2,y+dy*Math.cos(tilt)+dz*Math.sin(tilt),z+dz*Math.cos(tilt)-dy*Math.sin(tilt)))}R.hexa(q,col)};
 const skin=[.87,.65,.5],sleeve=[.13,.16,.22];
 // рука: предплечье из-за края экрана, ладонь и пальцы вокруг рукояти
 const hand=(x,y,z,s)=>{const wrist=P(x+s*.055,y-.01,z-.04),elbow=cam(s*.42+(w?.id==='fists'?0:ox*.2),-.55,.18),mid=V.add(elbow,V.mul(V.sub(wrist,elbow),.72));
  R.limb(elbow,mid,r,.13,.13,sleeve,.1,.1);R.limb(V.add(mid,V.mul(V.sub(wrist,elbow),-.03)),mid,r,.11,.11,[.2,.24,.33]);R.limb(mid,wrist,r,.085,.08,skin,.065,.055);
  box(x+s*.042,y,z-.008,.034,.092,.085,skin);
  for(let i=0;i<4;i++){const fy=y+.033-i*.023;box(x+s*.012,fy,z+.042,.072,.019,.024,skin);box(x-s*.033,fy,z+.022,.022,.019,.038,skin)}
  box(x-s*.028,y+.05,z-.012,.026,.028,.075,skin)};
 if(w?.id==='fists'){if(sw>.9&&!G.punched)G.side=!G.side;G.punched=sw>.9;
  for(const s of[1,-1]){const a=(s>0)===!G.side?sw:0;ox=s*(.19-a*.14);oy=-.17+a*.09+Math.sin(G.bob+s)*.006;oz=.43+a*.3;pitch=0;yw=-s*.12;hand(0,0,0,s)}return}
 if(!w){ // RCV4
  const dk=[.12,.13,.17],col={grab:M.c,push:M.y,delete:M.r,freeze:[.5,.7,1]}[RCV4.id]||[.3,1,.4],pulse=V.mul(col,.8+Math.sin(G.bob*2)*.2);
  box(0,.03,.1,.13,.1,.22,dk);box(0,.088,.09,.1,.016,.19,M.g);box(0,-.06,-.01,.05,.12,.065,M.k,.3);
  for(const s of[-1,1]){box(s*.072,.035,.11,.018,.055,.18,M.g);for(let i=0;i<4;i++)box(s*.083,.035,.04+i*.045,.006,.04,.018,pulse);box(s*.05,.04,.27,.025,.035,.14,dk,0);box(s*.04,.04,.35,.035,.018,.03,pulse)}
  c3(0,.04,.21,.3,.022,pulse);
  // экран-радар: точки — GoreDoll вокруг игрока
  box(0,.115,.005,.11,.085,.015,M.k,-.35);box(0,.117,-.004,.092,.068,.004,[.02,.12,.14],-.35);
  for(const o of G.dolls){const dx=o.pts[2].p[0]-e[0],dz=o.pts[2].p[2]-e[2],px=(dx*r[0]+dz*r[2])/30,pz=(-dx*Math.sin(yaw)-dz*Math.cos(yaw))/30;if(Math.abs(px)<1&&Math.abs(pz)<1)box(px*.042,.117+pz*.029,-.011+pz*.011,.007,.007,.003,o.dead?M.r:M.c)}
  box(0,.117,-.012,.006,.008,.003,M.b);hand(0,-.06,-.01,1);hand(-.05,.0,.14,-1);return}
 const g=GUNS[w.id]||GUNS.g17;
 function c3(x,y,z0,z1,rad,col){R.cyl(P(x,y,z0),P(x,y,z1),rad,col)}
 for(const m of g.m)m[0]==='b'?box(...m.slice(1)):c3(...m.slice(1));
 if(fist){hand(0,0,0,1);return}
 hand(0,melee||w.id==='pepper'?0:-.055,0,1);
 if(!melee&&w.kind!=='spray'&&w.kind!=='taser'){ARSENAL.cat===3?hand(0,w.id==='rpg'||w.id==='gl'?-.04:-.01,w.id==='bullpup'?.1:.3,-1):hand(-.015,-.075,-.005,-1)}
 if(G.flash>.45&&g.l&&!w.silenced&&!w.kind){const y=w.id==='rpg'?.06:.05;for(const[a,s]of[[.14,.025],[.07,.06]])R.limb(P(0,y,g.l),P(0,y,g.l+a),r,s,s,[1.6,1.1,.3],.008,.008)}}
