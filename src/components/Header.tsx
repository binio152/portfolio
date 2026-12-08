import { useState } from "react";
import { Menu, X, FileDown, Moon, Sun } from "lucide-react";
import { Lang, PROFILE, UI_COPY, t } from "../data/portfolioData";

interface HeaderProps {
  lang: Lang;
  theme: "dark" | "light";
  onToggleLang: (next: Lang) => void;
  onToggleTheme: () => void;
}

export function Header({ lang, theme, onToggleLang, onToggleTheme }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "#journey", label: t(UI_COPY.nav.journey, lang) },
    { href: "#skills", label: t(UI_COPY.nav.skills, lang) },
    { href: "#certificates", label: t(UI_COPY.nav.certificates, lang) },
    { href: "#contact", label: t(UI_COPY.nav.contact, lang) },
  ];

  const languageLabel = lang === "ko" ? "언어 선택" : lang === "vi" ? "Chọn ngôn ngữ" : "Select language";

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-subtle)]/80 bg-[var(--bg-canvas)]/85 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-[var(--accent-signal)] focus:px-3 focus:py-1.5 focus:text-sm focus:font-medium focus:text-[var(--bg-canvas)]"
      >
        {lang === "ko" ? "본문으로 이동" : lang === "vi" ? "Chuyển đến nội dung chính" : "Skip to main content"}
      </a>

      <div className="mx-auto flex h-16 w-full max-w-none items-center justify-between px-4 sm:px-6 lg:px-16 xl:px-24">
        <a href="#top" className="flex items-center gap-3 rounded-md text-[var(--text-primary)] transition-colors hover:text-[var(--accent-signal)]">
          <span translate="no" className="font-mono-tech flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-medium tracking-tight text-[var(--accent-signal)]">
            {PROFILE.brandMark}
          </span>
          <span className="font-display max-w-[140px] truncate text-sm font-semibold tracking-tight sm:max-w-none sm:text-base">
            {PROFILE.brandName}
          </span>
        </a>

        <nav aria-label={lang === "ko" ? "주요 메뉴" : lang === "vi" ? "Điều hướng chính" : "Primary navigation"} className="hidden items-center gap-7 md:flex">
          {navLinks.map((item) => (
            <a key={item.href} href={item.href} className="text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <label className="sr-only" htmlFor="language-select">{languageLabel}</label>
          <select
            id="language-select"
            value={lang}
            onChange={(event) => onToggleLang(event.target.value as Lang)}
            className="h-9 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs font-semibold text-[var(--text-primary)] outline-none transition-colors hover:border-[var(--accent-signal)]"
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-signal)]"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>

          <a
            href={PROFILE.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-signal)] sm:inline-flex"
          >
            <FileDown className="h-3.5 w-3.5 text-[var(--accent-signal)]" aria-hidden="true" />
            <span>{t(UI_COPY.nav.downloadCv, lang)}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen
              ? lang === "ko" ? "메뉴 닫기" : lang === "vi" ? "Đóng menu" : "Close menu"
              : lang === "ko" ? "메뉴 열기" : lang === "vi" ? "Mở menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2" aria-label={lang === "ko" ? "모바일 메뉴" : "Mobile navigation"}>
            {navLinks.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className="rounded-md px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]">
                {item.label}
              </a>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <select
                value={lang}
                onChange={(event) => onToggleLang(event.target.value as Lang)}
                className="h-10 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm font-semibold text-[var(--text-primary)]"
                aria-label={languageLabel}
              >
                <option value="vi">VI</option>
                <option value="en">EN</option>
                <option value="ko">한국어</option>
              </select>
              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-medium text-[var(--text-primary)]"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span>{theme === "dark"
                  ? lang === "ko" ? "라이트" : lang === "vi" ? "Sáng" : "Light"
                  : lang === "ko" ? "다크" : lang === "vi" ? "Tối" : "Dark"}</span>
              </button>
            </div>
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
      )}
    </header>
  );
}
