// Grafik SVG ringan untuk dashboard admin. Server component, tanpa JavaScript di browser.

export type Point = { label: string; a: number; b?: number };


function niceMax(value: number) {
  if (value <= 4) return 4;
  const pow = 10 ** Math.floor(Math.log10(value));
  const n = value / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}

// Dua deret: a = tampilan (area emas), b = pengunjung unik (garis tinta).
// Dirender dua kali: lebar untuk layar >= 640px dan ringkas untuk HP, supaya angka sumbu tetap terbaca di layar kecil.
function Plot({ data, aLabel, title, W, H, font, every, id }: { data: Point[]; aLabel: string; title: string; W: number; H: number; font: number; every: number; id: string }) {
  const pad = { top: 12, right: 8, bottom: font + 16, left: font * 2.6 };
  const max = niceMax(Math.max(1, ...data.map((p) => Math.max(p.a, p.b ?? 0))));
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;
  const x = (i: number) => pad.left + (data.length <= 1 ? 0 : (i / (data.length - 1)) * innerW);
  const y = (v: number) => pad.top + innerH - (v / max) * innerH;
  const line = (key: "a" | "b") => data.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p[key] ?? 0).toFixed(1)}`).join(" ");
  const area = `${line("a")} L${x(data.length - 1).toFixed(1)} ${y(0)} L${x(0).toFixed(1)} ${y(0)} Z`;
  const ticks = [0, 0.5, 1].map((t) => Math.round(max * t));
  const total = data.reduce((sum, p) => sum + p.a, 0);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}. Total ${aLabel.toLowerCase()}: ${total}.`} className="h-auto w-full">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--j-gold)" stopOpacity=".38" />
          <stop offset="100%" stopColor="var(--j-gold)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((tick) => (
        <g key={tick}>
          <line x1={pad.left} x2={W - pad.right} y1={y(tick)} y2={y(tick)} stroke="var(--a-line)" strokeDasharray={tick ? "3 4" : undefined} />
          <text x={pad.left - 8} y={y(tick) + font * 0.35} textAnchor="end" fontSize={font} fill="#64748b">{tick}</text>
        </g>
      ))}
      <path d={area} fill={`url(#${id})`} />
      <path d={line("a")} fill="none" stroke="var(--j-gold-deep)" strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round" />
      {data.some((p) => p.b !== undefined) && <path d={line("b")} fill="none" stroke="var(--j-ink)" strokeWidth="1.75" strokeDasharray="5 4" strokeLinejoin="round" />}
      {data.map((p, i) => i % every === 0 && <text key={p.label} x={Math.min(Math.max(x(i), pad.left + font * 1.5), W - pad.right - font * 1.5)} y={H - 6} textAnchor="middle" fontSize={font} fill="#64748b">{p.label}</text>)}
    </svg>
  );
}

export function AreaChart({ data, aLabel, bLabel, title }: { data: Point[]; aLabel: string; bLabel?: string; title: string }) {
  const id = `area-${title.replace(/[^a-z0-9]/gi, "").slice(0, 12)}`;
  return (
    <figure>
      <div className="hidden sm:block"><Plot data={data} aLabel={aLabel} title={title} W={640} H={220} font={12} every={Math.max(1, Math.ceil(data.length / 6))} id={`${id}-d`} /></div>
      <div className="sm:hidden"><Plot data={data} aLabel={aLabel} title={title} W={340} H={230} font={13} every={Math.max(1, Math.ceil(data.length / 3))} id={`${id}-m`} /></div>
      <figcaption className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
        <span className="inline-flex items-center gap-2"><span className="h-0.5 w-5 rounded bg-gold-deep" />{aLabel}</span>
        {bLabel && <span className="inline-flex items-center gap-2"><span className="h-0 w-5 border-t-2 border-dashed border-ink" />{bLabel}</span>}
      </figcaption>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead><tr><th>Tanggal</th><th>{aLabel}</th>{bLabel && <th>{bLabel}</th>}</tr></thead>
        <tbody>{data.map((p) => <tr key={p.label}><td>{p.label}</td><td>{p.a}</td>{bLabel && <td>{p.b}</td>}</tr>)}</tbody>
      </table>
    </figure>
  );
}

export type Segment = { label: string; value: number; color: string };

export function Donut({ segments, center, caption }: { segments: Segment[]; center: string; caption: string }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const R = 52;
  const C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 140 140" className="h-36 w-36 shrink-0 -rotate-90" role="img" aria-label={`${caption}: ${segments.map((s) => `${s.label} ${s.value}`).join(", ")}`}>
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--a-line)" strokeWidth="16" />
        {total > 0 && segments.map((s) => {
          const length = (s.value / total) * C;
          const el = <circle key={s.label} cx="70" cy="70" r={R} fill="none" stroke={s.color} strokeWidth="16" strokeDasharray={`${length} ${C - length}`} strokeDashoffset={-offset} />;
          offset += length;
          return el;
        })}
        <text x="70" y="70" transform="rotate(90 70 70)" textAnchor="middle" dominantBaseline="central" fontSize="26" fontWeight="700" fill="var(--j-ink)">{center}</text>
      </svg>
      <ul className="min-w-0 flex-1 space-y-2 text-sm">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: s.color }} />{s.label}</span>
            <span className="font-semibold tabular-nums">{s.value}{total > 0 && <span className="ml-1 font-normal text-slate-500">({Math.round((s.value / total) * 100)}%)</span>}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BarList({ items, empty = "Belum ada data." }: { items: { label: string; value: number }[]; empty?: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  if (!items.length) return <p className="py-6 text-center text-sm text-slate-500">{empty}</p>;
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.label}>
          <div className="flex items-baseline justify-between gap-3 text-sm"><span className="truncate">{item.label}</span><span className="font-semibold tabular-nums">{item.value}</span></div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-pearl-2"><div className="h-full rounded-full bg-gradient-to-r from-gold-deep to-gold" style={{ width: `${Math.max(3, (item.value / max) * 100)}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

export function Progress({ value, total, label }: { value: number; total: number; label: string }) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm"><span>{label}</span><span className="font-semibold tabular-nums">{value} / {total} ({pct}%)</span></div>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-pearl-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-full rounded-full bg-gradient-to-r from-gold-deep to-gold transition-[width]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
