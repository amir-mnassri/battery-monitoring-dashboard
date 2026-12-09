import { AlertTriangle, CheckCircle2, Thermometer } from "lucide-react";
import { Link } from "react-router-dom";

function AlertsPanel({ batteries }) {
  const alerts = [];

  batteries.forEach((b) => {
    if (b.latestSoh != null && b.latestSoh < 0.7) {
      alerts.push({
        id: `soh-${b.id}`,
        battery: b,
        type: "critical",
        message: `SOH sous le seuil critique (${(b.latestSoh * 100).toFixed(1)}%)`,
        icon: AlertTriangle,
      });
    }
    if (b.stats?.max_temperature > 40) {
      alerts.push({
        id: `temp-${b.id}`,
        battery: b,
        type: "warning",
        message: `Pic de température élevé (${b.stats.max_temperature.toFixed(1)}°C)`,
        icon: Thermometer,
      });
    }
  });

  return (
    <div className="bg-[#111827] border border-slate-800 rounded-lg p-5">
      <h2 className="text-sm font-mono text-slate-400 mb-4">Journal d'alertes</h2>

      {alerts.length === 0 ? (
        <div className="flex items-center gap-2 text-emerald-400 text-sm font-mono">
          <CheckCircle2 size={16} /> Aucune anomalie détectée sur la flotte
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((a) => {
            const Icon = a.icon;
            const color = a.type === "critical" ? "text-red-400" : "text-amber-400";
            return (
              <Link
                key={a.id}
                to={`/battery/${a.battery.id}`}
                className="flex items-center gap-3 text-sm p-2 -mx-2 rounded hover:bg-slate-800/50 transition"
              >
                <Icon className={color} size={16} />
                <span className="font-mono text-white">{a.battery.battery_code}</span>
                <span className="text-slate-400">{a.message}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AlertsPanel;
