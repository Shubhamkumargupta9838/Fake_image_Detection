import { useState } from "react";
import { ScanSearch, RotateCcw, Send } from "lucide-react";
import UploadBox  from "../components/UploadBox.jsx";
import ResultCard from "../components/ResultCard.jsx";
import { detectionAPI } from "../services/api.js";
import toast from "react-hot-toast";

const STAGES = {
  IDLE:      "idle",
  UPLOADING: "uploading",
  ANALYZING: "analyzing",
  DONE:      "done",
};

export default function Detect() {
  const [file,      setFile]      = useState(null);
  const [result,    setResult]    = useState(null);
  const [stage,     setStage]     = useState(STAGES.IDLE);
  const [progress,  setProgress]  = useState(0);

  const handleAnalyze = async () => {
    if (!file) {
      toast.error("Please upload an image first.");
      return;
    }

    setStage(STAGES.UPLOADING);
    setProgress(0);

    const formData = new FormData();
    formData.append("image", file);

    try {
      setStage(STAGES.ANALYZING);

      // Animate progress bar while waiting
      const interval = setInterval(() => {
        setProgress((p) => Math.min(p + 3, 85));
      }, 150);

      const { data } = await detectionAPI.analyze(formData);

      clearInterval(interval);
      setProgress(100);

      setTimeout(() => {
        setResult(data.detection);
        setStage(STAGES.DONE);
        if (data.mlMessage) toast(data.mlMessage, { icon: "ℹ️" });
      }, 400);
    } catch (err) {
      setStage(STAGES.IDLE);
      setProgress(0);
      const msg = err?.response?.data?.error || "Analysis failed. Is the Flask server running?";
      toast.error(msg);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setStage(STAGES.IDLE);
    setProgress(0);
  };

  const isLoading = stage === STAGES.UPLOADING || stage === STAGES.ANALYZING;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-brand-500/10 border border-brand-500/30
                          flex items-center justify-center">
            <ScanSearch className="w-5 h-5 text-brand-400" />
          </div>
          <h1 className="font-display font-bold text-3xl text-white">Image Analysis</h1>
        </div>
        <p className="text-slate-400 font-body">
          Upload an image to determine if it's authentic or AI-generated / manipulated.
        </p>
      </div>

      {/* Upload box */}
      <div className="glass rounded-2xl p-6 mb-5">
        <UploadBox
          onFileSelect={setFile}
          selectedFile={file}
          onClear={handleReset}
        />
      </div>

      {/* Progress bar */}
      {isLoading && (
        <div className="glass rounded-2xl px-6 py-5 mb-5 animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <svg className="animate-spin w-4 h-4 text-brand-400" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" className="opacity-75" />
              </svg>
              <span className="text-sm font-body text-slate-300">
                {stage === STAGES.UPLOADING ? "Uploading image…" : "AI model analyzing…"}
              </span>
            </div>
            <span className="text-sm font-mono text-brand-400">{progress}%</span>
          </div>
          <div className="h-1.5 w-full bg-surface-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-brand-500 transition-all duration-300
                         shadow-[0_0_10px_rgba(14,165,233,0.5)]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 font-body mt-2">
            The CNN model is processing your image — this may take a few seconds.
          </p>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-3 mb-8">
        <button
          onClick={handleAnalyze}
          disabled={!file || isLoading || stage === STAGES.DONE}
          className="btn-primary flex-1 flex items-center justify-center gap-2
                     disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" className="opacity-75" />
              </svg>
              Analyzing…
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Analyze Image
            </>
          )}
        </button>

        {(file || result) && (
          <button
            onClick={handleReset}
            className="btn-outline flex items-center gap-2 px-5"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        )}
      </div>

      {/* Result */}
      {result && stage === STAGES.DONE && (
        <ResultCard detection={result} />
      )}

      {/* Tips */}
      {stage === STAGES.IDLE && !file && (
        <div className="glass rounded-2xl p-5 mt-2">
          <h3 className="font-display font-semibold text-white mb-3 text-sm">Tips for best results</h3>
          <ul className="space-y-2">
            {[
              "Use full-resolution images when possible",
              "Works best on portrait, scene, and news images",
              "JPEG, PNG, WebP and BMP formats are supported",
              "The model was trained on common deepfake and manipulation patterns",
            ].map((tip) => (
              <li key={tip} className="flex items-start gap-2">
                <span className="text-brand-400 mt-0.5 text-xs">▸</span>
                <span className="text-sm text-slate-400 font-body">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
