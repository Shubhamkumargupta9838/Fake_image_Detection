import { useState, useEffect } from "react";
import { BarChart2, AlertTriangle, CheckCircle2, Database, Users, TrendingUp, Clock } from "lucide-react";
import { detectionAPI } from "../services/api.js";
import toast from "react-hot-toast";

const BASE_URL = "http://localhost:5000";

function BigStat({ icon: Icon, label, value, sub, color }) {
  return (
    <div className={`glass rounded-2xl p-6 border ${color}`}>
      <div className="flex items-start justify-between mb-4">
        <Icon className="w-6 h-6 opacity-70" />
        <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">{label}</span>
      </div>
      <p className="font-display font-bold text-4xl text-white mb-1">{value}</p>
      {sub && <p className="text-sm font-body text-slate-500">{sub}</p>}
    </div>
  );
}

export default function AdminPanel() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    detectionAPI.getAdminStats()
      .then(({ data }) => setStats(data))
      .catch(() => toast.error("Failed to load admin stats."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <svg className="animate-spin w-8 h-8 text-brand-400" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
          <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" className="opacity-75" />
        </svg>
      </div>
    );
  }

  const s = stats?.stats || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/30
                          flex items-center justify-center">
            <BarChart2 className="w-5 h-5 text-violet-400" />
          </div>
          <h1 className="font-display font-bold text-3xl text-white">Admin Dashboard</h1>
        </div>
        <p className="text-slate-400 font-body text-sm pl-12">System-wide statistics and recent activity</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <BigStat
          icon={Database}
          label="Total Analyzed"
          value={s.total ?? "—"}
          sub="All-time scans"
          color="border-brand-500/20 text-brand-400"
        />
        <BigStat
          icon={AlertTriangle}
          label="Fake Images"
          value={s.fakeCount ?? "—"}
          sub={`${s.fakePercent ?? 0}% of total`}
          color="border-danger-600/20 text-danger-400"
        />
        <BigStat
          icon={CheckCircle2}
          label="Real Images"
          value={s.realCount ?? "—"}
          sub={`${s.realPercent ?? 0}% of total`}
          color="border-success-600/20 text-success-400"
        />
        <BigStat
          icon={TrendingUp}
          label="Avg Confidence"
          value={s.avgConfidence ? `${s.avgConfidence}%` : "—"}
          sub="Model certainty"
          color="border-violet-500/20 text-violet-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent uploads */}
        <div className="lg:col-span-2 glass rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-surface-800 flex items-center gap-2">
            <Clock className="w-4 h-4 text-brand-400" />
            <h2 className="font-display font-semibold text-white">Recent Uploads</h2>
          </div>
          <div className="divide-y divide-surface-800">
            {(stats?.recentUploads || []).length === 0 ? (
              <p className="text-slate-500 font-body text-sm px-6 py-10 text-center">No uploads yet.</p>
            ) : (
              (stats?.recentUploads || []).map((d) => (
                <div key={d._id} className="flex items-center gap-4 px-6 py-3
                                             hover:bg-surface-800/40 transition-colors">
                  {/* Thumb */}
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-surface-800 flex-shrink-0">
                    <img
                      src={`${BASE_URL}/${d.imagePath}`}
                      alt=""
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-300 font-body truncate">{d.originalName}</p>
                    <p className="text-xs text-slate-600 font-mono">
                      {d.user?.name} · {new Date(d.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={d.prediction === "FAKE" ? "badge-fake" : "badge-real"}>
                      {d.prediction}
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      {(d.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top users */}
        <div className="glass rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-surface-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-brand-400" />
            <h2 className="font-display font-semibold text-white">Top Users</h2>
          </div>
          <div className="divide-y divide-surface-800">
            {(stats?.topUsers || []).length === 0 ? (
              <p className="text-slate-500 font-body text-sm px-6 py-10 text-center">No data.</p>
            ) : (
              (stats?.topUsers || []).map((u, i) => (
                <div key={u._id} className="flex items-center gap-3 px-6 py-3">
                  <span className="text-sm font-mono text-slate-600 w-5">{i + 1}</span>
                  <div className="w-8 h-8 rounded-full bg-brand-500/10 border border-brand-500/20
                                  flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-brand-400">
                      {u.userInfo?.name?.[0]?.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-300 font-body truncate">{u.userInfo?.name}</p>
                    <p className="text-xs text-slate-500 font-mono truncate">{u.userInfo?.email}</p>
                  </div>
                  <span className="text-sm font-mono font-bold text-brand-400">{u.count}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Donut-style breakdown */}
      {s.total > 0 && (
        <div className="mt-6 glass rounded-2xl p-6">
          <h2 className="font-display font-semibold text-white mb-4">Detection Breakdown</h2>
          <div className="space-y-3">
            {[
              { label: "FAKE Images", pct: s.fakePercent, color: "bg-danger-500", glow: "shadow-[0_0_8px_rgba(239,68,68,0.4)]" },
              { label: "REAL Images", pct: s.realPercent, color: "bg-success-500", glow: "shadow-[0_0_8px_rgba(34,197,94,0.4)]" },
            ].map(({ label, pct, color, glow }) => (
              <div key={label}>
                <div className="flex justify-between mb-1.5">
                  <span className="text-sm font-body text-slate-400">{label}</span>
                  <span className="text-sm font-mono text-slate-300">{pct}%</span>
                </div>
                <div className="h-2 bg-surface-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${color} ${glow}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
