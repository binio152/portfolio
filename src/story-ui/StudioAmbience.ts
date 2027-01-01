/** Original non-musical studio-at-night texture. No external recordings,
 * notes, beats or asset requests. Built only on the user's unlocked context. */
const LOOP_SECONDS=10, SEAM_SECONDS=.18;
export const STUDIO_BED_GAIN=.24;
const BED_GAIN=STUDIO_BED_GAIN;
const buffers=new WeakMap<BaseAudioContext,AudioBuffer>();
export function studioAmbienceBuffer(ctx:BaseAudioContext):AudioBuffer{
 const previous=buffers.get(ctx);if(previous)return previous;
 const rate=ctx.sampleRate,length=Math.round(rate*LOOP_SECONDS),seam=Math.round(rate*SEAM_SECONDS);
 const raw=new Float32Array(length+seam);let seed=0x3f1a976d,low=0,fan=0,mid=0,edge=0;
 const coefficient=(hz:number)=>1-Math.exp(-2*Math.PI*hz/rate);
 const a=coefficient(32),b=coefficient(180),c=coefficient(460),d=coefficient(1650);
 // Sparse irregular distant taps; never a metronome or repeating beat.
 const taps=[1.43,1.62,3.89,5.76,5.94,6.28,8.67];
 const strengths=[.75,.45,.58,.44,.72,.36,.62];
 let tapIndex=0;
 for(let i=0;i<raw.length;i++){
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;const noise=(seed>>>0)/0xffffffff*2-1;
  low+=a*(noise-low);fan+=b*(noise-fan);mid+=c*(noise-mid);edge+=d*(noise-edge);
  const time=(i%length)/rate;
  if(i===length)tapIndex=0;
  while(tapIndex<taps.length&&time-taps[tapIndex]>.115)tapIndex++;
  const since=tapIndex<taps.length?time-taps[tapIndex]:-1;
  const tap=since>=0&&since<.115?strengths[tapIndex]*Math.min(1,since/.002)*Math.exp(-since/.023):0;
  // Broad low airflow and a subdued electronic texture, with faint slow
  // outside-wind swells. Modulation is sub-audible, not tonal oscillators.
  const gust=.74+.14*Math.sin(time*Math.PI*2/LOOP_SECONDS)+.075*Math.sin(time*Math.PI*4/LOOP_SECONDS+.8);
  raw[i]=(fan-low)*3.1 + (mid-fan)*.28 + low*.88*gust + (edge-mid)*tap*.72 + (mid-low)*tap*.30;
 }
 const buffer=ctx.createBuffer(1,length,rate),data=buffer.getChannelData(0);let sum=0,peak=0;
 for(let i=0;i<length;i++){
  // Wrap continued noise into the start over an eased short overlap. The
  // end→start boundary is a continuous next sample, not a hard splice.
  const mix=i<seam?(.5-.5*Math.cos(Math.PI*i/seam)):1;
  const value=i<seam?raw[length+i]*(1-mix)+raw[i]*mix:raw[i];data[i]=value;
  sum+=value*value;peak=Math.max(peak,Math.abs(value));
 }
 const scale=Math.min(.18/Math.max(.0001,Math.sqrt(sum/length)),.65/Math.max(.0001,peak));
 for(let i=0;i<data.length;i++)data[i]*=scale;
 buffers.set(ctx,buffer);return buffer;
}
export type StudioAmbience={duck:(duration:number)=>void;stop:()=>void;dispose:()=>void};
export function startStudioAmbience(ctx:AudioContext,output:AudioNode,onDone:()=>void):StudioAmbience{
 const source=ctx.createBufferSource(),gain=ctx.createGain(),t=ctx.currentTime;
 source.buffer=studioAmbienceBuffer(ctx);source.loop=true;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(BED_GAIN,t+.24);
 source.connect(gain);gain.connect(output);let stopped=false,finished=false;
 const finish=()=>{if(finished)return;finished=true;source.onended=null;try{source.disconnect();gain.disconnect()}catch{/* detached */}onDone()};
 source.onended=finish;source.start(t);
 return {duck(duration){if(stopped||finished)return;const now=ctx.currentTime;try{gain.gain.cancelScheduledValues(now);gain.gain.setTargetAtTime(BED_GAIN*.48,now,.02);gain.gain.setTargetAtTime(BED_GAIN,now+duration+.035,.11)}catch{/* context closed */}},
  stop(){if(stopped||finished)return;stopped=true;const now=ctx.currentTime;try{gain.gain.cancelScheduledValues(now);gain.gain.setTargetAtTime(0,now,.009);source.stop(now+.045)}catch{finish()}},
  dispose(){if(finished)return;stopped=true;try{source.stop()}catch{/* already ended */}finish()}};
}
