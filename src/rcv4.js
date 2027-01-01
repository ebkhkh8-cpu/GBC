// RCV4: захват, импульс, удаление, заморозка, спавн.
const RCV4={modes:[['grab','Захват'],['push','Импульс'],['delete','Удалить'],['freeze','Заморозка'],['doll','Спавн GoreDoll'],['crate','Ящик'],['barrel','Бочка'],['block','Блок'],['zhiga','Жигули'],['pit','Питбайк'],['gun','Ствол: полный'],['gun1','Ствол: 1 патрон'],['gun0','Ствол: пустой']],
mode:0,held:null,npc:'civil',
get id(){return this.modes[this.mode][0]},
set(i){this.mode=(i+this.modes.length)%this.modes.length;this.held=null},
fire(G){const h=G.pick(G.eye(),G.dir(),60),id=this.id;
 if(id==='grab'){if(h.obj){h.obj.frozen=false;this.held={obj:h.obj,i:h.part,dist:h.t};h.obj.knock?.(1);if(h.obj instanceof Vehicle)this.held.i=-1}return}
 if(id==='push'){G.shake=.2;if(h.obj){h.obj.frozen=false;h.obj.knock?.(2.5);if(h.obj instanceof Vehicle){h.obj.v=V.add(h.obj.v,V.add(V.mul(G.dir(),12),[0,4,0]));h.obj.yr+=(Math.random()-.5)*3}else for(const a of h.obj.pts)a.push(V.add(V.mul(G.dir(),14),[0,4,0]))}FX.tracer(G.muzzle(),h.point);return}
 if(id==='delete'){if(h.obj)G.remove(h.obj);return}
 if(id==='freeze'){if(h.obj){h.obj.frozen=!h.obj.frozen;for(const a of h.obj.pts||[])a.o=[...a.p]}return}
 const p=V.add(h.point,V.mul(h.n,.8));p[1]=Math.max(p[1],.05);
 if(id==='doll'){if(G.dolls.length<20)G.dolls.push(spawnNPC(this.npc,p))}else if(id==='zhiga'||id==='pit'){if(G.vehicles.length<6){p[1]=Math.max(0,p[1]-.8);G.vehicles.push(new Vehicle(id,p,G.cam.yaw+1.5708))}}else if(id.startsWith('gun')){if(G.guns.length<12)G.guns.push(newGun(id==='gun'?'ak':'g17',V.add(p,[0,.4,0]),id==='gun'?30:id==='gun1'?1:0))}else if(G.props.length<30)G.props.push(new Prop(id,p))},
alt(G){if(this.held){const o=this.held.obj;if(o instanceof Vehicle)o.v=V.mul(G.dir(),20);else for(const a of o.pts)a.push(V.mul(G.dir(),22));this.held=null}},
update(G){const h=this.held;if(!h)return;if(!G.firing&&!G.sticky){this.held=null;return}
 if(h.obj instanceof Vehicle){const o=h.obj,t=V.add(G.eye(),V.mul(G.dir(),Math.max(5,h.dist)));o.v=V.mul(V.sub(t,o.center()),6);return}
 const a=h.obj.pts[h.i],t=V.add(G.eye(),V.mul(G.dir(),h.dist)),d=V.mul(V.sub(t,a.p),.25);
 if(h.obj instanceof GoreDoll){h.obj.pin={i:h.i,p:V.add(a.p,d)};if(!h.obj.dead&&Math.random()<.08){const q=h.obj.pts[[4,6,8,10][Math.random()*4|0]];q.push([(Math.random()-.5)*4,Math.random()*2,(Math.random()-.5)*4])}}
 else for(const q of h.obj.pts){const k=q===a?1:.6;for(let j=0;j<3;j++){q.p[j]+=d[j]*k;q.o[j]+=d[j]*k*.7+(q.p[j]-q.o[j])*.08}}
 h.obj.knock?.(.5);FX.tracer(G.muzzle(),a.p)}};
