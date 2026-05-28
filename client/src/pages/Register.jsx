import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, Eye, EyeOff, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import toast from "react-hot-toast";

export default function Register() {
  const [form,    setForm]    = useState({ name: "", email: "", password: "", confirm: "" });
  const [show,    setShow]    = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate      = useNavigate();

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success("Account created! Welcome.");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err?.response?.data?.error || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const strength = form.password.length === 0 ? 0
                 : form.password.length < 6    ? 1
                 : form.password.length < 10   ? 2
                 :                               3;
  const strengthLabel = ["", "Weak", "Fair", "Strong"];
  const strengthColor = ["", "bg-danger-500", "bg-yellow-500", "bg-success-500"];

  return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center px-4
                    bg-hero-glow relative">
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-15 pointer-events-none" />

      <div className="relative z-10 w-full max-w-md">
        <div className="glass rounded-3xl p-8 sm:p-10">
          <div className="flex justify-center mb-8">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/30
                              flex items-center justify-center">
                <Shield className="w-5 h-5 text-brand-400" />
              </div>
              <span className="font-display font-bold text-2xl text-white">
                Fake<span className="text-brand-400">Shield</span>
              </span>
            </div>
          </div>

          <h1 className="font-display font-bold text-2xl text-white mb-1 text-center">
            Create Account
          </h1>
          <p className="text-slate-400 font-body text-sm text-center mb-8">
            Join FakeShield and start detecting fake images
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-body text-slate-300 mb-1.5">Full Name</label>
              <input name="name" type="text" required value={form.name}
                onChange={handleChange} placeholder="Jane Doe" className="input" />
            </div>

            <div>
              <label className="block text-sm font-body text-slate-300 mb-1.5">Email</label>
              <input name="email" type="email" required value={form.email}
                onChange={handleChange} placeholder="you@example.com" className="input" />
            </div>

            <div>
              <label className="block text-sm font-body text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <input name="password" type={show ? "text" : "password"}
                  required value={form.password}
                  onChange={handleChange} placeholder="Min. 6 characters" className="input pr-12" />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2
                             text-slate-500 hover:text-slate-300 transition-colors">
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {form.password.length > 0 && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex gap-1 flex-1">
                    {[1,2,3].map((s) => (
                      <div key={s}
                        className={`h-1 flex-1 rounded-full transition-colors duration-300
                                    ${strength >= s ? strengthColor[strength] : "bg-surface-700"}`} />
                    ))}
                  </div>
                  <span className="text-xs font-mono text-slate-400">{strengthLabel[strength]}</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-body text-slate-300 mb-1.5">Confirm Password</label>
              <input name="confirm" type="password" required value={form.confirm}
                onChange={handleChange} placeholder="Re-enter password"
                className={`input ${form.confirm && form.confirm !== form.password
                  ? "border-danger-500 focus:border-danger-400" : ""}`} />
              {form.confirm && form.confirm !== form.password && (
                <p className="text-xs text-danger-400 font-body mt-1">Passwords do not match</p>
              )}
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2
                         disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                    <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" className="opacity-75" />
                  </svg>
                  Creating…
                </>
              ) : (
                <><UserPlus className="w-4 h-4" /> Create Account</>
              )}
            </button>
          </form>

          <p className="text-center text-sm font-body text-slate-500 mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-brand-400 hover:text-brand-300 underline underline-offset-2">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
