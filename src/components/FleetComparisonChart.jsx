import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";

const COLORS = ["#22d3ee", "#f59e0b", "#34d399", "#f87171"];

function FleetComparisonChart({ batteries }) {
  // Fusionne les historiques SOH de chaque batterie sur un axe cycle_index commun
  const merged = {};
  batteries.forEach((b) => {
    (b.sohHistory || []).forEach((point) => {
      if (!merged[point.cycle_index]) merged[point.cycle_index] = { cycle_index: point.cycle_index };
      merged[point.cycle_index][b.battery_code] = point.soh_value;
    });
  });
  const data = Object.values(merged).sort((a, b) => a.cycle_index - b.cycle_index);

  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis dataKey="cycle_index" stroke="#475569" interval={30} tick={{ fontFamily: "JetBrains Mono", fontSize: 11 }} />
        <YAxis stroke="#475569" domain={[0.5, 1]} tick={{ fontFamily: "JetBrains Mono", fontSize: 11 }} />
        <Tooltip contentStyle={{ backgroundColor: "#0a0f1c", border: "1px solid #1e293b", fontFamily: "JetBrains Mono" }} />
        <Legend />
        <ReferenceLine y={0.7} stroke="#f87171" strokeDasharray="4 4" label={{ value: "Seuil critique", fill: "#f87171", fontSize: 11 }} />
        {batteries.map((b, i) => (
          <Line
            key={b.id}
            type="monotone"
            dataKey={b.battery_code}
            stroke={COLORS[i % COLORS.length]}
            strokeWidth={2}
            dot={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

export default FleetComparisonChart;
