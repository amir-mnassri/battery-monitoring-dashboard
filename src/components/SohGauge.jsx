function SohGauge({ value, size = 90 }) {
  const pct = value != null ? value * 100 : 0;
  const angle = -90 + (pct / 100) * 180; // demi-cercle -90° à +90°
  const color = value == null ? "#475569" : value < 0.7 ? "#f87171" : value < 0.8 ? "#f59e0b" : "#34d399";

  const r = size / 2 - 8;
  const cx = size / 2;
  const cy = size / 2;

  const ticks = [0, 25, 50, 75, 100].map((t) => {
    const a = (-90 + (t / 100) * 180) * (Math.PI / 180);
    const x1 = cx + (r - 2) * Math.cos(a);
    const y1 = cy + (r - 2) * Math.sin(a);
    const x2 = cx + r * Math.cos(a);
    const y2 = cy + r * Math.sin(a);
    return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#475569" strokeWidth="1.5" />;
  });

  const needleAngle = angle * (Math.PI / 180);
  const nx = cx + (r - 10) * Math.cos(needleAngle);
  const ny = cy + (r - 10) * Math.sin(needleAngle);

  return (
    <svg width={size} height={size / 1.6} viewBox={`0 0 ${size} ${size / 1.6 + 10}`}>
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none" stroke="#1e293b" strokeWidth="6" strokeLinecap="round"
      />
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
        strokeDasharray={`${(pct / 100) * Math.PI * r} ${Math.PI * r}`}
      />
      {ticks}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#e2e8f0" strokeWidth="2" />
      <circle cx={cx} cy={cy} r="3" fill="#e2e8f0" />
      <text x={cx} y={cy + 18} textAnchor="middle" fontFamily="JetBrains Mono" fontSize="15" fontWeight="700" fill={color}>
        {value != null ? `${pct.toFixed(0)}%` : "N/A"}
      </text>
    </svg>
  );
}

export default SohGauge;
