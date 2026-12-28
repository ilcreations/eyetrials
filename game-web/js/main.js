// Screens and game flow.
import{Game,TINT,T,classic,daily,endless,autopilot,clears}from'./rules.js';
import{makeRenderer}from'./renderer.js';
import{settings,saveSettings,best,record}from'./store.js';
import*as sound from'./audio.js';
import{HeadTracker,hasCamera}from'./head.js';
import{makeInput}from'./input.js';

const $=id=>document.getElementById(id),calm=matchMedia('(prefers-reduced-motion:reduce)');
const courses={classic,daily,endless},FACTOR={small:1.4,normal:1,big:.75};
const native=window.AndroidGame; // Only there inside the Android app.
const head=new HeadTracker($('video')),draw=makeRenderer($('gl')),input=makeInput($('game'),()=>screen==='play'&&!paused&&!useHead);
let started=false,screen='home',mode='classic',game=new Game(endless()),useHead=false,paused=false,resumeAt=0,neon=[...TINT.green[1]],shareText='';
if(!hasCamera())settings.control='touch';

function show(name){screen=name;for(const s of['home','setup','play','over'])$(s).hidden=s!==name;$('pause').hidden=!paused;
 document.body.dataset.screen=name;$('bubble').hidden=!(useHead&&(name==='setup'||name==='play'));if(started)$(name).querySelector('button.main')?.focus({preventScroll:true})}
const buzz=p=>{if(settings.haptics)navigator.vibrate?.(p)};
let lock;const stayAwake=async on=>{try{if(on)lock=await navigator.wakeLock?.request('screen');else{await lock?.release();lock=null}}catch{}};

// The words under the menu buttons. They follow the ring switch.
function lines(){const r=settings.rings,line=h=>h===0?'untouchable':`hit by ${h} of 20`,kept=n=>`${n} of 100 rings`;
 $('ringsSay').textContent=r?'On: a hit costs 10 rings':'Off: count the hits';
 $('dClassic').textContent=r?(best.classicRings===null?'Grab all 100 rings':'Best: '+kept(best.classicRings)):best.classic===null?'The course from the video':'Best: '+line(best.classic);
 $('dDaily').textContent=r?(best.dailyRings===null?'A new course every day':'Today: '+kept(best.dailyRings)):best.daily===null?'A new course every day':'Today: '+line(best.daily);
 $('dEndless').textContent=best.endless===null?'Three lives, and it keeps speeding up':`Best: ${best.endless} walls`}
// Inside the website's phone the page already shows the title, so the menu leaves it out.
if(self!==top)document.documentElement.classList.add('framed');
function home(){head.stop();sound.stopMusic();stayAwake(false);paused=false;useHead=false;game=new Game(endless());game.phase='running';game.dist=10;$('flash').style.opacity=0;lines();show('home')}
function choose(m){mode=m;sound.unlock();sound.play('tap');if(settings.control==='head'){useHead=true;show('setup');head.start(FACTOR[settings.move])}else begin(false)}
function begin(withHead){useHead=withHead;if(withHead)head.recalibrate();else head.stop();paused=false;resumeAt=0;input.reset();game=new Game(courses[mode](),{rings:settings.rings});if(game.ringsOn&&mode==='classic')game.c.sect[0]=[0,'GRAB RINGS WITH YOUR','REAL HEAD','green'];
 $('ringsHud').hidden=!game.ringsOn;$('ringsHud').className=$('ringsLost').className='';
 $('kick').textContent=$('head').textContent='';$('ready').textContent=withHead?'Get to the middle':matchMedia('(pointer:fine)').matches?'Hold the arrow keys toward the gap':'Drag and hold toward the gap';if(game.ringsOn)$('ready').textContent+='. A wall that hits you costs 10 rings';
 show('play');hud();stayAwake(true);sound.unlock();sound.startMusic()}
function again(){sound.play('tap');if(useHead)head.start(FACTOR[settings.move]);begin(useHead)}
function pause(lost=false){if(screen!=='play'||paused)return;paused=true;$('pHead').textContent=lost?'WHERE DID YOU GO?':'PAUSED';
 $('pText').textContent=lost?"The camera can't see your face. Hold still at arm's length, then carry on.":'';$('pause').hidden=false;sound.pauseAll();$('resume').focus()}
function resume(){if(!paused)return;paused=false;$('pause').hidden=true;sound.resumeAll();if(useHead){head.start(FACTOR[settings.move]);head.recalibrate()}resumeAt=performance.now()/1000+1.5;stayAwake(true)}

function title(){const[,k,h,t]=game.sect,e=$('head');$('kick').textContent=k;e.textContent=h;e.className='big'+(h.length>9?' long':'')+(t==='green'?' grad':'');e.style.color=t==='green'?'':TINT[t][0]}
let shown='';
function hud(){const g=game,n=g.c.walls.length,i=Math.min(g.next,n-1),w=g.c.walls[i],e=g.c.mode==='endless',total=e?3:n;
 const count=g.phase==='countdown'?Math.max(1,Math.ceil(g.cd)):'',hint=g.phase==='running'&&w.hint&&g.next<n&&g.to(i)<13?w.gap:'';
 const key=[count,hint,g.next,g.out.length,total,g.rings].join();if(key===shown)return;shown=key;
 $('count').textContent=count;$('ringsN').textContent=g.rings;$('ready').hidden=!count;$('cue').textContent=hint?{l:'LEAN LEFT',r:'LEAN RIGHT',b:'DUCK!'}[hint]:'';$('arrow').dataset.way=hint;
 $('wall').textContent=e?`WALL ${g.next+1}`:`WALL ${i+1} OF ${total}`;const d=$('dots');while(d.children.length<total)d.append(document.createElement('i'));while(d.children.length>total)d.lastChild.remove();
 d.className=e?'lives':'';[...d.children].forEach((c,j)=>c.className=e?(j<3-g.hits?'life':'gone'):j<g.out.length?(g.out[j]?'ok':'no'):'')}
const again2=el=>{el.classList.remove('pop','bad','go');void el.offsetWidth};
function finish(){const hits=game.hits,dodged=game.out.length-hits,e=mode==='endless',ro=game.ringsOn,kept=game.rings,rg=ro&&!e,isBest=record(mode,hits,dodged,ro?kept:undefined),good=(rg?kept>=80:hits<=4)&&!e||isBest;
 head.stop();sound.stopMusic();sound.play(good?'win':'lose');buzz(good?[40,60,40]:200);stayAwake(false);$('flash').style.opacity=0;
 $('oKick').textContent=e?(ro?`${kept} RINGS, AND YOU DODGED`:'YOU DODGED'):rg?'YOU KEPT':'HOW MANY WALLS';$('oHead').textContent=e?'WALLS':rg?'RINGS':'HIT YOU?';$('over').classList.toggle('endless',e||rg);$('over').classList.toggle('kept',rg);$('oScore').textContent=e?dodged:rg?kept:hits+'/20';
 $('ranks').hidden=e;(rg?[kept>=100,kept>=80&&kept<100,kept<80]:[hits===0,hits>0&&hits<5,hits>4]).forEach((on,i)=>{const p=$('ranks').children[i];p.classList.toggle('on',on);p.firstChild.textContent=(rg?['100','80+','0-79']:['0','1-4','5+'])[i]});$('isBest').hidden=!isBest;
 shareText=e?(ro?`I dodged ${dodged} walls and grabbed ${kept} rings in Dodge the Walls. Can you beat me?`:`I dodged ${dodged} walls in Dodge the Walls. Can you beat me?`):rg?`I kept ${kept} of 100 rings in Dodge the Walls. How many can you keep?`:`${hits} of 20 walls hit me in Dodge the Walls. Can you beat me?`;$('share').textContent='Share your score';show('over')}
async function share(){sound.play('tap');if(native){native.share(shareText);return}
 const url=/^https?:$/.test(location.protocol)&&!/claude/.test(location.hostname)?location.origin+location.pathname:'';
 try{if(navigator.share){await navigator.share(url?{text:shareText,url}:{text:shareText});return}}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText([shareText,url].filter(Boolean).join(' '));$('share').textContent='Copied. Paste it anywhere'}catch{$('share').textContent='Sharing is not available here'}}

const SETUP={denied:['THE CAMERA IS OFF','Head control needs your camera. Allow it in your browser or phone settings, or play without it.'],missing:['NO CAMERA FOUND','You can still play with your finger or the arrow keys.'],failed:['HEAD CONTROL DID NOT START','Try again, or play with your finger or the arrow keys.']};
let setupState='';
function setup(){const bad=SETUP[head.access],ready=head.access==='granted'&&head.status==='tracking',st=head.steering,state=[head.access,ready].join();
 for(const g of'lbr')$('try-'+g).classList.toggle('on',ready&&clears(st,g));
 if(state===setupState)return;setupState=state;$('sHead').textContent=bad?bad[0]:'TRY YOUR MOVES';
 $('sText').textContent=bad?bad[1]:ready?'Lean left, lean right and duck. Bend from your waist and keep the device still.':head.access==='granted'?"Face the camera at arm's length.":'Starting the camera…';
 $('start').disabled=!ready;$('start').hidden=!!bad;$('tries').hidden=!!bad;$('center').hidden=!!bad;$('bubble').hidden=!!bad;$('retry').hidden=!bad||head.access==='missing'}

function handle(ev){for(const[k,a]of ev){
 if(k==='count'){sound.play('count');if(a===1&&useHead)head.recalibrate()}
 else if(k==='go')sound.play('go');
 else if(k==='sect'){title();if(game.sect[0])sound.play('level');sound.musicSpeed(1+Math.min(game.speed/T.endTop,1)*.2)}
 else if(k==='dodge'){sound.play('dodge',{l:.6,r:-.6,b:0}[a]);buzz(12)}
 else if(k==='ring'){sound.ring();const h=$('ringsHud');again2(h);h.classList.add('pop')}
 else if(k==='hit'){sound.play('hit');buzz(90);if(game.ringsOn){const h=$('ringsHud'),l=$('ringsLost');again2(h);h.classList.add('bad');if(game.lost){sound.spill(game.lost);l.textContent=`-${game.lost} RINGS`;again2(l);l.classList.add('go')}}}
 else if(k==='over')finish()}}
function step(dt,now){
 if(screen==='play'){if(!paused){if(useHead)head.refresh(now);if(now>=resumeAt){
   if(useHead&&game.phase==='running'&&head.status!=='tracking')pause(true);
   else{handle(game.advance(dt,useHead?head.steering:input.steering()));if(screen==='play'){hud();$('flash').style.opacity=game.impact*(calm.matches?.4:.9)}}}}}
 else{if(screen==='setup'){head.refresh(now);setup()}if(!calm.matches)game.advance(dt*(screen==='home'?.6:.3),autopilot(game))}
 if($('bubble').dataset.ok!==(head.status==='tracking'?'1':''))$('bubble').dataset.ok=head.status==='tracking'?'1':'';
 const goal=TINT[screen==='play'?game.sect[3]:'green'][1];neon=neon.map((v,i)=>v+(goal[i]-v)*Math.min(1,dt*3));draw?.(game,now,neon,calm.matches)}
let last=0;function loop(ms){const dt=Math.min((ms-last)/1000,.1);last=ms;step(dt,performance.now()/1000);requestAnimationFrame(loop)}

// Settings
const form=$('settings');
const HOW={head:'Head control',touch:matchMedia('(pointer:fine)').matches?'Arrow keys or drag':'Finger drag'};
// Shows the current choices on every button, on the menu and in the settings.
function sync(){for(const b of document.querySelectorAll('[data-set]')){b.setAttribute('aria-pressed',settings[b.dataset.set]===b.dataset.val);if(b.dataset.val==='head')b.disabled=!hasCamera()}
 for(const e of form.querySelectorAll('input'))e.checked=settings[e.name];$('how').textContent=HOW[settings.control];$('ringsSw').setAttribute('aria-checked',!!settings.rings);lines()}
function openSettings(){sync();form.showModal()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-set]');if(!b||b.disabled)return;settings[b.dataset.set]=b.dataset.val;saveSettings();sync();sound.unlock();sound.play('tap')});
form.addEventListener('change',e=>{const i=e.target;settings[i.name]=i.checked;saveSettings();sound.applySettings();sync()});
$('ringsSw').onclick=()=>{settings.rings=!settings.rings;saveSettings();sync();sound.unlock();sound.play('tap')};

$('gear').onclick=openSettings;$('close').onclick=()=>form.close();
for(const m in courses)$('go-'+m).onclick=()=>choose(m);
$('start').onclick=()=>begin(true);$('noHead').onclick=()=>begin(false);$('retry').onclick=()=>{setupState='';head.start(FACTOR[settings.move])};
$('center').onclick=()=>head.recalibrate();$('again').onclick=again;$('share').onclick=share;$('pauseBtn').onclick=()=>pause();$('resume').onclick=resume;$('restart').onclick=()=>{sound.resumeAll();if(useHead)head.start(FACTOR[settings.move]);begin(useHead)};
for(const b of document.querySelectorAll('.menu'))b.onclick=()=>{sound.resumeAll();sound.play('tap');home()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!form.open&&screen==='play'){paused?resume():pause()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();head.stop();sound.pauseAll()}else{if(screen!=='play')sound.resumeAll();if(screen==='setup')head.start(FACTOR[settings.move])}});
// The Android back button. Returns false when the app should close.
window.gameBack=()=>{if(form.open)form.close();else if(screen==='home')return false;else if(screen==='play'&&!paused)pause();else home();return true};

if(!draw)$('noGL').hidden=false;
sync();home();started=true;requestAnimationFrame(loop);
if('serviceWorker'in navigator&&!native&&location.protocol==='https:'&&!/claude/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
// For automated tests.
window.dodge={get game(){return game},get screen(){return screen},get paused(){return paused},head,sound,step};
