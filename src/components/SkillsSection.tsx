import { useEffect, useState } from "react";
import { ChartColumn, Workflow, PanelsTopLeft, Languages, Plus, Minus } from "lucide-react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Lang, SKILL_GROUPS, UI_COPY, t } from "../data/portfolioData";
import "./skills-panels.css";

const icons = { sheets: ChartColumn, automation: Workflow, creative: PanelsTopLeft, engineering: Languages };

export function SkillsSection({ lang }: { lang: Lang }) {
  const [selected, setSelected] = useState<string | null>(SKILL_GROUPS[0].id);

  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [selected, lang]);

  return (
    <section id="skills" className="screen-section skills-panels" aria-labelledby="skills-title">
      <div className="page-shell skills-panels-shell">
        <header className="skills-panels-intro">
          <h2 id="skills-title" className="section-title">{lang === "vi" ? "Kỹ năng & Chuyên môn" : t(UI_COPY.skills.sectionTitle, lang)}</h2>
          <p className="gallery-intro">{lang === "vi" ? "Tập trung vào sự cẩn thận và chính xác trong thống kê dữ liệu, soạn thảo hành chính, tự động hóa công việc lặp lại và xử lý tài liệu cơ bản." : t(UI_COPY.skills.sectionDesc, lang)}</p>
        </header>
        <div className="skills-panels-list">
          {SKILL_GROUPS.map(group => {
            const Icon = icons[group.id];
            const open = selected === group.id;
            const buttonId = `skill-panel-button-${group.id}`;
            const panelId = `skill-panel-content-${group.id}`;
            return (
              <article key={group.id} className="skills-panel" data-open={open || undefined}>
                <h3>
                  <button id={buttonId} className="skills-panel-button" type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setSelected(current => current === group.id ? null : group.id)}>
                    <span className="skills-panel-icon" aria-hidden="true"><Icon size={22}/></span>
                    <span className="skills-panel-heading">
                      <span className="skills-panel-title">{t(group.title, lang)}</span>
                      <span className="skills-panel-summary">{t(group.subtitle, lang)}</span>
                    </span>
                    <span className="skills-panel-toggle" aria-hidden="true">
                      {open ? <Minus size={19}/> : <Plus size={19}/>}
                    </span>
                  </button>
                </h3>
                <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!open} className="skills-panel-content">
                  <p>{t(group.description, lang)}</p>
                  <ul>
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

