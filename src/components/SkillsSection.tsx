import { SkillWindow } from "./SkillWindow";
import { useEffect, useState } from "react";
import { ChartColumn, Workflow, PanelsTopLeft, Languages, ChevronDown } from "lucide-react";
import { Lang, SKILL_GROUPS, UI_COPY, t } from "../data/portfolioData";

const icons = { sheets: ChartColumn, automation: Workflow, creative: PanelsTopLeft, engineering: Languages };

export function SkillsSection({ lang }: { lang: Lang }) {
  const [selected, setSelected] = useState(SKILL_GROUPS[0].id);
  const [wide,setWide] = useState(()=>matchMedia("(min-width: 64rem)").matches);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    const desktop = matchMedia("(min-width: 64rem)");
    const expand = () => {setWide(desktop.matches); setCollapsed(false);};
    desktop.addEventListener("change", expand);
    return () => desktop.removeEventListener("change", expand);
  }, []);
  const active = SKILL_GROUPS.find(group => group.id === selected)!;

  return (
    <section id="skills" className="screen-section">
      <div className="page-shell showcase-shell media-split grid grid-cols-1 items-center">
        <div className="min-w-0">
          <h2 className="section-title">{t(UI_COPY.skills.sectionTitle, lang)}</h2>
          <p className="gallery-intro">{t(UI_COPY.skills.sectionDesc, lang)}</p>
          <div className="skill-list">
            {SKILL_GROUPS.map(group => {
              const Icon = icons[group.id];
              const open = !collapsed && selected === group.id;
              return (
                <div key={group.id} className="skill-row">
                  <h3>
                    <button type="button" aria-expanded={open}
                      aria-controls={group.id} onClick={() => {
                        setCollapsed(open && !matchMedia("(min-width: 64rem)").matches);
                        setSelected(group.id);
                      }}>
                      <Icon aria-hidden="true" size={22} />
                      {t(group.title, lang)}
                      <ChevronDown aria-hidden="true" size={18} />
                    </button>
                  </h3>
                  <div id={group.id} hidden={!open} className="skill-info">
                    {!wide && open && <SkillWindow group={group} lang={lang}/>}
                    <strong>{t(group.subtitle,lang)}</strong>
                    <p>{t(group.description, lang)}</p>
                    <ul>
                      {group.items.map((item, i) => (
                        <li key={item}>{group.itemLabels?.[i] ? t(group.itemLabels[i], lang) : item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {wide && <SkillWindow group={active} lang={lang}/>}
      </div>
    </section>
  );
}
