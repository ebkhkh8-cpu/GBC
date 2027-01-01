// Бой и поведение: кровь из ран, зажимание, драка, ползание, хромота, подбор оружия.
let AC=null;const sfx=(len,vol,freq)=>{if(!AC)return;const n=AC.sampleRate*len|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
 const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.frequency.value=freq;g.gain.value=vol;s.connect(f);f.connect(g);g.connect(AC.destination);s.start()};
addEventListener('pointerdown',()=>{try{AC??=new AudioContext();AC.resume()}catch(e){}},true);
const newGun=(id,p,ammo,v=[0,0,0])=>({id,p:[...p],v,ammo,a:Math.random()*6.3,holder:null});
const gunData=id=>[...WEAPONS.small,...WEAPONS.big].find(w=>w.id===id);
// модель оружия в мире (те же детали, что и в руках игрока)
function drawGun(id,o,fw,up){const rt=V.norm(V.cross(up,fw)),P=(x,y,z)=>V.add(o,V.add(V.mul(rt,x),V.add(V.mul(up,y),V.mul(fw,z))));
 for(const m of GUNS[id].m){if(m[0]==='c'){R.cyl(P(m[1],m[2],m[3]),P(m[1],m[2],m[4]),m[5],m[6],m[5]>.02?10:6);continue}
  const[,x,y,z,w,h,d,c,t=0]=m,k=[];for(let i=0;i<8;i++){const dy=((i&2)?h:-h)/2,dz=((i&4)?d:-d)/2;k.push(P(x+((i&1)?w:-w)/2,y+dy*Math.cos(t)+dz*Math.sin(t),z+dz*Math.cos(t)-dy*Math.sin(t)))}Math.min(w,h)>.017?R.cham(k,c):R.hexa(k,c)}}

Object.defineProperty(GoreDoll.prototype,'crawling',{get(){return this.legs<=0}});
Object.assign(GoreDoll.prototype,{
 dropGun(G,vel){const g=this.gun;if(!g)return;this.gun=null;g.holder=null;g.p=[...this.pts[6].p];g.v=vel||[(Math.random()-.5)*2,1.5,(Math.random()-.5)*2]},
 // решает, чем занята живая кукла; true = обычное блуждание не нужно
 act(dt,G){this.job=null;this.cool2=(this.cool2||0)-dt;
  const to=V.sub(G.cam.pos,this.root),dist=Math.hypot(to[0],to[2]),face=()=>{this.yaw=Math.atan2(to[0],to[2]);this.walk=0};
  if(this.crawling){this.walk=1;this.phase+=dt*6;if(this.fear>0)this.yaw=Math.atan2(-to[0],-to[2]);
   const d=[Math.sin(this.yaw),0,Math.cos(this.yaw)];if(rayWorld(V.add(this.root,[0,.25,0]),d,.9))this.yaw+=2;else this.root=V.add(this.root,V.mul(d,.35*dt));return true}
  if(this.gun)return this.useGun(dt,G,dist,face);
  if(!this.noGun&&this.arms>20&&this.provoked){let best=null,bd=this.fear>0?14:5;for(const g of G.guns){if(g.holder||(g.wanted&&g.wanted!==this&&!g.wanted.dead&&g.wanted.down<=0))continue;const l=V.len(V.sub(g.p,this.root));if(l<bd&&g.p[1]<this.root[1]+.8){bd=l;best=g}}
   if(best){best.wanted=this;this.job='get';if(bd<.55){this.job='pick';this.walk=0;if((this.pickT=(this.pickT||0)+dt)>.6){this.pickT=0;this.gun=best;best.holder=this;best.wanted=null;this.st='aim';this.stT=0;this.clicks=0}}
     else this.go([best.p[0],this.root[1],best.p[2]],2.4,dt);return true}}
  if(this.provoked&&this.fear>0&&this.brave&&this.arms>35&&this.legs>30&&this.hp>35&&dist<16&&!G.driving&&Math.abs(to[1]-1.65)<1.2){
   face();this.job='fight';this.yaw=Math.atan2(to[0],to[2]);
   if(dist>1.15)this.go([G.cam.pos[0],this.root[1],G.cam.pos[2]],2.6,dt);
   else{this.hitT=(this.hitT||0)+dt;this.job='punch';if(this.hitT>.75){this.hitT=0;this.side=!this.side;this.hits=(this.hits||0)+1;G.hurt(this.hits%4===3?13:8);sfx(.09,.6,500)}}
   return true}
  return false},
 useGun(dt,G,dist,face){const g=this.gun,w=gunData(g.id),eye=V.add(G.cam.pos,[0,-.25,0]);this.stT+=dt;this.fear=Math.max(this.fear,5);face();
  if(this.st==='inspect'){this.job='inspect';if(this.stT>1.6){
     if(g.ammo>0){g.ammo=0; // случайный выстрел в кисть, пока возится с заклинившим стволом
       const q=[...this.pts[4].p];FX.tracer(this.pts[6].p,q);sfx(.25,.9,1800);FX.puff(q,[0,1,0],[.7,.7,.7],.5,.12);this.damage(4,16,q,[-.3,-.3,.3],1.5,22);this.st='shocked';this.stT=0}
     else{this.st='throw';this.stT=0}}return true}
  if(this.st==='shocked'){this.job='inspect';if(this.stT>.6){this.st='throw';this.stT=0}return true}
  if(this.st==='throw'){this.job='throw';if(this.stT>.35){this.dropGun(G,[Math.sin(this.yaw+2)*4,3,Math.cos(this.yaw+2)*4]);this.noGun=true;this.fear=25;this.fs='flee';this.ft=0;this.brave=false}return true}
  this.job='aim';const from=V.add(this.root,[0,1.4,0]),d=V.sub(eye,from),l=V.len(d),n=V.mul(d,1/l);
  if(rayWorld(from,n,l)||l>28){this.job='get';this.go([G.cam.pos[0],this.root[1],G.cam.pos[2]],2,dt);return true}
  if(this.stT<.8)return true;
  if(this.cool2<=0){
   // один патрон заклинил: сначала только щелчки
   if(g.ammo<=1){this.cool2=.55;this.clicks++;sfx(.03,.5,4000);G.note='*щёлк*';G.noteT=.4;if(this.clicks>=3){this.st='inspect';this.stT=0}}
   else{g.ammo--;this.cool2=Math.max(.35,w.rate*3);const s=()=>(Math.random()-.5)*.09,shot=V.norm(V.add(n,[s(),s(),s()])),m=V.add(this.pts[6].p,V.mul(shot,.25)),h=rayWorld(m,shot,40);
    FX.tracer(m,V.add(m,V.mul(shot,h?h.t:40)));FX.puff(m,V.mul(shot,2),[1,.75,.2],.08,.12);sfx(.16,.7,1400);
    const t=raySphere(m,shot,eye,.42);if(t!==null&&(!h||t<h.t))G.hurt(Math.min(28,w.dmg*.4)*(G.driving?.3:1))}}
  return true},
 // куда тянуть руку, чтобы зажать рану (локальные координаты позы)
 woundLocal(){const w=this.wounds[this.wounds.length-1];if(!w)return null;const q=V.add(this.pts[w.part].p,w.off),dx=q[0]-this.root[0],dz=q[2]-this.root[2],c=Math.cos(this.yaw),s=Math.sin(this.yaw);
  return[Math.max(-.3,Math.min(.3,dx*c-dz*s)),Math.max(.5,Math.min(1.75,q[1]-this.root[1])),Math.max(-.1,Math.min(.2,dx*s+dz*c))+.12,w.part]},
 poseHook(i,x,y,z){const j=this.job,t=this.phase;
  if(this.crawling){const k=Math.sin(t),P=[[0,.42,.62],[0,.27,.32],[0,.17,-.12],[-.32,.12,.4],[-.24,.07,.68+k*.2],[.32,.12,.4],[.24,.07,.68-k*.2],[-.13,.1,-.56],[-.16,.08,-1],[.13,.1,-.56],[.16,.08,-1]];return P[i]}
  if(this.legs<45&&this.walk){const dip=Math.max(0,Math.sin(t))*.13;if(i<7){y-=dip;x+=dip*.5}if(i===9||i===10){z*=.25;y=i===10?.09:y}}
  if(j==='aim'&&this.gun){const id=this.gun.id,big=WEAPONS.big.some(q=>q.id===id);
    if(id==='rpg'||id==='gl'){if(i===6){x=.22;y=1.42;z=.22}if(i===5){x=.38;y=1.22;z=.08}if(i===4){x=.08;y=1.38;z=.48}if(i===3){x=-.2;y=1.25;z=.24}if(i===0){x-=.06}return[x,y,z]}
    if(big){if(i===6){x=.15;y=1.27;z=.2}if(i===5){x=.34;y=1.24;z=-.06}if(i===4){x=.02;y=1.36;z=.52}if(i===3){x=-.24;y=1.2;z=.26}if(i===0){x+=.05;z+=.05}if(i===8)z+=.16;if(i===10)z-=.14;return[x,y,z]}}
  if(j==='aim'){if(i===6){x=.1;y=1.4;z=.55}if(i===5){x=.24;y=1.32;z=.28}if(i===4){x=0;y=1.36;z=.48}if(i===3){x=-.24;y=1.25;z=.24}}
  if(j==='fight'||j==='punch'){const a=j==='punch'?Math.max(0,1-Math.abs((this.hitT||0)-.62)*7):0,me=i===(this.side?4:6),style=(this.hits||0)%4;
   if(style===3){if(i===10){y=.1+a*.85;z=a*.75}if(i===9){y=.55+a*.3;z=a*.4}if(i===4||i===6){x=i===4?-.22:.22;y=1.35;z=.22}return[x,y,z]}
   if(style===2&&me){x=(i===4?-1:1)*(.4-a*.4);y=1.45;z=.2+a*.45;return[x,y,z]}
   if(i===4||i===6){x=i===4?-.14:.14;y=1.45;z=.28+(me?a*.5:0)}if(i===3||i===5){x=i===3?-.28:.28;y=1.22;z=.1}}
  if(j==='pick'){if(i<3)y-=[.75,.6,.35][i];if(i<2)z+=.35;if(i===6){x=.1;y=.15;z=.45}if(i===7||i===9){y=.4;z=.28}}
  if(j==='inspect'){if(i===6){x=.08;y=1.3;z=.36}if(i===4){x=-.08;y=1.28;z=.34}if(i===0){z+=.1;y-=.06}}
  if(j==='throw'){if(i===6){x=.45;y=1.7;z=.2}}
  if(this.clutching){const w=this.woundLocal();if(w&&(w[3]===3||w[3]===4)){if(i===4){x=-.06;y=1.13;z=.24}if(i===3){x=-.3;y=1.14;z=.06}if(i===6&&!this.gun){x=-.02;y=1.15;z=.27}if(i===5&&!this.gun){x=.3;y=1.14;z=.08}}else if(w){if((i===4&&!this.gun)||(i===6&&!this.gun&&this.hp<60)){x=w[0]+(i===4?-.03:.03);y=w[1];z=w[2]}if((i===3&&!this.gun)||(i===5&&!this.gun&&this.hp<60)){x=i===3?-.32:.32;y=w[1]-.14;z=.12}if(i<2){z+=.12;y-=.07}
     if(this.hp<40){if(i<7)y-=.42;if(i===7){y=.12;z=.3}if(i===9){y=.5;z=.32}}}}
  return[x,y,z]},
 bleedFx(dt,G){const calm=!this.job||this.job==='inspect';this.clutching=!this.dead&&this.wounds.some(w=>w.t>0)&&this.arms>10&&calm&&this.fs!=='handle';
  const press=this.clutching?.3:1,pulse=Math.pow(Math.max(0,Math.sin(performance.now()*.008+this.yaw)),3);
  for(const w of this.wounds){if(!(w.t>0))continue;w.t-=dt*(this.clutching?2:1);const S=woundAt(this,this.pts.map(a=>a.p),w),q=S.q,out=V.norm(V.add(S.n,[0,.25,0])),
    pow=w.power*press*(this.dead?.5:1)*Math.min(1,w.t/2)*(.55+pulse);
   let n=pow*dt*220*[0,.5,1,1.6][FX.gore];n=Math.floor(n+Math.random());
   for(let i=0;i<n;i++){const r=()=>(Math.random()-.5)*.35,sp=1.8+pow*2.4+Math.random()*.6;FX.drop(q,[out[0]*sp+r(),out[1]*sp+r()+1.1,out[2]*sp+r()])}}
  if(this.clutching&&this.down>0){const w=this.wounds[this.wounds.length-1],q=V.add(this.pts[w.part].p,w.off),h=this.pts[4];for(let k=0;k<3;k++)h.p[k]+=(q[k]-h.p[k])*.03}
  if(this.dead&&FX.gore){const c=this.pts[2].p;if(!this.pool&&c[1]<this.root[1]+.6){const h=rayWorld(c,[0,-1,0],3);if(h&&this.wounds.length){this.pool=FX.decal([c[0],c[1]-h.t,c[2]],[0,1,0],.12,[.28,0,0]);this.pool.life=60}}
   if(this.pool&&this.pool.s<.75)this.pool.s+=dt*.09}}
});
