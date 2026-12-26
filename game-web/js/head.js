// Head tracking. The face finder runs on this device; pictures never leave it.
// MediaPipe is pinned to 0.10.21 on purpose: later versions send usage logs to Google.
const clamp=(v,a,b)=>Math.min(Math.max(v,a),b);
const FULL_LEAN=.85,FULL_DUCK=.75,DEAD=.1;
const shape=(v,full)=>{const s=Math.abs(v)/full;return s<=DEAD?0:Math.sign(v)*Math.min((s-DEAD)/(1-DEAD),1)};

// Turns face positions into steering, measured in face sizes. Same as HeadSteering in DodgeCore.
export class HeadSteering{
 constructor(){this.sensitivity=1;this.recalibrate()}
 recalibrate(){this.rest=null;this.seen=null;this.lean=0;this.duck=0;this.status='searching'}
 update(face,t){const dt=clamp(t-(this.last??t),0,.1);this.last=t;
  if(!face){if(this.seen===null)return;
   // A deep duck often leaves the picture. Finish the move before calling the face lost.
   if(this.duck>.25)this.duck=1;if(Math.abs(this.lean)>.4)this.lean=Math.sign(this.lean);
   if(t-this.seen>1.2){this.lean=this.duck=0;this.status='lost'}return}
  this.seen=t;this.status='tracking';if(!this.rest){this.rest={...face};return}
  const r=this.rest;this.lean=shape((face.x-r.x)/r.w*this.sensitivity,FULL_LEAN);this.duck=Math.max(0,shape((face.y-r.y)/r.h*this.sensitivity,FULL_DUCK));
  if(Math.abs(this.lean)<.25&&this.duck<.2)for(const k in r)r[k]+=(face[k]-r[k])*dt*.25}
}

export const hasCamera=()=>!!navigator.mediaDevices?.getUserMedia;
let detector;
const loadDetector=()=>detector??=(async()=>{const at=f=>new URL(`../vendor/face/${f}`,import.meta.url).href;
 const{FaceDetector}=await import('../vendor/face/vision_bundle.mjs');
 return FaceDetector.createFromOptions({wasmLoaderPath:at('vision_wasm_internal.js'),wasmBinaryPath:at('vision_wasm_internal.wasm')},
  {baseOptions:{modelAssetPath:at('blaze_face_short_range.tflite'),delegate:'CPU'},runningMode:'VIDEO',minDetectionConfidence:.5})})().catch(e=>{detector=null;throw e});

export class HeadTracker{
 constructor(video){this.video=video;this.logic=new HeadSteering();this.access='unknown';this.run=0;this.fresh=null;this.freshAt=0}
 get status(){return this.logic.status}
 get steering(){return{lean:this.logic.lean,duck:this.logic.duck}}
 recalibrate(){this.logic.recalibrate()}
 async start(sensitivity){this.logic.sensitivity=sensitivity;this.logic.recalibrate();if(this.stream||this.starting)return;
  const run=++this.run;this.starting=true;this.access='starting';
  try{const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}}});
   if(run!==this.run){stream.getTracks().forEach(t=>t.stop());return}
   this.stream=stream;this.video.srcObject=stream;await this.video.play();this.detector=await loadDetector();
   if(run===this.run){this.access='granted';this.watch(run)}}
  catch(e){if(run===this.run){this.stop();this.access=e.name==='NotAllowedError'?'denied':e.name==='NotFoundError'?'missing':'failed';console.warn('Head tracking:',e.name,e.message)}}
  finally{if(run===this.run||!this.stream)this.starting=false}}
 stop(){this.run++;this.starting=false;this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;this.video.srcObject=null;this.fresh=null}
 watch(run){const v=this.video,look=()=>{if(run!==this.run)return;
   if(v.readyState>=2&&!v.paused&&v.videoWidth){const now=performance.now();
    // The closest face is the player. The picture is mirrored, so x is flipped.
    const f=this.detector.detectForVideo(v,now).detections.map(d=>d.boundingBox).sort((a,b)=>b.width-a.width)[0];
    if(f){this.fresh={x:v.videoWidth-f.originX-f.width/2,y:f.originY+f.height/2,w:f.width,h:f.height};this.freshAt=now/1000}}
   next()};
  const next=()=>v.requestVideoFrameCallback?v.requestVideoFrameCallback(look):setTimeout(look,33);next()}
 // Call once per drawn frame.
 refresh(now){if(this.fresh){this.logic.update(this.fresh,this.freshAt);this.fresh=null}else if(now-this.freshAt>.15)this.logic.update(null,now)}
}
