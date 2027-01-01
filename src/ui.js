// Интерфейс GBC: главное меню, док оружия, арсенал, джойстик.
(()=>{const ui=document.createElement('div');document.body.appendChild(ui);
const el=(cls,html,parent=ui)=>{const e=document.createElement('div');e.className=cls;e.innerHTML=html||'';parent.appendChild(e);return e};
const svg=(p,w='0 0 24 24')=>`<svg viewBox="${w}">${p}</svg>`;
// силуэт оружия строится из его же 3D-модели (вид сбоку)
function icon(id,color){const g=GUNS[id];
 if(id==='fists')return svg('<path d="M5 9h3V6h3v3h1V5h3v4h1V6h3v8l-3 6H8l-3-5z"/>');
 if(!g)return svg('<path d="M3 9h11l4-4 3 3-4 4v4h-5v-3H8l-2 8H3l1-8H3z"/>');
 let x0=9,x1=-9,y0=9,y1=-9,s='';
 for(const m of g.m){let z,y,w,h,a=0;if(m[0]==='b'){[,,y,z,,h,w,,a=0]=m}else{y=m[2];w=m[4]-m[3];z=m[3]+w/2;h=m[5]*2}
  x0=Math.min(x0,z-w/2);x1=Math.max(x1,z+w/2);y0=Math.min(y0,-y-h/2);y1=Math.max(y1,-y+h/2);
  const k=color&&(m[0]==='b'?m[7]:m[6]);s+=`<rect ${k?`fill="rgb(${k.map(v=>Math.min(255,v*300)|0)})"`:''} x="${z-w/2}" y="${-y-h/2}" width="${w}" height="${h}" transform="rotate(${-a*57.3} ${z} ${-y})"/>`}
 return svg(s,`${x0-.03} ${y0-.03} ${x1-x0+.06} ${y1-y0+.06}`)}
const list=c=>c?WEAPONS[ARSENAL.cats[c]]:null;
// док из пяти слотов
const dock=el('dock'),slots=ARSENAL.names.map((n,c)=>{const b=el('slot','',dock);b.onpointerdown=e=>{e.preventDefault();if(ARSENAL.cat===c)openArsenal(c);else{ARSENAL.cat=c;ARSENAL.rel=0;ARSENAL.cd=.2;RCV4.held=null}};return b});
let shown='';setInterval(()=>{const key=ARSENAL.cat+':'+ARSENAL.idx+':'+RCV4.mode;if(key===shown)return;shown=key;
 slots.forEach((b,c)=>{const w=c?list(c)[ARSENAL.idx[c]]:null;b.className='slot'+(c===ARSENAL.cat?' on':'');b.innerHTML=icon(w?.id)+`<span>${w?w.name:RCV4.modes[RCV4.mode][1]}</span>`})},120);
// арсенал: вкладки категорий и карточки
const ars=el('sheet'),tabs=el('tabs','',ars),grid=el('grid','',ars);ars.hidden=true;
function closeArs(){ars.hidden=true;G.paused=!menu.hidden}
function openArsenal(c){document.exitPointerLock?.();G.firing=false;G.move=[0,0];G.keys={};G.paused=true;ars.hidden=false;tabs.innerHTML='';grid.innerHTML='';
 ARSENAL.names.forEach((n,i)=>{const t=el('tab'+(i===c?' on':''),n,tabs);t.onclick=()=>openArsenal(i)});el('tab'+(c===5?' on':''),'NPC',tabs).onclick=()=>openArsenal(5);el('tab x','✕',tabs).onclick=closeArs;
 if(c===5){NPCS.forEach(t=>{el('card'+(t.id===RCV4.npc?' on':''),npcIcon(t)+`<span>${t.name}</span>`,grid).onclick=()=>pickNPC(t.id)});return}
 const items=c?list(c).map((w,i)=>[w.name,w.id,i===ARSENAL.idx[c]]):RCV4.modes.map(([id,n],i)=>[n,null,i===RCV4.mode]);
 items.forEach(([name,id,on],i)=>{el('card'+(on?' on':''),(c?icon(id,true):'')+`<span>${name}</span>`,grid).onclick=()=>{ARSENAL.cat=c;if(c){ARSENAL.idx[c]=i;ARSENAL.rel=0;ARSENAL.cd=.2}else RCV4.set(i);closeArs()}})}
// выбор NPC: дальше кнопка огня ставит его в мир
function pickNPC(id){RCV4.npc=id;ARSENAL.cat=0;RCV4.set(RCV4.modes.findIndex(m=>m[0]==='doll'));shown='';closeArs();npcSlot()}
const npcBtn=el('slot','',dock),npcSlot=()=>{const t=NPCS.find(n=>n.id===RCV4.npc);npcBtn.innerHTML=npcIcon(t)+`<span>NPC</span>`};
npcBtn.onpointerdown=e=>{e.preventDefault();openArsenal(5)};npcSlot();
// главное меню и пауза
const menu=el('menu'),panel=el('panel','',menu);let started=false;G.paused=true;G.sens=1;
const btn=(t,f,cls='')=>{el('mb '+cls,t,panel).onclick=f};
const head=()=>panel.innerHTML='<h1>GB<em>C</em></h1><p>ПЕСОЧНИЦА С РЭГДОЛЛАМИ</p>';
function main(){head();btn(started?'Продолжить':'Играть',play,'go');btn('Карта: '+MAPS[G.map].name,maps);btn('Настройки',settings);btn('Управление',help)}
function maps(){head();MAPS.forEach((m,i)=>btn(m.name,()=>{G.load(i);main()},i===G.map?'go':''));btn('Назад',main)}
function settings(){head();btn('Кровь: '+['выкл','мало','норма','много'][FX.gore],()=>{FX.gore=(FX.gore+1)%4;if(!FX.gore)FX.decals.clear();settings()});
 btn('Чувствительность: '+G.sens.toFixed(1),()=>{G.sens=G.sens>=2?.5:G.sens+.25;settings()});btn('Блум: '+(R.bloomOn?'вкл':'выкл'),()=>{R.bloomOn=!R.bloomOn;settings()});btn('Очистить следы',()=>FX.clear());btn('Назад',main)}
function help(){head();el('help','Слева экрана — ходьба, справа — обзор.<br>Слот внизу — выбрать оружие, повторное нажатие — весь арсенал.<br>ПК: WASD, мышь, 1–5, Q режим RCV4, E сесть, L замок, Esc меню.',panel);btn('Назад',main)}
function play(){started=true;menu.hidden=true;G.paused=false}
G.openMenu=()=>{menu.hidden=false;ars.hidden=true;G.paused=true;G.firing=false;G.move=[0,0];G.keys={};document.exitPointerLock?.();main()};
G.openArsenal=openArsenal;main();
addEventListener('keydown',e=>{if(e.code==='Escape')ars.hidden?G.openMenu():closeArs()});
// видимый джойстик
const stick=el('stick','<i></i>'),knob=stick.firstChild;stick.hidden=true;let id=null,sx,sy;
const cv=$('c');
cv.addEventListener('touchstart',e=>{for(const t of e.changedTouches)if(id===null&&t.clientX<innerWidth/2){id=t.identifier;sx=t.clientX;sy=t.clientY;stick.hidden=false;stick.style.left=sx+'px';stick.style.top=sy+'px';knob.style.transform=''}});
cv.addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(t.identifier===id){const x=t.clientX-sx,y=t.clientY-sy,k=Math.min(1,50/(Math.hypot(x,y)||1));knob.style.transform=`translate(${x*k}px,${y*k}px)`}});
for(const n of['touchend','touchcancel'])cv.addEventListener(n,e=>{for(const t of e.changedTouches)if(t.identifier===id){id=null;stick.hidden=true}});
// иконки кнопок
const I={inspect:'<path d="M10 3a7 7 0 105 12l5 6 2-2-6-5A7 7 0 0010 3zm0 2a5 5 0 110 10 5 5 0 010-10z"/>',drop:'<path d="M10 3h4v8h4l-6 7-6-7h4zM5 19h14v2H5z"/>',menu:'<path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/>',use:'<path d="M5 11l2-5h10l2 5v7h-2v-2H7v2H5zm3-3l-1 3h10l-1-3z"/>',lock:'<path d="M7 10V7a5 5 0 0110 0v3h1v10H6V10zm2 0h6V7a3 3 0 00-6 0z"/>',
jump:'<path d="M12 3l7 8h-4v6H9v-6H5zM6 19h12v2H6z"/>',alt:'<path d="M11 2h2v5h-2zm0 15h2v5h-2zM2 11h5v2H2zm15 0h5v2h-5zM10 10h4v4h-4z"/>',reload:'<path d="M12 5a7 7 0 107 7h-2a5 5 0 11-5-5v3l5-4-5-4z"/>',fire:'<path d="M13 2c1 5 6 7 6 13a7 7 0 01-14 0c0-3 2-5 3-6 0 2 1 3 2 3-1-4 1-8 3-10z"/>'};
document.querySelectorAll('[data-i]').forEach(b=>b.innerHTML=svg(I[b.dataset.i]));
})();
