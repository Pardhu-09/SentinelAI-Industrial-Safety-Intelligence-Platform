import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import { CyberCard } from '../components/ui/CyberCard';
import { ThreatRadar } from '../components/ui/ThreatRadar';
import { CyberWorldMap } from '../components/dashboard/CyberWorldMap';
import { ThreatIntelPanel } from '../components/dashboard/ThreatIntelPanel';
import {
  ShieldCheck, AlertOctagon, Activity, Cpu,
  RefreshCw, ShieldAlert, Globe, Zap, Users, TrendingUp,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
  LineChart, Line,
} from 'recharts';
import axios from 'axios';

// ─── Chart data ───────────────────────────────────────────────────────────────
const threatTimelineData = [
  { time: '10:00', threats: 12, blocked: 10 },
  { time: '11:00', threats: 19, blocked: 17 },
  { time: '12:00', threats: 32, blocked: 28 },
  { time: '13:00', threats: 15, blocked: 13 },
  { time: '14:00', threats: 45, blocked: 42 },
  { time: '15:00', threats: 28, blocked: 25 },
  { time: '16:00', threats: 55, blocked: 51 },
];

const weeklyTrendData = [
  { day: 'Mon', attacks: 320 },
  { day: 'Tue', attacks: 480 },
  { day: 'Wed', attacks: 390 },
  { day: 'Thu', attacks: 610 },
  { day: 'Fri', attacks: 530 },
  { day: 'Sat', attacks: 290 },
  { day: 'Sun', attacks: 445 },
];

const fraudDonutData = [
  { name: 'Digital Arrest', value: 38, fill: '#FF1744' },
  { name: 'Phishing',       value: 27, fill: '#F59E0B' },
  { name: 'Bank Fraud',     value: 20, fill: '#8B5CF6' },
  { name: 'Identity Theft', value: 15, fill: '#00E5FF' },
];

// ─── Animated counter hook ───────────────────────────────────────────────────
function useAnimatedCounter(target: number, duration = 1800): number {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.ceil(target / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setVal(target); clearInterval(timer); }
      else setVal(start);
    }, 16);
    return () => clearInterval(timer);
  }, [target]);
  return val;
}

// ─── Top metric card ─────────────────────────────────────────────────────────
interface MetricCardProps {
  title: string;
  rawValue: number;
  suffix?: string;
  prefix?: string;
  desc: string;
  icon: React.ElementType;
  color: string;
  glowColor: string;
  badge: string;
  badgeBg: string;
  status?: string;
  statusColor?: string;
  index: number;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title, rawValue, suffix, prefix, desc, icon: Icon, color, glowColor, badge, badgeBg, status, statusColor, index
}) => {
  const animated = useAnimatedCounter(rawValue);
  const displayVal = prefix
    ? `${prefix}${(animated >= 1000000 ? (animated / 1000000).toFixed(1) + 'M' : animated >= 1000 ? (animated / 1000).toFixed(0) + 'K' : animated)}`
    : `${animated >= 1000 ? animated.toLocaleString() : animated}${suffix || ''}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="glass-panel rounded-lg p-4 border relative overflow-hidden group hover:border-opacity-60 transition-all duration-300"
      style={{ borderColor: glowColor + '35', boxShadow: `0 0 20px ${glowColor}08` }}
    >
      {/* Corner accents */}
      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 rounded-tl" style={{ borderColor: glowColor + '70' }} />
      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 rounded-br" style={{ borderColor: glowColor + '70' }} />
      {/* Glow bg */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ background: `radial-gradient(ellipse at 50% 0%, ${glowColor}06 0%, transparent 70%)` }} />

      <div className="flex items-start justify-between relative z-10">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 rounded" style={{ background: glowColor + '15' }}>
              <Icon className="w-4 h-4" style={{ color: glowColor }} />
            </div>
            <span className="text-[9px] uppercase font-bold tracking-widest font-mono px-1.5 py-0.5 rounded"
              style={{ color: glowColor, background: badgeBg, border: `1px solid ${glowColor}30` }}>
              {badge}
            </span>
          </div>
          <p className="text-2xl font-extrabold tracking-wider font-heading" style={{ color }}>{displayVal}</p>
          <p className="text-[10px] text-slate-500 mt-1 font-mono">{desc}</p>
        </div>
        {status && (
          <div className="flex items-center gap-1.5 text-[8.5px] font-mono font-bold uppercase"
            style={{ color: statusColor }}>
            <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: statusColor }} />
            {status}
          </div>
        )}
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b"
        style={{ background: `linear-gradient(90deg, transparent, ${glowColor}60, transparent)` }} />
    </motion.div>
  );
};

// ─── Dashboard ────────────────────────────────────────────────────────────────
export const Dashboard: React.FC = () => {
  const { token } = useAuthStore();
  const [activeCasesCount, setActiveCasesCount] = useState(14);
  const [filterSeverity, setFilterSeverity] = useState('ALL');
  const [filterType, setFilterType] = useState('ALL');
  const [liveBlocked, setLiveBlocked] = useState(14560);
  const [protectedUsers, setProtectedUsers] = useState(1200000);

  // Fetch active cases
  useEffect(() => {
    if (!token) return;
    axios.get('http://localhost:5000/api/cases', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setActiveCasesCount(res.data.filter((c: any) => c.status === 'INVESTIGATING').length))
      .catch(() => {});
  }, [token]);

  // Live counter simulation
  useEffect(() => {
    const id = setInterval(() => {
      setLiveBlocked(prev => prev + Math.floor(Math.random() * 8) + 2);
      setProtectedUsers(prev => prev + Math.floor(Math.random() * 50));
    }, 3000);
    return () => clearInterval(id);
  }, []);

  const topMetrics = [
    {
      title: 'Global Threat Level',
      rawValue: 94, suffix: '%', desc: 'Threat index elevated — CRITICAL',
      icon: ShieldAlert, color: '#FF1744', glowColor: '#FF1744',
      badge: 'Critical', badgeBg: 'rgba(255,23,68,0.12)',
      status: 'Elevated', statusColor: '#FF1744', index: 0,
    },
    {
      title: 'Active Fraud Campaigns',
      rawValue: 247, desc: '+18 new campaigns today',
      icon: AlertOctagon, color: '#F59E0B', glowColor: '#F59E0B',
      badge: 'Realtime', badgeBg: 'rgba(245,158,11,0.12)',
      status: 'Active', statusColor: '#F59E0B', index: 1,
    },
    {
      title: 'AI Blocks Today',
      rawValue: liveBlocked, desc: 'Gemini-V2 engine active',
      icon: Zap, color: '#00E5FF', glowColor: '#00E5FF',
      badge: 'AI Node', badgeBg: 'rgba(0,229,255,0.12)',
      status: 'Online', statusColor: '#00FF88', index: 2,
    },
    {
      title: 'Protected Users',
      rawValue: protectedUsers, prefix: '', desc: 'Nationwide shield active',
      icon: Users, color: '#00FF88', glowColor: '#00FF88',
      badge: 'Shield', badgeBg: 'rgba(0,255,136,0.12)',
      status: 'Secure', statusColor: '#00FF88', index: 3,
    },
  ];

  return (
    <div className="space-y-5 font-sans">

      {/* ── Page Header ── */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-center">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-wider uppercase text-slate-100 flex items-center gap-3">
            <ShieldAlert className="w-8 h-8 text-cyber-cyan" />
            Operations Command Center
          </h1>
          <p className="text-xs text-slate-500 font-mono tracking-widest mt-1 uppercase">
            ● Real-time Cyber Fraud Intelligence &amp; Global Threat Defense System
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-cyber-success bg-cyber-success/10 border border-cyber-success/30 px-3 py-1.5 rounded">
            <div className="w-1.5 h-1.5 rounded-full bg-cyber-success animate-pulse" />
            ALL SYSTEMS NOMINAL
          </div>
          <button
            onClick={() => window.location.reload()}
            className="p-2 rounded bg-slate-900/80 border border-cyber-border hover:border-cyber-cyan/50 text-slate-400 hover:text-slate-100 transition-all flex items-center gap-2 text-xs uppercase tracking-wider font-bold"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>
      </motion.div>

      {/* ── Top Metric Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {topMetrics.map((m, i) => (
          <MetricCard key={m.title} {...m} index={i} />
        ))}
      </div>

      {/* ── CENTER: Map (70%) + Intel Panel (30%) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-5">

        {/* Vector Attack Map — 70% */}
        <motion.div
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
          className="lg:col-span-7"
        >
          <div className="glass-panel rounded-lg border border-cyber-border/40 overflow-hidden">
            {/* Card header */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-cyber-border/40">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-cyber-cyan" />
                <span className="font-heading font-bold text-base uppercase tracking-wider text-slate-200">Vector Attack Map</span>
                <span className="text-[9px] uppercase font-bold font-mono px-1.5 py-0.5 rounded bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan tracking-widest">Global Nodes</span>
              </div>
              {/* Filters */}
              <div className="flex items-center gap-2">
                <select
                  value={filterType}
                  onChange={e => setFilterType(e.target.value)}
                  className="bg-slate-900 border border-cyber-border/60 text-[10px] text-slate-300 px-2 py-1 rounded focus:outline-none focus:border-cyber-cyan font-mono"
                >
                  <option value="ALL">All Threats</option>
                  <option value="Digital Arrest">Digital Arrest</option>
                  <option value="Phishing">Phishing</option>
                  <option value="Bank">Bank Fraud</option>
                  <option value="Identity">Identity Theft</option>
                  <option value="Ransomware">Ransomware</option>
                </select>
                <select
                  value={filterSeverity}
                  onChange={e => setFilterSeverity(e.target.value)}
                  className="bg-slate-900 border border-cyber-border/60 text-[10px] text-slate-300 px-2 py-1 rounded focus:outline-none focus:border-cyber-cyan font-mono"
                >
                  <option value="ALL">All Severity</option>
                  <option value="CRITICAL">Critical</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>
            </div>
            <CyberWorldMap filterSeverity={filterSeverity} filterType={filterType} />
          </div>
        </motion.div>

        {/* Live Threat Intel Panel — 30% */}
        <motion.div
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
          className="lg:col-span-3 overflow-y-auto"
          style={{ maxHeight: 580 }}
        >
          <ThreatIntelPanel />
        </motion.div>
      </div>

      {/* ── Bottom Row: Charts ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

        {/* Threat Wave Area Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full h-full"
        >
          <CyberCard title="Threat Incident Wave (24h)" badge="Monitoring" className="h-full flex flex-col rounded-xl border border-cyber-border/50 bg-slate-900/70 shadow-[0_0_25px_rgba(0,229,255,0.08)]">
            <div className="h-52 w-full mt-3 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={threatTimelineData}>
                  <defs>
                    <linearGradient id="gradThreats" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#FF1744" stopOpacity={0.35}/>
                      <stop offset="95%" stopColor="#FF1744" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="gradBlocked" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#00FF88" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#00FF88" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                  <XAxis dataKey="time" stroke="#475569" fontSize={9} tick={{ fontFamily: 'monospace' }} />
                  <YAxis stroke="#475569" fontSize={9} tick={{ fontFamily: 'monospace' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#00e5ff40', borderRadius: '6px', fontFamily: 'monospace', fontSize: 10 }} />
                  <Area type="monotone" dataKey="threats" stroke="#FF1744" strokeWidth={1.5} fillOpacity={1} fill="url(#gradThreats)" name="Threats" />
                  <Area type="monotone" dataKey="blocked" stroke="#00FF88" strokeWidth={1.5} fillOpacity={1} fill="url(#gradBlocked)" name="Blocked" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CyberCard>
        </motion.div>

        {/* Weekly Attack Trend Line Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}
          className="w-full h-full"
        >
          <CyberCard title="7-Day Attack Trend" badge="Weekly" className="h-full flex flex-col rounded-xl border border-cyber-border/50 bg-slate-900/70 shadow-[0_0_25px_rgba(139,92,246,0.08)]">
            <div className="h-52 w-full mt-3 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                  <XAxis dataKey="day" stroke="#475569" fontSize={9} tick={{ fontFamily: 'monospace' }} />
                  <YAxis stroke="#475569" fontSize={9} tick={{ fontFamily: 'monospace' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#8B5CF640', borderRadius: '6px', fontFamily: 'monospace', fontSize: 10 }} />
                  <Line type="monotone" dataKey="attacks" stroke="#8B5CF6" strokeWidth={2}
                    dot={{ fill: '#8B5CF6', strokeWidth: 0, r: 3 }}
                    activeDot={{ r: 5, fill: '#8B5CF6' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CyberCard>
        </motion.div>

        {/* Fraud Type Donut + Radar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }}
          className="w-full h-full"
        >
          <CyberCard title="Fraud Distribution" badge="Donut" className="h-full flex flex-col rounded-xl border border-cyber-border/50 bg-slate-900/70 shadow-[0_0_25px_rgba(255,23,68,0.08)]">
            <div className="h-40 w-full mt-1 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={fraudDonutData}
                    cx="50%" cy="50%"
                    innerRadius={38} outerRadius={58}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {fraudDonutData.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '6px', fontFamily: 'monospace', fontSize: 10 }}
                    formatter={(v: any, n: any) => [`${v}%`, n]}
                  />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 9, fontFamily: 'monospace', paddingTop: 4 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CyberCard>

        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.45 }}
          className="w-full h-full"
        >
          <CyberCard title="Live Detection Sweep" badge="Radar" className="h-full flex flex-col rounded-xl border border-cyber-border/50 bg-slate-900/70 shadow-[0_0_25px_rgba(0,255,136,0.08)]">
            <div className="flex justify-center items-center mt-1 flex-1 min-h-[220px]">
              <ThreatRadar />
            </div>
          </CyberCard>
        </motion.div>
      </div>

    </div>
  );
};

export default Dashboard;
