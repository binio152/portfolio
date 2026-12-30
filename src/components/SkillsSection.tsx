import { useId, useState } from "react";
import { ArrowDown } from "lucide-react";
import { Lang, SKILL_GROUPS, UI_COPY, t } from "../data/portfolioData";
import "./skills-editorial.css";

export function SkillsSection({ lang }: { lang: Lang }) {
  const id = useId();
  const [selected, setSelected] = useState<string | null>(SKILL_GROUPS[0].id);

  return (
    <section id="skills" className="screen-section skills-editorial">
      <div className="page-shell showcase-shell skills-editorial-shell">
        <header className="skills-editorial-heading">
          <div>
            <h2 className="section-title">{t(UI_COPY.skills.sectionTitle, lang)}</h2>
            <p className="gallery-intro">{t(UI_COPY.skills.sectionDesc, lang)}</p>
          </div>
          <span className="skills-editorial-count" aria-hidden="true">01 — 04</span>
        </header>
        <div className="skills-editorial-list">
          {SKILL_GROUPS.map((group, index) => {
            const open = selected === group.id;
            const buttonId = id + "-header-" + group.id;
            const panelId = id + "-panel-" + group.id;
            return (
              <article key={group.id} className="skills-editorial-row" data-open={open}>
                <h3>
                  <button id={buttonId} type="button" aria-expanded={open} aria-controls={panelId}
                    onClick={() => setSelected(open ? null : group.id)}>
                    <span className="skills-editorial-index" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="skills-editorial-title">{t(group.title, lang)}</span>
                    <span className="skills-editorial-arrow"><ArrowDown aria-hidden="true" size={20}/></span>
                  </button>
                </h3>
                <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!open}
                  className="skills-editorial-detail">
                  <div className="skills-editorial-copy">
                    <h4>{t(group.subtitle, lang)}</h4>
                    <p>{t(group.description, lang)}</p>
                  </div>
                  <ul className="skills-editorial-tags">
                    {group.items.map((item, i) => (
                      <li key={item}>{group.itemLabels?.[i] ? t(group.itemLabels[i], lang) : item}</li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
