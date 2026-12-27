// Rules and courses. The same game as DodgeCore in the iPhone app: keep the numbers in step with Tuning there.
const T={space:9,slow:6,fast:9,top:14,endTop:15,lean:.4,duck:.5,forgive:.07,s0:.95,s1:.62};
// Ring points: 5 rings in front of every gap, taken REACH metres in front of the eyes. A wall that hits you costs LOSE of them.
const PER=5,LOSE=10,REACH=.35;
const W=(gap,speed,o={})=>({gap,speed,motion:'still',space:T.space,hint:false,...o});
const side=g=>g==='l'?-1:g==='r'?1:0;
const SECT=[[0,'DODGE WITH YOUR','REAL HEAD','green'],[4,'LEVEL 2','FASTER!','blue'],[10,'LEVEL 3','THE GAP MOVES!','purple'],[15,'FINAL 5','SUPER FAST!','yellow']];
const TINT={green:['#35e08a',[.13,.85,.45]],blue:['#4cc3ff',[.12,.56,.95]],purple:['#a184ff',[.40,.27,.98]],yellow:['#ffc42e',[.95,.66,.10]]};
const classic=()=>({mode:'classic',sect:SECT.map(s=>[...s]),walls:[...'rlbr'].map((g,i)=>W(g,T.slow,{hint:true,space:i?9:18}))
 .concat([...'lbrrlb'].map((g,i)=>W(g,T.fast,{space:i?9:22})),[...'rllrl'].map((g,i)=>W(g,T.fast,{space:i?9:27,motion:i===2?'feint':'slide'})),
 [...'rlrlb'].map((g,i)=>W(g,T.top,{space:i?9:14})))});
const M64=(1n<<64n)-1n;
const rng=seed=>{let s=BigInt(seed);const next=()=>{s=(s+0x9E3779B97F4A7C15n)&M64;let z=s;z=((z^(z>>30n))*0xBF58476D1CE4E5B9n)&M64;z=((z^(z>>27n))*0x94D049BB133111EBn)&M64;return z^(z>>31n)};
 return{unit:()=>Number(next()>>11n)/2**53,gap(h,bottom){let o=bottom?['l','r','b']:['l','r'];const n=h.length;if(n>1&&h[n-1]===h[n-2])o=o.filter(g=>g!==h[n-1]);return o[Number(next()%BigInt(o.length))]}}};
const daily=(d=new Date())=>{const r=rng(d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()),c=classic(),h=[];c.mode='daily';
 c.walls.forEach((w,i)=>{const mv=i>=10&&i<15;w.gap=r.gap(h,!mv);h.push(w.gap);w.hint=false;w.motion=mv?(r.unit()<.3?'feint':'slide'):'still'});c.sect[0]=[0,"TODAY'S",'20 WALLS','green'];return c};
const endless=(seed=Math.floor(Math.random()*2**50))=>{const r=rng(seed),c={mode:'endless',sect:[],walls:[]};c.extend=n=>{while(c.walls.length<n){const i=c.walls.length;
 if(i%10===0)c.sect.push([i,i?i+' WALLS DOWN':'HOW LONG CAN YOU',i?'FASTER!':'SURVIVE?',Object.keys(TINT)[i/10%4]]);
 let m='still';if(i>=10){const u=r.unit();m=u<.25?'slide':u<.35?'feint':'still'}const g=r.gap(c.walls.map(w=>w.gap),true);
 c.walls.push(W(g,Math.min(T.endTop,T.slow+i*.1),{motion:g==='b'?'still':m,space:i%10?9:18,hint:i<3}))}};c.extend(12);return c};
export class Game{
 constructor(c,o={}){Object.assign(this,{c,phase:'countdown',cd:3,last:4,dist:0,speed:0,lean:0,duck:0,next:0,out:[],impact:0,pos:[],ok:false,run:0,left:0,
  ringsOn:!!o.rings,rings:0,ring:[],rp:0,burst:9,lost:0});this.place()}
 place(){while(this.pos.length<this.c.walls.length){const i=this.pos.length,w=this.c.walls[i],p=(this.pos.at(-1)||0)+w.space;this.pos.push(p);
   // The faster the wall, the closer together its rings fly. Farthest from the wall first, so the list stays in order.
   if(this.ringsOn){const gap=w.speed<=T.slow?.14:w.speed<T.top?.085:.06;for(let j=PER-1;j>=0;j--)this.ring.push({i,j,d:p-w.speed*(.06+gap*j),got:0})}}}
 collect(ev){for(let r;(r=this.ring[this.rp])&&r.d-this.dist<=REACH;this.rp++){const g=this.c.walls[r.i].gap;
   if(clears(this,g)){r.got=1;this.rings++;ev.push(['ring',g])}else r.got=2}}
 get hits(){return this.out.filter(x=>!x).length}
 get sect(){return this.c.sect.findLast(s=>s[0]<=this.next)}
 to(i){return this.pos[i]-this.dist}
 gapX(i){const w=this.c.walls[i],s=side(w.gap),p=Math.min(Math.max((T.s0-this.to(i)/w.speed)/(T.s0-T.s1),0),1),e=p*p*(3-2*p);
  return w.motion==='slide'?s*(2*e-1):w.motion==='feint'?s*(1-.9*Math.sin(p*Math.PI)):s}
 advance(sec,st){const ev=[];this.left+=Math.min(Math.max(sec,0),.1);while(this.left>=1/240){this.left-=1/240;this.tick(1/240,st,ev)}return ev}
 tick(dt,st,ev){const f=1-Math.exp(-dt/.045);this.burst+=dt;this.lean+=(st.lean-this.lean)*f;this.duck+=(st.duck-this.duck)*f;this.impact=Math.max(0,this.impact-dt*2.2);
  if(this.phase==='countdown'){this.speed=1.2;const n=Math.ceil(this.cd);if(n<this.last&&n>0){this.last=n;ev.push(['count',n])}this.cd-=dt;if(this.cd<=0){this.phase='running';ev.push(['go'],['sect'])}}
  else if(this.phase==='running'){const w=this.c.walls[this.next];this.speed+=((w?w.speed:this.speed)-this.speed)*(1-Math.exp(-dt/.2));this.dist+=this.speed*dt;if(this.ringsOn)this.collect(ev);if(w)this.judge(w,ev);else if((this.run-=dt)<=0){this.phase='over';ev.push(['over'])}}
  else{this.speed+=(1.2-this.speed)*(1-Math.exp(-dt/.5));this.dist+=this.speed*dt}}
 judge(w,ev){const t=this.to(this.next)/Math.max(this.speed,.1);if(t>T.forgive)return;if(w.gap==='b'?this.duck>=T.duck:this.lean*side(w.gap)>=T.lean)this.ok=true;if(t>-T.forgive)return;
  this.out.push(this.ok);ev.push([this.ok?'dodge':'hit',w.gap]);if(!this.ok){this.impact=1;if(this.ringsOn){this.lost=Math.min(LOSE,this.rings);this.rings-=this.lost;this.burst=0}}this.ok=false;this.next++;
  if(this.c.mode==='endless'&&this.hits>=3){this.phase='over';ev.push(['over']);return}
  this.c.extend?.(this.next+8);this.place();if(this.next===this.c.walls.length)this.run=.8;else if(this.sect[0]===this.next)ev.push(['sect'])}
}
// Plays by itself, behind the menu.
export const autopilot=(g,lead=.45)=>{const w=g.c.walls[g.next];
 if(g.phase!=='running'||!w||g.to(g.next)/w.speed>=lead)return{lean:0,duck:0};
 return w.gap==='b'?{lean:0,duck:1}:{lean:g.gapX(g.next)>0?1:-1,duck:0}};
export const clears=(st,gap)=>gap==='b'?st.duck>=T.duck:st.lean*side(gap)>=T.lean;
export{T,TINT,PER,LOSE,classic,daily,endless};
