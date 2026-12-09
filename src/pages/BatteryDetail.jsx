import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";
import { ArrowLeft, Activity, Thermometer, Zap } from "lucide-react";
import api from "../api/axios";
import SohGauge from "../components/SohGauge";

const TABS = [
  { key: "soh", label: "SOH", icon: Activity, color: "#22d3ee" },
  { key: "temperature", label: "Température", icon: Thermometer, color: "#f59e0b" },
  { key: "voltage", label: "Tension", icon: Zap, color: "#34d399" },
];

function BatteryDetail() {
  const { id } = useParams();
  const [battery, setBattery] = useState(null);
  const [stats, setStats] = useState(null);
  const [soh, setSoh] = useState([]);
  const [cycleStats, setCycleStats] = useState([]);
  const [tab, setTab] = useState("soh");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get(`/batteries/${id}`),
      api.get(`/batteries/${id}/stats`),
      api.get(`/batteries/${id}/soh`),
      api.get(`/batteries/${id}/cycle-stats`),
    ])
      .then(([b, s, sohRes, cs]) => {
        setBattery(b.data);
        setStats(s.data);
        setSoh(sohRes.data);
        setCycleStats(cs.data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-screen bg-[#0a0f1c] flex items-center justify-center"><p className="text-slate-500 font-mono">Chargement...</p></div>;
  if (error) return <div className="min-h-screen bg-[#0a0f1c] flex items-center justify-center"><p className="text-red-400 font-mono">Erreur : {error}</p></div>;

  const latestSoh = soh.length ? soh[soh.length - 1].soh_value : null;

  const chartConfig = {
    soh: { data: soh, dataKey: "soh_value", domain: [0.5, 1], unit: "", ref: 0.7, name: "SOH" },
    temperature: { data: cycleStats, dataKey: "avg_temperature", domain: ["auto", "auto"], unit: "°C", ref: null, name: "Température moy." },
    voltage: { data: cycleStats, dataKey: "avg_voltage", domain: ["auto", "auto"], unit: "V", ref: null, name: "Tension moy." },
  };
  const active = chartConfig[tab];
  const activeTabMeta = TABS.find((t) => t.key === tab);

  return (
    <div className="min-h-screen bg-[#0a0f1c] p-8">
      <Link to="/" className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 text-sm font-mono mb-6">
        <ArrowLeft size={16} /> Retour au dashboard
      </Link>

      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">Cellule</p>
          <h1 className="text-4xl font-bold text-white font-mono">{battery.battery_code}</h1>
          <p className="text-slate-500 text-sm mt-1">{battery.type} · {battery.nominal_capacity} Ah nominal · {stats?.cycle_count} cycles</p>
        </div>
        <SohGauge value={latestSoh} size={110} />
      </div>

      {/* Cartes stats rapides */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-[#111827] border border-slate-800 rounded-lg p-4">
          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">Temp. moyenne</p>
          <p className="text-xl font-bold font-mono text-amber-400">{stats?.avg_temperature}°C</p>
        </div>
        <div className="bg-[#111827] border border-slate-800 rounded-lg p-4">
          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">Temp. max</p>
          <p className="text-xl font-bold font-mono text-red-400">{stats?.max_temperature}°C</p>
        </div>
        <div className="bg-[#111827] border border-slate-800 rounded-lg p-4">
          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">Tension moyenne</p>
          <p className="text-xl font-bold font-mono text-emerald-400">{stats?.avg_voltage} V</p>
        </div>
      </div>

      {/* Onglets */}
      <div className="flex gap-2 mb-4 border-b border-slate-800">
        {TABS.map((t) => {
          const Icon = t.icon;
          const isActive = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-mono border-b-2 transition ${
                isActive ? "border-current text-white" : "border-transparent text-slate-500 hover:text-slate-300"
              }`}
              style={{ color: isActive ? t.color : undefined, borderColor: isActive ? t.color : undefined }}
            >
              <Icon size={15} /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Graphique actif */}
      <div className="bg-[#111827] border border-slate-800 rounded-lg p-6">
        <h2 className="text-sm font-mono text-slate-400 mb-4">{activeTabMeta.label} par cycle</h2>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={active.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="cycle_index" stroke="#475569" interval={30} tick={{ fontFamily: "JetBrains Mono", fontSize: 11 }} />
            <YAxis stroke="#475569" domain={active.domain} tick={{ fontFamily: "JetBrains Mono", fontSize: 11 }} />
            <Tooltip contentStyle={{ backgroundColor: "#0a0f1c", border: "1px solid #1e293b", fontFamily: "JetBrains Mono" }} />
            <Legend />
            {active.ref && (
              <ReferenceLine y={active.ref} stroke="#f87171" strokeDasharray="4 4" label={{ value: "Seuil critique", fill: "#f87171", fontSize: 11 }} />
            )}
            <Line type="monotone" dataKey={active.dataKey} stroke={activeTabMeta.color} strokeWidth={2} dot={false} name={active.name} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default BatteryDetail;
