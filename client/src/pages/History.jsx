import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Clock, Trash2, AlertTriangle, CheckCircle2, Search, Filter, ScanSearch, ExternalLink } from "lucide-react";
import { detectionAPI } from "../services/api.js";
import toast from "react-hot-toast";

const BASE_URL = "http://localhost:5000";

export default function History() {
  const [detections, setDetections] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filter,     setFilter]     = useState("ALL");
  const [loading,    setLoading]    = useState(true);
  const [deleting,   setDeleting]   = useState(null);

  const fetchHistory = useCallback(async (page = 1, prediction = "ALL") => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (prediction !== "ALL") params.prediction = prediction;

      const { data } = await detectionAPI.getHistory(params);
      setDetections(data.detections || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch {
      toast.error("Failed to load history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory(1, filter);
  }, [filter, fetchHistory]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this detection record?")) return;
    setDeleting(id);
    try {
      await detectionAPI.deleteById(id);
      toast.success("Deleted.");
      fetchHistory(pagination.page, filter);
    } catch {
      toast.error("Delete failed.");
    } finally {
      setDeleting(null);
    }
  };

  const FILTERS = ["ALL", "REAL", "FAKE"];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl bg-brand-500/10 border border-brand-500/30
                            flex items-center justify-center">
              <Clock className="w-5 h-5 text-brand-400" />
            </div>
            <h1 className="font-display font-bold text-3xl text-white">History</h1>
          </div>
          <p className="text-slate-400 font-body text-sm pl-12">
            {pagination.total} total analysis records
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" />
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-lg text-sm font-body transition-all duration-200 ${
                filter === f
                  ? "bg-brand-500/15 text-brand-300 border border-brand-500/30"
                  : "text-slate-500 hover:text-slate-300 border border-transparent hover:border-surface-700"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <svg className="animate-spin w-8 h-8 text-brand-400" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
            <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" className="opacity-75" />
          </svg>
        </div>
      ) : detections.length === 0 ? (
        <div className="glass rounded-2xl flex flex-col items-center py-20 text-center px-6">
          <ScanSearch className="w-12 h-12 text-slate-600 mb-4" />
          <p className="font-display font-semibold text-slate-300 text-lg mb-2">No records found</p>
          <p className="text-slate-500 font-body text-sm mb-6">
            {filter !== "ALL" ? `No ${filter} images detected yet.` : "You haven't analyzed any images yet."}
          </p>
          <Link to="/detect" className="btn-primary text-sm px-6 py-2">
            Analyze an Image
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {detections.map((d) => (
              <div key={d._id}
                className={`glass rounded-2xl overflow-hidden border transition-all duration-200
                             hover:border-brand-500/20 group ${
                  d.prediction === "FAKE"
                    ? "border-danger-600/20"
                    : "border-success-600/20"
                }`}
              >
                {/* Image thumbnail */}
                <div className="relative h-40 bg-surface-900 overflow-hidden">
                  <img
                    src={`${BASE_URL}/${d.imagePath}`}
                    alt={d.originalName}
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100
                               group-hover:scale-105 transition-all duration-300"
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.parentElement.innerHTML =
                        `<div class="w-full h-full flex items-center justify-center text-slate-600 text-sm font-body">Image unavailable</div>`;
                    }}
                  />
                  <div className="absolute top-3 right-3">
                    <span className={d.prediction === "FAKE" ? "badge-fake" : "badge-real"}>
                      {d.prediction === "FAKE"
                        ? <><AlertTriangle className="w-3 h-3" /> FAKE</>
                        : <><CheckCircle2  className="w-3 h-3" /> REAL</>
                      }
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="px-4 py-4">
                  <p className="font-body text-sm text-slate-200 truncate mb-1" title={d.originalName}>
                    {d.originalName}
                  </p>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-500 font-mono">
                      {new Date(d.createdAt).toLocaleDateString()}
                    </p>
                    <p className={`text-sm font-mono font-bold ${
                      d.prediction === "FAKE" ? "text-danger-400" : "text-success-400"
                    }`}>
                      {(d.confidence * 100).toFixed(1)}%
                    </p>
                  </div>

                  {/* Confidence bar */}
                  <div className="mt-3 h-1 w-full bg-surface-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        d.prediction === "FAKE" ? "bg-danger-500" : "bg-success-500"
                      }`}
                      style={{ width: `${(d.confidence * 100).toFixed(0)}%` }}
                    />
                  </div>

                  {/* Actions */}
                  <div className="mt-3 flex justify-end">
                    <button
                      onClick={() => handleDelete(d._id)}
                      disabled={deleting === d._id}
                      className="p-2 rounded-lg text-slate-600 hover:text-danger-400
                                 hover:bg-danger-500/10 transition-all duration-200
                                 disabled:opacity-50"
                      title="Delete"
                    >
                      {deleting === d._id ? (
                        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                          <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" className="opacity-75" />
                        </svg>
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => fetchHistory(p, filter)}
                  className={`w-9 h-9 rounded-lg text-sm font-mono transition-all duration-200 ${
                    p === pagination.page
                      ? "bg-brand-500 text-white"
                      : "text-slate-400 hover:text-white hover:bg-surface-800 border border-surface-700"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
