import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Dashboard } from './pages/Dashboard';
import { Alerts } from './pages/Alerts';
import { Login } from './pages/Login';
import { Sessions } from './pages/Sessions';
import { Chatbot } from './pages/Chatbot';
import { AuditLog } from './pages/AuditLog';
import { Settings } from './pages/Settings';
import { ChatWidget } from './components/ChatWidget';
import { isAuthenticated } from './utils/jwtUtil';
import { Shield, LayoutDashboard, AlertTriangle, Settings as SettingsIcon, LogOut, Users, Bot, FileText, Search, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';

const queryClient = new QueryClient();

const ProtectedRoute = () => {
  if (!isAuthenticated()) return <Navigate to="/login" replace />;
  return (
    <div className="flex min-h-screen bg-background text-secondary-900 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-surface border-r border-secondary-200 flex flex-col fixed h-full z-20 shadow-soft">
        <div className="p-6 flex items-center space-x-3">
          <Shield className="w-8 h-8 text-primary-500" />
          <div>
            <span className="text-xl font-bold tracking-tight text-secondary-900 block">CRON-X</span>
            <span className="text-xs text-secondary-500 font-medium">SOC Dashboard</span>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4">
          <NavLink to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavLink to="/alerts" icon={AlertTriangle} label="Alerts" />
          <NavLink to="/sessions" icon={Users} label="Sessions" />
          <NavLink to="/chatbot" icon={Bot} label="Chatbot" />
          <NavLink to="/audit" icon={FileText} label="Audit Log" />
          <div className="pt-4 mt-4 border-t border-secondary-200">
            <NavLink to="/settings" icon={SettingsIcon} label="Settings" />
          </div>
        </nav>

        <div className="p-4 border-t border-secondary-200">
          <button
            onClick={() => { localStorage.removeItem('authToken'); window.location.href = '/login'; }}
            className="flex items-center space-x-3 text-secondary-500 hover:text-red-600 hover:bg-red-50 w-full px-4 py-3 rounded-lg transition-all duration-200"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-surface border-b border-secondary-200 flex items-center justify-between px-8 sticky top-0 z-10 shadow-sm">
          <div className="flex items-center space-x-4">
            <span className="bg-accent-safe/10 text-accent-safe px-3 py-1 rounded-full text-xs font-bold flex items-center">
              <div className="w-2 h-2 bg-accent-safe rounded-full mr-2 animate-pulse"></div>
              System Active
            </span>
          </div>

          <div className="flex items-center space-x-6">
            <div className="relative w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
              <input
                type="text"
                placeholder="Search incidents..."
                className="w-full bg-secondary-50 border border-secondary-200 rounded-lg pl-10 pr-4 py-2 text-sm text-secondary-900 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            <button className="relative text-secondary-500 hover:text-primary-500 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-surface"></span>
            </button>

            <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold text-sm shadow-md cursor-pointer">
              AD
            </div>
          </div>
        </header>

        <div className="p-8 overflow-y-auto bg-background flex-1">
          <div className="max-w-7xl mx-auto pb-20">
            <Outlet />
          </div>
        </div>
      </main>

      {/* Persistent Widget */}
      <ChatWidget />
    </div>
  );
};

const NavLink = ({ to, icon: Icon, label }: any) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      className={clsx(
        "flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group font-medium",
        isActive
          ? "bg-primary-500 text-white shadow-md shadow-primary-500/30"
          : "text-secondary-600 hover:bg-secondary-100 hover:text-secondary-900"
      )}
    >
      <Icon className={clsx("w-5 h-5", isActive ? "text-white" : "text-secondary-400 group-hover:text-secondary-600")} />
      <span>{label}</span>
    </Link>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/sessions" element={<Sessions />} />
            <Route path="/chatbot" element={<Chatbot />} />
            <Route path="/audit" element={<AuditLog />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
