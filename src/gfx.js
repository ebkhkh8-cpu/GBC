// Небо, блум, декор карт и луч RCV4.
R.bloomOn=true;
R.sky=function(cam,fov,env){const gl=this.gl,t=Math.tan(fov/2),top=env.zenith||env.fog.map((v,i)=>v*[.45,.6,.92][i]);
 const col=y=>{const e=Math.max(0,Math.min(1,Math.sin(cam.pitch+Math.atan(y*t))*1.7));return env.fog.map((v,i)=>v+(top[i]-v)*e)};
 gl.uniform1f(this.u.sk,1);this.n=0;gl.depthMask(false);
 for(let i=0;i<10;i++){const a=-1+i*.2,b=a+.2,A=col(a),B=col(b),z=[0,0,0];for(const[x,y,c]of[[-1,a,A],[1,a,A],[1,b,B],[-1,a,A],[1,b,B],[-1,b,B]])this.vert([x,y,0],z,c)}
 gl.disable(gl.BLEND);gl.bufferData(gl.ARRAY_BUFFER,this.data.subarray(0,this.n*10),gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLES,0,this.n);this.n=0;gl.uniform1f(this.u.sk,0);gl.depthMask(true)};
R.bloom=function(){if(!this.bloomOn)return;const gl=this.gl,W=this.cv.width,H=this.cv.height;
 if(!this.post){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();
  gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 q;varying vec2 uv;void main(){uv=q*.5+.5;gl_Position=vec4(q,0.,1.);}'));
  gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 uv;uniform sampler2D t;uniform vec2 d;uniform float mode;
  vec3 pick(vec2 c){vec3 v=texture2D(t,c).rgb;float hi=max(v.r,max(v.g,v.b)),lo=min(v.r,min(v.g,v.b));return v*smoothstep(.72,.98,hi)*smoothstep(.22,.5,hi-lo);}
  void main(){vec3 s=vec3(0.);for(int i=-4;i<=4;i++){vec2 c=uv+d*float(i);float w=1.-abs(float(i))/5.;s+=(mode<.5?pick(c):texture2D(t,c).rgb)*w;}s/=5.;gl_FragColor=vec4(mode>1.5?s*1.6:s,1.);}`));
  gl.bindAttribLocation(p,0,'q');gl.linkProgram(p);
  const tex=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
  const quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  this.post={p,quad,src:tex(),a:tex(),b:tex(),fa:gl.createFramebuffer(),fb:gl.createFramebuffer(),w:0,d:gl.getUniformLocation(p,'d'),mode:gl.getUniformLocation(p,'mode')};gl.useProgram(this.main)}
 const P=this.post,w=W>>2,h=H>>2;
 if(P.w!==w){P.w=w;for(const[t,f]of[[P.a,P.fa],[P.b,P.fb]]){gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0)}gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
 gl.bindTexture(gl.TEXTURE_2D,P.src);gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGB,0,0,W,H,0);
 gl.useProgram(P.p);gl.bindBuffer(gl.ARRAY_BUFFER,P.quad);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
 const pass=(tex,fb,dx,dy,mode,vw,vh)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,vw,vh);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform2f(P.d,dx,dy);gl.uniform1f(P.mode,mode);gl.drawArrays(gl.TRIANGLES,0,3)};
 pass(P.src,P.fa,1.5/w,0,0,w,h);pass(P.a,P.fb,0,1.5/h,1,w,h);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);pass(P.b,null,.7/w,.7/h,2,W,H);
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(this.main);gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);this.pointers();gl.enable(gl.DEPTH_TEST)};
// декор поверх карты (без физики)
function decor(m){const tube=(x,y0,y1,z,w0,w1,c)=>R.tube([x,y0,z],[x,y1,z],[1,0,0],w0,w0,c,w1,w1),
 tree=(x,z,s)=>{tube(x,0,1.8*s,z,.4*s,.28*s,[.22,.13,.06]);for(let i=0;i<3;i++)tube(x,(1.4+i*.9)*s,(2.8+i*.9)*s,z,(2.6-i*.6)*s,.15,[.05+i*.015,.2+i*.035,.07])},
 lamp=(x,z,c)=>{tube(x,0,3.4,z,.14,.1,[.12,.13,.15]);R.box(x,3.45,z,.5,.14,.5,[.15,.16,.18]);R.box(x,3.34,z,.34,.08,.34,c)},warm=[2.4,1.8,.6],cold=[.5,1.7,2.4];
 if(m.name==='Луг'){for(let i=0;i<34;i++){const a=i/34*6.283,r=33+rnd(i,3)*5;tree(Math.cos(a)*r,Math.sin(a)*r,1+rnd(i,4)*.8)}
  for(let i=0;i<150;i++){const x=(rnd(i,20)*2-1)*30,z=(rnd(i,21)*2-1)*30,c=[[1.4,.2,.2],[1.5,1.2,.2],[.7,.4,1.5],[1,1,1]][i%4];R.box(x,.17,z,.07,.05,.07,c)}
  for(const[x,z]of[[-4,6],[4,6],[-4,14],[4,14]])lamp(x,z,warm);for(let i=0;i<7;i++)R.box(0,.085,8+i*.65,.14,.01,.35,[.8,.8,.75])}
 if(m.name==='Полигон'){for(let i=0;i<22;i++)tree(-30+i*2.9,-29-rnd(i,5)*2,1+rnd(i,6)*.6);for(const[x,z]of[[-14,10],[14,10],[-14,-14],[14,-14]])lamp(x,z,warm);
  for(let i=0;i<3;i++){const x=-6+i*6;for(const[r,c]of[[.9,[.9,.9,.9]],[.62,[1.3,.1,.1]],[.34,[.9,.9,.9]],[.14,[1.3,.1,.1]]])R.cyl([x,1.5,-23.4+.01*(1-r)],[x,1.5,-23.36+.03*(1-r)],r,c,16)}}
 if(m.name==='Арена'){for(const s of[-1,1]){R.box(s*19.4,4,0,.08,.14,38,s<0?cold:[2.4,.3,1.6]);R.box(0,4,s*19.4,38,.14,.08,s<0?[2.4,.3,1.6]:cold)}for(const x of[-4.05,4.05])R.box(x,2.9,0,.08,.08,8,cold);for(const z of[-4.05,4.05])R.box(0,2.9,z,8,.08,.08,cold)}
 if(m.name==='Квартира'){for(const x of[-5,0,5]){R.box(x,2.3,-9.45,2.2,1.5,.05,[.25,.12,.06]);R.box(x,2.3,-9.41,2,1.3,.03,[.55,1.1,1.9]);R.box(x,2.3,-9.38,.07,1.3,.03,[.25,.12,.06])}
  for(const[x,z]of[[-8,-8],[8,-8],[-8,8]])lamp(x,z,warm);R.box(0,.012,1,6,.015,4,[.45,.08,.08]);R.box(0,.022,1,5,.01,3,[.6,.45,.2]);R.box(-6,1.15,-5.6,1.4,.8,.08,[.03,.03,.04]);R.box(-6,1.15,-5.55,1.25,.66,.02,[.3,.9,1.6])}
 if(m.name==='Промзона'){for(const[x,z]of[[-18,14],[18,14],[-18,-18],[18,-18],[0,-20]])lamp(x,z,warm);for(const z of m.hazards){for(const s of[-1,1]){for(let i=0;i<z.w*2;i++){const c=i%2?[.05,.05,.05]:[1.3,.9,.05];R.box(z.x-z.w/2+.25+i*.5,.06,z.z+s*z.d/2,.5,.04,.18,c)}}}
  for(let i=0;i<5;i++){const x=-20+i*10;R.box(x,4.4,-23.4,6,.35,.35,[.55,.2,.08]);R.box(x,2.2,-23.4,.4,4.4,.35,[.4,.4,.44])}}}
// луч RCV4: живая дуга от эмиттера к захваченной цели
function beam(G){const h=RCV4.held;if(!h||!h.obj)return;const a=G.muzzle(),o=h.obj,b=o instanceof Vehicle?o.center():o.pts[h.i].p,t=performance.now()*.006,d=V.sub(b,a),s=V.norm(V.cross(d,[0,1,0])),u=V.norm(V.cross(s,d));
 for(const[ph,c,w]of[[0,[.4,1.8,2.4,.9],.012],[2.1,[.2,.7,2,.6],.007],[4.2,[1,2,2.2,.6],.005]]){let p=a;for(let i=1;i<=14;i++){const k=i/14,am=Math.sin(k*3.1416)*.11,q=V.add(V.add(a,V.mul(d,k)),V.add(V.mul(s,Math.sin(t+ph+k*11)*am),V.mul(u,Math.cos(t*1.3+ph+k*9)*am)));R.bone(p,q,w,c);p=q}}}
