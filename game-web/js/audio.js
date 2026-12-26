// Music and sound effects. The files are the same ones the iPhone app uses.
import{settings}from'./store.js';
const NAMES=['tap','count','go','dodge','hit','level','win','lose','music'];
const buffers={};let ctx,musicGain,track,wanted=false,rate=1,loading;
// Browsers only allow sound after a tap, so call this from one.
export function unlock(){
 if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx=new C();musicGain=ctx.createGain();musicGain.gain.value=.4;musicGain.connect(ctx.destination);
  loading=Promise.all(NAMES.map(async n=>{try{const r=await fetch(new URL(`../sounds/${n}.wav`,import.meta.url));buffers[n]=await ctx.decodeAudioData(await r.arrayBuffer())}catch(e){console.warn('Sound not loaded:',n,e)}}))}
 if(ctx.state!=='running')ctx.resume();return loading}
export function play(name,pan=0){const b=buffers[name];if(!settings.effects||!b||ctx.state!=='running')return;
 const s=ctx.createBufferSource();s.buffer=b;if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;s.connect(p).connect(ctx.destination)}else s.connect(ctx.destination);s.start()}
function stopTrack(){track?.stop();track=null}
function startTrack(){if(track||!wanted||!settings.music||!buffers.music)return;track=ctx.createBufferSource();track.buffer=buffers.music;track.loop=true;track.playbackRate.value=rate;track.connect(musicGain);track.start()}
export async function startMusic(){wanted=true;rate=1;stopTrack();await loading;startTrack()}
export function stopMusic(){wanted=false;stopTrack()}
export function musicSpeed(r){rate=r;if(track)track.playbackRate.linearRampToValueAtTime(r,ctx.currentTime+.5)}
export function applySettings(){settings.music?startTrack():stopTrack()}
export const pauseAll=()=>{ctx?.suspend()},resumeAll=()=>{ctx?.resume()};
export const status=()=>({state:ctx?.state,loaded:Object.keys(buffers).length,music:!!track});
