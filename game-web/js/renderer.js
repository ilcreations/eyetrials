// Draws the corridor with WebGL 2.
import{scene,buf}from'./scene.js';
const VERTEX=`#version 300 es
layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;layout(location=3) in vec4 d;
uniform mat4 vp;out vec2 uv;out vec3 pos;flat out vec4 col;flat out vec3 info;
void main(){vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));
 pos=a.xyz+b.xyz*(q.x*2.-1.)+c.xyz*(q.y*2.-1.);uv=q*vec2(b.w,c.w);col=d;info=vec3(a.w,b.w,c.w);
 gl_Position=vp*vec4(pos,1.);}`;
const FRAGMENT=`#version 300 es
precision highp float;
in vec2 uv;in vec3 pos;flat in vec4 col;flat in vec3 info;uniform vec4 u;out vec4 o; // u: phase, time, unused, unused
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float line(float d,float w){float f=fwidth(d);return 1.-smoothstep(w-f,w+f,abs(d));}
float box(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
// Lamps hang from the ceiling halfway between frames, every 3 m.
float lamp(float z){float m=mod(z,3.)-1.5;return exp(-m*m*1.5);}
float fog(){return exp(-max(-pos.z-1.,0.)*.075);}
void main(){
 int m=int(info.x+.5);float z=-pos.z+u.x;vec3 c;
 if(m==0){ // side wall: zigzag seams, rivets
  float t=abs(mod(z,3.)-1.5)/1.5;float zig=1.62+(t-.5)*.34;
  float seam=line(pos.y-zig,.028);float k=mod(z+.75,1.5)-.75;float up=step(.5,fract((z+.75)/3.));
  seam=max(seam,line(k,.026)*(up>.5?step(zig,pos.y):step(pos.y,zig)));
  float thin=line(mod(z,.75)-.375,.006)*.35;
  float glow=lamp(z)*exp(-pow((pos.y-2.15)*1.05,2.));
  vec2 rv=vec2(abs(mod(z,1.5)-.75)-.58,abs(pos.y-zig)-.17);float rivet=1.-smoothstep(.012,.03,length(rv));
  float g=.92+.08*hash(floor(vec2(z,pos.y)*60.));
  c=mix(vec3(.0,.25,.115),vec3(.03,.50,.22),smoothstep(0.,2.1,pos.y)*(1.-.45*smoothstep(2.3,3.2,pos.y)))*g;
  c+=vec3(.30,.80,.50)*glow*.85;c*=1.-.72*max(seam,thin);c+=vec3(.35,.8,.5)*rivet*.35;
 }else if(m==1){ // floor
  float seam=max(line(pos.x,.02),line(mod(z+.75,1.5)-.75,.016));
  c=vec3(.0,.30,.14);float r=exp(-pow(pos.x*2.6,2.));
  c+=vec3(.42,.85,.60)*r*lamp(z)*.62;c+=vec3(0.,.12,.05)*(1.-abs(pos.x)/1.25);c*=1.-.8*seam;
  vec2 rv=vec2(abs(abs(pos.x)-.62)-.5,abs(mod(z,1.5)-.75)-.64);c+=vec3(.3,.7,.45)*(1.-smoothstep(.01,.028,length(rv)))*.4;
 }else if(m==2){ // ceiling with lamp
  c=vec3(.004,.045,.024);float l=mod(z,3.)-1.5;
  c+=vec3(.75,1.,.86)*exp(-pow(pos.x*3.,2.))*exp(-l*l*3.)*.95;c*=1.-.5*line(mod(z,1.5)-.75,.012);
 }else if(m==3){c=vec3(.002,.010,.007)+vec3(.05,.11,.08)*exp(-pow((pos.y-2.2)*2.,2.))*.5; // frame body
 }else if(m==4){c=col.rgb*(1.+.9*exp(-pow((pos.y-2.2)*2.4,2.))); // neon edge
 }else if(m==5){ // striped tiles; uv is measured in tiles
  vec2 f=fract(uv)-.5;vec2 size=vec2(1.,1.);float s=fract((pos.x-pos.y*.62)*3.1);
  float w=fwidth((pos.x-pos.y*.62)*3.1);float st=smoothstep(.5-w,.5+w,s)*(1.-smoothstep(1.-2.*w,1.,s));
  c=mix(vec3(.80,.01,.14),vec3(1.,.18,.30),st);c*=.88+.20*uv.y/info.z;
  float d=box(f,vec2(.455),.07);c=mix(c,vec3(.93,.06,.19),smoothstep(-.004,.004,d));
  c=mix(c,vec3(1.,.72,.76),line(d,.0085)*.95);
  float gl=exp(-pow((pos.y-2.35)*1.5,2.)-pow(pos.x*1.5,2.));c+=vec3(1.,.75,.8)*gl*.30;
 }else if(m==6){c=vec3(.40,.0,.07); // block side
 }else if(m==7){c=vec3(1.,.77,.13)*(.92+.14*smoothstep(0.,3.,pos.y)); // gap frame
 }else if(m==9){ // ring: polished gold. The flat disc is shaded as a round tube that mirrors the lamps above and the floor below.
  vec2 p=uv*2.-1.;float r=length(p),t=(r-.5)/.5;if(t<0.||t>1.)discard;
  float ct=2.*t-1.;vec3 n=normalize(vec3(p/r*ct,sqrt(max(1.-ct*ct,0.))+.02)),v=vec3(0.,0.,1.),rf=reflect(-v,n);
  float sw=sin(u.y*2.2+pos.z*.9)*.28; // the glints slide as the ring turns
  vec3 env=mix(vec3(.42,.13,0.),vec3(.98,.58,.03),smoothstep(-.9,.1,rf.y));env=mix(env,vec3(1.,.80,.26),smoothstep(.25,.7,rf.y));
  env=mix(env,vec3(1.,.97,.82),smoothstep(.86,.98,rf.y)*.8);env+=vec3(.0,.22,.09)*smoothstep(-.4,-.95,rf.y)*.5;
  c=env*(.58+.42*n.z);
  vec3 h1=normalize(normalize(vec3(-.45+sw,.72,.55))+v),h2=normalize(normalize(vec3(.55-sw,-.45,.6))+v);
  c+=vec3(1.,1.,.94)*(pow(max(dot(n,h1),0.),110.)*1.8+pow(max(dot(n,h1),0.),16.)*.14);
  c+=vec3(1.,.85,.5)*pow(max(dot(n,h2),0.),50.)*.5;
  c+=vec3(1.,.42,0.)*pow(1.-n.z,3.)*.22;c*=.72+.28*smoothstep(0.,.07,min(t,1.-t));
 }else if(m==10){float r=length(uv*2.-1.);o=vec4(vec3(1.,.55,.08)*exp(-r*r*3.6)*(1.-smoothstep(.8,1.,r))*col.a*fog(),0.);return; // soft glow around a ring
 }else{c=col.rgb;float e=smoothstep(0.,.5,uv.x)*(1.-smoothstep(.5,1.,uv.x));o=vec4(c*e*col.a*fog(),0.);return;}
 float f=fog();if(m>=5)f=mix(f,1.,m==9?.4:.12);
 c=mix(vec3(.002,.018,.011),c,f);o=vec4(c,1.);
}`;
const mul=(a,b)=>{const o=Array(16).fill(0);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[i*4+j]+=b[i*4+k]*a[k*4+j];return o};
function camera(g,t,asp,calm){const f=1/Math.tan(37*Math.PI/180),n=.03,F=60,sk=calm?0:g.impact*g.impact*.06;
 const x=g.lean*.52+Math.sin(t*61)*sk,y=1.72-g.duck*1.0+Math.sin(t*47)*sk,r=calm?0:-g.lean*.13;
 const P=[f/asp,0,0,0,0,f,0,0,0,0,(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0],c=Math.cos(-r),s=Math.sin(-r);
 return mul(P,mul([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1],[1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,0,1]))}
export function makeRenderer(cv){
 const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
 if(!gl)return null;
 let uVP,uU;
 const attr=o=>{for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,64,o*64+i*16);gl.vertexAttribDivisor(i,1)}};
 function setUp(){
  const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(s));return s};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VERTEX));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FRAGMENT));gl.linkProgram(pr);gl.useProgram(pr);
  uVP=gl.getUniformLocation(pr,'vp');uU=gl.getUniformLocation(pr,'u');gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,buf.byteLength,gl.DYNAMIC_DRAW);gl.enable(gl.DEPTH_TEST)}
 setUp();
 // Phones drop the graphics context when an app sits in the background for a while.
 cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',setUp);
 return function draw(g,t,neon,calm){
  if(gl.isContextLost())return;
  const q=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*q),h=Math.round(cv.clientHeight*q);if(!w||!h)return;
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const{solid,count}=scene(g,neon);
  gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.depthMask(true);gl.clearColor(.002,.018,.011,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.bufferSubData(gl.ARRAY_BUFFER,0,buf.subarray(0,count*16));gl.uniformMatrix4fv(uVP,false,camera(g,t,w/h,calm));gl.uniform4f(uU,g.dist%6,t,0,0);
  attr(0);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,solid);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);attr(solid);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count-solid)}}
