import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { CyberCard } from '../components/ui/CyberCard';
import { 
  Users, ShieldAlert, Cpu, Heart, CheckCircle, 
  Settings as SettingIcon, Database, ArrowRight
} from 'lucide-react';
import axios from 'axios';

export const AdminDashboard: React.FC = () => {
  const { token } = useAuthStore();
  const [users, setUsers] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAdminData = async () => {
      setLoading(true);
      const headers = { Authorization: `Bearer ${token}` };
      try {
        const [usersRes, analyticsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/admin/users', { headers }),
          axios.get('http://localhost:5000/api/admin/analytics', { headers })
        ]);
        setUsers(usersRes.data);
        setAnalytics(analyticsRes.data);
      } catch (err) {
        console.error('Error fetching admin data:', err);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchAdminData();
  }, [token]);

  const getRoleBadge = (role: string) => {
    if (role === 'admin') return 'bg-cyber-danger/20 text-cyber-danger border-cyber-danger';
    return 'bg-cyber-cyan/20 text-cyber-cyan border-cyber-cyan';
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-wider uppercase text-slate-100 flex items-center gap-3">
          <Users className="w-8 h-8 text-cyber-cyan animate-pulse" /> Admin Operations Center
        </h1>
        <p className="text-xs text-slate-400 font-sans tracking-wide mt-1">Enterprise system analytics, server health trackers, and users logs directory.</p>
      </div>

      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <CyberCard title="Active Threats Checked" badge="Security">
            <p className="text-3xl font-extrabold font-heading text-cyber-danger text-glow-cyan mt-2">{analytics.activeThreats}</p>
            <p className="text-[10px] text-slate-400 mt-1">Under continuous scanning</p>
          </CyberCard>

          <CyberCard title="Total Neutralized" badge="Mitigations">
            <p className="text-3xl font-extrabold font-heading text-cyber-success text-glow-cyan mt-2">{analytics.totalThreatsBlocked}</p>
            <p className="text-[10px] text-slate-400 mt-1">+142 items this cycle</p>
          </CyberCard>

          <CyberCard title="AI Co-Processor Load" badge="AI Engine">
            <p className="text-3xl font-extrabold font-heading text-cyber-purple text-glow-cyan mt-2">{analytics.serverLoad}</p>
            <p className="text-[10px] text-slate-400 mt-1">Active nodes balance stable</p>
          </CyberCard>

          <CyberCard title="Database Core Health" badge="Server State">
            <div className="flex items-center gap-2 mt-3">
              <Heart className="w-6 h-6 text-cyber-success animate-pulse" />
              <span className="text-xs font-bold text-cyber-success font-heading uppercase">HEALTHY</span>
            </div>
            <p className="text-[9px] text-slate-400 font-mono mt-1.5 truncate">MODE: {analytics.databaseStatus}</p>
          </CyberCard>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* User directory database table */}
        <div className="lg:col-span-2">
          <CyberCard title="Registered Security Accounts" badge="Users Log">
            <div className="overflow-x-auto w-full">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-cyber-border text-slate-500 font-mono uppercase tracking-widest text-[9px]">
                    <th className="py-2.5 px-3">Identity Name</th>
                    <th className="py-2.5 px-3">Email Address</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">Active Sessions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyber-border/20 text-slate-300">
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-500 font-mono">Synchronizing directories...</td>
                    </tr>
                  ) : users.length > 0 ? (
                    users.map((usr) => (
                      <tr key={usr.id} className="hover:bg-slate-900/30 transition-colors">
                        <td className="py-2.5 px-3 font-bold text-slate-100">{usr.name}</td>
                        <td className="py-2.5 px-3 font-mono text-[11px]">{usr.email}</td>
                        <td className="py-2.5 px-3">
                          <span className={`text-[8px] uppercase tracking-widest px-1.5 py-0.5 rounded border font-bold ${getRoleBadge(usr.role)}`}>
                            {usr.role}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-center">{usr.activeSessions}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-500 font-mono">No accounts found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CyberCard>
        </div>

        {/* Global Threat Distribution details list */}
        <div className="lg:col-span-1">
          <CyberCard title="Dossier Categories Feed" badge="Forensics">
            {analytics && (
              <div className="space-y-4">
                <div className="bg-slate-900/60 p-3 rounded border border-cyber-border/40 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Digital Arrest Threats</span>
                    <span className="font-bold text-cyber-danger font-heading">{analytics.threatTypesDistribution.digital_arrest}%</span>
                  </div>
                  <div className="h-1 bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-cyber-danger" style={{ width: `${analytics.threatTypesDistribution.digital_arrest}%` }} />
                  </div>
                </div>

                <div className="bg-slate-900/60 p-3 rounded border border-cyber-border/40 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Vishing Spoof Calls</span>
                    <span className="font-bold text-cyber-warning font-heading">{analytics.threatTypesDistribution.vishing}%</span>
                  </div>
                  <div className="h-1 bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-cyber-warning" style={{ width: `${analytics.threatTypesDistribution.vishing}%` }} />
                  </div>
                </div>

                <div className="bg-slate-900/60 p-3 rounded border border-cyber-border/40 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">KYC Phishing Links</span>
                    <span className="font-bold text-cyber-purple font-heading">{analytics.threatTypesDistribution.phishing}%</span>
                  </div>
                  <div className="h-1 bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-cyber-purple" style={{ width: `${analytics.threatTypesDistribution.phishing}%` }} />
                  </div>
                </div>
              </div>
            )}
          </CyberCard>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
