// Минимальный WebGL-рендер: всё геометрия за кадр пишется в один буфер.
const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}};
const R={data:new Float32Array(10*200000),n:0,
init(cv){const gl=this.gl=cv.getContext('webgl',{antialias:true});this.cv=cv;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const p=gl.createProgram();
gl.attachShader(p,sh(gl.VERTEX_SHADER,`attribute vec3 p,n;attribute vec4 c;uniform mat4 m;uniform float sk;varying vec3 vp,vn;varying vec4 vc;
void main(){vp=p;vn=n;vc=c;gl_Position=sk>.5?vec4(p.xy,.999,1.):m*vec4(p,1.);}`));
gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vp,vn;varying vec4 vc;uniform float sk;uniform vec3 eye,fog,sun,fp;uniform float flash;
void main(){if(sk>.5){gl_FragColor=vc;return;}vec3 col=vc.rgb;if(dot(vn,vn)>.1){vec3 n=normalize(vn);float d=max(dot(n,sun),0.);
if(n.y>.9&&vp.y<.25){vec2 q=floor(vp.xz*3.);col*=1.+(fract(sin(dot(mod(q,61.),vec2(12.9898,78.233)))*437.5)-.5)*.16*(1.-smoothstep(6.,22.,length(vp-eye)));}
vec3 e=normalize(eye-vp);float hi=max(col.r,max(col.g,col.b)),lo=min(col.r,min(col.g,col.b)),metal=1.-clamp((hi-lo)*3.,0.,1.);
float sp=pow(max(dot(reflect(-sun,n),e),0.),24.),fr=pow(1.-max(dot(n,e),0.),3.);
col*=.36+.16*n.y+.62*d;col+=sp*(.07+.22*metal)+fog*fr*(.05+.16*metal);vec3 l=fp-vp;float q=length(l);col+=vc.rgb*vec3(1.,.7,.35)*flash*max(dot(n,l/q),0.)*4./(1.+q*q*.2);}
float f=smoothstep(25.,80.,length(vp-eye));col=pow(col,vec3(1.18));col=mix(col,fog,f);col=col/(col+.18)*1.18;gl_FragColor=vec4(col,vc.a);}`));
gl.linkProgram(p);gl.useProgram(p);this.main=p;this.u={};for(const k of['sk','m','eye','fog','sun','fp','flash'])this.u[k]=gl.getUniformLocation(p,k);
this.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);this.pointers=()=>[['p',3,0],['n',3,12],['c',4,24]].forEach(([a,s,o])=>{const l=gl.getAttribLocation(p,a);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,40,o)});this.pointers();
gl.enable(gl.DEPTH_TEST);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)},
vert(p,n,c){const d=this.data;let i=this.n*10;if(i+10>d.length)return;d[i++]=p[0];d[i++]=p[1];d[i++]=p[2];d[i++]=n[0];d[i++]=n[1];d[i++]=n[2];d[i++]=c[0];d[i++]=c[1];d[i++]=c[2];d[i]=c[3]??1;this.n++},
quad(a,b,c,d,col,n){n=n||V.norm(V.cross(V.sub(b,a),V.sub(d,a)));for(const p of[a,b,c,a,c,d])this.vert(p,n,col)},
// k: 8 вершин, индекс = x + 2y + 4z
hexa(k,c){for(const f of[[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3],[0,2,3,1],[4,5,7,6]])this.quad(k[f[0]],k[f[1]],k[f[2]],k[f[3]],c)},
box(x,y,z,w,h,d,c){const k=[];for(let i=0;i<8;i++)k.push([x+((i&1)?w:-w)/2,y+((i&2)?h:-h)/2,z+((i&4)?d:-d)/2]);this.hexa(k,c)},
bone(a,b,t,c){const u=V.norm(V.sub(b,a));let s=V.norm(V.cross(u,Math.abs(u[1])>.95?[1,0,0]:[0,1,0]));const f=V.cross(s,u),k=[];
for(let i=0;i<8;i++){const base=(i&2)?b:a;k.push(V.add(base,V.add(V.mul(s,(i&1)?t:-t),V.mul(f,(i&4)?t:-t))))}this.hexa(k,c)},
begin(cam,fov,env){const gl=this.gl,cv=this.cv,dpr=Math.min(devicePixelRatio||1,1.5),W=innerWidth*dpr|0,H=innerHeight*dpr|0;
if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H);gl.clearColor(...env.fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
const t=1/Math.tan(fov/2),a=W/H,n=.08,f=200,cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
const r=[cy,0,-sy],fw=[-sy*cp,sp,-cy*cp],up=V.cross(r,fw),e=cam.pos;
const view=[r[0],up[0],-fw[0],0,r[1],up[1],-fw[1],0,r[2],up[2],-fw[2],0,-V.dot(r,e),-V.dot(up,e),V.dot(fw,e),1];
const pr=[t/a,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0],m=new Float32Array(16);
for(let c=0;c<4;c++)for(let q=0;q<4;q++)for(let k=0;k<4;k++)m[c*4+q]+=pr[k*4+q]*view[c*4+k];
gl.uniformMatrix4fv(this.u.m,false,m);gl.uniform3fv(this.u.eye,e);gl.uniform3fv(this.u.fog,env.fog);gl.uniform3fv(this.u.sun,V.norm(env.sun));this.n=0},
light(p,f){this.gl.uniform3fv(this.u.fp,p);this.gl.uniform1f(this.u.flash,f)},
flush(blend){const gl=this.gl;blend?(gl.enable(gl.BLEND),gl.depthMask(false)):(gl.disable(gl.BLEND),gl.depthMask(true));
gl.bufferData(gl.ARRAY_BUFFER,this.data.subarray(0,this.n*10),gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLES,0,this.n);this.n=0;gl.depthMask(true)}};
