import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Lang, SKILL_GROUPS, UI_COPY, t } from "../data/portfolioData";
import "./skills-flat.css";

export function SkillsSection({ lang }: { lang: Lang }) {
  const [selected, setSelected] = useState<string | null>(SKILL_GROUPS[0].id);
  useEffect(() => {
    // The accordion changes the position of the certificate scroll section.
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 280);
    return () => window.clearTimeout(timer);
  }, [selected, lang]);

  return (
    <section id="skills" className="skills-flat screen-section" aria-labelledby="skills-flat-title">
      <div className="page-shell showcase-shell skills-flat-shell">
        <header className="skills-flat-intro">
          <h2 id="skills-flat-title" className="section-title">{t(UI_COPY.skills.sectionTitle, lang)}</h2>
          <p className="gallery-intro">{t(UI_COPY.skills.sectionDesc, lang)}</p>
        </header>
        <div className="skills-flat-list">
          {SKILL_GROUPS.map((group, i) => {
            const open = selected === group.id;
            const buttonId = `skills-flat-button-${group.id}`;
            const panelId = `skills-flat-panel-${group.id}`;
            return (
              <article key={group.id} className="skills-flat-item" data-open={open}>
                <h3>
                  <button id={buttonId} type="button" className="skills-flat-toggle"
                    aria-expanded={open} aria-controls={panelId}
                    onClick={() => setSelected(open ? null : group.id)}>
                    <span className="skills-flat-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    <span className="skills-flat-title">{t(group.title, lang)}</span>
                    <span className="skills-flat-indicator" aria-hidden="true">
                      {open ? <Minus size={19} /> : <Plus size={19} />}
                    </span>
                  </button>
                </h3>
                <div id={panelId} role="region" aria-labelledby={buttonId} aria-hidden={!open}
                  inert={!open} className="skills-flat-panel">
                  <div className="skills-flat-clip">
                    <div className="skills-flat-content">
                      <strong>{t(group.subtitle, lang)}</strong>
                      <p>{t(group.description, lang)}</p>
                      <ul>
                        {group.items.map((item, index) => (
                          <li key={item}>{group.itemLabels?.[index] ? t(group.itemLabels[index], lang) : item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
