// Жигули и питбайк: модель из деформируемых граней, аркадная физика с дрифтом, двери, ручки.
// Локальные оси: x — влево (водитель), y — вверх, z — вперёд.
const BLACK=[.05,.05,.06],CHROME=[.78,.8,.84],PLATE=[.92,.92,.9],GLASS=[.45,.65,.8,.28];
function mk(){const parts=[];
 const add=(v,c,o={})=>parts.push({v,c,g:o.g||'body',glass:c.length>3});
 // коробка, нарезанная по x/z, чтобы вмятины были локальными
 const box=(x0,x1,y0,y1,z0,z1,c,o={})=>{const nx=Math.max(1,Math.ceil((x1-x0)/.42)),nz=Math.max(1,Math.ceil((z1-z0)/.34));
  for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){const v=[];for(let i=0;i<8;i++)v.push([x0+(x1-x0)*(a+(i&1))/nx,(i&2)?y1:y0,z0+(z1-z0)*(b+(i>>2&1))/nz]);add(v,c,o)}};
 // балка между двумя точками
 const bar=(a,b,t,c,o)=>{const u=V.norm(V.sub(b,a));let s=V.norm(V.cross(u,Math.abs(u[1])>.95?[1,0,0]:[0,1,0]));const f=V.cross(s,u),v=[];
  for(let i=0;i<8;i++)v.push(V.add((i&2)?b:a,V.add(V.mul(s,(i&1)?t:-t),V.mul(f,(i&4)?t:-t))));add(v,c,o)};
 // кольцо/диск: axis 0 (колесо) или 2 (фара)
 const disc=(cx,cy,cz,r0,r1,w,c,o={},axis=0,n=14)=>{for(let s=0;s<n;s++){const v=[];for(let i=0;i<8;i++){const a=(s+(i&1))/n*6.283,r=(i&2)?r1:r0,d=(i&4)?w/2:-w/2,p=Math.cos(a)*r,q=Math.sin(a)*r;
   v.push(axis===0?[cx+d,cy+q,cz+p]:[cx+p,cy+q,cz+d])}add(v,c,o)}};
 return{parts,add,box,bar,disc}}

function buildZhiga(col){const m=mk(),{box,bar,disc,add}=m,dark=V.mul(col,.7);
 for(const[z0,z1]of[[1.62,2.02],[-2.02,-1.62]])box(-.8,.8,.38,.92,z0,z1,col);
 for(const x of[-.66,.66]){box(x-.14,x+.14,.7,.92,.88,1.62,col);box(x-.14,x+.14,.7,.93,-1.62,-.88,col)}
 box(-.8,.8,.3,.42,-.9,.9,dark);box(-.8,.8,.42,.95,.74,.9,col);box(-.8,.8,.42,.95,-1.02,-.88,col);
 box(-.78,.78,.9,.99,.74,2.04,col);box(-.3,.3,.99,1.005,.85,1.95,V.mul(col,1.15));box(-.78,.78,.92,1.01,-2.04,-1.02,col);
 box(-.69,.69,1.5,1.57,-.92,.36,col);
 for(const x of[-.72,.72]){bar([x*1.04,.96,.8],[x*.93,1.52,.36],.035,col);bar([x*1.04,.96,-1.14],[x*.93,1.52,-.9],.06,col);bar([x*1.05,.95,-.2],[x*.94,1.51,-.2],.035,BLACK)}
 add([[-.7,.98,.8],[.7,.98,.8],[-.65,1.5,.37],[.65,1.5,.37],[-.7,.98,.78],[.7,.98,.78],[-.65,1.5,.35],[.65,1.5,.35]],GLASS);
 add([[-.68,1.0,-1.14],[.68,1.0,-1.14],[-.64,1.49,-.91],[.64,1.49,-.91],[-.68,1.0,-1.12],[.68,1.0,-1.12],[-.64,1.49,-.89],[.64,1.49,-.89]],GLASS);
 for(const x of[-.35,.05]){bar([x,1.0,.84],[x+.38,1.13,.73],.008,BLACK)}
 // двери: 0/1 передние (лев./прав.), 2/3 задние
 [[0,1,-.19,.73],[1,-1,-.19,.73],[2,1,-.87,-.2],[3,-1,-.87,-.2]].forEach(([d,s,z0,z1])=>{const g='door'+d,o={g},x0=s>0?.75:-.81,x1=x0+.06;
  box(x0,x1,.42,.95,z0,z1,col,o);box(s*.81-.006,s*.81+.006,.66,.69,z0,z1,CHROME,o);
  const top=z=>z>.3?1.5-(z-.36)*1.2:1.49,a=[s*.75,.96,z0+.03],b=[s*.75,.96,z1-.03],c2=[s*.68,top(z1-.03),Math.min(z1-.03,.34)],e=[s*.68,1.49,z0+.03];
  bar(a,e,.018,CHROME,o);bar(e,c2,.018,CHROME,o);bar(c2,b,.018,CHROME,o);
  add([a,b,e,c2,...[a,b,e,c2].map(p=>[p[0]+.012,p[1],p[2]])],GLASS,o);
  box(s*.82-.02,s*.82+.02,.83,.87,z0+.07,z0+.24,CHROME,{g:'handle'+d})});
 // перед: решётка, круглые фары, бампер
 box(-.7,.7,.58,.86,2.02,2.05,BLACK);for(let y=.61;y<.85;y+=.045)box(-.36,.36,y,y+.016,2.05,2.065,CHROME);
 for(const x of[-.6,-.43,.43,.6]){disc(x,.73,2.065,.055,.085,.05,CHROME,{},2,10);disc(x,.73,2.075,0,.058,.03,[2.4,2.1,1.2],{},2,10)}
 box(-.08,.08,.69,.76,2.066,2.08,[.8,.05,.05]);
 for(const x of[-.66,.66]){box(x-.1,x+.1,.5,.56,2.04,2.08,[1,.5,.05]);box(x-.13,x+.13,.62,.82,-2.07,-2.02,[1.9,.05,.04]);box(x-.13,x+.13,.56,.61,-2.07,-2.02,[1,.55,.05])}
 for(const z of[2.1,-2.1]){box(-.86,.86,.42,.52,z-.05,z+.05,CHROME);for(const x of[-.45,.45])box(x-.04,x+.04,.39,.56,z-.07,z+.07,CHROME)}
 box(-.26,.26,.3,.42,2.12,2.14,PLATE);box(-.26,.26,.6,.73,-2.05,-2.04,PLATE);for(let x=-.19;x<.2;x+=.076){box(x,x+.045,.33,.39,2.141,2.146,BLACK);box(x,x+.045,.63,.7,-2.056,-2.05,BLACK)}
 bar([-.5,.32,-1.8],[-.5,.32,-2.18],.035,[.3,.3,.3]);bar([.7,.98,.6],[.72,1.75,.45],.006,CHROME);
 for(const s of[-1,1]){bar([s*.8,.98,.66],[s*.93,1.05,.66],.015,CHROME);box(s*.93-.05,s*.93+.05,1.01,1.11,.63,.69,CHROME)}
 // арки, молдинги, дворники, выхлоп, брызговики, антенна и багажник
 for(const s of[-1,1]){for(const z of[1.25,-1.25])for(let k=0;k<8;k++){const a=k/8*3.1416,b=(k+1)/8*3.1416;bar([s*.815,.32+Math.sin(a)*.42,z+Math.cos(a)*.42],[s*.815,.32+Math.sin(b)*.42,z+Math.cos(b)*.42],.022,dark)}
  box(s*.815-.005,s*.815+.005,.5,.535,-.86,.86,CHROME);box(s*.72-.09,s*.72+.09,.12,.4,-1.72,-1.7,BLACK);bar([s*.6,1.58,-.85],[s*.6,1.58,.28],.018,CHROME);for(const z of[-.8,.22])bar([s*.6,1.55,z],[s*.6,1.58,z],.018,CHROME)}
 for(const z of[-.75,-.35,.05])bar([-.6,1.6,z],[.6,1.6,z],.016,CHROME);disc(.55,.33,-2.16,.035,.06,.14,CHROME,{},2,8);box(.35,.55,.9,.915,-2.035,-2.02,CHROME);box(-.07,.07,.76,.8,-2.06,-2.04,CHROME);

 // салон
 for(const x of[-.37,.37]){box(x-.25,x+.25,.42,.58,-.2,.28,[.2,.09,.07]);box(x-.25,x+.25,.58,1.18,-.32,-.18,[.24,.1,.08])}
 box(-.68,.68,.42,.62,-.86,-.45,[.2,.09,.07]);box(-.68,.68,.6,1.05,-.98,-.84,[.24,.1,.08]);box(-.73,.73,.82,.96,.58,.76,BLACK);
 disc(.37,.96,.48,.13,.16,.035,BLACK,{},2,12);bar([.37,.96,.48],[.37,.88,.62],.02,BLACK);
 for(const[n,x,z]of[[0,.73,1.25],[1,-.73,1.25],[2,.73,-1.25],[3,-.73,-1.25]]){const o={g:'wheel'+n},s=Math.sign(x);
  disc(x,.32,z,.2,.32,.2,BLACK,o);disc(x+s*.02,.32,z,.13,.2,.17,[.55,.57,.6],o);disc(x+s*.1,.32,z,0,.13,.03,CHROME,o);
  for(let k=0;k<4;k++){const a=k*1.571;bar([x+s*.12,.32+Math.sin(a)*.07,z+Math.cos(a)*.07],[x+s*.13,.32+Math.sin(a)*.09,z+Math.cos(a)*.09],.012,BLACK,o)}
  disc(x,.32,z,.34,.4,.16,BLACK,{g:'body'},0,0)}
 return m.parts}

function buildPit(col){const m=mk(),{box,bar,disc}=m,gold=[.85,.62,.1],eng=[.4,.42,.45];
 for(const[n,z,r]of[[0,.66,.36],[2,-.6,.33]]){const o={g:'wheel'+n};disc(0,r,z,r-.11,r,.13,BLACK,o,0,18);
  for(let k=0;k<18;k++){const a=k/18*6.283;box(-.075,.075,r+Math.sin(a)*r-.022,r+Math.sin(a)*r+.022,z+Math.cos(a)*r-.022,z+Math.cos(a)*r+.022,[.09,.09,.09],o)}
  disc(0,r,z,r-.14,r-.11,.08,CHROME,o,0,18);disc(0,r,z,0,.06,.16,eng,o,0,8);
  for(let k=0;k<8;k++){const a=k*.785;bar([0,r,z],[0,r+Math.sin(a)*(r-.12),z+Math.cos(a)*(r-.12)],.007,CHROME,o)}}
 for(const s of[-1,1]){bar([s*.11,.36,.66],[s*.11,.68,.55],.022,CHROME);bar([s*.11,.66,.56],[s*.11,1.02,.43],.035,gold);
  bar([s*.1,.33,-.6],[s*.1,.47,-.05],.03,CHROME);bar([0,.98,.43],[s*.36,1.1,.36],.018,BLACK);bar([s*.26,1.07,.38],[s*.38,1.1,.36],.03,[.1,.1,.1]);
  bar([s*.11,.38,0],[s*.26,.38,0],.022,CHROME);bar([s*.13,.76,.34],[s*.17,.55,.02],.035,col);box(s*.14-.025,s*.14+.025,.62,.8,-.35,.02,col)}
 bar([0,.92,.42],[0,.5,.2],.04,BLACK);bar([0,.86,.4],[0,.7,-.2],.04,BLACK);bar([0,.5,.2],[0,.44,-.1],.04,BLACK);bar([0,.3,-.45],[0,.75,-.2],.028,[.9,.1,.1]);
 box(-.13,.13,.36,.58,-.08,.24,eng);for(let y=.58;y<.7;y+=.04)box(-.11,.11,y,y+.02,0,.2,CHROME);disc(.15,.45,.06,0,.1,.04,CHROME);
 box(-.15,.15,.74,.93,.06,.36,col);box(-.155,.155,.83,.86,.09,.33,PLATE);disc(0,.945,.22,0,.035,.02,BLACK,{},2,8);
 box(-.1,.1,.79,.87,-.55,.08,BLACK);box(-.09,.09,.8,.85,-.85,-.55,col);box(-.08,.08,.73,.77,.55,.9,col);box(-.12,.12,.86,1.08,.5,.55,col);box(-.07,.07,.92,1.02,.55,.56,PLATE);
 bar([-.14,.45,.2],[-.16,.4,-.1],.03,CHROME);bar([-.16,.4,-.1],[-.16,.62,-.5],.03,CHROME);bar([-.16,.62,-.5],[-.16,.72,-.82],.055,[.25,.25,.27]);
 disc(0,.92,.6,0,.085,.07,[.1,.1,.11],{},2,12);disc(0,.92,.64,0,.062,.02,[2.4,2.2,1.4],{},2,12);box(-.05,.05,.8,.84,-.88,-.85,[1.9,.05,.04]);
 for(let k=0;k<22;k++){const t=k/22,y=k%2?.37:.33;box(.085,.11,y,y+.018,-.6+t*.55,-.6+t*.55+.02,CHROME)}disc(.1,.33,-.6,.05,.1,.015,CHROME,{g:'wheel2'},0,12);
 for(const s of[-1,1]){box(s*.33-.05,s*.33+.05,1.06,1.16,.4,.43,col);bar([s*.2,1.08,.36],[s*.27,1.2,.3],.008,CHROME);box(s*.275-.03,s*.275+.03,1.19,1.23,.28,.31,BLACK);box(s*.16-.012,s*.16+.012,.72,.86,.12,.34,PLATE)}
 return m.parts}

const VEH={zhiga:{name:'Жигули',hw:.86,hl:2.12,h:1.57,acc:9,max:24,turn:.42,grip:7,hp:400,doors:4,cols:[[.5,.03,.08],[.82,.76,.55],[.12,.35,.55],[.85,.85,.82],[.15,.4,.22]]},
 pit:{name:'Питбайк',hw:.3,hl:.98,h:1.1,acc:13,max:21,turn:.6,grip:9,hp:120,doors:0,cols:[[.1,.7,.15],[.95,.4,.03],[.8,.04,.04],[.05,.3,.85]]}};
const AXLE={zhiga:[[.73,.32,1.25],[-.73,.32,1.25],[.73,.32,-1.25],[-.73,.32,-1.25]],pit:[[0,.36,.66],null,[0,.33,-.6]]};

class Vehicle{
 constructor(type,pos,yaw=0){const s=VEH[type],col=s.cols[Math.random()*s.cols.length|0];
  Object.assign(this,{type,s,pos:[...pos],yaw,v:[0,0,0],yr:0,roll:0,steer:0,spin:0,hp:s.hp,locked:false,frozen:false,driver:null,dead:false,smoke:0,thr:0,brake:false,
  door:[0,0,0,0],want:[0,0,0,0],noHandle:[false,false,false,false],parts:type==='zhiga'?buildZhiga(col):buildPit(col)})}
 dirW(l){const c=Math.cos(this.yaw),s=Math.sin(this.yaw);return[l[0]*c+l[2]*s,l[1],-l[0]*s+l[2]*c]}
 world(l){return V.add(this.pos,this.dirW(l))}
 local(w){const d=V.sub(w,this.pos),c=Math.cos(this.yaw),s=Math.sin(this.yaw);return[d[0]*c-d[2]*s,d[1],d[0]*s+d[2]*c]}
 get fwd(){return[Math.sin(this.yaw),0,Math.cos(this.yaw)]}
 get speed(){return Math.hypot(this.v[0],this.v[2])}
 center(){return V.add(this.pos,[0,.7,0])}
 ray(o,d){const lo=this.local(o),c=Math.cos(this.yaw),s=Math.sin(this.yaw),ld=[d[0]*c-d[2]*s,d[1],d[0]*s+d[2]*c],min=[-this.s.hw,.25,-this.s.hl],max=[this.s.hw,this.s.h,this.s.hl];
  let a=0,b=1e9;for(let i=0;i<3;i++){const inv=1/(ld[i]||1e-9);let p=(min[i]-lo[i])*inv,q=(max[i]-lo[i])*inv;if(p>q)[p,q]=[q,p];a=Math.max(a,p);b=Math.min(b,q)}return a<=b&&a>0?a:null}
 // вмятина: l — точка, n — направление внутрь (локальные)
 dent(l,n,depth,rad=.75){for(const p of this.parts){if(p.g.startsWith('wheel'))continue;for(const v of p.v){const d=V.len(V.sub(v,l));if(d<rad){const k=depth*(1-d/rad);
   v[0]+=n[0]*k+(Math.random()-.5)*k*.3;v[1]+=n[1]*k+(Math.random()-.5)*k*.4;v[2]+=n[2]*k+(Math.random()-.5)*k*.3}}}}
 damage(d,G){this.hp-=d;if(this.hp<=0&&!this.dead){this.dead=true;for(const p of this.parts)if(!p.glass)p.c=V.mul(p.c,.18);this.parts=this.parts.filter(p=>!p.glass);
   if(this.driver instanceof GoreDoll)this.driver.eject(G,this,80);G.explode(this.center(),4.5,100,16);this.v=[0,6,0]}}
 tearHandle(i){if(this.noHandle[i])return;this.noHandle[i]=true;const p=this.parts.find(p=>p.g==='handle'+i);if(!p)return;
  const s=i%2?-1:1;FX.debris(this.world(p.v[0]),V.add(this.dirW([s*2.5,0,-.5]),[0,2.5,0]),CHROME);this.parts=this.parts.filter(p=>p.g!=='handle'+i)}
 doorPos(side){const x=side*(this.s.hw+.42);return this.world([x,0,this.type==='pit'?0:.12])}
 drive(thr,steer,brake){this.thr=thr;this.steer+=(steer-this.steer)*.18;this.brake=brake}
 update(dt,G){
  for(let i=0;i<4;i++)this.door[i]+=Math.max(-dt*3,Math.min(dt*3,this.want[i]-this.door[i]));
  if(this.frozen)return;
  if(!this.driver){this.thr=0;this.brake=false;this.steer*=.95}
  const f=this.fwd,l=[f[2],0,-f[0]];let vf=V.dot(this.v,f),vl=V.dot(this.v,l);const ground=this.ground;
  if(ground){const t=this.dead?0:this.thr;vf+=t*this.s.acc*(t<0?.6:1)*(1-Math.min(1,Math.abs(vf)/this.s.max)*(Math.sign(t)===Math.sign(vf)?1:0))*dt;
   vf*=Math.exp(-(this.driver?.35:2.5)*dt);if(this.brake)vf*=Math.exp(-.8*dt);
   const drifting=Math.abs(vl)>2.5,grip=this.brake?1.1:drifting?this.s.grip*.35:this.s.grip;vl*=Math.exp(-grip*dt);
   const want=this.steer*vf*this.s.turn/(1+Math.abs(vf)*.05)*(this.brake?1.8:1);this.yr+=(want-this.yr)*Math.min(1,dt*(this.brake?4:9));
   if((drifting||(this.brake&&Math.abs(vf)>5))&&(this.tick=(this.tick||0)+1)%2===0)for(const a of AXLE[this.type].slice(2))if(a){const p=this.world([a[0],.02,a[2]]);FX.skid(p,this.speed);FX.puff(p,[0,.7,0],[.8,.8,.8],.6,.18)}}
  const vy=this.v[1]-W.grav*dt;this.v=V.add(V.mul(f,vf),V.mul(l,vl));this.v[1]=vy;
  this.yaw+=this.yr*dt;this.pos=V.add(this.pos,V.mul(this.v,dt));
  this.spin+=vf*dt/.33;
  const lean=this.type==='pit'?(this.driver&&!this.dead?Math.max(-.6,Math.min(.6,-this.yr*vf*.04)):.22):Math.max(-.07,Math.min(.07,this.yr*vf*.006));this.roll+=(lean-this.roll)*Math.min(1,dt*7);
  const g=rayWorld(V.add(this.pos,[0,.8,0]),[0,-1,0],30),gy=g?this.pos[1]+.8-g.t:-99;this.ground=this.pos[1]<=gy+.04;
  if(this.pos[1]<gy){this.pos[1]=gy;this.v[1]=0;this.ground=true}
  this.collide(G);
  if(this.hp<this.s.hp*.4&&(this.smoke-=dt)<0){this.smoke=.08;FX.puff(this.world([0,1,this.s.hl*.7]),[0,1.4,0],[.15,.15,.15],1.2,.22)}}
 collide(G){const{hw,hl}=this.s;
  for(const x of[-hw,hw])for(const z of[-hl,-hl/2,0,hl/2,hl]){const lp=[x,.6,z],p=this.world(lp);
   for(const b of W.boxes){const dx=p[0]-b[0],dz=p[2]-b[2],ex=b[3]/2-Math.abs(dx),ez=b[5]/2-Math.abs(dz);
    if(ex<=0||ez<=0||b[1]+b[4]/2<this.pos[1]+.3||b[1]-b[4]/2>this.pos[1]+1.3)continue;
    const n=ex<ez?[Math.sign(dx)||1,0,0]:[0,0,Math.sign(dz)||1];this.pos=V.add(this.pos,V.mul(n,Math.min(ex,ez)));
    const r=V.sub(p,this.pos),pv=V.add(this.v,[this.yr*r[2],0,-this.yr*r[0]]),hit=-V.dot(pv,n);
    if(hit>0){this.v=V.add(this.v,V.mul(n,hit*1.15));this.yr+=(r[2]*n[0]-r[0]*n[2])*hit*.12;this.yr=Math.max(-4,Math.min(4,this.yr));
     if(hit>3){const c=Math.cos(this.yaw),s=Math.sin(this.yaw);this.dent(lp,[n[0]*c-n[2]*s,0,n[0]*s+n[2]*c],Math.min(.4,hit*.025));
      FX.puff(p,[0,1,0],[1,.8,.3],.25,.07);this.damage(hit*4,G);if(G.driving===this)G.shake=Math.min(.6,hit*.04);
      if(this.type==='pit'&&hit>9&&this.driver instanceof GoreDoll)this.driver.eject(G,this,hit*3)}}}}}
 draw(alpha){const piv=this.type==='pit'?.05:.5,cr=Math.cos(this.roll),sr=Math.sin(this.roll),c=Math.cos(this.yaw),s=Math.sin(this.yaw),ax=AXLE[this.type],cs=Math.cos(this.spin),sn=Math.sin(this.spin),st=this.steer*.5,P=this.pos;
  for(const p of this.parts){if(p.glass!==alpha)continue;const g=p.g,w=g[0]==='w'?+g[5]:-1,d=g[0]==='d'?+g[4]:g[0]==='h'?+g[6]:-1;const out=[];
   for(const v of p.v){let[x,y,z]=v;
    if(w>=0){const a=ax[w],dy=y-a[1],dz=z-a[2];y=a[1]+dy*cs-dz*sn;z=a[2]+dy*sn+dz*cs;if(w<2){const rx=x-a[0],rz=z-a[2],q=Math.cos(st),u=Math.sin(st);x=a[0]+rx*q+rz*u;z=a[2]-rx*u+rz*q}}
    if(d>=0&&this.door[d]>0){const side=d%2?-1:1,hz=d<2?.73:-.2,a=this.door[d]*1.15,dx=x-side*.8,dz=z-hz;x=side*.8+dx*Math.cos(a)-side*dz*Math.sin(a);z=hz+dz*Math.cos(a)+side*dx*Math.sin(a)}
    if(w<0||this.type==='pit'){const yy=y-piv;y=piv+yy*cr+x*sr*(this.type==='pit'?1:1);x=x*cr-yy*sr}
    out.push([P[0]+x*c+z*s,P[1]+y,P[2]-x*s+z*c])}
   R.hexa(out,p.c)}}
}
