import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

// Recharts draws the bars growing in; skip that for people who ask for less motion
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function ChartTooltip({ active, payload, valueLabel, unit }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm shadow-[0_10px_24px_-12px_rgba(20,33,61,0.35)]">
      <p className="font-semibold">{row.label}</p>
      <p className="mt-0.5 text-ink-soft">{valueLabel}: <b className="font-mono text-ink">{payload[0].value}{unit}</b></p>
      {row.note && <p className="mt-0.5 text-xs text-muted">{row.note}</p>}
    </div>
  );
}

// Horizontal bars, biggest first, one colour (one measure per chart).
// rows: [{ label, value, note? }]
export default function RankedBars({ rows, color, valueLabel, unit = '', max, labelWidth = 136 }) {
  const sorted = [...rows].sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
  const height = sorted.length * 42 + 16;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={sorted} layout="vertical" margin={{ top: 4, right: 56, bottom: 4, left: 0 }} barCategoryGap={12}>
        <CartesianGrid horizontal={false} stroke="#ebe8e1" />
        <XAxis type="number" hide domain={[0, max ?? 'dataMax']} />
        <YAxis type="category" dataKey="label" width={labelWidth} tickLine={false} axisLine={false}
          tick={{ fill: '#4b5466', fontSize: 13 }} />
        <Tooltip cursor={{ fill: 'rgba(20,33,61,0.05)' }} content={(props) => <ChartTooltip {...props} valueLabel={valueLabel} unit={unit} />} />
        <Bar dataKey="value" fill={color} radius={[0, 4, 4, 0]} barSize={18} isAnimationActive={!reduceMotion} animationDuration={700}>
          <LabelList dataKey="value" position="right" formatter={(v) => `${v}${unit}`}
            style={{ fill: '#14213d', fontSize: 13, fontWeight: 600, fontFamily: 'Spline Sans Mono, monospace' }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
