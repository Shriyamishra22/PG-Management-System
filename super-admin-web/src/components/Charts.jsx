export function DonutStatusChart({ segments = [], centerLabel = 'Total', centerValue = 0, footerValue, footerLabel }) {
  const total = segments.reduce((sum, s) => sum + Number(s.value || 0), 0);
  const size = 152;
  const strokeWidth = 20;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;

  return (
    <div className="flex flex-col justify-between gap-5">
      <div className="flex flex-wrap items-center justify-center gap-6 sm:justify-between">
        <div className="relative flex shrink-0 items-center justify-center">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="rgba(192, 132, 151, 0.18)"
              strokeWidth={strokeWidth}
            />
            {total > 0 &&
              segments.map((seg) => {
                const val = Number(seg.value || 0);
                if (val <= 0) return null;
                const dash = (val / total) * circumference;
                const offset = -cumulative;
                cumulative += dash;
                return (
                  <circle
                    key={seg.label}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${dash} ${circumference}`}
                    strokeDashoffset={offset}
                    strokeLinecap="butt"
                  />
                );
              })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="tabular text-[22px] font-semibold leading-none text-[#1c1917]">
              {centerValue}
            </span>
            <span className="mt-1 text-[11px] text-[#7a6b73]">{centerLabel}</span>
          </div>
        </div>

        <div className="space-y-2.5 text-[12px]">
          {segments.map((seg) => (
            <div key={seg.label} className="flex items-center gap-2 text-[#574c53]">
              <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
              <span className="min-w-[76px]">{seg.label}</span>
              <span className="tabular font-medium text-[#1c1917]">{seg.value}</span>
            </div>
          ))}
        </div>
      </div>

      {footerValue !== undefined && (
        <div className="border-t hairline pt-3 text-center">
          <div className="tabular text-[22px] font-semibold leading-none text-[#1c1917]">
            {footerValue}
          </div>
          <div className="mt-1 text-[12px] text-[#7a6b73]">{footerLabel}</div>
        </div>
      )}
    </div>
  );
}

function buildSmoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function SmoothLineChart({ data = [], primaryKey, secondaryKey, formatValue }) {
  const width = 560;
  const height = 165;
  const padX = 16;
  const padY = 14;

  const maxVal = Math.max(
    1,
    ...data.map((d) => Math.max(Number(d[primaryKey] || 0), Number(d[secondaryKey] || 0)))
  );
  const yTicks = [maxVal, Math.round(maxVal * 0.66), Math.round(maxVal * 0.33), 0];

  const getPoints = (key) => {
    const step = data.length > 1 ? (width - padX * 2) / (data.length - 1) : 0;
    return data.map((d, idx) => {
      const val = Number(d[key] || 0);
      const x = padX + idx * step;
      const y = height - padY - (val / maxVal) * (height - padY * 2);
      return { x, y };
    });
  };

  const primaryPath = buildSmoothPath(getPoints(primaryKey));
  const secondaryPath = secondaryKey ? buildSmoothPath(getPoints(secondaryKey)) : '';

  return (
    <div className="w-full">
      <div className="flex gap-3">
        <div className="tabular flex h-44 flex-col justify-between py-2 text-right text-[11px] text-[#7a6b73]">
          {yTicks.map((t, i) => (
            <span key={i}>{formatValue ? formatValue(t) : t}</span>
          ))}
        </div>

        <div className="flex-1 min-w-0">
          <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full overflow-visible">
            {[0, 0.33, 0.66, 1].map((ratio, idx) => {
              const y = padY + ratio * (height - padY * 2);
              return (
                <line
                  key={idx}
                  x1={padX}
                  x2={width - padX}
                  y1={y}
                  y2={y}
                  stroke="rgba(130, 95, 115, 0.14)"
                  strokeDasharray="3 3"
                />
              );
            })}

            {secondaryPath && (
              <path
                d={secondaryPath}
                fill="none"
                stroke="#c08497"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
            {primaryPath && (
              <path
                d={primaryPath}
                fill="none"
                stroke="#1c1917"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            )}
          </svg>

          <div className="mt-1 flex justify-between px-2 text-[11px] text-[#7a6b73]">
            {data.map((d) => (
              <span key={d.label}>{d.label}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function RevenueBarChart({ data = [], valueKey, formatValue }) {
  const maxVal = Math.max(1, ...data.map((d) => Number(d[valueKey] || 0)));
  const yTicks = [maxVal, Math.round(maxVal * 0.66), Math.round(maxVal * 0.33), 0];

  return (
    <div className="flex gap-3">
      <div className="tabular flex h-48 flex-col justify-between pb-6 text-right text-[11px] text-[#7a6b73]">
        {yTicks.map((t, i) => (
          <span key={i}>{formatValue ? formatValue(t) : t}</span>
        ))}
      </div>

      <div className="relative flex flex-1 flex-col min-w-0">
        <div className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
          {yTicks.map((_, i) => (
            <div key={i} className="border-b border-dashed border-[#c08497]/25" />
          ))}
        </div>

        <div
          style={{ gridTemplateColumns: `repeat(${Math.max(data.length, 1)}, minmax(0, 1fr))` }}
          className="relative z-10 grid h-48 items-end gap-1.5 sm:gap-2 pb-6 pt-1"
        >
          {data.map((item) => {
            const val = Number(item[valueKey] || 0);
            const pct = Math.max((val / maxVal) * 100, val > 0 ? 10 : 4);
            const capPct = Math.min(pct + 14, 100);

            return (
              <div
                key={item.label}
                className="relative flex h-full min-w-0 flex-col items-center justify-end"
                title={`${item.label}: ${formatValue ? formatValue(val) : val}`}
              >
                <div
                  style={{
                    height: `${capPct}%`,
                    backgroundImage:
                      'repeating-linear-gradient(-45deg, rgba(192,132,151,0.22), rgba(192,132,151,0.22) 3px, transparent 3px, transparent 6px)'
                  }}
                  className="flex w-3 sm:w-5 items-end overflow-hidden rounded-t-md"
                >
                  <div
                    style={{ height: `${Math.round((pct / capPct) * 100)}%` }}
                    className="w-full rounded-t-sm bg-[#1c1917]"
                  />
                </div>
                <span className="absolute -bottom-0.5 max-w-full truncate text-[10px] sm:text-[11px] text-[#7a6b73]">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function SplitProgressCard({
  leftLabel,
  leftValue,
  leftAmount = 0,
  rightLabel,
  rightValue,
  rightAmount = 0
}) {
  const total = Math.max(Number(leftAmount) + Number(rightAmount), 1);
  const leftPct = Math.round((Number(leftAmount) / total) * 100);
  const rightPct = 100 - leftPct;

  return (
    <div className="space-y-4">
      <div className="flex h-10 w-full overflow-hidden rounded-lg bg-[#f0fdfa]">
        <div
          style={{ width: `${leftPct}%` }}
          className="h-full bg-[#16a34a] transition-all duration-300"
        />
        <div
          style={{ width: `${rightPct}%` }}
          className="h-full bg-[#e11d48] transition-all duration-300"
        />
      </div>

      <div className="grid grid-cols-2 gap-4 pt-1">
        <div>
          <div className="text-[12px] text-[#574c53]">{leftLabel}</div>
          <div className="tabular mt-1 text-[18px] font-semibold text-[#1c1917]">{leftValue}</div>
        </div>
        <div className="text-right">
          <div className="text-[12px] text-[#574c53]">{rightLabel}</div>
          <div className="tabular mt-1 text-[18px] font-semibold text-[#1c1917]">{rightValue}</div>
        </div>
      </div>
    </div>
  );
}
