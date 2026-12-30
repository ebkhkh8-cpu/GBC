// Verlet-физика: точки + дистанционные связи. Мир — AABB.
const W={boxes:[],grav:18};
class Pt{constructor(p,r){this.p=[...p];this.o=[...p];this.r=r;this.hit=0}
 push(v,dt=1/60){for(let i=0;i<3;i++)this.o[i]-=v[i]*dt}}
function integrate(pts,dt){for(const a of pts){const p=a.p,o=a.o;for(let i=0;i<3;i++){let v=(p[i]-o[i])*.995;v=Math.max(-1.2,Math.min(1.2,v));o[i]=p[i];p[i]+=v}p[1]-=W.grav*dt*dt}}
// link: [a,b,длина,min?] — min=true задаёт только минимальную дистанцию (лимит сустава)
function solve(pts,links){for(const[a,b,l,min]of links){const A=pts[a].p,B=pts[b].p,d=V.sub(B,A),n=V.len(d)||1e-6;if(min&&n>=l)continue;const k=(n-l)/n*.5;for(let i=0;i<3;i++){A[i]+=d[i]*k;B[i]-=d[i]*k}}}
function collide(a){const p=a.p,r=a.r;a.hit=0;for(const b of W.boxes){
 const hx=b[3]/2+r,hy=b[4]/2+r,hz=b[5]/2+r,dx=p[0]-b[0],dy=p[1]-b[1],dz=p[2]-b[2];
 if(Math.abs(dx)>=hx||Math.abs(dy)>=hy||Math.abs(dz)>=hz)continue;
 const e=[hx-Math.abs(dx),hy-Math.abs(dy),hz-Math.abs(dz)],i=e[0]<e[1]?(e[0]<e[2]?0:2):(e[1]<e[2]?1:2),s=[dx,dy,dz][i]<0?-1:1;
 const speed=Math.abs(p[i]-a.o[i]);p[i]+=s*e[i];a.hit=Math.max(a.hit,speed);
 for(let j=0;j<3;j++)if(j!==i)a.o[j]+=(p[j]-a.o[j])*(i===1?.25:.05);a.o[i]=p[i]}}
// Луч против боксов: {t,n} или null
function rayWorld(o,d,max){let best=null;for(const b of W.boxes){let t0=0,t1=max,ax=0,ok=1;for(let i=0;i<3;i++){const inv=1/(d[i]||1e-9);let a=(b[i]-b[i+3]/2-o[i])*inv,c=(b[i]+b[i+3]/2-o[i])*inv;if(a>c)[a,c]=[c,a];if(a>t0){t0=a;ax=i}t1=Math.min(t1,c);if(t0>t1){ok=0;break}}
 if(ok&&t0>0&&(!best||t0<best.t)){const n=[0,0,0];n[ax]=d[ax]>0?-1:1;best={t:t0,n}}}return best}
function raySphere(o,d,c,r){const m=V.sub(o,c),b=V.dot(m,d),q=V.dot(m,m)-r*r;if(q>0&&b>0)return null;const D=b*b-q;return D<0?null:Math.max(0,-b-Math.sqrt(D))}
