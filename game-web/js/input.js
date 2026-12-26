// Keyboard and drag controls.
const KEYS={ArrowLeft:'l',a:'l',A:'l',ArrowRight:'r',d:'r',D:'r',ArrowDown:'b',s:'b',S:'b',' ':'b'};
const REACH=56,HOLD=350,clamp=(v,a,b)=>Math.min(Math.max(v,a),b),still=()=>({lean:0,duck:0});
export function makeInput(area,active){
 const down={};let anchor=null,held=still(),released=0;
 addEventListener('keydown',e=>{const k=KEYS[e.key];if(k&&active()){down[k]=1;e.preventDefault()}});
 addEventListener('keyup',e=>{const k=KEYS[e.key];if(k)down[k]=0});
 addEventListener('blur',()=>{for(const k in down)down[k]=0});
 area.addEventListener('pointerdown',e=>{if(!active()||e.target.closest('button'))return;anchor=[e.clientX,e.clientY];held=still();released=0;area.setPointerCapture(e.pointerId)});
 area.addEventListener('pointermove',e=>{if(!anchor||!active())return;const x=e.clientX,y=e.clientY;
  // Drag the starting point along, so that reversing direction responds at once.
  anchor=[clamp(anchor[0],x-REACH,x+REACH),clamp(anchor[1],y-REACH,y)];held={lean:(x-anchor[0])/REACH,duck:(y-anchor[1])/REACH}});
 const up=()=>{if(anchor){anchor=null;released=performance.now()}};
 area.addEventListener('pointerup',up);area.addEventListener('pointercancel',up);
 return{reset(){for(const k in down)down[k]=0;anchor=null;held=still();released=0},
  steering(){if(released&&performance.now()-released>HOLD){held=still();released=0}
   return down.l||down.r||down.b?{lean:(down.r?1:0)-(down.l?1:0),duck:down.b?1:0}:held}}}
