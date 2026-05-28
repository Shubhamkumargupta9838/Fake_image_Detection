import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ScanSearch, Clock, AlertTriangle, CheckCircle2, ChevronRight, TrendingUp } from "lucide-react";
import { detectionAPI } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import toast from "react-hot-toast";

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="glass rounded-2xl p-6 flex items-center gap-4
                    hover:border-brand-500/20 transition-all duration-200">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-2xl font-display font-bold text-white">{value}</p>
        <p className="text-sm text-slate-400 font-body">{label}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [detections, setDetections] = useState([]);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    detectionAPI.getHistory({ page: 1, limit: 5 })
      .then(({ data }) => setDetections(data.detections || []))
      .catch(() => toast.error("Failed to load recent activity."))
      .finally(() => setLoading(false));
  }, []);

  const total    = detections.length;
  const fakes    = detections.filter((d) => d.prediction === "FAKE").length;
  const reals    = detections.filter((d) => d.prediction === "REAL").length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      {/* Header */}
      <div className="mb-10">
        <h1 className="font-display font-bold text-3xl text-white mb-2">
          Welcome back, <span className="text-brand-400">{user?.name?.split(" ")[0]}</span>
        </h1>
        <p className="text-slate-400 font-body">
          Here's a summary of your image analysis activity.
        </p>
      </div>

      {/* Quick action */}
      <Link
        to="/detect"
        className="block glass rounded-2xl p-6 mb-8 border-brand-500/20
                   hover:border-brand-500/40 hover:bg-brand-500/5
                   transition-all duration-300 group"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-brand-500/15 border border-brand-500/30
                            flex items-center justify-center
                            group-hover:border-brand-400 transition-colors">
              <ScanSearch className="w-7 h-7 text-brand-400" />
            </div>
            <div>
              <h2 className="font-display font-semibold text-xl text-white">
                Analyze a New Image
              </h2>
              <p className="text-slate-400 font-body text-sm mt-0.5">
                Upload an image to check if it's real or manipulated
              </p>
            </div>
          </div>
          <ChevronRight className="w-6 h-6 text-brand-400 group-hover:translate-x-1 transition-transform" />
        </div>
      </Link>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <StatCard icon={TrendingUp}    label="Total Analyses" value={total} color="bg-brand-500/10 text-brand-400" />
        <StatCard icon={AlertTriangle} label="Fake Detected"  value={fakes} color="bg-danger-500/10 text-danger-400" />
        <StatCard icon={CheckCircle2}  label="Real Confirmed" value={reals} color="bg-success-500/10 text-success-400" />
      </div>

      {/* Recent activity */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-surface-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-brand-400" />
            <h3 className="font-display font-semibold text-white">Recent Activity</h3>
          </div>
          <Link to="/history" className="text-sm text-brand-400 hover:text-brand-300 font-body
                                         flex items-center gap-1 transition-colors">
            View all <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <svg className="animate-spin w-6 h-6 text-brand-400" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
              <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" className="opacity-75" />
            </svg>
          </div>
        ) : detections.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-6">
            <ScanSearch className="w-10 h-10 text-slate-600 mb-4" />
            <p className="font-display font-semibold text-slate-400 mb-1">No analyses yet</p>
            <p className="text-slate-600 font-body text-sm">Upload your first image to get started.</p>
            <Link to="/detect" className="btn-primary mt-5 text-sm px-5 py-2">
              Start Analyzing
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-surface-800">
            {detections.map((d) => (
              <div key={d._id} className="flex items-center gap-4 px-6 py-4
                                           hover:bg-surface-800/40 transition-colors">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  d.prediction === "FAKE" ? "bg-danger-500" : "bg-success-500"
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="font-body text-sm text-slate-300 truncate">{d.originalName}</p>
                  <p className="font-mono text-xs text-slate-500 mt-0.5">
                    {new Date(d.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={d.prediction === "FAKE" ? "badge-fake" : "badge-real"}>
                    {d.prediction}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    {(d.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
