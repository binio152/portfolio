import { StrictMode, useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUp, ArrowUpRight, Moon, Sun, Compass } from "lucide-react";
import { StoryCanvas } from "./StoryCanvas";
import type { Theme } from "./StoryScene";
import "./demo.css";

gsap.registerPlugin(ScrollTrigger);

const chapters = [
  {
    label: "Seoul",
    date: "2021 – 2026",
    place: "Seoul, Hàn Quốc",
    heading: "Những mạch",
    accent: "điện đầu tiên",
    text: "Ở Đại học Kwangwoon, mình học Kỹ thuật Máy tính. Từ sơ đồ mạch đến những dòng code, mình muốn hiểu từng phần kết nối với nhau như thế nào.",
  },
  {
    label: "Dữ liệu",
    date: "03.2025 – 03.2026",
    place: "Seoul, Hàn Quốc",
    heading: "Kết nối",
    accent: "dữ liệu",
    text: "Từ những dự án Full-stack, mình bắt đầu nhìn bảng biểu theo một cách khác. Mỗi con số trên màn hình đều có một hành trình từ cơ sở dữ liệu qua API.",
  },
  {
    label: "TP. Hồ Chí Minh",
    date: "08.2026 – 11.2026",
    place: "TP. Hồ Chí Minh",
    heading: "Một báo cáo",
    accent: "rõ ràng",
    text: "Từ công việc hành chính tại CIIC, mình chú trọng cách trình bày số liệu và tài liệu. Mình dùng AI để hỗ trợ phân loại biểu mẫu và tóm tắt nội dung.",
  },
];

function Demo() {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return localStorage.getItem("portfolio-theme") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  const [chapter, setChapter] = useState(0);
  const stage = useRef<HTMLElement>(null);
  const scroll = useRef<ScrollTrigger | null>(null);
  const update = useRef<((progress: number) => void) | null>(null);
  const subscribe = useCallback((fn: (progress: number) => void) => {
    update.current = fn;
    fn(scroll.current?.progress ?? 0);
    return () => {
      update.current = null;
    };
  }, []);
  useEffect(() => {
    function sync(st: ScrollTrigger) {
      update.current?.(st.progress);
      setChapter(Math.round(st.progress * 2));
    }
    const st = ScrollTrigger.create({
      trigger: stage.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: sync,
      onRefresh: sync,
    });
    scroll.current = st;
    sync(st);
    return () => {
      st.kill();
      scroll.current = null;
    };
  }, []);
  function go(index: number) {
    const st = scroll.current;
    if (!st) return;
    window.scrollTo({
      top: st.start + ((st.end - st.start) * index) / 2,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }
  const c = chapters[chapter];
  return (
    <main ref={stage} className="journey" data-theme={theme}>
      <div className="frame">
        <header>
          <strong>
            <Compass size={24} /> Trần Xuân Bình
          </strong>
          <span className="studio-name" lang="en">
            Time Capsule Studio
          </span>
          <div className="tools">
            <button
              className="mode"
              type="button"
              aria-label={theme === "dark" ? "Bật nền sáng" : "Bật nền tối"}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <a href="/">
              Portfolio <ArrowUpRight size={17} />
            </a>
          </div>
        </header>
        <div className="spread">
          <section aria-live="polite" aria-atomic="true">
            <div className="kicker" lang="en">
              From curiosity to clarity
            </div>
            <h1>
              {c.heading}
              <br />
              <em>{c.accent}</em>
            </h1>
            <div className="stamp">
              {c.date}
              <span /> {c.place}
            </div>
            <p>{c.text}</p>
          </section>
          <StoryCanvas theme={theme} chapter={chapter} subscribe={subscribe} />
        </div>
        <footer>
          <nav aria-label="Chương">
            {chapters.map(({ label }, index) => (
              <button
                key={label}
                type="button"
                aria-current={index === chapter ? "step" : undefined}
                onClick={() => go(index)}
              >
                <b>0{index + 1}</b> {label}
              </button>
            ))}
          </nav>
          <button
            className="next"
            type="button"
            onClick={() => go((chapter + 1) % 3)}
            aria-label={chapter === 2 ? "Về đầu" : "Chương tiếp theo"}
          >
            <span>{chapter === 2 ? "Về đầu" : "Kéo để xoay · Cuộn để khám phá"}</span>
            {chapter === 2 ? <ArrowUp size={18} /> : <ArrowDown size={18} />}
          </button>
        </footer>
      </div>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);
