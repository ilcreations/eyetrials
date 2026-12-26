// Turns a game into a list of textured rectangles, 16 numbers each.
const HW=1.25,H=3.2,IN=1.08,TOP=3.0;
export const buf=new Float32Array(16*900);let n=0;
const quad=(m,x,y,z,u,v,uw=1,vh=1,c=[0,0,0,1])=>{if((n+1)*16>buf.length)return;buf.set([x,y,z,m,...u,uw,...v,vh,...c],n++*16)};
export function scene(g,neon){n=0;const d=g.dist,first=Math.floor(d/3)-1;
 for(let k=first;k<first+15;k++){const z=d-3*k,mid=z-1.5; // z is negative ahead
  quad(0,-HW,H/2,mid,[0,0,-1.5],[0,H/2,0]);quad(0,HW,H/2,mid,[0,0,-1.5],[0,H/2,0]);quad(1,0,0,mid,[HW,0,0],[0,0,-1.5]);quad(2,0,H,mid,[HW,0,0],[0,0,-1.5]);
  const p=(HW-IN)/2;for(const s of[-1,1]){quad(3,s*(IN+p),H/2,z,[p,0,0],[0,H/2,0]);quad(3,s*IN,TOP/2,z-.18,[0,0,.18],[0,TOP/2,0]);quad(4,s*(IN+.014),TOP/2,z+.012,[.016,0,0],[0,TOP/2,0],1,1,[...neon,1])}
  quad(3,0,(H+TOP)/2,z,[HW,0,0],[0,(H-TOP)/2,0]);quad(3,0,TOP,z-.18,[IN,0,0],[0,0,.18]);quad(4,0,TOP+.014,z+.012,[IN+.03,0,0],[0,.016,0],1,1,[...neon,1]);quad(4,0,.012,z,[IN,0,0],[0,0,-.03],1,1,[...neon,1])}
 for(let i=Math.max(0,g.next-1);i<g.pos.length;i++){const r=g.to(i);if(r>40)break;if(r<-.5)continue;const w=g.c.walls[i],z=-r,fr=.075;
  const frame=(x0,x1,y0,y1)=>{const cx=(x0+x1)/2,cy=(y0+y1)/2,hx=(x1-x0)/2,hy=(y1-y0)/2,D=.05;
   for(const s of[-1,1]){quad(7,cx+s*(hx-fr/2),cy,z+.02,[fr/2,0,0],[0,hy,0]);quad(7,cx+s*(hx-fr),cy,z+.02-D,[0,0,D],[0,hy,0]);quad(7,cx,cy+s*(hy-fr/2),z+.02,[hx,0,0],[0,fr/2,0]);quad(7,cx,cy+s*(hy-fr),z+.02-D,[hx,0,0],[0,0,D])}};
  if(w.gap==='b'){const y=1.3;quad(5,0,(y+TOP)/2,z,[IN,0,0],[0,(TOP-y)/2,0],2,2);quad(6,0,y,z-.12,[IN,0,0],[0,0,.12]);frame(-IN,IN,.02,y)}
  else{const gx=g.gapX(i),cx=-gx*IN/2,h=IN/2;quad(5,cx,TOP/2,z,[h,0,0],[0,TOP/2,0],1,3);for(const s of[-1,1])quad(6,cx+s*h,TOP/2,z-.12,[0,0,.12],[0,TOP/2,0]);
   if(Math.abs(gx)>.35)gx>0?frame(cx+h,IN,.02,TOP):frame(-IN,cx-h,.02,TOP)}}
 const solid=n,len=.10+g.speed*.028;for(let i=0;i<44;i++){const h=k=>{const s=Math.sin(i*127.1+k*311.7)*43758.5453;return s-Math.floor(s)};
  const z=-(((h(1)*24-d*1.25)%24+24)%24),a=h(2)*6.283,r=.75+h(3)*.4;quad(8,Math.cos(a)*r,1.6+Math.sin(a)*r*1.25,z,[0,0,len],[.004*Math.sin(a),.004*Math.cos(a),0],1,1,[.75,1,.85,Math.min(1,g.speed/12)*.8])}
 return{solid,count:n}}
