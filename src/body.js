// Тело: раны, отрыв конечностей, органы, броня, импланты, кровопотеря и обмороки.
const LIMBS={head:{pts:[0],root:0,name:'Голова'},la:{pts:[3,4],root:3,name:'Левая рука'},ra:{pts:[5,6],root:5,name:'Правая рука'},ll:{pts:[7,8],root:7,name:'Левая нога'},rl:{pts:[9,10],root:9,name:'Правая нога'}};
const limbOf=i=>Object.keys(LIMBS).find(k=>LIMBS[k].pts.includes(i))||'torso';
const ORGANS={brain:'Мозг',heart:'Сердце',lungs:'Лёгкие',liver:'Печень',stomach:'Желудок',guts:'Кишечник'};
{const P=GoreDoll.prototype,baseDamage=P.damage;
 P.initBody=function(){if(this.body)return;const t=this.type||{};this.body=1;Object.assign(this,{blood:100,faint:0,cut:{keys:new Set(),pts:new Set()},links:null,opened:false,limb:{},
  org:Object.fromEntries(Object.keys(ORGANS).map(k=>[k,100])),armor:{torso:t.armor?.torso||0,head:t.armor?.head||0},implants:[...(t.implants||[])]})};
 P.sever=function(k,dir,G){const L=LIMBS[k];if(this.cut.keys.has(k))return;if(k==='ra'&&this.implants.includes('steelarm'))return;
  this.cut.keys.add(k);L.pts.forEach(i=>this.cut.pts.add(i));this.links=LINKS.filter(([a,b])=>L.pts.includes(a)===L.pts.includes(b));
  const q=this.pts[L.root].p;for(const i of L.pts)this.pts[i].push(V.add(V.mul(dir,3),[0,2,0]));FX.blood(q,[0,1,0],50);
  const stump=k==='head'?1:k[1]==='a'?1:2;this.wounds.push({part:stump,off:V.sub(q,this.pts[stump].p),t:14,power:1.6,stump:true});
  if(k==='head'){this.org.brain=0;this.hp=0;this.knock(999)}
  else if(k[1]==='l'){this.legs=Math.min(this.legs,0);this.knock(2)}
  else{this.arms-=40;if(k==='ra'){this.noGun=true;if(G)this.dropGun(G)}}
  this.hp-=25};
 P.damage=function(part,dmg,point,dir,impulse,bloodN){this.initBody();const k=limbOf(part);
  // броня и бронепластины-импланты гасят урон и изнашиваются
  const ak=k==='head'?'head':k==='torso'?'torso':null;
  if(ak&&this.armor[ak]>0){const soak=Math.min(this.armor[ak],dmg*.8);this.armor[ak]-=soak;dmg-=soak;bloodN=bloodN*.2|0;FX.puff(point,[0,.8,0],[2,1.6,.6],.2,.04);if(dmg<6){this.scare();this.provoked=true;return}}
  this.provoked=true;
  baseDamage.call(this,part,dmg,point,dir,impulse,bloodN);
  if(bloodN>0){this.limb[k]=(this.limb[k]||0)+dmg;
   const sharp=bloodN>=25&&dmg>=44;
   if(LIMBS[k]&&(k==='head'?(this.limb[k]>=130||(sharp&&dmg>=55)):(sharp||this.limb[k]>=95)))this.sever(k,dir);
   if(k==='torso'){const pool=part===1?['heart','lungs','lungs','liver']:['liver','stomach','guts','guts'],o=pool[Math.random()*pool.length|0];
    this.org[o]=Math.max(0,this.org[o]-dmg*(.6+Math.random()));if((this.limb[k]>=140||(sharp&&this.limb[k]>=60))&&!this.opened){this.opened=true;FX.blood(point,dir,40)}}
   if(k==='head'){this.org.brain=Math.max(0,this.org.brain-dmg*.7);if(!this.dead&&(dmg>=10)&&Math.random()<.35)this.faint=Math.max(this.faint,4+Math.random()*4)}}
  if(impulse>=12&&k==='head'&&!this.dead)this.faint=Math.max(this.faint,7)};
 P.bodyThink=function(dt,G){this.initBody();
  const open=this.wounds.filter(w=>w.t>0).length;
  if(!this.dead){this.blood=Math.max(0,Math.min(100,this.blood-dt*(Math.min(5,open)*(this.clutching?.35:1)*.9+(this.org.liver<30?1:0))+(open?0:dt*.8)));
   if(this.org.heart<=0&&this.implants.includes('cyberheart')){this.org.heart=60;this.implants.splice(this.implants.indexOf('cyberheart'),1);this.faint=3;FX.puff(this.pts[1].p,[0,1,0],[.3,1.5,2],.6,.15)}
   if(this.org.heart<=0||this.org.brain<=0||this.blood<=8){this.hp=0;this.knock(999)}
   else if((this.blood<45||this.org.lungs<25||this.hp<18)&&!this.hadFaint){this.hadFaint=true;this.faint=7}}
  if(this.faint>0&&!this.dead){this.faint-=dt;this.knock(.6);this.job=null}}}
// ── вид ран ──
function woundAt(d,p,w){const rad=w.part===0?.128:w.part<3?.115:.066,ax=w.part===0?[0,1,0]:V.norm(w.part<3?V.sub(p[1],p[2]):V.sub(p[w.part],p[w.part%2?w.part+1:w.part-1]));
 let o=V.sub(w.off,V.mul(ax,V.dot(w.off,ax)));if(V.len(o)<.01)o=[Math.sin(d.yaw),0,Math.cos(d.yaw)];
 const n=V.norm(o),h=Math.max(-.14,Math.min(.14,V.dot(w.off,ax)));return{n,ax,q:V.add(p[w.part],V.add(V.mul(ax,h),V.mul(n,w.stump?rad*.9:rad+.004)))}}
function blob(c,n,r,col,seed){const t=V.norm(V.cross(n,Math.abs(n[1])>.9?[1,0,0]:[0,1,0])),b=V.cross(n,t),k=[];
 for(let i=0;i<9;i++){const a=i*.698,m=r*(.65+.6*Math.abs(Math.sin(seed*9+i*2.1)));k.push(V.add(c,V.add(V.mul(t,Math.cos(a)*m),V.mul(b,Math.sin(a)*m))))}
 for(let i=0;i<9;i++){R.vert(c,n,col);R.vert(k[i],n,col);R.vert(k[(i+1)%9],n,col)}}
function drawWounds(d,p,at){let i=0;for(const w of d.wounds){i++;const{q,n,ax}=woundAt(d,p,w),age=Math.min(1,(6-Math.min(6,w.t))/4+.25);
  if(w.stump){R.cyl(V.sub(q,V.mul(n,.04)),V.add(q,V.mul(n,.012)),w.part===1?.062:.075,[.34,.01,.01],9);R.cyl(q,V.add(q,V.mul(n,.05)),.022,[.92,.88,.78],6);continue}
  blob(q,n,.032+age*.018,[.3,0,.005],i);blob(V.add(q,V.mul(n,.003)),n,.015,[.06,0,0],i+3);
  const down=V.mul(ax,-1),e=V.add(q,V.add(V.mul(down,.05+age*.17),V.mul(n,.002))),s=V.norm(V.cross(n,ax));
  R.quad(V.add(q,V.mul(s,.012)),V.add(e,V.mul(s,.004)),V.sub(e,V.mul(s,.004)),V.sub(q,V.mul(s,.012)),[.36,0,.01],n)}}
// вскрытое туловище: рёбра и органы
function drawInside(d,p,on,r){if(!d.opened)return;const c=(x,y,z=.112)=>on(p[1],x,y,z);
 R.tube(c(0,-.31,.096),c(0,.03,.108),r,.2,.012,[.17,0,0],.26,.012);
 for(let i=0;i<3;i++)for(const s of[-1,1])R.limb(c(s*.015,-.02-i*.05,.122),c(s*.12,-.04-i*.05,.108),[0,1,0],.016,.016,[.9,.85,.74]);
 for(const s of[-1,1])R.tube(c(s*.055,-.13,.108),c(s*.05,-.02,.11),r,.06,.025,d.org.lungs>25?[.78,.4,.42]:[.35,.1,.12],.04,.02);
 R.tube(c(.015,-.12,.128),c(0,-.07,.128),r,.05,.035,[.5,.02,.04],.062,.035);R.tube(c(-.055,-.19,.12),c(-.04,-.15,.12),r,.09,.03,[.3,.06,.04],.07,.03);
 const hang=d.org.guts<40?6:4;for(let i=0;i<hang;i++){const y=-.2-i*.024,x=(i%2?.06:-.06);R.limb(c(x,y,.125),c(-x,y-.015,.128),[0,1,0],.027,.027,[.85,.45,.48])}
 if(d.org.guts<40){let a=c(.02,-.3,.13);for(let i=1;i<5;i++){const b=V.add(a,[Math.sin(i*2.3+d.yaw)*.04,-.07,Math.cos(i*1.7)*.03]);R.limb(a,b,r,.03,.03,[.82,.4,.44]);a=b}}}
// броня и импланты
function drawGear(d,p,on,at,r){if(!d.body)return;
 if(d.armor.torso>0){const v=[.12,.14,.11],m=[.2,.22,.18];R.tube(on(p[1],0,-.2),on(p[1],0,.07),r,.37,.25,v,.47,.25);for(const s of[-1,1]){R.limb(on(p[1],s*.13,.07),on(p[1],s*.1,.16),r,.07,.23,v);R.limb(on(p[1],s*.09,-.17,.13),on(p[1],s*.09,-.08,.132),r,.09,.035,m)}R.limb(on(p[1],0,-.05,.129),on(p[1],0,.04,.129),r,.2,.016,m)}
 if(d.armor.head>0){const c=[.13,.16,.11],t=(y0,y1,w0,w1)=>R.tube(at(0,y0,-.008),at(0,y1,-.008),r,w0,w0,c,w1,w1);t(.07,.13,.3,.29);t(.13,.2,.29,.14)}
 if(d.implants.includes('steelarm')&&!d.cut.keys.has('ra')){const a=p[5],b=p[6];R.tube(a,b,r,.108,.11,[.55,.58,.64],.08,.075);for(const t of[.25,.6]){const q=V.add(a,V.mul(V.sub(b,a),t));R.tube(q,V.add(q,V.mul(V.norm(V.sub(b,a)),.025)),r,.12,.12,[.2,1.4,2],.115,.115)}}
 if(d.implants.includes('cybereye')&&!d.dead){R.limb(at(.052,.015,.125),at(.052,.015,.14),at(1,0,0),.05,.035,[.2,.2,.23]);R.limb(at(.052,.015,.138),at(.052,.015,.144),at(1,0,0),.016,.016,[2.5,.15,.1])}
 if(d.implants.includes('cyberheart'))R.limb(on(p[1],.07,-.07,.108),on(p[1],.07,-.035,.108),r,.035,.012,[.2,1.6,2.2])}
// ── осмотр тела ──
(()=>{const box=document.createElement('div');box.className='sheet';box.hidden=true;document.body.appendChild(box);
 const col=v=>v>=75?'#4c6':v>=35?'#eb3':v>0?'#e53':'#511';
 G.inspect=()=>{const h=G.pick(G.eye(),G.dir(),14),d=h.obj;if(!(d instanceof GoreDoll)){G.note='Наведи прицел на NPC';G.noteT=2;return}d.initBody();
  const limb=k=>d.cut.keys.has(k)?0:Math.max(1,100-(d.limb[k]||0)),rc=(k,x,y,w,ht)=>`<rect x="${x}" y="${y}" width="${w}" height="${ht}" rx="4" fill="${d.cut.keys.has(k)?'none':col(limb(k))}" stroke="${col(limb(k))}" stroke-dasharray="${d.cut.keys.has(k)?4:0}"/>`;
  const row=(n,v)=>`<div class="row"><span>${n}</span><i><b style="width:${v}%;background:${col(v)}"></b></i><em>${Math.round(v)}%</em></div>`;
  const imp={steelarm:'Стальная рука',cybereye:'Кибер-глаз',cyberheart:'Кибер-сердце'};
  const state=d.dead?'Мёртв':d.faint>0?'Без сознания':d.down>0?'Лежит':d.fear>0?'Напуган':'Спокоен';
  box.innerHTML=`<div class="tabs"><b>Осмотр: ${d.type?.name||'Обыватель'} · ${state}</b><div class="tab x">✕</div></div><div class="ins"><svg viewBox="0 0 120 220">${rc('head',44,4,32,34)}${rc('torso',36,42,48,74)}${rc('ra',14,44,18,76)}${rc('la',88,44,18,76)}${rc('rl',38,120,20,94)}${rc('ll',62,120,20,94)}</svg>
  <div>${row('Здоровье',Math.max(0,d.hp/(d.type?.hp||100)*100))}${row('Кровь',d.blood)}${Object.entries(ORGANS).map(([k,n])=>row(n,d.org[k])).join('')}</div>
  <div><p>Раны: ${d.wounds.length}</p><p>Броня: торс ${d.armor.torso|0}, голова ${d.armor.head|0}</p><p>Импланты: ${d.implants.map(i=>imp[i]).join(', ')||'нет'}</p><p>Потеряно: ${[...d.cut.keys].map(k=>LIMBS[k].name).join(', ')||'ничего'}</p></div></div>`;
  box.hidden=false;G.paused=true;G.firing=false;box.querySelector('.x').onclick=()=>{box.hidden=true;G.paused=false}}})();
