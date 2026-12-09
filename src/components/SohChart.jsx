import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";

function SohChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
<XAxis dataKey="cycle_index" stroke="#94a3b8" interval={30} label={{ value: "Cycle", position: "insideBottom", offset: -5, fill: "#94a3b8" }} />        <YAxis stroke="#94a3b8" domain={[0.5, 1]} label={{ value: "SOH", angle: -90, position: "insideLeft", fill: "#94a3b8" }} />
        <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "none" }} />
        <Legend />
        <ReferenceLine y={0.7} stroke="red" strokeDasharray="4 4" label={{ value: "Seuil fin de vie", fill: "red", position: "insideTopRight" }} />
        <Line type="monotone" dataKey="soh_value" stroke="#60a5fa" strokeWidth={2} dot={false} name="SOH" />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default SohChart;
