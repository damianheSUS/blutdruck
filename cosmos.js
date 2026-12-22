// Kosmos: ein Energiekern (Sonnenfinsternis mit Korona) im Sternenraum, in Echtzeit per WebGL.
// Eine feste Leinwand hinter allem. Auf "Heute" sitzt der Kern hinter dem Messwert,
// auf den anderen Seiten fliegt er als ferne Sonne nach oben rechts. Seitenwechsel = Warp-Flug.
(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const cv=document.createElement('canvas');cv.id='cosmos';cv.setAttribute('aria-hidden','true');
const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'});
const api={burst(){},warp(){},ok:false};window.Cosmos=api;
if(!gl)return;
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 R;uniform vec2 C;uniform float Rad;uniform float T;uniform vec3 Col;uniform vec3 Col2;
uniform float Burst;uniform float Warp;uniform vec2 Tilt;uniform float Energy;uniform float Dark;uniform float Core;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){
 vec2 fc=gl_FragCoord.xy;float m=min(R.x,R.y);
 vec2 uv=(fc-.5*R)/m;
 vec3 col=vec3(0.);float alpha=0.;
 // Sternenraum (nur dunkel)
 if(Dark>.5){
  vec2 q=uv+Tilt*.03;
  float neb=fbm(q*1.6+vec2(T*.01,-T*.006));
  col+=Col*.10*smoothstep(.35,.9,neb)+Col2*.05*smoothstep(.5,1.,fbm(q*2.4-3.));
  // Sterne, beim Warp radial gezogen
  vec2 c0=(C-.5*R)/m;vec2 d=uv-c0;float r=length(d);vec2 dir=d/max(r,1e-4);
  for(int L=0;L<3;L++){float fl=float(L);float sc=38.+fl*26.;
   vec2 g=uv*sc+fl*17.;vec2 id=floor(g);vec2 fr=fract(g)-.5;
   float s=h(id);if(s>.9){vec2 o=vec2(h(id+3.),h(id+7.))-.5;vec2 pp=fr-o*.6;
    float stretch=1.+Warp*30.*(1.+fl);
    float along=dot(pp,dir),across=dot(pp,vec2(-dir.y,dir.x));
    float st=exp(-(along*along/stretch+across*across)*900.);
    float tw=.55+.45*sin(T*(1.5+s*3.)+s*40.);
    col+=mix(vec3(1.),Col2,.3)*st*tw*(.5+.5*fl/2.)*(1.+Warp*1.5);}
  }
  alpha=1.;
 }
 // Kern
 vec2 p=(fc-C)/Rad;float dd=length(p);
 if(Core>.01){
  float a=atan(p.y,p.x);
  float sp=.35+Energy*.5;
  float f1=fbm(vec2(a*2.+T*.05,dd*3.-T*sp));
  float f2=fbm(vec2(a*5.-T*.08,dd*6.-T*sp*1.6)+f1*1.5);
  float ray=pow(fbm(vec2(a*9.,T*.3)),2.)*(.6+Energy*.8);
  float fall=exp(-(dd-1.)*(2.3-Burst*1.1-Energy*.4));
  float cor=dd>1.?fall*(.7+1.5*f2+ray*1.4)*(1.+Burst*2.2):0.;
  // Glanz Richtung Finger/Neigung
  vec2 tn=normalize(Tilt+vec2(.0001));cor*=1.+.45*max(0.,dot(normalize(p),tn))*length(Tilt);
  vec3 cc=mix(Col,Col2,smoothstep(.2,1.4,cor))+vec3(1.)*smoothstep(1.2,2.6,cor)*.6;
  float rim=exp(-abs(dd-1.)*38.)*(1.2+Burst*2.);
  vec3 corona=cc*cor+mix(Col2,vec3(1.),.6)*rim;
  corona*=Core;
  // Scheibe: fast schwarz, leichte Plasmastruktur am Rand
  float inside=1.-smoothstep(.985,1.005,dd);
  float fres=pow(clamp(dd,0.,1.),6.);
  vec3 disk=Col*.18*fres*(.6+.6*f1)+Col*.06*smoothstep(.6,1.,fbm(p*3.+T*.05));
  col=mix(col+corona,disk,inside*Core);
  alpha=max(alpha,max(inside*Core,clamp(max(corona.r,max(corona.g,corona.b)),0.,1.)));
 }
 col=1.-exp(-col*1.25);
 if(Dark>.5){gl_FragColor=vec4(col,1.);}
 else{float mx=max(col.r,max(col.g,col.b));float ins=Core>.01?(1.-smoothstep(.985,1.005,length((fc-C)/Rad)))*Core:0.;
  vec3 sc=col/max(mx,1e-3);float a=max(ins,clamp(mx*1.15,0.,1.));vec3 c=mix(sc,col,ins);gl_FragColor=vec4(c*a,a);}
}`;
function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(o));return null}return o}
const vs=sh(gl.VERTEX_SHADER,VS),fs=sh(gl.FRAGMENT_SHADER,FS);if(!vs||!fs)return;
const pr=gl.createProgram();gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
gl.useProgram(pr);
const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
const U={};for(const k of['R','C','Rad','T','Col','Col2','Burst','Warp','Tilt','Energy','Dark','Core'])U[k]=gl.getUniformLocation(pr,k);
api.ok=true;document.documentElement.classList.add('cosmos');
document.body.prepend(cv);
// Auflösung: höchstens 1,25-fach, das reicht für weiche Leuchteffekte und spart Akku
let W=0,H=0,S=1;
function size(){S=Math.min(devicePixelRatio||1,1.25);W=innerWidth;H=innerHeight;cv.width=Math.round(W*S);cv.height=Math.round(H*S)}
size();addEventListener('resize',size);
const parse=c=>{const x=document.createElement('canvas').getContext('2d');x.fillStyle=c;x.fillRect(0,0,1,1);const d=x.getImageData(0,0,1,1).data;return[d[0]/255,d[1]/255,d[2]/255]};
let col=[1,.3,.3],col2=[1,.8,.4],colKey='';
function colors(){const cs=getComputedStyle(document.documentElement);const a=cs.getPropertyValue('--hero-b').trim()||'#e33';const k=a+document.documentElement.dataset.dark;
 if(k===colKey)return;colKey=k;const probe=document.createElement('i');probe.style.color='color-mix(in oklab,'+a+' 55%,#ffd08a)';document.body.append(probe);
 col=parse(a);col2=parse(getComputedStyle(probe).color);probe.remove()}
// Zustand
const st={x:0,y:0,r:0,core:0,burst:0,warp:0,tx:0,ty:0,energy:.3};
let tgt={x:0,y:0,r:0,core:1};
function target(){const w=document.querySelector('.ringwrap');
 if(w&&document.body.dataset.view==='heute'){const b=w.getBoundingClientRect();return{x:b.left+b.width/2,y:b.top+b.height/2,r:b.width*.3,core:1}}
 return{x:W*.86,y:-H*.02,r:Math.min(W,H)*.12,core:.85}}
api.burst=(k=1)=>{st.burst=Math.min(1.6,st.burst+k)};
api.warp=()=>{st.warp=1};
api.energy=v=>{st.energy=v};
// Finger und Neigung lenken den Glanz
addEventListener('pointermove',e=>{st.tx=(e.clientX/W-.5)*2;st.ty=-(e.clientY/H-.5)*2},{passive:true});
addEventListener('deviceorientation',e=>{if(e.gamma==null)return;st.tx=Math.max(-1,Math.min(1,e.gamma/35));st.ty=Math.max(-1,Math.min(1,(45-e.beta)/35))},{passive:true});
api.askTilt=()=>{const D=window.DeviceOrientationEvent;if(D&&typeof D.requestPermission==='function')D.requestPermission().catch(()=>{})};
let t0=performance.now(),last=t0,first=true,tilt=[0,0],run=true;
document.addEventListener('visibilitychange',()=>{run=!document.hidden;if(run){last=performance.now();requestAnimationFrame(frame)}});
function frame(now){if(!run)return;
 const dt=Math.min(.05,(now-last)/1000);last=now;colors();
 tgt=target();const k=first?1:1-Math.pow(.0009,dt);first=false;
 st.x+=(tgt.x-st.x)*k;st.y+=(tgt.y-st.y)*k;st.r+=(tgt.r-st.r)*k;st.core+=(tgt.core-st.core)*k;
 st.burst*=Math.pow(.25,dt);st.warp*=Math.pow(.08,dt);
 tilt[0]+=(st.tx-tilt[0])*(1-Math.pow(.02,dt));tilt[1]+=(st.ty-tilt[1])*(1-Math.pow(.02,dt));
 const T=reduce.matches?12:(now-t0)/1000;
 gl.viewport(0,0,cv.width,cv.height);
 gl.uniform2f(U.R,cv.width,cv.height);gl.uniform2f(U.C,st.x*S,(H-st.y)*S);gl.uniform1f(U.Rad,Math.max(1,st.r*S));
 gl.uniform1f(U.T,T);gl.uniform3fv(U.Col,col);gl.uniform3fv(U.Col2,col2);gl.uniform1f(U.Burst,st.burst);gl.uniform1f(U.Warp,reduce.matches?0:st.warp);
 gl.uniform2f(U.Tilt,tilt[0],tilt[1]);gl.uniform1f(U.Energy,st.energy);gl.uniform1f(U.Dark,document.documentElement.dataset.dark!=null&&document.documentElement.dataset.dark!=='false'?1:0);gl.uniform1f(U.Core,st.core);
 gl.drawArrays(gl.TRIANGLES,0,3);
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);
})();
