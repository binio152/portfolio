import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowUp, ArrowUpRight, Copy, Check, FileDown, Mail, Phone } from "lucide-react";
import { Lang, PROFILE, UI_COPY, t } from "../data/portfolioData";

const backToTop = { vi: "Về đầu trang", en: "Back to top", ko: "맨 위로" };

const messages = {
  idle: { vi: "Sao chép email", en: "Copy email", ko: "이메일 복사" },
  copied: { vi: "Đã sao chép", en: "Copied", ko: "복사됨" },
  failed: { vi: "Hãy sao chép thủ công", en: "Copy manually", ko: "직접 복사해 주세요" },
};

function EmailContact({ lang }: { lang: Lang }) {
  const [status, setStatus] = useState<keyof typeof messages>("idle");
  const timer = useRef<number | undefined>(undefined);
  const email = useRef<HTMLSpanElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setStatus("copied");
    } catch {
      if (email.current) window.getSelection()?.selectAllChildren(email.current);
      setStatus("failed");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 2200);
  }
  return (
    <div className="email-group">
      <a className="footer-link footer-email" href={"mailto:" + PROFILE.email}>
        <Mail size={17} aria-hidden="true" />
        <span ref={email} translate="no">{PROFILE.email}</span>
      </a>
      <button type="button" onClick={copyEmail} aria-label={t(messages.idle,lang)} title={t(messages.idle,lang)}>
        {status === "copied" ? <Check size={16}/> : <Copy size={16}/>}
      </button>
      <span role="status">{status !== "idle" && t(messages[status],lang)}</span>
    </div>
  );
}

export function Footer({ lang, certificatesPinned }: { lang: Lang; certificatesPinned: boolean }) {
  const footerRef = useRef<HTMLElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const footer = footerRef.current;
    const surface = surfaceRef.current;
    if (!footer || !surface) return;
    const measure = () => footer.style.setProperty("--footer-height", surface.offsetHeight + "px");
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(surface);
    return () => observer.disconnect();
  }, []);

  useGSAP(() => {
    if (!certificatesPinned || !surfaceRef.current) return;
    const media = gsap.matchMedia();
    media.add("(min-width: 64rem) and (min-height: 48rem) and (prefers-reduced-motion: no-preference)", () => {
      gsap.from(surfaceRef.current, { y: 16, opacity: 0, duration: 0.36, ease: "power2.out" });
    });
    return () => media.revert();
  }, { scope: footerRef, dependencies: [certificatesPinned], revertOnUpdate: true });

  return (
    <footer ref={footerRef} className="footer-bar" data-docked={certificatesPinned || undefined}>
      <div ref={surfaceRef} className="footer-surface">
        <div className="page-shell showcase-shell footer-content">
          <div className="footer-identity">
            <strong>{PROFILE.brandName}</strong>
            <small>© {new Date().getFullYear()} binio152</small>
          </div>
          <address className="footer-contact">
            <EmailContact lang={lang} />
            <a className="footer-link footer-contact-link" href={"tel:" + PROFILE.phone}>
              <Phone size={16} aria-hidden="true" />
              <span translate="no">{PROFILE.phone.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3")}</span>
            </a>
          </address>
          <div className="footer-resources">
            <a className="footer-link footer-cv" href={PROFILE.cvUrl} target="_blank" rel="noopener noreferrer">
              <FileDown size={16} aria-hidden="true" /> {t(UI_COPY.nav.downloadCv, lang)}
            </a>
            <a className="footer-link" href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer">
              LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a className="footer-link" href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer">
              GitHub <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a className="footer-link footer-top" title={t(backToTop,lang)} href="#top">
              <span className="sr-only">{t(backToTop, lang)}</span> <ArrowUp size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
