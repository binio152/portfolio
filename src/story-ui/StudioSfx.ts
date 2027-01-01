/** BINIO STUDIO original non-musical operation sounds. No audio assets.
 * Call unlock() synchronously from an actual pointer/key interaction.
 * Play only on confirmed actions/arrivals, never hover or continuous orbit.
 */
import {startStudioAmbience,type StudioAmbience} from "./StudioAmbience";
export const STUDIO_SFX_CUES = [
  'guide', 'device', 'navigate', 'about', 'experience', 'skills',
  'certificates', 'projects', 'contact', 'back',
  'about-entry','experience-entry','skills-entry','intro-whoosh','intro-settle',
] as const;
export type StudioSfxCue = (typeof STUDIO_SFX_CUES)[number];
export type StudioSfxStorage = Pick<Storage, 'getItem'|'setItem'>;
export type StudioSfxOptions = {
  contextFactory?: () => AudioContext;
  storage?: StudioSfxStorage | null;
  /** Linear gain. Conservative default .27, hard cap .32. */
  volume?: number;
  initiallyMuted?: boolean;
};
export interface StudioSfx {
  unlock(): Promise<boolean>;
  enableAmbience(): Promise<boolean>;
  setVisible(visible:boolean):void;
  play(cue: StudioSfxCue): boolean;
  cancelCue(): void;
  get muted(): boolean;
  setMuted(muted: boolean): void;
  dispose(): void;
}
const MUTE_KEY = 'binio-studio.sfx.muted.v1';
const CUES = new Set<string>(STUDIO_SFX_CUES);
const EPS = 0.0001;
export const STUDIO_MASTER_GAIN=.27,STUDIO_MASTER_CAP=.32;
const noiseCache = new WeakMap<BaseAudioContext, AudioBuffer>();
function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  let buffer = noiseCache.get(ctx);
  if (buffer) return buffer;
  buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .28), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Fixed-seed, original short white-noise texture. No random external audio.
  let state = 0x579a31ef;
  for (let i=0;i<data.length;i++) {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    data[i] = (state >>> 0) / 0xffffffff * 2 - 1;
  }
  noiseCache.set(ctx, buffer);
  return buffer;
}
function env(g: AudioParam, t: number, duration: number, peak: number, attack=.003): void {
  g.setValueAtTime(EPS, t);
  g.exponentialRampToValueAtTime(Math.max(EPS, peak), t + Math.min(attack, duration*.3));
  // Natural short decay remains audible without raising peak/master gain.
  g.exponentialRampToValueAtTime(Math.max(EPS, peak*.26), t+duration*.64);
  g.exponentialRampToValueAtTime(EPS, t+duration);
}
type Voice = { source: AudioScheduledSourceNode; nodes: AudioNode[] };
type CueHandle = { stop: () => void; duration: number };
function tone(ctx: BaseAudioContext, output: AudioNode, t: number, duration: number,
  startHz: number, endHz: number, peak: number, shape: OscillatorType='sine', attack=.003): Voice {
  const source = ctx.createOscillator(), gain = ctx.createGain();
  source.type=shape;
  source.frequency.setValueAtTime(startHz,t);
  source.frequency.exponentialRampToValueAtTime(endHz,t+duration);
  env(gain.gain,t,duration,peak,attack);
  source.connect(gain);gain.connect(output);source.start(t);source.stop(t+duration+.005);
  return {source,nodes:[source,gain]};
}
function texture(ctx: BaseAudioContext, output: AudioNode, t: number, duration: number,
  peak: number, startHz: number, endHz=startHz, q=.7, attack=.003): Voice {
  const source=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), gain=ctx.createGain();
  source.buffer=noiseBuffer(ctx);source.loop=duration>source.buffer.duration;filter.type='bandpass';filter.Q.value=q;
  filter.frequency.setValueAtTime(startHz,t);
  filter.frequency.exponentialRampToValueAtTime(endHz,t+duration);
  env(gain.gain,t,duration,peak,attack);
  source.connect(filter);filter.connect(gain);gain.connect(output);source.start(t,0);source.stop(t+duration+.005);
  return {source,nodes:[source,filter,gain]};
}
/** Schedule a single short original gesture cue on an already-authorized
 * context. Exposed separately for OfflineAudioContext preview/testing. */
export function scheduleStudioCue(ctx: BaseAudioContext, output: AudioNode,
  cue: StudioSfxCue, t=ctx.currentTime, onDone?: () => void): CueHandle {
  if(!CUES.has(cue)) throw new Error('Unknown studio cue');
  const group=ctx.createGain();group.gain.value=1;group.connect(output);
  let voices: Voice[]=[];let duration=0;let finished=false;let stopped=false;
  const T=(d:number,f0:number,f1:number,p:number,w:OscillatorType='sine',a=.003,delay=0)=>{
    voices.push(tone(ctx,group,t+delay,d,f0,f1,p,w,a));duration=Math.max(duration,d+delay);
  };
  const N=(d:number,p:number,f0:number,f1=f0,q=.7,a=.003,delay=0)=>{
    voices.push(texture(ctx,group,t+delay,d,p,f0,f1,q,a));duration=Math.max(duration,d+delay);
  };
  // All cues use a single pitch gesture, never a melody, musical beat or
  // repeated alarm. At most two voices; noise conveys physical texture.
  switch(cue) {
    case 'guide':        N(.046,.36,1130,670,1.15);T(.055,310,195,.23,'triangle');break;
    case 'device':       N(.034,.29,900,530,1.0);T(.058,385,245,.20,'triangle');break;
    case 'navigate':     N(.192,.31,280,1650,.55,.035);break;
    // Warm, non-musical filtered air swell for the one-time intro orbit.
    case 'intro-whoosh': N(1.30,.15,250,630,.65,.32);N(1.38,.095,115,280,.45,.37,.025);break;
    case 'intro-settle': N(.58,.10,390,145,.60,.15);break;
    // Entry wakes are original short device textures, not music.
    // Terminal has a quiet CRT wake, followed by 14 physical keystrokes
    // at precisely the CSS character boundaries (200 + 66*n milliseconds).
    case 'about-entry':
      N(.16,.13,200,610,.75,.012);N(.045,.15,850,390,1.1,.003,.10);
      for(let i=0;i<14;i++){const d=.20+.066*(i+1);N(.029,.22-(i%3)*.025,1650+(i%4)*120,760+(i%3)*95,1.15,.001,d);N(.018,.11,390,250,.9,.001,d)}
      break;
    case 'experience-entry': N(.16,.17,310,950,.8,.014);N(.032,.20,1500,700,1.2,.002,.18);break;
    case 'skills-entry': N(.18,.12,420,1560,.9,.015);N(.042,.17,1900,850,1.35,.003,.21);break;
    case 'about':        N(.033,.22,1280,730,1.1);T(.115,235,450,.26,'sine',.006,.017);break;
    case 'experience':   N(.025,.29,1460,780,1.25);T(.062,510,320,.19,'triangle');break;
    case 'skills':       N(.024,.16,1000,650,1);T(.072,490,580,.22,'sine');break;
    case 'certificates': N(.064,.18,510,290,.8);T(.143,330,460,.29,'sine',.010,.018);break;
    case 'projects':     T(.104,435,680,.17,'triangle',.004);N(.040,.13,1350,1000,.9,.003,.015);break;
    case 'contact':      T(.155,245,370,.25,'sine',.012);N(.090,.12,690,1000,.75,.014);break;
    case 'back':         N(.090,.20,1000,410,.85,.016);T(.074,340,215,.17,'sine',.007);break;
  }
  let left=voices.length;
  const finish=()=>{
    if(finished)return;finished=true;
    for(const v of voices)for(const n of v.nodes)try{n.disconnect()}catch{/* detached */}
    try{group.disconnect()}catch{/* detached */}
    onDone?.();
  };
  for(const v of voices)v.source.onended=()=>{if(--left===0)finish()};
  const stop=()=>{
    if(stopped||finished)return;stopped=true;
    const now=ctx.currentTime;
    // 7ms fade avoids clicks when an immediate newer action supersedes cue.
    try{group.gain.cancelScheduledValues(now);group.gain.setValueAtTime(group.gain.value,now);group.gain.linearRampToValueAtTime(0,now+.007)}catch{/* context closed */}
    for(const v of voices)try{v.source.stop(now+.008)}catch{/* already ended */}
    // onended performs cleanup; no JS timers or continuous update loops.
  };
  return {stop,duration};
}
function defaultStorage(): StudioSfxStorage|null {
  try{return typeof window!=='undefined' ? window.localStorage : null}catch{return null}
}
function defaultContext(): AudioContext {
  if(typeof window==='undefined')throw new Error('No browser audio context');
  const w=window as Window & {webkitAudioContext?: typeof AudioContext};
  const Context=window.AudioContext || w.webkitAudioContext;
  if(!Context)throw new Error('Web Audio unavailable');
  return new Context();
}
export function createStudioSfx(options: StudioSfxOptions={}): StudioSfx {
  const storage=options.storage===undefined?defaultStorage():options.storage;
  let muted=options.initiallyMuted??false;
  try{const v=storage?.getItem(MUTE_KEY);if(v==='1'||v==='0')muted=v==='1'}catch{/* restricted storage */}
  const volume=Number.isFinite(options.volume)?Math.min(STUDIO_MASTER_CAP,Math.max(0,options.volume!)):STUDIO_MASTER_GAIN;
  const factory=options.contextFactory??defaultContext;
  let context:AudioContext|null=null, master:GainNode|null=null, active:CueHandle|null=null;
  let disposed=false, unlocking:Promise<boolean>|null=null, authorized=false,visible=true,ambienceRequested=false;
  let ambience:StudioAmbience|null=null,fadingAmbience:StudioAmbience|null=null;
  let lastPlayAt=-Infinity;
  const stop=()=>{active?.stop();active=null};
  const stopAmbience=()=>{if(!ambience)return;fadingAmbience?.dispose();fadingAmbience=ambience;ambience=null;fadingAmbience.stop()};
  const syncAmbience=()=>{
    if(disposed||muted||!visible||!authorized||!ambienceRequested||context?.state!=="running"||!master||volume===0)return;
    if(ambience)return;
    fadingAmbience?.dispose();fadingAmbience=null;
    try{let handle:StudioAmbience|null=null;handle=startStudioAmbience(context,master,()=>{if(ambience===handle)ambience=null;if(fadingAmbience===handle)fadingAmbience=null});ambience=handle}catch{/* audio unavailable: action cues still work */}
  };
  const unlock=():Promise<boolean>=>{
    if(disposed||muted)return Promise.resolve(false);
    if(context?.state==='running'){authorized=true;syncAmbience();return Promise.resolve(true)}
    if(unlocking)return unlocking;
    try{
      if(!context || context.state==='closed'){
        context=factory();master=context.createGain();master.gain.value=volume;master.connect(context.destination);
      }
      // resume() is called synchronously in the user's gesture (not after
      // a timer/network fetch). If autoplay policy rejects, stay silent.
      const current=context;
      unlocking=Promise.resolve(current.resume()).then(()=>{
        authorized=!disposed&&!muted&&context===current&&current.state==='running';if(authorized)syncAmbience();return authorized;
      },()=>false).finally(()=>{unlocking=null});
      return unlocking;
    }catch{return Promise.resolve(false)}
  };
  // Only trusted Start/unmute opts into the ambience; a cue unlock alone
  // cannot start continuous audio.
  const enableAmbience=():Promise<boolean>=>{
    if(disposed||muted)return Promise.resolve(false);ambienceRequested=true;
    return unlock().then(ok=>{if(!ok){ambienceRequested=false;stopAmbience()}return ok});
  };
  const setVisible=(value:boolean)=>{
    if(disposed)return;visible=value;if(!visible){stop();stopAmbience();return}
    if(!ambienceRequested||!authorized||muted||!context)return;
    if(context.state==="running"){syncAmbience();return}
    if(context.state==="suspended")try{const current=context;void current.resume().then(()=>{if(current===context)syncAmbience()},()=>{})}catch{/* requires next trusted gesture */}
  };
  const play=(cue:StudioSfxCue):boolean=>{
    if(disposed||muted||!visible||!authorized||!CUES.has(cue)||context?.state!=='running'||!master||volume===0)return false;
    // Guard against rapid duplicate callsites: max one active cue plus
    // one 8ms fading predecessor, never a pile of overlapping click voices.
    const t=context.currentTime;
    if(t-lastPlayAt<.035)return false;
    stop();
    try{
      lastPlayAt=t;
      let handle:CueHandle|null=null;
      handle=scheduleStudioCue(context,master,cue,t,()=>{if(active===handle)active=null});active=handle;ambience?.duck(handle.duration);
      return true;
    }catch{active=null;return false}
  };
  const setMuted=(value:boolean)=>{
    if(disposed)return;muted=Boolean(value);
    try{storage?.setItem(MUTE_KEY,muted?'1':'0')}catch{/* restricted storage */}
    if(muted){stop();authorized=false;ambienceRequested=false;stopAmbience()}
    // Unmuting intentionally does not auto-resume/play; call unlock from
    // the actual click on mute control or next interaction.
  };
  const dispose=()=>{
    if(disposed)return;disposed=true;authorized=false;ambienceRequested=false;stop();ambience?.dispose();fadingAmbience?.dispose();ambience=fadingAmbience=null;
    try{master?.disconnect()}catch{/* detached */}
    master=null;const old=context;context=null;
    if(old&&old.state!=='closed')try{void old.close().catch(()=>{})}catch{/* unavailable */}
  };
  return {unlock,enableAmbience,setVisible,play,cancelCue:stop,get muted(){return muted},setMuted,dispose};
}
