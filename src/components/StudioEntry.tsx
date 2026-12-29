import { Box } from "lucide-react";
import type { Lang } from "../data/portfolioData";

/** Conventional-portfolio entry in the header. A normal
 * same-tab anchor keeps the studio/WebGL bundle unloaded until requested. */
export function StudioEntry({ lang }: { lang: Lang }) {
  const label = lang === "ko" ? "3D 포트폴리오 둘러보기" : lang === "vi" ? "Khám phá Portfolio 3D" : "Explore 3D Portfolio";
  return (
    <a href="/test" className="studio-entry header-studio" aria-label={label}>
      <Box size={16} aria-hidden="true" />
      <span>{lang === "ko" ? "3D 포트폴리오" : "Portfolio 3D"}</span>
    </a>
  );
}
