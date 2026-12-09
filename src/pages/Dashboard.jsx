import { useEffect, useState } from "react";
import api from "../api/axios";
import BatteryCard from "../components/BatteryCard";
import FleetComparisonChart from "../components/FleetComparisonChart";
import AlertsPanel from "../components/AlertsPanel";
import { BatteryFull, AlertTriangle, Activity, Thermometer, Search } from "lucide-react";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
function StatReadout({ icon: Icon, label, value, accent = "text-slate-100", glow = "#22d3ee" }) {
  return (
    <div className="relative bg-[#111827] border border-slate-800 rounded-lg p-4 flex items-center gap-3 overflow-hidden">
      <div
        className="absolute -top-6 -right-6 w-20 h-20 rounded-full opacity-20 blur-2xl"
        style={{ background: glow }}
      />
      <Icon className="relative z-10 text-slate-600" size={22} />
      <div className="relative z-10">
        <p className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">{label}</p>
        <p className={`text-xl font-bold font-mono ${accent}`}>{value}</p>
      </div>
    </div>
  );
}

const STATUS_FILTERS = [
  { key: "all", label: "Tous", color: "#64748b" },
  { key: "good", label: "Bon", color: "#34d399" },
  { key: "warning", label: "Attention", color: "#f59e0b" },
  { key: "critical", label: "Critique", color: "#f87171" },
];

function Dashboard() {
  const [batteries, setBatteries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const navigate = useNavigate();

const handleLogout = () => {
  localStorage.removeItem("token");
  navigate("/login");
};

  useEffect(() => {
    api.get("/batteries")
      .then(async (res) => {
        const enriched = await Promise.all(
          res.data.map(async (b) => {
            const [sohRes, statsRes, historyRes] = await Promise.allSettled([
              api.get(`/batteries/${b.id}/soh/latest`),
              api.get(`/batteries/${b.id}/stats`),
              api.get(`/batteries/${b.id}/soh`),
            ]);
            return {
              ...b,
              latestSoh: sohRes.status === "fulfilled" ? sohRes.value.data.soh_value : null,
              stats: statsRes.status === "fulfilled" ? statsRes.value.data : null,
              sohHistory: historyRes.status === "fulfilled" ? historyRes.value.data : [],
            };
          })
        );
        setBatteries(enriched);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0f1c] flex items-center justify-center">
        <p className="text-slate-500 font-mono">Initialisation du système...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="min-h-screen bg-[#0a0f1c] flex items-center justify-center">
        <p className="text-red-400 font-mono">Erreur : {error}</p>
      </div>
    );
  }

  const validSoh = batteries.filter((b) => b.latestSoh != null);
  const avgSoh = validSoh.length
    ? (validSoh.reduce((s, b) => s + b.latestSoh, 0) / validSoh.length) * 100
    : null;
  const criticalCount = validSoh.filter((b) => b.latestSoh < 0.7).length;
  const validTemp = batteries.filter((b) => b.stats?.max_temperature != null);
  const maxTempFleet = validTemp.length
    ? Math.max(...validTemp.map((b) => b.stats.max_temperature))
    : null;

  const getStatus = (b) => {
    if (b.latestSoh == null) return "unknown";
    if (b.latestSoh < 0.7) return "critical";
    if (b.latestSoh < 0.8) return "warning";
    return "good";
  };

  const filteredBatteries = batteries.filter((b) => {
    const matchesSearch =
      b.battery_code.toLowerCase().includes(search.toLowerCase()) ||
      b.type.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || getStatus(b) === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-[#0a0f1c]">
     <header className="border-b border-slate-800 px-8 py-6 flex items-center justify-between">
  <div className="flex items-center gap-3">
    <BatteryFull className="text-cyan-400" size={28} />
    <div>
      <h1 className="text-xl font-bold text-white font-mono tracking-tight">
        SUPERVISION BATTERIES — NASA PCoE
      </h1>
      <p className="text-slate-500 text-xs font-mono">
        Suivi SOH · Température · Cycles en temps réel
      </p>
    </div>
  </div>
  <button
    onClick={handleLogout}
    className="flex items-center gap-2 text-slate-400 hover:text-red-400 text-sm font-mono border border-slate-800 hover:border-red-900 rounded-lg px-3 py-2 transition"
  >
    <LogOut size={15} /> Déconnexion
  </button>
</header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 px-8 py-6">
        <StatReadout
          icon={BatteryFull}
          label="Cellules suivies"
          value={batteries.length}
          accent="text-cyan-400"
          glow="#22d3ee"
        />
        <StatReadout
          icon={Activity}
          label="SOH moyen"
          value={avgSoh !== null ? `${avgSoh.toFixed(1)}%` : "N/A"}
          accent="text-emerald-400"
          glow="#34d399"
        />
        <StatReadout
          icon={Thermometer}
          label="Pic température"
          value={maxTempFleet !== null ? `${maxTempFleet.toFixed(1)}°C` : "N/A"}
          accent="text-amber-400"
          glow="#f59e0b"
        />
        <StatReadout
          icon={AlertTriangle}
          label="Cellules critiques"
          value={criticalCount}
          accent={criticalCount > 0 ? "text-red-400" : "text-slate-400"}
          glow={criticalCount > 0 ? "#f87171" : "#475569"}
        />
      </div>

      <div className="px-8 pb-4">
        <p className="text-[10px] uppercase tracking-widest text-slate-500 font-mono mb-3">
          Détail par cellule
        </p>

        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input
              type="text"
              placeholder="Rechercher (code ou type)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#111827] border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-700"
            />
          </div>

          <div className="flex gap-2">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setStatusFilter(f.key)}
                className="px-3 py-2 rounded-lg text-xs font-mono border transition"
                style={{
                  borderColor: statusFilter === f.key ? f.color : "#1e293b",
                  color: statusFilter === f.key ? f.color : "#64748b",
                  backgroundColor: statusFilter === f.key ? `${f.color}15` : "#111827",
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredBatteries.length === 0 ? (
          <p className="text-slate-500 font-mono text-sm py-8 text-center">
            Aucune cellule ne correspond aux critères sélectionnés
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredBatteries.map((b, i) => (
              <BatteryCard key={b.id} battery={b} index={i} />
            ))}
          </div>
        )}
      </div>

      <div className="px-8 pb-8 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-[#111827] border border-slate-800 rounded-lg p-6">
          <h2 className="text-sm font-mono text-slate-400 mb-4">
            Comparaison SOH — Toutes les cellules
          </h2>
          <FleetComparisonChart batteries={batteries} />
        </div>
        <AlertsPanel batteries={batteries} />
      </div>
    </div>
  );
}

export default Dashboard;
