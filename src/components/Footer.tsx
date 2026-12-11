import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowUp, ArrowUpRight, FileDown, Mail, Phone } from "lucide-react";
import { Lang, PROFILE, UI_COPY, t } from "../data/portfolioData";

const backToTop = { vi: "Về đầu trang", en: "Back to top", ko: "맨 위로" };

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
        <div className="page-shell chrome-shell footer-content">
          <div className="footer-identity">
            <strong>{PROFILE.brandName}</strong>
            <small>© {new Date().getFullYear()} binio152</small>
          </div>
          <address className="footer-contact">
            <a className="footer-link footer-contact-link footer-email min-w-0" href={"mailto:" + PROFILE.email}>
              <Mail size={16} aria-hidden="true" />
              <span translate="no">{PROFILE.email}</span>
            </a>
            <a className="footer-link footer-contact-link" href={"tel:" + PROFILE.phone}>
              <Phone size={16} aria-hidden="true" />
              <span translate="no">{PROFILE.phone}</span>
            </a>
          </address>
          <div className="footer-resources">
            <a className="footer-link" href={PROFILE.cvUrl} target="_blank" rel="noopener noreferrer">
              <FileDown size={16} aria-hidden="true" /> {t(UI_COPY.nav.downloadCv, lang)}
            </a>
            <a className="footer-link" href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer">
              LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a className="footer-link" href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer">
              GitHub <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a className="footer-link footer-top" href="#top">
              {t(backToTop, lang)} <ArrowUp size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
