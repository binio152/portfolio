import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Lang } from "./data/portfolioData";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { JourneySection } from "./components/JourneySection";
import { SkillsSection } from "./components/SkillsSection";
import { CertificatesSection } from "./components/CertificatesSection";
import { Footer } from "./components/Footer";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type Theme = "dark" | "light";

export function App() {
  const [certificatesPinned, setCertificatesPinned] = useState(false);
  const [lang, setLang] = useState<Lang>(() => {
    const saved = window.localStorage.getItem("portfolio-lang");
    return saved === "en" || saved === "ko" ? saved : "vi";
  });
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = window.localStorage.getItem("portfolio-theme");
    return saved === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    window.localStorage.setItem("portfolio-lang", lang);
    // Recompute ScrollTrigger positions after language text length or fonts settle
    const id = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(id);
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#101119" : "#f7f7fa");
    window.localStorage.setItem("portfolio-theme", theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => {
      if (active) ScrollTrigger.refresh();
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-300">
      <Header
        lang={lang}
        theme={theme}
        onToggleLang={setLang}
        onToggleTheme={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
      />
      <main id="main-content">
        <Hero lang={lang} theme={theme} />
        <JourneySection lang={lang} theme={theme} />
        <SkillsSection lang={lang} />
        <CertificatesSection lang={lang} onPinChange={setCertificatesPinned} />
      </main>
      <Footer lang={lang} certificatesPinned={certificatesPinned} />
    </div>
  );
}

export default App;
