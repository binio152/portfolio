import {useEffect, useRef, useState} from "react";
import {Player, type PlayerRef} from "@remotion/player";
import {Pause, Play} from "lucide-react";
import {SkillGroup, Lang, t} from "../data/portfolioData";
import {SkillDemo, DURATION} from "../remotion/SkillDemo";

export function SkillWindow({group,lang}:{group:SkillGroup;lang:Lang}) {
  const player=useRef<PlayerRef>(null);
  const root=useRef<HTMLElement>(null);
  const [playing,setPlaying]=useState(()=>!matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(()=>{
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    const change=()=>{
      setPlaying(!motion.matches);
      if(motion.matches){
        player.current?.pause();
        player.current?.seekTo(207);
      }
    };
    motion.addEventListener("change",change);
    return ()=>motion.removeEventListener("change",change);
  },[]);
  useEffect(()=>{
    const instance=player.current;
    if(!instance) return;
    let inView=false;
    const sync=()=>{
      if(inView && playing && !document.hidden) instance.play();
      else instance.pause();
    };
    const observer=new IntersectionObserver(([entry])=>{
      inView=entry.isIntersecting;
      sync();
    });
    observer.observe(root.current!);
    document.addEventListener("visibilitychange",sync);
    sync();
    return ()=>{
      observer.disconnect();
      document.removeEventListener("visibilitychange",sync);
      instance.pause();
    };
  },[playing,group.id]);
  return <figure ref={root} className="skill-window">
      <button type="button" onClick={()=>setPlaying(!playing)}
        aria-label={playing?t({vi:"Tạm dừng",en:"Pause",ko:"일시 정지"},lang):t({vi:"Phát",en:"Play",ko:"재생"},lang)}>
        {playing?<Pause size={17}/>:<Play size={17}/>}
      </button>
    <div className="skill-player" role="img" aria-label={t(group.imageAlt,lang)}>
      <Player key={group.id} ref={player} component={SkillDemo} inputProps={{id:group.id,lang}}
        durationInFrames={DURATION} compositionWidth={760} compositionHeight={448} fps={30}
        initialFrame={playing?0:207} loop controls={false} clickToPlay={false} spaceKeyToPlayOrPause={false}
        initiallyMuted numberOfSharedAudioTags={0} acknowledgeRemotionLicense style={{width:"100%",height:"100%"}}/>
    </div>
  </figure>;
}
