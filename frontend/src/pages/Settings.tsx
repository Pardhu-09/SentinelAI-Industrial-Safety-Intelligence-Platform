import React, { useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { CyberCard } from '../components/ui/CyberCard';
import { 
  Settings as SettingsIcon, Shield, Smartphone, 
  Lock, Eye, CheckCircle, SmartphoneIcon
} from 'lucide-react';

export const Settings: React.FC = () => {
  const { user, toggle2FA } = useAuthStore();
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [twoFA, setTwoFA] = useState(user?.twoFAEnabled || false);
  const [msg, setMsg] = useState('');

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMsg('Passwords do not match.');
      return;
    }
    setMsg('Password modified successfully.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setMsg(''), 2500);
  };

  const handleToggle2FA = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setTwoFA(checked);
    toggle2FA(checked);
    setMsg(checked ? 'Two-Factor Authentication is active.' : 'Two-Factor Authentication deactivated.');
    setTimeout(() => setMsg(''), 2500);
  };

  const sessions = [
    { device: 'MacBook Pro 16" • Chrome', location: 'Delhi, India', status: 'Active Session', isCurrent: true },
    { device: 'iPhone 15 Pro • Safari', location: 'Delhi, India', status: '2 hours ago', isCurrent: false },
    { device: 'Windows Desktop • Edge', location: 'Patna, India', status: '3 days ago', isCurrent: false },
  ];

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-wider uppercase text-slate-100 flex items-center gap-3">
          <SettingsIcon className="w-8 h-8 text-cyber-cyan" /> Profile Settings & Gateway Security
        </h1>
        <p className="text-xs text-slate-400 font-sans tracking-wide mt-1">Configure credentials, session logs, and bypass authorization keys.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Card & 2FA toggles */}
        <div className="lg:col-span-1 space-y-6">
          <CyberCard title="Identity Profile" badge="Account">
            <div className="space-y-4">
              <div className="flex items-center gap-3 bg-slate-900/60 p-3 rounded border border-cyber-border/40 text-xs">
                <div className="w-10 h-10 rounded-full bg-cyber-cyan/15 border border-cyber-cyan/35 flex items-center justify-center font-bold text-cyber-cyan uppercase font-heading text-lg">
                  {user?.name?.[0] || 'A'}
                </div>
                <div>
                  <h4 className="font-bold text-slate-200 uppercase tracking-wider">{user?.name || 'Security Analyst'}</h4>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">{user?.email || 'analyst@sentinel.ai'}</p>
                </div>
              </div>

              {/* 2FA Mode Toggle switch */}
              <div className="bg-slate-900/60 p-4 rounded border border-cyber-border/40 space-y-3">
                <div className="flex justify-between items-center">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-cyber-cyan" /> Two-Factor Authentication
                    </h4>
                    <p className="text-[10px] text-slate-500 font-sans">Forces OTP verification check at login.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={twoFA}
                      onChange={handleToggle2FA}
                      className="sr-only peer" 
                    />
                    <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyber-cyan peer-checked:after:bg-cyber-bg" />
                  </label>
                </div>
              </div>
            </div>
          </CyberCard>

          {/* Device logs sessions list */}
          <CyberCard title="Active Session Pools" badge="Sessions">
            <div className="space-y-3">
              {sessions.map((ses, idx) => (
                <div key={idx} className="bg-slate-900/60 p-3 rounded border border-cyber-border/20 text-xs flex items-start gap-3">
                  <Smartphone className="w-5 h-5 text-slate-400 mt-0.5" />
                  <div className="flex-1 overflow-hidden">
                    <div className="flex justify-between">
                      <p className="font-bold text-slate-200 truncate">{ses.device}</p>
                      {ses.isCurrent && <span className="text-[8px] bg-cyber-success/20 text-cyber-success border border-cyber-success px-1 py-0.5 rounded font-mono uppercase tracking-widest">Active</span>}
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">{ses.location}</p>
                    <p className="text-[9px] text-slate-500 font-mono mt-1">{ses.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </CyberCard>
        </div>

        {/* Change password forms */}
        <div className="lg:col-span-2 space-y-6">
          <CyberCard title="Access Key Credentials" badge="Modify Password">
            <form onSubmit={handlePasswordChange} className="space-y-4 max-w-lg font-sans">
              <div className="space-y-3">
                
                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Current Security Key</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="password"
                      placeholder="Enter current password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                      className="w-full bg-slate-950 border border-cyber-border rounded px-3 py-2 pl-10 text-xs focus:outline-none focus:border-cyber-cyan text-slate-200"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">New Security Key</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="password"
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      className="w-full bg-slate-950 border border-cyber-border rounded px-3 py-2 pl-10 text-xs focus:outline-none focus:border-cyber-cyan text-slate-200"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Confirm Security Key</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="password"
                      placeholder="Verify new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="w-full bg-slate-950 border border-cyber-border rounded px-3 py-2 pl-10 text-xs focus:outline-none focus:border-cyber-cyan text-slate-200"
                    />
                  </div>
                </div>

              </div>

              {msg && <p className="text-xs text-center py-2 px-3 rounded bg-slate-900 border border-cyber-cyan text-cyber-cyan flex items-center justify-center gap-2"><CheckCircle className="w-4 h-4" /> {msg}</p>}

              <button
                type="submit"
                className="px-6 py-2 bg-gradient-to-r from-cyber-cyan to-cyber-purple hover:brightness-110 active:scale-95 text-xs font-bold uppercase tracking-widest text-cyber-bg rounded transition-all shadow-[0_0_10px_rgba(0,229,255,0.2)]"
              >
                Modify Access Keys
              </button>
            </form>
          </CyberCard>
        </div>

      </div>
    </div>
  );
};

export default Settings;
