import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Shield, ScanSearch, Clock, LayoutDashboard, LogOut, Menu, X, Settings } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const NAV_LINKS = [
  { to: "/dashboard", label: "Dashboard",  icon: LayoutDashboard },
  { to: "/detect",    label: "Detect",     icon: ScanSearch },
  { to: "/history",   label: "History",    icon: Clock },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const location         = useLocation();
  const navigate         = useNavigate();
  const [open, setOpen]  = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 glass border-b border-brand-500/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/30
                            flex items-center justify-center group-hover:border-brand-400
                            transition-colors duration-200">
              <Shield className="w-4 h-4 text-brand-400" />
            </div>
            <span className="font-display font-bold text-lg text-white">
              Fake<span className="text-brand-400">Shield</span>
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-body
                            transition-all duration-200 ${
                  isActive(to)
                    ? "bg-brand-500/15 text-brand-300 border border-brand-500/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-surface-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
            {user?.role === "admin" && (
              <Link
                to="/admin"
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-body
                            transition-all duration-200 ${
                  isActive("/admin")
                    ? "bg-violet-500/15 text-violet-300 border border-violet-500/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-surface-800"
                }`}
              >
                <Settings className="w-4 h-4" />
                Admin
              </Link>
            )}
          </div>

          {/* User + Logout */}
          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-800 border border-surface-700">
              <div className="w-6 h-6 rounded-full bg-brand-500/20 flex items-center justify-center">
                <span className="text-xs font-bold text-brand-400">
                  {user?.name?.[0]?.toUpperCase()}
                </span>
              </div>
              <span className="text-sm text-slate-300 font-body">{user?.name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm
                         text-slate-400 hover:text-danger-400 hover:bg-danger-500/10
                         border border-transparent hover:border-danger-500/20
                         transition-all duration-200"
            >
              <LogOut className="w-4 h-4" />
              <span className="font-body">Logout</span>
            </button>
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-surface-800"
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden border-t border-surface-800 px-4 py-3 space-y-1 animate-fade-in">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-body
                          transition-colors ${
                isActive(to)
                  ? "bg-brand-500/15 text-brand-300"
                  : "text-slate-400 hover:text-white hover:bg-surface-800"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
          {user?.role === "admin" && (
            <Link to="/admin" onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-body text-slate-400 hover:text-white hover:bg-surface-800">
              <Settings className="w-4 h-4" />Admin
            </Link>
          )}
          <div className="pt-2 border-t border-surface-800">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm
                         font-body text-danger-400 hover:bg-danger-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
