import { CheckCircle2, AlertTriangle, Info } from "lucide-react";

function ConfidenceBar({ value, isFake }) {
  const pct   = Math.round(value * 100);
  const color = isFake ? "bg-danger-500" : "bg-success-500";
  const glow  = isFake ? "shadow-[0_0_12px_rgba(239,68,68,0.6)]" : "shadow-[0_0_12px_rgba(34,197,94,0.6)]";

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs text-slate-400 font-body">Confidence</span>
        <span className={`text-sm font-mono font-bold ${isFake ? "text-danger-400" : "text-success-400"}`}>
          {pct}%
        </span>
      </div>
      <div className="h-2 w-full bg-surface-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-out ${color} ${glow}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function ResultCard({ detection }) {
  if (!detection) return null;

  const { prediction, confidence, rawScore, originalName, processingTimeMs, isDemo, createdAt } = detection;
  const isFake = prediction === "FAKE";

  return (
    <div className={`relative rounded-2xl overflow-hidden border animate-slide-up
                     ${isFake
                       ? "border-danger-600/30 bg-red-950/20 glow-danger"
                       : "border-success-600/30 bg-green-950/20 glow-success"}`}>

      {/* Header band */}
      <div className={`px-6 py-5 flex items-center gap-4 border-b
                       ${isFake ? "border-danger-600/20" : "border-success-600/20"}`}>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0
                         ${isFake ? "bg-danger-500/15" : "bg-success-500/15"}`}>
          {isFake
            ? <AlertTriangle className="w-6 h-6 text-danger-400" />
            : <CheckCircle2  className="w-6 h-6 text-success-400" />
          }
        </div>
        <div className="min-w-0">
          <p className="text-xs text-slate-500 font-body mb-0.5 uppercase tracking-wider">
            Analysis Result
          </p>
          <h2 className={`font-display font-bold text-2xl
                          ${isFake ? "text-danger-400" : "text-success-400"}`}>
            {isFake ? "⚠ FAKE / MANIPULATED" : "✓ AUTHENTIC IMAGE"}
          </h2>
        </div>
      </div>

      {/* Body */}
      <div className="px-6 py-5 space-y-5">
        {/* Confidence bar */}
        <ConfidenceBar value={confidence} isFake={isFake} />

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Prediction",  value: prediction },
            { label: "Confidence",  value: `${(confidence * 100).toFixed(1)}%` },
            { label: "Raw Score",   value: rawScore?.toFixed(4) ?? "—" },
            { label: "Process Time",value: processingTimeMs ? `${processingTimeMs}ms` : "—" },
          ].map(({ label, value }) => (
            <div key={label} className="rounded-xl px-4 py-3 bg-surface-900/60 border border-surface-800">
              <p className="text-xs text-slate-500 font-body uppercase tracking-wide mb-1">{label}</p>
              <p className="text-sm font-mono font-semibold text-slate-200">{value}</p>
            </div>
          ))}
        </div>

        {/* File info */}
        {originalName && (
          <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-surface-900/40 border border-surface-800">
            <Info className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-xs text-slate-500 font-body">Analyzed file</p>
              <p className="text-sm text-slate-300 font-mono truncate">{originalName}</p>
              {createdAt && (
                <p className="text-xs text-slate-600 font-body mt-0.5">
                  {new Date(createdAt).toLocaleString()}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Demo notice */}
        {isDemo && (
          <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-yellow-950/30 border border-yellow-700/30">
            <Info className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-yellow-300 font-body">
              <strong>Demo result:</strong> The ML model hasn't been trained yet.
              This is a placeholder response. Train the model to get real predictions.
            </p>
          </div>
        )}

        {/* Interpretation */}
        <p className="text-sm text-slate-400 font-body leading-relaxed">
          {isFake
            ? "The AI model has detected signs of manipulation, deepfake generation, or digital alteration in this image. Exercise caution before trusting its authenticity."
            : "The AI model found no significant signs of manipulation in this image. It appears to be an authentic, unaltered photograph."}
        </p>
      </div>
    </div>
  );
}
