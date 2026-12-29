import type { Lang } from "../data/portfolioData";

type ArtProps = { phase: number; lang?: Lang };
const labels = {
  vi: { title: "Phiếu công việc", id: "Mã", action: "Tạo JSON", sample: "Dữ liệu mẫu · Việt – Hàn" },
  en: { title: "Work record", id: "ID", action: "Export JSON", sample: "Sample data · VI – KO" },
  ko: { title: "업무 기록", id: "번호", action: "JSON 생성", sample: "예시 데이터 · 베트남어 – 한국어" },
} as const;
// A fictional sample record, not a real workplace project or automated
// translation. The bilingual values are typed inputs; JSON simply preserves
// their exact content as structured data.
const sampleRecord = { id: "R07", vi: "Báo cáo", ko: "보고서" } as const;
const surface = "var(--bg-surface)", ink = "var(--text-primary)", muted = "var(--text-secondary)", accent = "var(--accent-signal)";
const edge = "color-mix(in srgb,var(--accent-signal) 21%,var(--bg-surface))";
const frame = "color-mix(in srgb,var(--accent-signal) 20%,var(--bg-surface))";
const pale = "color-mix(in srgb,var(--accent-signal) 9%,var(--bg-surface))";
function ease(t: number, a: number, b: number) {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
}

/** Editorial, shallow isometric monitor + a tangible JSON sheet. One
 * export gesture, one result; deterministic 8-second frame-driven loop. */
export function TechIsometric({ phase, lang = "vi" }: ArtProps) {
  const c = labels[lang], t = phase / (2 * Math.PI), reset = 1 - ease(t, .94, 1);
  const gesture = ease(t, .10, .30) * reset, output = ease(t, .46, .68) * reset;
  const cursor = ease(t, .04, .10) * (1 - ease(t, .34, .43));
  const cx = 202 + 134 * gesture, cy = 166 + 65 * gesture;
  const line = (value: string, y: number, color = ink) => (
    <text x="17" y={y} fontSize="22" fontWeight="600" fill={color} fontFamily="ui-monospace, SFMono-Regular, Consolas, monospace">{value}</text>
  );
  return <g stroke="none">
    <rect width="760" height="448" fill="color-mix(in srgb,var(--accent-signal) 3%,var(--bg-surface))"/>
    {/* Matching matte desk, with a clear 15px edge. */}
    <path d="M26 343L658 330L735 367L104 380Z" fill={pale} stroke={edge} strokeWidth="1.5"/>
    <path d="M104 380L735 367V382L104 395Z" fill={frame} stroke={edge} strokeWidth="1.5"/>
    <path d="M26 343L104 380V395L26 358Z" fill={edge} stroke={edge} strokeWidth="1.5"/>
    <ellipse cx="278" cy="347" rx="124" ry="9" fill={accent} opacity=".055"/>
    <path d="M250 303H280V343H250Z" fill={frame} stroke={edge} strokeWidth="1.5"/>
    <rect x="209" y="341" width="113" height="10" rx="5" fill={frame} stroke={edge} strokeWidth="1.5"/>

    <g transform="translate(49 43) skewY(-1.1)">
      <rect x="6" y="7" width="430" height="268" rx="14" fill={accent} opacity=".065"/>
      <rect width="430" height="268" rx="14" fill={frame} stroke={edge} strokeWidth="2"/>
      <rect x="9" y="9" width="412" height="245" rx="7" fill={surface}/>
      <path d="M9 16Q9 9 16 9H414Q421 9 421 16V48H9Z" fill={pale}/>
      <text x="26" y="36" fontSize="25" fontWeight="750" fill={ink}>{c.title}</text>
      <path d="M370 22l-8 8 8 8m15-16 8 8-8 8m-8-17-3 18" fill="none" stroke={accent} strokeWidth="2"/>
      {[
        [c.id, sampleRecord.id],
        ["VI", sampleRecord.vi],
        ["KO", sampleRecord.ko],
      ].map(([label, value], i) => <g key={i}>
        <rect x="20" y={59 + i * 49} width="390" height="41" rx="5" fill={i === 0 ? surface : pale} stroke={edge} strokeWidth="1.4"/>
        <text x="34" y={87 + i * 49} fontSize="22" fontWeight="700" fill={muted}>{label}</text>
        <path d={`M104 ${68 + i * 49}v23`} stroke={edge} strokeWidth="1.4"/>
        <text x="120" y={87 + i * 49} fontSize="26" fontWeight="650" fill={ink}>{value}</text>
      </g>)}
      <rect x="218" y="209" width="192" height="37" rx="6" fill={pale} stroke={edge} strokeWidth="1.5"/>
      <rect x="218" y="209" width="192" height="37" rx="6" fill={frame} opacity={gesture}/>
      <text x="232" y="235" fontSize="22" fontWeight="700" fill={ink}>{c.action}</text>
      <path d="M383 227h14m-6-6 6 6-6 6" fill="none" stroke={accent} strokeWidth="2"/>
      <rect x="196" y="260" width="36" height="3" rx="1.5" fill={edge}/>
      <g opacity={cursor} transform={`translate(${cx} ${cy})`}>
        <path d="M0 0V25L8 17 14 29 19 26 13 15H23Z" fill={accent} stroke={surface} strokeWidth="2"/>
      </g>
    </g>

    {/* Real paper-like exported record. The source data is never altered. */}
    <g transform={`translate(${471 + 7 * (1 - output)} 96) rotate(1.5 118 118)`}>
      <rect x="5" y="6" width="234" height="242" rx="9" fill={accent} opacity=".065"/>
      <rect width="234" height="242" rx="9" fill={surface} stroke={edge} strokeWidth="2"/>
      <rect x="17" y="19" width="8" height="24" rx="3" fill={accent}/>
      <text x="34" y="40" fontSize="27" fontWeight="750" fill={ink}>JSON</text>
      <path d="M17 58H217" stroke={edge} strokeWidth="1.5"/>
      <g opacity={1 - output} fill={pale}>
        <rect x="17" y="76" width="200" height="22" rx="5"/>
        <rect x="17" y="111" width="168" height="22" rx="5"/>
        <rect x="17" y="146" width="191" height="22" rx="5"/>
      </g>
      <g opacity={output}>
        {line("{", 88, accent)}
        {line(` "id": "${sampleRecord.id}",`, 119)}
        {line(` "vi": "${sampleRecord.vi}",`, 150)}
        {line(` "ko": "${sampleRecord.ko}"`, 181)}
        {line("}", 212, accent)}
        <path d="M198 207l5 5 10-11" stroke="#6f9990" strokeWidth="2.5" fill="none" opacity={output}/>
      </g>
    </g>
    <g transform="translate(113 350) skewX(24) rotate(-1)">
      <rect width="130" height="26" rx="4" fill={surface} stroke={edge} strokeWidth="1.5"/>
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={6 + (i % 8) * 15} y={5 + Math.floor(i / 8) * 10} width="12" height="7" rx="1.5" fill={edge}/>)}
    </g>
    <text x="380" y="420" textAnchor="middle" fontSize="22" fill={muted} fontWeight="500">{c.sample}</text>
  </g>;
}
