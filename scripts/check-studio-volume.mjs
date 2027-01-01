import assert from "node:assert/strict";
import fs from "node:fs";
import {buildSync} from "esbuild";
const built=buildSync({stdin:{contents:'export * from "./src/story-ui/StudioSfx"; export * from "./src/story-ui/StudioAmbience";',resolveDir:process.cwd(),loader:"ts"},bundle:true,write:false,platform:"node",format:"cjs"});
const module={exports:{}};new Function("module","exports",built.outputFiles[0].text)(module,module.exports);
const {createStudioSfx,scheduleStudioCue,STUDIO_MASTER_GAIN,STUDIO_MASTER_CAP,STUDIO_BED_GAIN,studioAmbienceBuffer}=module.exports;
assert.equal(STUDIO_MASTER_GAIN,.27);assert.equal(STUDIO_MASTER_CAP,.32);assert.equal(STUDIO_BED_GAIN,.24);
const param=()=>({value:1,setValueAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v},exponentialRampToValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v},cancelScheduledValues(){}});
const node=()=>({connect(){},disconnect(){}});
const mock=()=>{
 const gains=[],sources=[],oscillators=[];
 const ctx={state:"running",sampleRate:48000,currentTime:1,destination:node(),
  resume:async()=>{},close:async()=>{ctx.state="closed"},
  createGain(){const n={...node(),gain:param()};gains.push(n);return n},
  createBuffer(_channels,n,rate){const data=new Float32Array(n);return {duration:n/rate,getChannelData:()=>data}},
  createBufferSource(){const s={...node(),loop:false,start(){},stop(t){s.stopAt=t}};sources.push(s);return s},
  createBiquadFilter(){return {...node(),frequency:param(),Q:param()}},
  createOscillator(){const o={...node(),frequency:param(),start(){},stop(){}};oscillators.push(o);return o}
 };
 return {ctx,gains,sources,oscillators};
};
for(const [value,expected] of [[undefined,.27],[1,.32],[-1,0]]){
 const {ctx,gains}=mock(),controller=createStudioSfx({contextFactory:()=>ctx,storage:null,volume:value});
 assert(await controller.unlock());assert.equal(gains[0].gain.value,expected);
 controller.setVisible(false);assert.equal(controller.play("intro-whoosh"),false);
 controller.setMuted(true);assert.equal(await controller.unlock(),false);controller.dispose();
}
const {ctx,sources,oscillators}=mock();
const intro=scheduleStudioCue(ctx,ctx.destination,"intro-whoosh");
assert(intro.duration>=1.2&&intro.duration<=1.6);
assert.equal(sources.length,2);assert(sources.every(s=>s.loop&&s.stopAt>2.2));assert.equal(oscillators.length,0,"non-tonal air texture only");
const settleMock=mock(),settle=scheduleStudioCue(settleMock.ctx,settleMock.ctx.destination,"intro-settle");
assert.equal(settle.duration,.58);assert.equal(settleMock.sources.length,1);assert.equal(settleMock.oscillators.length,0);
const ambience=studioAmbienceBuffer(ctx).getChannelData(0);let sum=0,peak=0;
for(const n of ambience){sum+=n*n;peak=Math.max(peak,Math.abs(n));}
assert(peak<=.650001);
const old=.15*.21,newLevel=STUDIO_MASTER_GAIN*STUDIO_BED_GAIN;
const masterDb=20*Math.log10(STUDIO_MASTER_GAIN/.15),bedDb=20*Math.log10(newLevel/old),bedPeak=peak*STUDIO_MASTER_CAP*STUDIO_BED_GAIN;
assert(masterDb>5&&masterDb<6);assert(bedDb>6&&bedDb<7);
assert(bedPeak<.06&&2*(.36*2+.23)*STUDIO_MASTER_CAP+bedPeak<.70,"conservative overlap/headroom bound");
const scene=fs.readFileSync("src/three/StoryScene.ts","utf8"),bridge=fs.readFileSync("src/story-ui/SceneBridge.tsx","utf8"),overlay=fs.readFileSync("src/story-ui/StoryOverlay.tsx","utf8");
assert.equal((scene.match(/options\.onIntroStart\?\.\(\)/g)??[]).length,1);
assert.equal((scene.match(/options\.onIntroSettle\?\.\(\)/g)??[]).length,1);
assert(scene.includes("elapsed>=introDuration&&!introSettleEmitted"));
assert(scene.includes("if(!introPlayed&&room){introPlayed=true;if(!reduced.matches&&inView&&!document.hidden)"));
assert(bridge.includes("onIntroStart:()=>{if(live)latest.current.onIntroStart()}"));
assert(bridge.includes("onIntroSettle:()=>{if(live)latest.current.onIntroSettle()}"));
assert(overlay.includes('p.controller.play("intro-settle")'));
assert(overlay.includes('controller.play("device")')&&overlay.includes('if(valid())p.controller.play("intro-whoosh")},85)')&&overlay.includes("introPermit.current=null"));
console.log(JSON.stringify({oldMaster:.15,newMaster:STUDIO_MASTER_GAIN,cap:STUDIO_MASTER_CAP,oldBed:.21,newBed:STUDIO_BED_GAIN,masterDb,bedDb,ambientPeakAtCap:bedPeak,ambientRmsAtDefault:Math.sqrt(sum/ambience.length)*newLevel,introSeconds:intro.duration,settleSeconds:settle.duration,delayAfterClickMs:85,actualOrbitOnly:true,mutingAndVisibilityPreserved:true},null,2));
