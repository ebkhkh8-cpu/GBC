// Внешний вид GoreDoll, руки игрока и модели оружия.
Object.assign(R,{
 // брусок вдоль a→b: w — ширина по side, d — толщина; w2/d2 — размеры у конца b
 limb(a,b,side,w,d,c,w2=w,d2=d){const u=V.norm(V.sub(b,a));let s=V.norm(V.sub(side,V.mul(u,V.dot(side,u))));const f=V.cross(s,u),k=[];
  for(let i=0;i<8;i++){const e=i&2;k.push(V.add(e?b:a,V.add(V.mul(s,((i&1)?.5:-.5)*(e?w2:w)),V.mul(f,((i&4)?.5:-.5)*(e?d2:d)))))}this.hexa(k,c)},
 cyl(a,b,r,c,n=8){const u=V.norm(V.sub(b,a)),s=V.norm(V.cross(u,Math.abs(u[1])>.9?[1,0,0]:[0,1,0])),t=V.cross(u,s),
  p=(o,i)=>V.add(o,V.add(V.mul(s,Math.cos(i/n*6.283)*r),V.mul(t,Math.sin(i/n*6.283)*r)));
  for(let i=0;i<n;i++){this.quad(p(a,i),p(a,i+1),p(b,i+1),p(b,i),c,V.norm(V.sub(p(a,i+.5),a)));for(const[o,m]of[[a,V.mul(u,-1)],[b,u]])for(const q of[o,p(o,i),p(o,i+1)])this.vert(q,m,c)}}});
const SKINS=[[.8,.55,.4],[.86,.65,.5],[.6,.39,.26],[.38,.24,.16]],HAIRS=[[.06,.04,.03],[.22,.11,.05],[.68,.5,.2],[.4,.1,.03],[.42,.42,.43]],
SHIRTS=[[.75,.55,.12],[.07,.07,.09],[.72,.72,.74],[.09,.24,.5],[.48,.06,.08],[.12,.32,.15],[.55,.22,.08]],PANTSC=[[.05,.05,.06],[.09,.14,.28],[.24,.16,.09],[.2,.2,.23],[.55,.53,.48]];
const pick1=a=>a[Math.random()*a.length|0];
function makeLook(){return{skin:pick1(SKINS),hair:pick1(HAIRS),shirt:pick1(SHIRTS),pants:pick1(PANTSC),long:Math.random()<.45,style:Math.random()*6|0,jacket:Math.random()<.25,beard:Math.random()<.2,eye:pick1([[.12,.25,.45],[.2,.1,.04],[.1,.28,.14]]),build:.93+Math.random()*.14}}
// восьмигранный брусок со срезанными углами: выглядит мягче, чем куб
R.tube=function(a,b,side,w,d,c,w2=w,d2=d){const u=V.norm(V.sub(b,a));let s=V.norm(V.sub(side,V.mul(u,V.dot(side,u))));const f=V.cross(s,u),
 ring=(o,w,d)=>[[.5,.26],[.26,.5],[-.26,.5],[-.5,.26],[-.5,-.26],[-.26,-.5],[.26,-.5],[.5,-.26]].map(([x,z])=>V.add(o,V.add(V.mul(s,x*w),V.mul(f,z*d)))),A=ring(a,w,d),B=ring(b,w2,d2);
 for(let i=0;i<8;i++){const j=(i+1)%8;let n=V.norm(V.cross(V.sub(A[j],A[i]),V.sub(B[i],A[i])));if(V.dot(n,V.sub(A[i],a))<0)n=V.mul(n,-1);this.quad(A[i],A[j],B[j],B[i],c,n)}
 for(const[o,q,n]of[[a,A,V.mul(u,-1)],[b,B,u]])for(let i=0;i<8;i++)for(const p of[o,q[i],q[(i+1)%8]])this.vert(p,n,c)};
GoreDoll.prototype.draw=function(){
 const p=this.pts.map(a=>a.p),L=this.look_,pale=this.dead?.8:1,tint=c=>this.frozen?[c[0]*.5,c[1]*.7,c[2]*.5+.5]:V.mul(c,pale),B=L.build;
 const near=!G.cam||V.len(V.sub(p[1],G.cam.pos))<20;
 const up=V.norm(V.sub(p[1],p[2])),upright=this.car||this.standing;
 const f=upright?[Math.sin(this.yaw),0,Math.cos(this.yaw)]:V.norm(V.cross(V.sub(p[5],p[3]),up)),r=V.norm(V.cross(up,f));
 const on=(o,x,y,z=0)=>V.add(o,V.add(V.mul(r,x),V.add(V.mul(up,y),V.mul(f,z))));
 const shirt=tint(L.shirt),dark=V.mul(shirt,.78),skin=tint(L.skin),pants=tint(L.pants),shoe=tint([.09,.06,.05]);
 // торс: плечи → грудь → талия → таз
 R.tube(on(p[1],0,.03),on(p[1],0,.14),r,.46*B,.21,shirt,.3*B,.17);
 R.tube(on(p[1],0,-.15,.01),on(p[1],0,.03),r,.34*B,.2,shirt,.46*B,.21);
 R.tube(on(p[2],0,.06),on(p[1],0,-.15,.01),r,.28*B,.17,shirt,.34*B,.2);
 R.tube(on(p[2],0,-.09),on(p[2],0,.04),r,.3*B,.18,pants,.29*B,.18);
 R.tube(on(p[2],0,.035),on(p[2],0,.075),r,.295*B,.185,tint([.08,.05,.03]));
 if(near){R.box(...on(p[2],0,.055,.098),.05,.035,.012,tint([.75,.6,.25]));
  if(L.jacket){R.tube(on(p[1],0,-.14,.107),on(p[1],0,.12,.098),r,.02,.012,tint([.82,.82,.84]),.13,.012);R.tube(on(p[1],0,-.12,.116),on(p[1],0,.1,.108),r,.03,.008,tint([.4,.04,.05]))}
  else R.tube(on(p[1],0,-.14,.106),on(p[1],0,.11,.098),r,.012,.01,dark);
  for(const s of[-1,1])R.tube(on(p[1],s*.015,.09,.1),on(p[1],s*.09,.145,.075),f,.01,.045,dark)}
 for(const[s,el,ha,kn,ft]of[[-1,3,4,7,8],[1,5,6,9,10]]){
  const sh=on(p[1],s*.235*B,.065);
  R.tube(sh,p[el],r,.125*B,.13,shirt,.09,.095);
  const wr=p[ha],d=V.norm(V.sub(wr,p[el])),cuff=V.add(p[el],V.mul(V.sub(wr,p[el]),.3));
  if(L.long){R.tube(p[el],wr,r,.092,.096,shirt,.068,.06);R.tube(V.add(wr,V.mul(d,-.035)),wr,r,.078,.07,dark)}
  else{R.tube(p[el],cuff,r,.098,.102,shirt,.096,.1);R.tube(cuff,wr,r,.08,.082,skin,.056,.046)}
  // ладонь смотрит на бедро: широкая по f, тонкая по r
  const h=V.add(wr,V.mul(d,.085)),inward=V.mul(r,-s);R.tube(wr,h,f,.06,.042,skin,.088,.034);
  if(near){for(let i=0;i<4;i++){const b=V.add(h,V.mul(f,.033-i*.022)),l=[.04,.047,.044,.033][i],k=V.add(b,V.mul(d,l)),tip=V.add(k,V.add(V.mul(d,l*.65),V.mul(inward,l*.38)));
    R.limb(b,k,f,.019,.023,skin,.018,.021);R.limb(k,tip,f,.018,.021,skin,.014,.017)}
   const t0=V.add(wr,V.add(V.mul(d,.025),V.mul(f,.03))),t1=V.add(t0,V.add(V.mul(d,.04),V.mul(f,.028))),t2=V.add(t1,V.add(V.mul(d,.033),V.mul(inward,.008)));
   R.limb(t0,t1,f,.028,.028,skin,.023,.023);R.limb(t1,t2,f,.022,.022,skin,.017,.017)}
  else R.limb(h,V.add(h,V.mul(d,.07)),f,.08,.03,skin,.05,.02);
  const hip=on(p[2],s*.082*B,-.04);
  R.tube(hip,p[kn],r,.15*B,.165,pants,.108,.115);R.tube(p[kn],p[ft],r,.108,.115,pants,.088,.095);
  const heel=on(p[ft],0,-.035,-.065),toe=on(p[ft],0,-.045,.165);
  R.tube(on(p[ft],0,.04),on(p[ft],0,-.05),r,.098,.11,shoe,.105,.12);R.tube(heel,toe,r,.11,.085,shoe,.1,.055);
  if(near)R.tube(on(p[ft],0,-.078,-.07),on(p[ft],0,-.078,.17),r,.118,.022,tint([.32,.28,.24]),.108,.022)}
 // голова и шея
 const hu=V.norm(V.sub(p[0],p[1]));let hf=upright?[Math.sin(this.yaw+this.look),0,Math.cos(this.yaw+this.look)]:f;
 const hr=V.norm(V.cross(hu,hf));hf=V.cross(hr,hu);
 const at=(x,y,z=0)=>V.add(p[0],V.add(V.mul(hr,x),V.add(V.mul(hu,y),V.mul(hf,z)))),
  bx=(x,y,z,w,h,d,c)=>R.limb(at(x,y-h/2,z),at(x,y+h/2,z),hr,w,d,c),tb=(x,y0,y1,z,w0,d0,c,w1=w0,d1=d0)=>R.tube(at(x,y0,z),at(x,y1,z),hr,w0,d0,c,w1,d1);
 const face=tint(this.shock>0?[.55,.75,1]:this.blind>0?[.85,.32,.28]:L.skin),hair=tint(L.hair),shade=V.mul(face,.86),ink=[.03,.02,.02],scared=this.fear>0&&!this.dead,st=L.style;
 R.tube(on(p[1],0,.12,-.005),at(0,-.1,-.012),hr,.108,.108,shade,.09,.095);
 tb(0,-.145,-.075,.012,.135,.17,face,.215,.225);tb(0,-.075,.085,0,.215,.225,face,.232,.245);tb(0,.085,.14,0,.232,.245,face,.21,.22);
 for(const s of[-1,1]){tb(s*.12,-.035,.035,-.012,.032,.05,shade);bx(s*.133,0,-.008,.006,.035,.022,V.mul(face,.65))}
 // волосы: 0 ёжик, 1 пробор, 2 длинные, 3 кепка, 4 ирокез, 5 хвост
 if(st===0){tb(0,.095,.162,-.008,.242,.255,hair,.2,.21);tb(0,-.01,.1,-.095,.225,.07,hair)}
 else if(st!==4&&st!==3){tb(0,.1,.175,-.008,.25,.262,hair,.21,.22);tb(0,-.04,.11,-.1,.24,.08,hair);for(const s of[-1,1]){tb(s*.114,-.005,.11,-.035,.028,.14,hair);bx(s*.108,-.02,.052,.016,.075,.028,hair)}
  R.tube(at(-.11,.145,.105),at(.11,st===1?.11:.14,.118),hu,.065,.04,hair,st===1?.035:.055,.03);if(st===1)R.tube(at(-.08,.175,.08),at(.09,.19,-.04),hr,.11,.04,hair,.07,.03)}
 if(st===2){tb(0,-.19,.02,-.105,.27,.075,hair,.245,.09);for(const s of[-1,1])tb(s*.122,-.17,.09,-.045,.045,.11,hair,.035,.14)}
 if(st===5){tb(0,.02,.075,-.165,.07,.07,tint([.5,.05,.05]));R.tube(at(0,.06,-.16),at(0,-.17,-.21),hr,.1,.09,hair,.035,.03)}
 if(st===4){for(let i=0;i<6;i++){const z=.09-i*.04;R.tube(at(0,.12,z),at(0,.235-Math.abs(i-2)*.012,z-.012),hr,.045,.04,hair,.02,.02)}for(const s of[-1,1])bx(s*.107,.07,-.04,.008,.08,.17,V.mul(hair,.7))}
 if(st===3){const cap=tint(L.shirt);tb(0,.085,.17,-.005,.252,.262,cap,.19,.2);R.tube(at(0,.098,.11),at(0,.085,.215),hr,.19,.018,cap,.15,.014);bx(0,.175,-.005,.03,.014,.03,dark);tb(0,-.03,.09,-.105,.22,.055,hair)}
 if(near){for(const s of[-1,1]){const x=s*.052;
   if(this.dead){R.limb(at(x-.022,.036,.127),at(x+.022,-.004,.127),hf,.009,.006,ink);R.limb(at(x-.022,-.004,.127),at(x+.022,.036,.127),hf,.009,.006,ink);continue}
   const h=scared?.038:.022;bx(x,.015,.12,.046,h,.009,[.82,.8,.78]);bx(x,.015,.126,scared?.012:.019,Math.min(h,.022),.005,L.eye);bx(x,.015,.129,.008,.009,.003,ink);
   bx(x,.015+h/2+.004,.124,.054,.008,.012,shade);R.limb(at(x-s*.031,.055+(scared?.03:0),.124),at(x+s*.033,.058,.122),hu,.015,.012,V.mul(hair,.85))}
  R.tube(at(0,.02,.12),at(0,-.035,.137),hr,.022,.014,face,.038,.03);
  if(scared){tb(0,-.105,-.062,.12,.05,.012,ink);bx(0,-.069,.125,.038,.01,.006,[.85,.85,.83]);if(Math.sin(this.ft*5)>0)bx(.095,.06,.128,.014,.034,.008,[.4,.65,1])}
  else{bx(0,-.069,.123,.064,.01,.008,tint([.4,.15,.13]));bx(0,-.08,.122,.048,.011,.008,tint([.62,.3,.26]))}
  if(L.beard){const bc=V.mul(hair,.85);tb(0,-.15,-.095,.03,.15,.19,bc,.2,.22);bx(0,-.054,.127,.075,.012,.01,bc);for(const s of[-1,1])bx(s*.1,-.06,.045,.022,.09,.11,bc)}}
 if(L.kind)npcExtras(L,{at,on,p,hr,hu,hf,r,tint,near});
 for(const w of this.wounds)R.box(...V.add(p[w.part],w.off),.075,.075,.075,[.36,0,0])};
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
 const skin=[.68,.45,.32],sleeve=[.07,.09,.14],nail=[.78,.55,.48];
 // рука: предплечье из-за края экрана, ладонь и пальцы вокруг рукояти
 const hand=(x,y,z,s)=>{const wrist=P(x+s*.055,y-.01,z-.04),elbow=cam(s*.42+(w?.id==='fists'?0:ox*.2),-.55,.18),mid=V.add(elbow,V.mul(V.sub(wrist,elbow),.72));
  R.tube(elbow,mid,r,.13,.13,sleeve,.098,.098);R.tube(V.add(mid,V.mul(V.sub(wrist,elbow),-.03)),mid,r,.108,.108,[.12,.15,.22]);R.tube(mid,wrist,r,.086,.082,skin,.062,.05);
  const seg=(a,b,w0,w1,c=skin)=>R.tube(P(...a),P(...b),r,w0,w0,c,w1,w1);
  R.tube(wrist,P(x+s*.036,y+.008,z+.012),V.sub(P(x,y+1,z),P(x,y,z)),.062,.048,skin,.096,.04);
  for(let i=0;i<4;i++){const fy=y+.036-i*.023,t=i===3?.019:.022;
   seg([x+s*.046,fy,z+.012],[x+s*.028,fy,z+.052],t+.004,t+.001);seg([x+s*.028,fy,z+.052],[x-s*.022,fy,z+.049],t+.001,t);seg([x-s*.022,fy,z+.049],[x-s*.038,fy,z+.018],t,t*.82);
   if(i===0)box(x-s*.043,fy+.006,z+.022,.006,.012,.016,nail)}
  seg([x+s*.03,y+.03,z-.026],[x-s*.008,y+.055,z-.004],.038,.028);seg([x-s*.008,y+.055,z-.004],[x-s*.028,y+.056,z+.04],.028,.02);box(x-s*.028,y+.069,z+.032,.013,.005,.018,nail)};
 if(w?.id==='fists'){if(sw>.9&&!G.punched)G.side=!G.side;G.punched=sw>.9;
  for(const s of[1,-1]){const a=(s>0)===!G.side?sw:0;ox=s*(.19-a*.14);oy=-.17+a*.09+Math.sin(G.bob+s)*.006;oz=.43+a*.3;pitch=0;yw=-s*.12;hand(0,0,0,s)}return}
 if(!w){ // RCV4
  yw=-.32;ox=.21;oy=-.2;pitch+=.06;
  const dk=[.12,.13,.17],col={grab:M.c,push:M.y,delete:M.r,freeze:[.5,.7,1]}[RCV4.id]||[.3,1,.4],pulse=V.mul(col,.8+Math.sin(G.bob*2)*.2);
  const metal=[.42,.44,.5],ring=(z,rad,col,t=.012)=>c3(0,.035,z,z+t,rad,col);
  box(0,.03,.07,.11,.095,.17,dk);box(0,.082,.07,.085,.014,.15,metal);box(0,-.022,.08,.08,.016,.15,metal);
  box(0,-.07,-.005,.046,.13,.062,M.k,.3);box(0,-.035,.05,.014,.04,.014,pulse,.3);box(0,-.075,.055,.014,.012,.09,dk);
  c3(0,.035,.15,.21,.062,dk);ring(.155,.07,metal);ring(.19,.068,pulse);c3(0,.035,.21,.3,.03,metal);for(const z of[.225,.25,.275])ring(z,.041,pulse,.009);
  c3(0,.035,.3,.34,.014,pulse);const t=performance.now()*.002;
  for(let i=0;i<3;i++){const a=i*2.094+1.571,q=(rad,z)=>P(Math.cos(a)*rad,.035+Math.sin(a)*rad,z);
   R.tube(q(.06,.19),q(.125,.3),r,.026,.026,dk,.02,.02);R.tube(q(.125,.3),q(.07,.42),r,.02,.02,metal,.012,.012);R.tube(q(.07,.42),q(.045,.46),r,.018,.018,pulse,.008,.008)}
  for(let i=0;i<4;i++){const a=t+i*1.571;box(Math.cos(a)*.022,.035+Math.sin(a)*.022,.355,.007,.007,.007,pulse)}
  for(const s of[-1,1]){c3(s*.07,.045,0,.12,.021,pulse);ring;c3(s*.07,.045,-.02,0,.025,metal);c3(s*.07,.045,.12,.14,.025,metal);box(s*.058,.012,.06,.012,.028,.13,dk)}
  // экран-радар: точки — GoreDoll вокруг игрока
  box(0,.036,-.018,.096,.074,.008,metal);box(0,.036,-.024,.084,.062,.005,[.02,.12,.14]);
  for(const o of G.dolls){const dx=o.pts[2].p[0]-e[0],dz=o.pts[2].p[2]-e[2],px=(dx*r[0]+dz*r[2])/30,pz=(-dx*Math.sin(yaw)-dz*Math.cos(yaw))/30;if(Math.abs(px)<1&&Math.abs(pz)<1)box(px*.036,.036+pz*.026,-.029,.007,.007,.003,o.dead?M.r:M.c)}
  box(0,.036,-.03,.005,.006,.003,M.b);hand(0,-.06,-.01,1);hand(-.05,.0,.14,-1);return}
 const g=GUNS[w.id]||GUNS.g17;
 function c3(x,y,z0,z1,rad,col){R.cyl(P(x,y,z0),P(x,y,z1),rad,col)}
 for(const m of g.m)m[0]==='b'?box(...m.slice(1)):c3(...m.slice(1));
 if(fist){hand(0,0,0,1);return}
 hand(0,melee||w.id==='pepper'?0:-.055,0,1);
 if(!melee&&w.kind!=='spray'&&w.kind!=='taser'){ARSENAL.cat===3?hand(0,w.id==='rpg'||w.id==='gl'?-.04:-.01,w.id==='bullpup'?.1:.3,-1):hand(-.015,-.075,-.005,-1)}
 if(G.flash>.45&&g.l&&!w.silenced&&!w.kind){const y=w.id==='rpg'?.06:.05;for(const[a,s]of[[.14,.025],[.07,.06]])R.limb(P(0,y,g.l),P(0,y,g.l+a),r,s,s,[1.6,1.1,.3],.008,.008)}}
