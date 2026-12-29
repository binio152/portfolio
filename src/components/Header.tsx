import { useEffect, useRef, useState } from "react";
import { Menu, X, FileDown, Moon, Sun, Box } from "lucide-react";
import { Lang, PROFILE, UI_COPY, t } from "../data/portfolioData";

interface HeaderProps {
  lang: Lang;
  theme: "dark" | "light";
  onToggleLang: (next: Lang) => void;
  onToggleTheme: () => void;
}

export function Header({ lang, theme, onToggleLang, onToggleTheme }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const [activeSection, setActiveSection] = useState("#top");

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>(".screen-section");
    let observer: IntersectionObserver;
    const observe = () => {
      observer?.disconnect();
      const offset = Math.round(window.innerHeight * .3);
      observer = new IntersectionObserver(entries => {
        const current = entries.find(entry => entry.isIntersecting);
        if (current) setActiveSection("#" + current.target.id);
      }, { rootMargin: `-${offset}px 0px -${window.innerHeight - offset - 2}px 0px` });
      sections.forEach(section => observer.observe(section));
    };
    observe();
    window.addEventListener("resize", observe);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", observe);
    };
  }, []);

  const menuButton = useRef<HTMLButtonElement>(null);
  const navLinks = [
    { href: "#journey", label: t(UI_COPY.nav.journey, lang) },
    { href: "#skills", label: t(UI_COPY.nav.skills, lang) },
    { href: "#certificates", label: t(UI_COPY.nav.certificates, lang) },
  ];

  const studioLabel = lang === "ko" ? "스튜디오 둘러보기" : lang === "vi" ? "Khám phá Studio" : "Explore Studio";
  const languageLabel = lang === "ko" ? "언어 선택" : lang === "vi" ? "Chọn ngôn ngữ" : "Select language";

  return (
    <header onKeyDown={(event) => {
      if (event.key === "Escape" && mobileOpen) {
        setMobileOpen(false);
        menuButton.current?.focus();
      }
    }} className="site-header sticky top-0 z-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-[var(--accent-signal)] focus:px-3 focus:py-1.5 focus:text-sm focus:font-medium focus:text-[var(--accent-on-signal)]"
      >
        {lang === "ko" ? "본문으로 이동" : lang === "vi" ? "Chuyển đến nội dung chính" : "Skip to main content"}
      </a>

      <div className="page-shell chrome-shell site-header-row flex items-center justify-between gap-2">
        <a href="#top" onClick={() => setMobileOpen(false)} className="flex min-w-0 items-center gap-2 rounded-md text-[var(--text-primary)] transition-colors hover:text-[var(--accent-signal)]">
          <span translate="no" className="chrome-mark">
            {PROFILE.brandMark}
          </span>
          <span className="font-display max-w-[140px] truncate text-sm font-semibold tracking-tight sm:max-w-none sm:text-base">
            {PROFILE.brandName}
          </span>
        </a>

        <nav aria-label={lang === "ko" ? "주요 메뉴" : lang === "vi" ? "Điều hướng chính" : "Primary navigation"} className="primary-nav hidden items-center lg:flex">
          {navLinks.map((item) => (
            <a key={item.href} href={item.href} aria-current={activeSection === item.href ? "location" : undefined} className="section-link">
              {item.label}
            </a>
          ))}
          <a href="/test" className="section-link header-studio" aria-label={studioLabel}>
            <Box size={16} aria-hidden="true" />
            <span>{studioLabel}</span>
          </a>
        </nav>

        <div className="header-tools flex shrink-0 items-center gap-1">
          <a href="/test" className="header-studio header-studio-mobile lg:hidden" aria-label={studioLabel}>
            <Box size={16} aria-hidden="true" />
            <span className="hidden sm:inline">{studioLabel}</span>
            <span className="sm:hidden">{lang === "ko" ? "스튜디오" : "Studio"}</span>
          </a>
          <label className="sr-only" htmlFor="language-select">{languageLabel}</label>
          <select
            id="language-select"
            value={lang}
            onChange={(event) => onToggleLang(event.target.value as Lang)}
            className="header-control px-2 text-xs font-semibold"
            aria-label={languageLabel}
          >
            <option value="vi">VI</option>
            <option value="en">EN</option>
            <option value="ko">KO</option>
          </select>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark"
              ? lang === "ko" ? "라이트 모드로 전환" : lang === "vi" ? "Chuyển sang chế độ sáng" : "Switch to light mode"
              : lang === "ko" ? "다크 모드로 전환" : lang === "vi" ? "Chuyển sang chế độ tối" : "Switch to dark mode"}
            className="header-control inline-flex size-11 items-center justify-center"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>

          <a
            href={PROFILE.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="header-cv hidden items-center gap-1.5 sm:inline-flex"
          >
            <FileDown size={17} aria-hidden="true" />
            <span>{t(UI_COPY.nav.downloadCv, lang)}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            ref={menuButton}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen
              ? lang === "ko" ? "메뉴 닫기" : lang === "vi" ? "Đóng menu" : "Close menu"
              : lang === "ko" ? "메뉴 열기" : lang === "vi" ? "Mở menu" : "Open menu"}
            className="header-control inline-flex size-11 items-center justify-center lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div id="mobile-navigation" hidden={!mobileOpen}>
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-2" aria-label={lang === "ko" ? "모바일 메뉴" : lang === "vi" ? "Điều hướng di động" : "Mobile navigation"}>
            {navLinks.map((item) => (
              <a key={item.href} href={item.href} aria-current={activeSection === item.href ? "location" : undefined} onClick={() => setMobileOpen(false)} className="section-link">
                {item.label}
              </a>
            ))}
            <a
              href={PROFILE.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface-2)] px-3 py-2.5 text-sm font-medium text-[var(--text-primary)]"
            >
              <FileDown className="h-4 w-4 text-[var(--accent-signal)]" aria-hidden="true" />
              <span>{t(UI_COPY.nav.downloadCv, lang)}</span>
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
}
