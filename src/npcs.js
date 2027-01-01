// Типы NPC: внешность и характер. Добавить нового = добавить объект.
const NPCS=[
{id:'civil',name:'Обыватель'},
{id:'police',name:'Полицейский',look:{shirt:[.05,.09,.24],pants:[.03,.05,.13],style:3,long:true,jacket:false,beard:false},brave:true,holster:'g17',ammo:17},
{id:'soldier',name:'Солдат',look:{shirt:[.14,.2,.07],pants:[.1,.15,.06],style:0,long:true,jacket:false},brave:true,holster:'ak',ammo:30},
{id:'prisoner',name:'Заключённый',look:{shirt:[.85,.28,.02],pants:[.85,.28,.02],style:0,long:false,jacket:false,beard:true},brave:true,angry:true},
{id:'santa',name:'Санта',look:{skin:[.86,.62,.48],shirt:[.6,.02,.03],pants:[.55,.02,.03],hair:[.92,.92,.92],style:2,long:true,jacket:false,beard:true,build:1.25}},
{id:'sin',name:'Божество греха',look:{skin:[.22,.02,.02],shirt:[.04,.01,.02],pants:[.03,.01,.02],hair:[.02,.01,.01],eye:[1.8,.9,0],style:0,long:false,jacket:false,beard:true,build:1.2},brave:true,angry:true,hp:450},
{id:'good',name:'Божество добра',look:{skin:[.9,.72,.55],shirt:[.95,.93,.85],pants:[.92,.9,.8],hair:[.95,.75,.25],eye:[.3,1.2,1.8],style:2,long:true,jacket:false,beard:false},hp:450,heals:true}];
function spawnNPC(id,pos){const t=NPCS.find(n=>n.id===id)||NPCS[0],d=new GoreDoll(pos);
 Object.assign(d.look_,t.look,{kind:t.id});Object.assign(d,{type:t,hp:t.hp||d.hp,legs:t.hp?200:d.legs,arms:t.hp?200:d.arms});if(t.brave)d.brave=true;return d}
// вызывается каждый шаг для живой куклы
function npcThink(d,dt,G){const t=d.type;if(!t||d.dead||d.frozen||d.car)return;
 if(t.angry){d.fear=Math.max(d.fear,3);d.fs??='flee'}
 if(t.holster&&d.fear>0&&!d.gun&&!d.noGun&&d.down<=0){const g=newGun(t.holster,d.pts[6].p,t.ammo);g.holder=d;d.gun=g;G.guns.push(g);d.st='aim';d.stT=0;d.clicks=0}
 if(t.heals){for(const o of G.dolls)if(o!==d&&!o.dead&&V.len(V.sub(o.root,d.root))<6){o.hp=Math.min(o.type?.hp||100,o.hp+dt*12);o.bleed=0;for(const w of o.wounds)w.t=0}
  if(V.len(V.sub(G.cam.pos,d.root))<6)G.hp=Math.min(100,G.hp+dt*20);d.hp=Math.min(t.hp,d.hp+dt*10);if(Math.random()<dt*5)FX.puff([d.root[0]+Math.random()-.5,d.root[1]+.4+Math.random(),d.root[2]+Math.random()-.5],[0,.7,0],[1.6,1.4,.4],1,.035)}}
// шапки, рога, нимб и прочее
function npcExtras(L,{at,on,p,hr,hu,hf,r,tint,near}){const k=L.kind,t=(x,y0,y1,z,w,c,w1=w)=>R.tube(at(x,y0,z),at(x,y1,z),hr,w,w,c,w1,w1);
 if(k==='police'){R.box(...at(0,.165,.135),.05,.04,.012,tint([1,.8,.2]));if(near)R.box(...on(p[1],-.11,.05,.115),.055,.065,.012,tint([1,.8,.2]))}
 if(k==='soldier'){t(0,.07,.13,-.005,.3,tint([.1,.15,.05]),.29);t(0,.13,.2,-.005,.29,tint([.1,.15,.05]),.14)}
 if(k==='santa'){const red=tint([.65,.02,.03]),w=tint([.95,.95,.95]);t(0,.11,.17,0,.28,w);R.tube(at(0,.16,0),at(.05,.33,-.06),hr,.23,.23,red,.06,.06);R.box(...at(.07,.34,-.08),.08,.08,.08,w);
  R.tube(on(p[2],0,.02),on(p[2],0,.085),r,.42,.26,tint([.05,.04,.04]));R.box(...on(p[2],0,.052,.14),.08,.06,.012,tint([1,.8,.2]))}
 if(k==='prisoner'&&near){R.box(...on(p[1],.09,.03,.112),.11,.05,.008,tint([.9,.9,.9]));for(const y of[-.06,-.16])R.tube(on(p[1],0,y),on(p[1],0,y+.03),r,.37,.215,tint([.08,.05,.03]))}
 if(k==='sin')for(const s of[-1,1]){R.tube(at(s*.09,.12,.02),at(s*.19,.22,.03),hf,.065,.065,tint([.1,.08,.07]),.045,.045);R.tube(at(s*.19,.22,.03),at(s*.15,.35,.07),hf,.045,.045,tint([.8,.1,.05]),.006,.006)}
 if(k==='good'){for(let i=0;i<16;i++){const a=i*.3927,b=a+.3927;R.limb(at(Math.cos(a)*.17,.29,Math.sin(a)*.17),at(Math.cos(b)*.17,.29,Math.sin(b)*.17),hu,.025,.018,[2.2,1.6,.3])}
  R.tube(on(p[2],0,-.5),on(p[2],0,.04),r,.52,.34,tint([.93,.9,.8]),.31,.19);R.tube(on(p[2],0,.02),on(p[2],0,.08),r,.31,.2,[1.6,1.2,.25])}}
// портрет для карточки
function npcIcon(t){const L={skin:[.87,.65,.5],shirt:[.8,.6,.2],hair:[.25,.14,.07],eye:[.1,.1,.1],...t.look},c=a=>`rgb(${a.map(v=>Math.min(255,v*280)|0)})`,
 rc=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
 let s=rc(6,28,28,14,c(L.shirt))+rc(11,8,18,21,c(L.skin))+rc(10,6,20,6,c(L.hair))+rc(14,16,4,3,c(L.eye))+rc(22,16,4,3,c(L.eye))+(L.beard?rc(12,23,16,9,c(L.hair)):rc(16,24,8,2,'#622'));
 if(t.id==='police')s+=rc(9,3,22,8,'#14204a')+rc(18,4,4,4,'#fc3');if(t.id==='soldier')s+=rc(8,3,24,9,'#35451c');
 if(t.id==='santa')s+='<path d="M9 9L22-4l9 13z" fill="#c11"/>'+rc(8,7,24,5,'#fff');if(t.id==='sin')s+='<path d="M11 9L4-3l13 10zM29 9l7-12-13 10z" fill="#c21"/>';
 if(t.id==='good')s+='<ellipse cx="20" cy="1" rx="12" ry="3" fill="none" stroke="#fd3" stroke-width="2.5"/>';
 return`<svg viewBox="0 -6 40 48">${s}</svg>`}
