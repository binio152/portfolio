import {useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {ArrowLeft,ArrowUpRight,ExternalLink,Mail,Phone,X} from "lucide-react";
import {CERTIFICATES,EXPERIENCE_STAGES,PROFILE,SKILL_GROUPS,UI_COPY,formatCertificateDate,t,type CertificateItem,type Lang} from "../data/portfolioData";
import type {ScreenId} from "../three/screen-types";
import {local,PROJECTS,storyData} from "./data";
type Props={id:ScreenId;locale:Lang;onBack:()=>void;onSelect:(id:ScreenId)=>void};
function CertificateDialog({cert,locale,onClose}:{cert:CertificateItem;locale:Lang;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null),copy=storyData(locale);
 useEffect(()=>{const el=ref.current;el?.showModal();return()=>{if(el?.open)el.close()}},[]);
 return createPortal(<dialog ref={ref} className="tx-cert-dialog" onClose={onClose} aria-label={cert.title}>
  <div className="tx-cert-dialog-head"><h2>{cert.title}</h2><button aria-label={copy.close} onClick={()=>ref.current?.close()}><X size={21}/></button></div>
  <img src={cert.imageUrl} alt={cert.title}/><p>{cert.issuer} · {formatCertificateDate(cert.date,locale)}</p><p>{t(cert.summary,locale)}</p>
  <a href={cert.id==="capcut-video-editing"?cert.imageUrl:cert.verifyUrl} target="_blank" rel="noreferrer">{copy.verify}<ExternalLink size={16}/></a>
 </dialog>,document.body);
}
export function ScreenContent({id,locale,onBack,onSelect}:Props){
 const copy=storyData(locale),l=(vi:string,en:string,ko:string)=>local(locale,vi,en,ko);
 const heading=useRef<HTMLHeadingElement>(null),[certificate,setCertificate]=useState<CertificateItem|null>(null);
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[id]);
 return <section className="tx-device-content" data-screen={id} lang={locale} aria-labelledby="tx-device-title">
  <header className="tx-device-toolbar"><button type="button" onClick={onBack} aria-label={copy.back}><ArrowLeft size={17}/><span>{copy.back}</span></button><h2 id="tx-device-title" ref={heading} tabIndex={-1}>{copy.labels[id]}</h2><span className="tx-device-indicator" aria-hidden="true"/></header>
  <div className="tx-device-scroll">
   {id==="about"&&<div className="tx-crt-content">
    <p className="tx-device-kicker">BINIO STUDIO / PROFILE</p><h3>{t(PROFILE.fullName,locale)}</h3><p>{t(UI_COPY.hero.headline,locale)}</p>
    <p className="tx-crt-summary">{t(UI_COPY.hero.subheadline,locale)}</p>
    <div className="tx-profile-facts"><article><span>{l("Học vấn","Education","학력")}</span><h3>{t(PROFILE.education.degree,locale)}</h3><p>{PROFILE.education.school} · {PROFILE.education.period}</p></article><article><span>{l("Định hướng","Focus","관심 분야")}</span><h3>{t(PROFILE.availability,locale)}</h3><p>{t(PROFILE.location,locale)}</p></article></div>
    <div className="tx-device-tags">{PROFILE.languages.map(v=><span key={v.level}>{t(v.name,locale)} · {v.level}</span>)}</div>
   </div>}
   {id==="experience"&&<div className="tx-editor-content">
    <p className="tx-device-kicker">{t(UI_COPY.journey.sectionTitle,locale)}</p>
    <div className="tx-editor-timeline">{[...EXPERIENCE_STAGES].reverse().map((stage,index)=><article key={stage.id}><div className="tx-editor-time"><span>0{index+1}</span><time>{stage.period}</time><small>{stage.id==="seoul-study"?l("Đào tạo","Education","교육"):l("Kinh nghiệm","Experience","경력")}</small></div><div className="tx-editor-stage"><h3>{t(stage.role,locale)}</h3><p>{t(stage.organization,locale)}</p><span>{t(stage.location,locale)}</span></div></article>)}</div>
   </div>}
   {id==="skills"&&<div className="tx-skill-board">
    <p className="tx-device-kicker">{t(UI_COPY.skills.sectionTitle,locale)}</p>
    <div className="tx-skill-grid">{SKILL_GROUPS.map(group=><article key={group.id}><h3>{t(group.title,locale)}</h3><p>{t(group.subtitle,locale)}</p><p className="tx-skill-description">{t(group.description,locale)}</p><div className="tx-device-tags">{(group.itemLabels??group.items.map(v=>({vi:v,en:v}))).map((v,i)=><span key={i}>{t(v,locale)}</span>)}</div></article>)}</div>
   </div>}
   {id==="projects"&&<div className="tx-project-list"><p className="tx-device-kicker">{l("Dự án cá nhân","Personal projects","개인 프로젝트")}</p>{PROJECTS.map(item=><article key={item.name}><h3>{item.name}</h3><p>{t(item.desc,locale)}</p><a href={item.repo} target="_blank" rel="noreferrer" aria-label={copy.project+" · "+item.name}>{copy.project}<ArrowUpRight size={15}/></a></article>)}</div>}
   {id==="certificates"&&<div className="tx-certificate-list"><p className="tx-device-kicker">{t(UI_COPY.certificates.sectionTitle,locale)}</p><div>{CERTIFICATES.map(cert=><button key={cert.id} type="button" onClick={()=>setCertificate(cert)}><img src={cert.imageUrl} alt="" loading="lazy"/><span><strong>{cert.title}</strong><small>{cert.issuer}</small></span></button>)}</div></div>}
   {id==="arcade"&&<div className="tx-arcade-content"><div className="tx-pixel-terminal" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><p className="tx-device-kicker">BINIO STUDIO / CREDITS</p><h3>{l("Một góc sáng tạo","A creative corner","창작 공간")}</h3><p>{l("Khám phá các dự án cá nhân và hành trình học tập tại những màn hình khác.","Explore personal projects and the learning journey on the other displays.","다른 화면에서 개인 프로젝트와 학습 여정을 살펴보세요.")}</p><button onClick={()=>onSelect("projects")}>{copy.labels.projects}<ArrowUpRight size={16}/></button></div>}
   {id==="contact"&&<div className="tx-contact-screen"><p className="tx-device-kicker">BINIO STUDIO / CONTACT</p><h3>{t(PROFILE.fullName,locale)}</h3><p>{t(PROFILE.availability,locale)}</p><a href={"mailto:"+PROFILE.email}><Mail size={17}/>{PROFILE.email}</a><a href={"tel:"+PROFILE.phone}><Phone size={17}/>{PROFILE.phone}</a><a href={PROFILE.cvUrl} target="_blank" rel="noreferrer">{copy.cv}<ArrowUpRight size={17}/></a></div>}
  </div>
  {certificate&&<CertificateDialog cert={certificate} locale={locale} onClose={()=>setCertificate(null)}/>}
 </section>;
}
