import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Thermometer, RotateCw } from "lucide-react";
import SohGauge from "./SohGauge";
import SohSparkline from "./SohSparkline";

function BatteryCard({ battery, index = 0 }) {
  const { latestSoh, stats, sohHistory } = battery;
  const isHot = stats?.max_temperature != null && stats.max_temperature > 40;

  const statusColor = latestSoh == null ? "#64748b" : latestSoh < 0.7 ? "#f87171" : latestSoh < 0.8 ? "#f59e0b" : "#34d399";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      whileHover={{ y: -4 }}
    >
      <Link
        to={`/battery/${battery.id}`}
        className="group block bg-[#111827] rounded-lg p-5 border border-slate-800 relative overflow-hidden transition-shadow duration-300"
        style={{ boxShadow: `0 0 0 rgba(0,0,0,0)` }}
        onMouseEnter={(e) => (e.currentTarget.style.boxShadow = `0 8px 30px -8px ${statusColor}55`)}
        onMouseLeave={(e) => (e.currentTarget.style.boxShadow = `0 0 0 rgba(0,0,0,0)`)}
      >
        {/* Barre d'accent dégradée en haut */}
        <div
          className="absolute top-0 left-0 right-0 h-1"
          style={{ background: `linear-gradient(90deg, ${statusColor}, transparent)` }}
        />

        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">Cellule</p>
            <h2 className="text-2xl font-bold text-white font-mono tracking-tight group-hover:text-cyan-300 transition-colors">
              {battery.battery_code}
            </h2>
            <p className="text-slate-500 text-xs mt-1">{battery.type} · {battery.nominal_capacity} Ah nominal</p>
          </div>
          <SohGauge value={latestSoh} size={80} />
        </div>

        {sohHistory?.length > 1 && (
          <div className="mt-2 -mx-1">
            <SohSparkline data={sohHistory} color={statusColor} />
          </div>
        )}

        {stats && (
          <div className="flex items-center gap-4 pt-3 mt-2 border-t border-slate-800 text-xs font-mono">
            <span className={`flex items-center gap-1 ${isHot ? "text-red-400" : "text-slate-400"}`}>
              <Thermometer size={13} />
              {stats.max_temperature?.toFixed(1)}°C
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              <RotateCw size={13} />
              {stats.cycle_count} cycles
            </span>
          </div>
        )}
      </Link>
    </motion.div>
  );
}

export default BatteryCard;
