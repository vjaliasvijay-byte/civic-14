// Pure inline-SVG charts & scatter map for Insights (zero external chart/map libraries).

const CAT_FILL = {
  POTHOLE: '#0F766E',
  GARBAGE: '#B45309',
  STREETLIGHT: '#14213D',
};

// 14-day trend line chart (inline SVG)
export function TrendLineChart({ data = [], emptyText = 'No data' }) {
  if (!data.length) return <p className="text-sm text-ink/50">{emptyText}</p>;
  const W = 560;
  const H = 160;
  const PAD = { t: 16, r: 16, b: 28, l: 28 };
  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;
  const maxY = Math.max(1, ...data.map((d) => d.total));
  const xAt = (i) => PAD.l + (data.length > 1 ? (i / (data.length - 1)) * innerW : innerW / 2);
  const yAt = (v) => PAD.t + innerH - (v / maxY) * innerH;
  const poly = data.map((d, i) => `${xAt(i).toFixed(1)},${yAt(d.total).toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="14-day complaint trend">
      <line x1={PAD.l} y1={PAD.t + innerH} x2={W - PAD.r} y2={PAD.t + innerH} stroke="#14213D" strokeOpacity="0.15" />
      <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={PAD.t + innerH} stroke="#14213D" strokeOpacity="0.15" />
      <text x={PAD.l - 6} y={PAD.t + 6} textAnchor="end" fontSize="10" fill="#14213D" fillOpacity="0.6">{maxY}</text>
      <text x={PAD.l - 6} y={PAD.t + innerH} textAnchor="end" fontSize="10" fill="#14213D" fillOpacity="0.6">0</text>
      <polyline fill="none" stroke="#0F766E" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" points={poly} />
      {data.map((d, i) => (
        <g key={d.date}>
          <circle cx={xAt(i)} cy={yAt(d.total)} r="3.5" fill="#0F766E" stroke="#FFFFFF" strokeWidth="1.5">
            <title>{`${d.date}: ${d.total} (${d.open} open, ${d.resolved} resolved)`}</title>
          </circle>
          {(i === 0 || i === 6 || i === data.length - 1) && (
            <text x={xAt(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="#14213D" fillOpacity="0.6">
              {d.date.slice(5)}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

// Generic horizontal bar chart (inline SVG)
export function HorizontalBarChart({ rows = [], color = '#0F766E', warnColor = '#C0392B', emptyText = 'No data' }) {
  if (!rows.length) return <p className="text-sm text-ink/50">{emptyText}</p>;
  const W = 440;
  const ROW_H = 28;
  const H = rows.length * ROW_H + 8;
  const LABEL_W = 100;
  const BAR_MAX = W - LABEL_W - 56;
  const maxVal = Math.max(1, ...rows.map((r) => r.value));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Bar chart">
      {rows.map((r, i) => {
        const y = i * ROW_H + 6;
        const w = (r.value / maxVal) * BAR_MAX;
        const w2 = r.secondary ? (r.secondary / maxVal) * BAR_MAX : 0;
        return (
          <g key={r.label}>
            <text x={LABEL_W - 8} y={y + 15} textAnchor="end" fontSize="11" fontWeight="600" fill="#14213D">
              {r.label}
            </text>
            <rect x={LABEL_W} y={y + 3} width={BAR_MAX} height="16" rx="8" fill="#14213D" fillOpacity="0.06" />
            {w > 0 && <rect x={LABEL_W} y={y + 3} width={Math.max(4, w)} height="16" rx="8" fill={color} />}
            {w2 > 0 && <rect x={LABEL_W} y={y + 3} width={Math.max(4, w2)} height="16" rx="8" fill={warnColor} fillOpacity="0.85" />}
            <text x={LABEL_W + BAR_MAX + 8} y={y + 15} fontSize="11" fontWeight="700" fill="#14213D">
              {r.valueLabel ?? r.value}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// Category x Area stacked bar chart (inline SVG)
export function StackedAreaCategoryChart({ rows = [], emptyText = 'No data' }) {
  if (!rows.length) return <p className="text-sm text-ink/50">{emptyText}</p>;
  const W = 520;
  const ROW_H = 30;
  const H = rows.length * ROW_H + 10;
  const LABEL_W = 135;
  const BAR_MAX = W - LABEL_W - 44;
  const maxVal = Math.max(1, ...rows.map((r) => r.total));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Category by area chart">
      {rows.map((r, i) => {
        const y = i * ROW_H + 6;
        let x = LABEL_W;
        const cats = ['POTHOLE', 'GARBAGE', 'STREETLIGHT'];
        return (
          <g key={r.area}>
            <text x={LABEL_W - 8} y={y + 15} textAnchor="end" fontSize="11" fontWeight="600" fill="#14213D">
              {String(r.area).slice(0, 18)}
            </text>
            <rect x={LABEL_W} y={y + 3} width={BAR_MAX} height="16" rx="6" fill="#14213D" fillOpacity="0.06" />
            {cats.map((c) => {
              const count = r[c] || 0;
              if (!count) return null;
              const segW = (count / maxVal) * BAR_MAX;
              const rect = (
                <rect key={c} x={x} y={y + 3} width={segW} height="16" fill={CAT_FILL[c]}>
                  <title>{`${r.area} — ${c}: ${count}`}</title>
                </rect>
              );
              x += segW;
              return rect;
            })}
            <text x={LABEL_W + BAR_MAX + 8} y={y + 15} fontSize="11" fontWeight="700" fill="#14213D">
              {r.total}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// Pure inline-SVG scatter map: colour by category, red ring if overdue.
export function ScatterMap({ points = [], emptyText = 'No coordinate points' }) {
  if (!points.length) return <p className="text-sm text-ink/50">{emptyText}</p>;
  const W = 560;
  const H = 240;
  const PAD = 24;
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  let minLat = Math.min(...lats);
  let maxLat = Math.max(...lats);
  let minLng = Math.min(...lngs);
  let maxLng = Math.max(...lngs);
  if (maxLat - minLat < 0.02) { minLat -= 0.01; maxLat += 0.01; }
  if (maxLng - minLng < 0.02) { minLng -= 0.01; maxLng += 0.01; }

  const xOf = (lng) => PAD + ((lng - minLng) / (maxLng - minLng)) * (W - PAD * 2);
  const yOf = (lat) => PAD + (1 - (lat - minLat) / (maxLat - minLat)) * (H - PAD * 2);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto rounded-2xl bg-cream border border-ink/10" role="img" aria-label="Complaint scatter map">
      {[0.25, 0.5, 0.75].map((f) => (
        <g key={f}>
          <line x1={PAD} y1={PAD + f * (H - PAD * 2)} x2={W - PAD} y2={PAD + f * (H - PAD * 2)} stroke="#14213D" strokeOpacity="0.08" />
          <line x1={PAD + f * (W - PAD * 2)} y1={PAD} x2={PAD + f * (W - PAD * 2)} y2={H - PAD} stroke="#14213D" strokeOpacity="0.08" />
        </g>
      ))}
      <text x={PAD} y={14} fontSize="9" fill="#14213D" fillOpacity="0.55">{`lat ${maxLat.toFixed(3)}`}</text>
      <text x={PAD} y={H - 6} fontSize="9" fill="#14213D" fillOpacity="0.55">{`lat ${minLat.toFixed(3)} · lng ${minLng.toFixed(3)}..${maxLng.toFixed(3)}`}</text>
      {points.map((p, idx) => (
        <circle
          key={`${p.lat}-${p.lng}-${idx}`}
          cx={xOf(p.lng)}
          cy={yOf(p.lat)}
          r={p.overdue ? 6.5 : 5}
          fill={CAT_FILL[p.category] || '#0F766E'}
          fillOpacity="0.88"
          stroke={p.overdue ? '#C0392B' : '#FFFFFF'}
          strokeWidth={p.overdue ? 2.5 : 1.2}
        >
          <title>{`${p.category} · ${p.status}${p.overdue ? ' (OVERDUE)' : ''} · ${p.city} (${p.lat.toFixed(3)}, ${p.lng.toFixed(3)})`}</title>
        </circle>
      ))}
    </svg>
  );
}
