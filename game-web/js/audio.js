// Music and sound effects. The files are the same ones the iPhone app uses.
import{settings}from'./store.js';
const NAMES=['tap','count','go','dodge','hit','level','win','lose','music'];
const buffers={};let ctx,musicGain,track,wanted=false,rate=1,loading,held=false,hush;
// iPhones mute Web Audio when the ring switch is off, unless the page says it is playing media.
const iOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform));
function loud(){try{if(navigator.audioSession){navigator.audioSession.type='playback';return}}catch{}
 if(!iOS)return; // Older iPhones: a silent, looping media element has the same effect.
 if(!hush){const n=4410,b=new DataView(new ArrayBuffer(44+n*2)),w=(o,t)=>[...t].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));
  w(0,'RIFF');b.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,44100,true);b.setUint32(28,88200,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,'data');b.setUint32(40,n*2,true);
  hush=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));hush.loop=true;hush.setAttribute('playsinline','')}
 hush.play().catch(()=>{})}
// Phones suspend sound after a call, a lock or a visit to another app. Any touch brings it back.
for(const t of['pointerdown','touchend','keydown'])addEventListener(t,()=>{if(ctx&&!held&&ctx.state!=='running'){loud();ctx.resume()}},{capture:true,passive:true});
// Browsers only allow sound after a tap, so call this from one.
export function unlock(){
 if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx=new C();musicGain=ctx.createGain();musicGain.gain.value=.4;musicGain.connect(ctx.destination);
  loading=Promise.all(NAMES.map(async n=>{try{const r=await fetch(new URL(`../sounds/${n}.wav`,import.meta.url));buffers[n]=await ctx.decodeAudioData(await r.arrayBuffer())}catch(e){console.warn('Sound not loaded:',n,e)}}))}
 loud();held=false;if(ctx.state!=='running')ctx.resume();return loading}
export function play(name,pan=0){const b=buffers[name];if(!settings.effects||!b||ctx.state!=='running')return;
 const s=ctx.createBufferSource();s.buffer=b;if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;s.connect(p).connect(ctx.destination)}else s.connect(ctx.destination);s.start()}
function stopTrack(){track?.stop();track=null}
function startTrack(){if(track||!wanted||!settings.music||!buffers.music)return;track=ctx.createBufferSource();track.buffer=buffers.music;track.loop=true;track.playbackRate.value=rate;track.connect(musicGain);track.start()}
export async function startMusic(){wanted=true;rate=1;stopTrack();await loading;startTrack()}
export function stopMusic(){wanted=false;stopTrack()}
export function musicSpeed(r){rate=r;if(track)track.playbackRate.linearRampToValueAtTime(r,ctx.currentTime+.5)}
export function applySettings(){settings.music?startTrack():stopTrack()}
export const pauseAll=()=>{held=true;hush?.pause();ctx?.suspend()},resumeAll=()=>{held=false;if(ctx){loud();ctx.resume()}};
export const status=()=>({state:ctx?.state,loaded:Object.keys(buffers).length,music:!!track});
