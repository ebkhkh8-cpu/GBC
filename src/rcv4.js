// RCV4: захват, импульс, удаление, заморозка, спавн.
const RCV4={modes:[['grab','Захват'],['push','Импульс'],['delete','Удалить'],['freeze','Заморозка'],['doll','Спавн GoreDoll'],['crate','Ящик'],['barrel','Бочка'],['block','Блок'],['car','Машина']],
mode:0,held:null,
get id(){return this.modes[this.mode][0]},
set(i){this.mode=(i+this.modes.length)%this.modes.length;this.held=null},
fire(G){const h=G.pick(G.eye(),G.dir(),60),id=this.id;
 if(id==='grab'){if(h.obj){h.obj.frozen=false;this.held={obj:h.obj,i:h.part,dist:h.t};h.obj.knock?.(1)}return}
 if(id==='push'){G.shake=.2;if(h.obj){h.obj.frozen=false;h.obj.knock?.(2.5);for(const a of h.obj.pts)a.push(V.add(V.mul(G.dir(),14),[0,4,0]))}FX.tracer(G.muzzle(),h.point);return}
 if(id==='delete'){if(h.obj)G.remove(h.obj);return}
 if(id==='freeze'){if(h.obj){h.obj.frozen=!h.obj.frozen;for(const a of h.obj.pts)a.o=[...a.p]}return}
 const p=V.add(h.point,V.mul(h.n,.8));p[1]=Math.max(p[1],.05);
 if(id==='doll'){if(G.dolls.length<20)G.dolls.push(new GoreDoll(p))}else if(G.props.length<30)G.props.push(new Prop(id,p))},
alt(G){if(this.held){const o=this.held.obj;for(const a of o.pts)a.push(V.mul(G.dir(),22));this.held=null}},
update(G){const h=this.held;if(!h)return;if(!G.firing&&!G.sticky){this.held=null;return}
 const a=h.obj.pts[h.i],t=V.add(G.eye(),V.mul(G.dir(),h.dist)),d=V.mul(V.sub(t,a.p),.25);
 for(const q of h.obj.pts){const k=q===a?1:.6;for(let j=0;j<3;j++){q.p[j]+=d[j]*k;q.o[j]+=d[j]*k*.7+(q.p[j]-q.o[j])*.08}}
 h.obj.knock?.(.5);FX.tracer(G.muzzle(),a.p)}};
