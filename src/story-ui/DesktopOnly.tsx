import { useState } from "react";
import { ArrowLeft, ArrowUpRight, Monitor, Moon, Sun } from "lucide-react";
import { PROFILE, t, type Lang } from "../data/portfolioData";
import "./story.css";

const copy = {
  vi: {title:"Trải nghiệm 3D hỗ trợ trên máy tính", text:"Mở trang này trên máy tính để khám phá căn phòng. Bạn vẫn có thể xem portfolio và CV ngay trên thiết bị này.", back:"Về portfolio", cv:"Xem CV", language:"Ngôn ngữ", light:"Bật chế độ sáng", dark:"Bật chế độ tối"},
  en: {title:"The 3D experience is available on desktop", text:"Open this page on a computer to explore the room. You can still view the portfolio and resume on this device.", back:"View portfolio", cv:"View resume", language:"Language", light:"Use light mode", dark:"Use dark mode"},
  ko: {title:"3D 체험은 데스크톱에서 이용할 수 있습니다", text:"컴퓨터에서 이 페이지를 열어 공간을 둘러보세요. 현재 기기에서도 포트폴리오와 이력서를 확인할 수 있습니다.", back:"포트폴리오 보기", cv:"이력서 보기", language:"언어", light:"라이트 모드", dark:"다크 모드"},
};
export function DesktopOnly(){
  const [locale,setLocale]=useState<Lang>("vi");
  const [theme,setTheme]=useState<"light"|"dark">("dark");
  const c=copy[locale];
  return <main className="tx-story tx-desktop-only" data-mode={theme} lang={locale}>
    <header className="tx-bar">
      <h1>{t(PROFILE.fullName,locale)}<small lang="en">The Time Capsule Studio</small></h1>
      <select aria-label={c.language} value={locale} onChange={e=>setLocale(e.target.value as Lang)}>
        <option value="vi">VI</option><option value="en">EN</option><option value="ko">KO</option>
      </select>
      <button type="button" aria-label={theme==="dark"?c.light:c.dark} onClick={()=>setTheme(theme==="dark"?"light":"dark")}>{theme==="dark"?<Sun size={19}/>:<Moon size={19}/>}</button>
    </header>
    <section className="tx-device-message" aria-labelledby="tx-desktop-title">
      <img src="/atelier/chapter-1.webp" alt="" width={1024} height={800}/>
      <Monitor size={24} aria-hidden="true" className="tx-device-icon"/>
      <h2 id="tx-desktop-title">{c.title}</h2>
      <p>{c.text}</p>
      <div className="tx-device-actions">
        <a className="tx-device-back" href="/"><ArrowLeft size={18}/>{c.back}</a>
        <a className="tx-cv" href={PROFILE.cvUrl} target="_blank" rel="noreferrer">{c.cv}<ArrowUpRight size={17}/></a>
      </div>
    </section>
  </main>;
}
