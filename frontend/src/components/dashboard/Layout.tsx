import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { 
  Shield, LayoutDashboard, PhoneCall, AlertTriangle, 
  MessageSquareWarning, Compass, MessageSquareCode, 
  Briefcase, Settings, Users, LogOut, Menu, X, Bell, User
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'AI Call Scanner', path: '/call-scanner', icon: PhoneCall },
    { name: 'Digital Arrest', path: '/digital-arrest', icon: AlertTriangle },
    { name: 'Message Scanner', path: '/message-scanner', icon: MessageSquareWarning },
    { name: 'Threat Center', path: '/threat-center', icon: Compass },
    { name: 'AI Assistant', path: '/assistant', icon: MessageSquareCode },
    { name: 'Cases', path: '/cases', icon: Briefcase },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  // If user is admin, append Admin dashboard page link
  if (user?.role === 'admin') {
    navItems.push({ name: 'Admin Operations', path: '/admin', icon: Users });
  }

  const notifications = [
    { id: 1, text: '⚠️ Critical threat detected: Phishing KYC link flagged', time: '10m ago' },
    { id: 2, text: '📞 Voice spoof call scan saved in Cases', time: '1h ago' },
    { id: 3, text: '🛡️ System protection index updated to 98%', time: '4h ago' }
  ];

  return (
    <div className="h-screen bg-cyber-bg text-slate-200 relative flex overflow-hidden">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 cyber-grid opacity-30 pointer-events-none z-0" />

      {/* Sidebar Nav */}
      <aside className={`glass-panel border-r border-cyber-border/40 flex flex-col z-30 transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'} relative`}>
        {/* Sidebar Header Brand */}
        <div className="h-16 flex items-center px-5 border-b border-cyber-border/40 gap-3">
          <Shield className="w-8 h-8 text-cyber-cyan animate-pulse" />
          {isSidebarOpen && (
            <span className="font-heading text-lg font-bold tracking-widest bg-gradient-to-r from-cyber-cyan to-cyber-purple bg-clip-text text-transparent">
              SENTINEL AI
            </span>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center px-3 py-2.5 rounded-md transition-all duration-200 group relative ${
                  isActive 
                    ? 'bg-cyber-cyan/15 text-cyber-cyan border-l-2 border-cyber-cyan font-semibold' 
                    : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-100'
                }`}
              >
                <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                {isSidebarOpen && <span className="ml-3 font-sans text-sm">{item.name}</span>}
                {!isSidebarOpen && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-cyber-card border border-cyber-border rounded text-xs whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                    {item.name}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User profile details at bottom */}
        <div className="p-4 border-t border-cyber-border/40 space-y-2">
          {isSidebarOpen && (
            <div className="bg-slate-900/60 p-3 rounded-md border border-cyber-border/20 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-cyber-cyan/20 border border-cyber-cyan/40 flex items-center justify-center">
                <User className="w-4 h-4 text-cyber-cyan" />
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-slate-100 truncate">{user?.name || 'Security Analyst'}</p>
                <p className="text-[10px] text-slate-400 truncate">{user?.email || 'analyst@sentinel.ai'}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-3 py-2 rounded-md text-slate-400 hover:bg-cyber-danger/10 hover:text-cyber-danger transition-colors font-semibold"
          >
            <LogOut className="w-5 h-5" />
            {isSidebarOpen && <span className="ml-3 text-sm">Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Panel Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        {/* Top Navbar */}
        <header className="h-16 glass-panel border-b border-cyber-border/40 flex items-center justify-between px-6 relative z-20">
          <div className="flex items-center gap-4">
            <button onClick={toggleSidebar} className="text-slate-400 hover:text-slate-100 transition-colors">
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="font-heading text-lg font-bold uppercase tracking-wider text-slate-300">
              System Shield Mode: <span className="text-cyber-success text-glow-cyan animate-pulse">ACTIVE</span>
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Search Input Widget */}
            <div className="relative hidden md:block">
              <input
                type="text"
                placeholder="Search threat indicators..."
                className="bg-slate-900/80 border border-cyber-border text-xs rounded-md pl-3 pr-10 py-1.5 focus:outline-none focus:border-cyber-cyan w-64 text-slate-200 transition-all font-sans"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-500 uppercase tracking-widest font-mono">SOC</span>
            </div>

            {/* Notification alert Bell */}
            <div className="relative flex items-center">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition-colors relative"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-0 right-0 w-2 h-2 bg-cyber-danger rounded-full" />
              </button>
            </div>

            {/* Status Indicator */}
            <div className="flex items-center gap-2 bg-slate-900/80 px-3 py-1.5 rounded-md border border-cyber-border/60">
              <span className="w-2.5 h-2.5 rounded-full bg-cyber-cyan animate-pulse" />
              <span className="text-[10px] uppercase font-bold tracking-widest text-cyber-cyan">SOC V2.0</span>
            </div>
          </div>
        </header>

        {showNotifications && (
          <div className="fixed top-20 right-6 z-[70] w-80 max-h-[80vh] overflow-hidden rounded-lg border border-cyber-border bg-cyber-card shadow-2xl">
            <div className="flex items-center justify-between border-b border-cyber-border/60 bg-slate-900/80 p-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Live Alerts Feed</span>
              <button onClick={() => setShowNotifications(false)} className="text-slate-500 hover:text-slate-300">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto divide-y divide-cyber-border/40">
              {notifications.map((n) => (
                <div key={n.id} className="p-3 transition-colors hover:bg-slate-800/40">
                  <p className="text-xs text-slate-300">{n.text}</p>
                  <span className="mt-1 block text-[10px] text-slate-500">{n.time}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Scrollable Page Wrapper */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
