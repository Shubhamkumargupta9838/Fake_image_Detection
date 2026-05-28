import { Link } from "react-router-dom";
import { Shield, ScanSearch, Zap, Lock, Database, ChevronRight } from "lucide-react";

const FEATURES = [
  { icon: ScanSearch, title: "CNN-Powered Detection",  desc: "Deep convolutional neural network trained on thousands of real and manipulated images." },
  { icon: Zap,        title: "Instant Analysis",       desc: "Get results in seconds — upload, analyze, and know if your image is authentic or fake." },
  { icon: Lock,       title: "Secure & Private",       desc: "JWT-secured accounts. Your images are analyzed and stored securely in the cloud." },
  { icon: Database,   title: "Full History",           desc: "Track every scan in your personal history dashboard with filters and details." },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-surface-950 relative overflow-x-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-hero-glow pointer-events-none" />
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-20 pointer-events-none" />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between max-w-7xl mx-auto px-6 py-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/30 flex items-center justify-center">
            <Shield className="w-4 h-4 text-brand-400" />
          </div>
          <span className="font-display font-bold text-xl text-white">
            Fake<span className="text-brand-400">Shield</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login"    className="btn-outline py-2 px-5 text-sm">Log In</Link>
          <Link to="/register" className="btn-primary py-2 px-5 text-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pt-20 pb-28 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full
                        bg-brand-500/10 border border-brand-500/20 mb-8">
          <div className="w-2 h-2 rounded-full bg-brand-400 animate-pulse-slow" />
          <span className="text-xs font-mono text-brand-300 tracking-wide">
            AI-Powered Image Authenticity Detection
          </span>
        </div>

        <h1 className="font-display font-extrabold text-5xl md:text-7xl leading-tight mb-6">
          Is your image{" "}
          <span className="text-gradient">real or fake?</span>
        </h1>

        <p className="text-lg md:text-xl text-slate-400 font-body max-w-2xl mx-auto mb-10 leading-relaxed">
          FakeShield uses a trained CNN model to detect deepfakes and manipulated images
          with high confidence — in seconds.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/register"
            className="btn-primary flex items-center gap-2 text-base px-8 py-3.5 glow-brand">
            Start Analyzing <ChevronRight className="w-4 h-4" />
          </Link>
          <Link to="/login" className="btn-outline text-base px-8 py-3.5">
            Sign In
          </Link>
        </div>

        {/* Stat pills */}
        <div className="flex flex-wrap justify-center gap-4 mt-14">
          {[
            ["CNN Model", "Trained"],
            ["Detection", "REAL / FAKE"],
            ["Confidence", "Score"],
            ["History", "Tracking"],
          ].map(([label, value]) => (
            <div key={label}
              className="glass px-5 py-3 rounded-xl flex items-center gap-3">
              <span className="text-xs text-slate-500 font-body">{label}</span>
              <span className="text-sm font-mono font-semibold text-brand-300">{value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-24">
        <h2 className="font-display font-bold text-3xl text-center text-white mb-12">
          Why FakeShield?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title}
              className="glass rounded-2xl p-6 flex flex-col gap-4
                         hover:border-brand-500/30 transition-all duration-300 group">
              <div className="w-11 h-11 rounded-xl bg-brand-500/10 border border-brand-500/20
                              flex items-center justify-center
                              group-hover:border-brand-400 group-hover:bg-brand-500/15 transition-all">
                <Icon className="w-5 h-5 text-brand-400" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-white mb-1">{title}</h3>
                <p className="text-sm text-slate-400 font-body leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 pb-24 text-center">
        <div className="glass rounded-3xl p-10 border-glow">
          <h2 className="font-display font-bold text-3xl text-white mb-4">
            Ready to detect fake images?
          </h2>
          <p className="text-slate-400 font-body mb-8">
            Create a free account and start analyzing images instantly.
          </p>
          <Link to="/register" className="btn-primary px-10 py-3.5 text-base">
            Create Free Account
          </Link>
        </div>
      </section>

      <footer className="relative z-10 text-center pb-10 text-xs text-slate-600 font-body">
        FakeShield — Capstone Project © {new Date().getFullYear()}
      </footer>
    </div>
  );
}
