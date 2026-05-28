import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, ImageIcon, X, ZoomIn } from "lucide-react";

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
const ACCEPT   = { "image/jpeg": [], "image/png": [], "image/webp": [], "image/bmp": [] };

export default function UploadBox({ onFileSelect, selectedFile, onClear }) {
  const [preview, setPreview]   = useState(null);
  const [lightbox, setLightbox] = useState(false);

  const onDrop = useCallback(
    (accepted, rejected) => {
      if (rejected.length > 0) {
        const err = rejected[0].errors[0];
        if (err.code === "file-too-large")    alert("File exceeds 10 MB limit.");
        if (err.code === "file-invalid-type") alert("Only JPEG, PNG, WebP, BMP are supported.");
        return;
      }
      const file = accepted[0];
      if (!file) return;

      const url = URL.createObjectURL(file);
      setPreview(url);
      onFileSelect(file);
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept:    ACCEPT,
    maxSize:   MAX_SIZE,
    maxFiles:  1,
    multiple:  false,
  });

  const handleClear = (e) => {
    e.stopPropagation();
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    onClear();
  };

  const borderColor = isDragReject  ? "border-danger-500"
                    : isDragActive  ? "border-brand-400"
                    : selectedFile  ? "border-brand-500/40"
                    :                 "border-surface-700";

  const bgColor     = isDragActive  ? "bg-brand-500/5"
                    : isDragReject  ? "bg-danger-500/5"
                    :                 "bg-surface-900/40";

  return (
    <>
      <div
        {...getRootProps()}
        className={`relative group rounded-2xl border-2 border-dashed
                    transition-all duration-300 cursor-pointer overflow-hidden
                    ${borderColor} ${bgColor}
                    ${!selectedFile ? "min-h-[280px] flex items-center justify-center" : ""}`}
      >
        <input {...getInputProps()} />

        {/* Background grid when empty */}
        {!selectedFile && (
          <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-30 pointer-events-none" />
        )}

        {selectedFile && preview ? (
          /* ── Image Preview ─────────────────────────────────────────── */
          <div className="relative">
            <img
              src={preview}
              alt="Preview"
              className="w-full max-h-96 object-contain rounded-2xl"
            />

            {/* Scan overlay */}
            <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
              <div className="scan-line" />
            </div>

            {/* Top actions */}
            <div className="absolute top-3 right-3 flex gap-2">
              <button
                onClick={(e) => { e.stopPropagation(); setLightbox(true); }}
                className="p-2 rounded-lg bg-black/60 backdrop-blur-sm
                           text-slate-300 hover:text-white border border-white/10
                           transition-all duration-200 hover:bg-black/80"
                title="Enlarge"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={handleClear}
                className="p-2 rounded-lg bg-black/60 backdrop-blur-sm
                           text-slate-300 hover:text-danger-400 border border-white/10
                           transition-all duration-200 hover:bg-black/80"
                title="Remove"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* File info bar */}
            <div className="absolute bottom-0 left-0 right-0 px-4 py-3
                            bg-gradient-to-t from-black/80 to-transparent rounded-b-2xl">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-brand-400 flex-shrink-0" />
                <span className="text-sm text-slate-200 font-body truncate">
                  {selectedFile.name}
                </span>
                <span className="text-xs text-slate-400 font-mono ml-auto flex-shrink-0">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* ── Drop Zone ─────────────────────────────────────────────── */
          <div className="flex flex-col items-center gap-4 p-8 text-center">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center
                            transition-all duration-300
                            ${isDragActive
                              ? "bg-brand-500/20 border border-brand-400 glow-brand"
                              : "bg-surface-800 border border-surface-700 group-hover:border-brand-500/40"}`}>
              <Upload className={`w-8 h-8 transition-colors duration-300
                                  ${isDragActive ? "text-brand-400" : "text-slate-500 group-hover:text-brand-400"}`} />
            </div>

            <div>
              <p className="font-display font-semibold text-slate-200 text-lg">
                {isDragActive ? "Drop your image here" : "Drag & drop an image"}
              </p>
              <p className="text-slate-500 text-sm font-body mt-1">
                or{" "}
                <span className="text-brand-400 underline underline-offset-2">
                  browse files
                </span>
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {["JPEG", "PNG", "WebP", "BMP"].map((fmt) => (
                <span key={fmt}
                  className="px-2 py-0.5 rounded text-xs font-mono
                             bg-surface-800 border border-surface-700 text-slate-400">
                  {fmt}
                </span>
              ))}
            </div>
            <p className="text-xs text-slate-600 font-body">Max size: 10 MB</p>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && preview && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightbox(false)}
        >
          <button
            className="absolute top-4 right-4 p-2 rounded-lg bg-surface-800 text-slate-300
                       hover:text-white border border-surface-700 transition-colors"
            onClick={() => setLightbox(false)}
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={preview}
            alt="Full preview"
            className="max-w-full max-h-full rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
