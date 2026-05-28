import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import Navbar     from "./components/Navbar.jsx";
import Login      from "./pages/Login.jsx";
import Register   from "./pages/Register.jsx";
import Detect     from "./pages/Detect.jsx";
import Dashboard  from "./pages/Dashboard.jsx";
import History    from "./pages/History.jsx";
import AdminPanel from "./pages/AdminPanel.jsx";
import Landing    from "./pages/Landing.jsx";

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center text-brand-400 text-lg font-display">Loading…</div>;
  return user ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user)          return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? <Navigate to="/dashboard" replace /> : children;
};

export default function App() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-surface-950">
      {user && <Navbar />}
      <Routes>
        <Route path="/"         element={<PublicRoute><Landing /></PublicRoute>} />
        <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/detect"    element={<PrivateRoute><Detect /></PrivateRoute>} />
        <Route path="/history"   element={<PrivateRoute><History /></PrivateRoute>} />
        <Route path="/admin"     element={<AdminRoute><AdminPanel /></AdminRoute>} />

        <Route path="*" element={<Navigate to={user ? "/dashboard" : "/"} replace />} />
      </Routes>
    </div>
  );
}
