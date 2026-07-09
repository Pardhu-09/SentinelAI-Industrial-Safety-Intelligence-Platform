import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, AlertTriangle, ShieldCheck, Cpu, Globe, Wifi, Clock, TrendingUp } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface FeedItem {
  id: string;
  time: string;
  event: string;
  country: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  type: string;
}

interface RiskBar {
  label: string;
  pct: number;
  color: string;
}

// ─── Initial feed ─────────────────────────────────────────────────────────────
const INITIAL_FEED: FeedItem[] = [
  { id: '1', time: '12:01', event: 'Fake CBI officer scam intercepted',  country: 'India',   severity: 'CRITICAL', type: 'Digital Arrest' },
  { id: '2', time: '12:03', event: 'Phishing domain blocked',            country: 'USA',     severity: 'HIGH',     type: 'Phishing' },
  { id: '3', time: '12:05', event: 'UPI spoofing attempt neutralized',   country: 'India',   severity: 'CRITICAL', type: 'UPI Fraud' },
  { id: '4', time: '12:07', event: 'Bank SMS fraud prevented',           country: 'Nigeria', severity: 'HIGH',     type: 'Bank Fraud' },
  { id: '5', time: '12:10', event: 'Ransomware C2 server blocked',       country: 'Russia',  severity: 'CRITICAL', type: 'Ransomware' },
  { id: '6', time: '12:13', event: 'Identity theft vector isolated',     country: 'China',   severity: 'HIGH',     type: 'Identity Theft' },
  { id: '7', time: '12:15', event: 'KYC fraud link quarantined',         country: 'India',   severity: 'MEDIUM',   type: 'Phishing' },
  { id: '8', time: '12:18', event: 'CEO impersonation email blocked',    country: 'UK',      severity: 'HIGH',     type: 'Social Eng.' },
];

const LIVE_EVENTS = [
  { event: 'New mule account detected',        country: 'Pakistan', severity: 'CRITICAL' as const, type: 'Bank Fraud' },
  { event: 'WhatsApp scam link blocked',        country: 'India',   severity: 'HIGH' as const,     type: 'Phishing' },
  { event: 'Deepfake voice call intercepted',  country: 'USA',     severity: 'CRITICAL' as const, type: 'Digital Arrest' },
  { event: 'Crypto theft attempt stopped',     country: 'Korea',   severity: 'HIGH' as const,     type: 'Bank Fraud' },
  { event: 'Tax refund scam neutralized',      country: 'UK',      severity: 'MEDIUM' as const,   type: 'Phishing' },
  { event: 'Fake police call blocked',         country: 'India',   severity: 'CRITICAL' as const, type: 'Digital Arrest' },
  { event: 'Suspicious login origin flagged',  country: 'Russia',  severity: 'HIGH' as const,     type: 'Identity Theft' },
];

const RISK_BARS: RiskBar[] = [
  { label: 'Digital Arrest', pct: 92, color: '#FF1744' },
  { label: 'Phishing',       pct: 85, color: '#F59E0B' },
  { label: 'UPI Fraud',      pct: 76, color: '#8B5CF6' },
  { label: 'Bank Fraud',     pct: 68, color: '#00E5FF' },
  { label: 'Ransomware',     pct: 54, color: '#FF6D00' },
];

// ─── Country Threat Rankings ──────────────────────────────────────────────────
const COUNTRY_RANKS = [
  { rank: 1, country: 'India',   threat: 'Digital Arrest', cases: 20671, severity: 'CRITICAL' },
  { rank: 2, country: 'USA',     threat: 'Phishing',       cases: 5830,  severity: 'HIGH' },
  { rank: 3, country: 'Russia',  threat: 'Identity Theft', cases: 3870,  severity: 'CRITICAL' },
  { rank: 4, country: 'China',   threat: 'Bank Fraud',     cases: 4120,  severity: 'HIGH' },
  { rank: 5, country: 'Nigeria', threat: 'Adv. Fee Fraud', cases: 3201,  severity: 'HIGH' },
];

const SCOLOR: Record<string, string> = {
  CRITICAL: '#FF1744', HIGH: '#F59E0B', MEDIUM: '#8B5CF6', LOW: '#00FF88',
};

// ─── Component ────────────────────────────────────────────────────────────────
export const ThreatIntelPanel: React.FC = () => {
  const [feed, setFeed] = useState<FeedItem[]>(INITIAL_FEED);
  const feedRef = useRef<HTMLDivElement>(null);
  const [aiStatus] = useState({
    model: 'Gemini-V2 Flash',
    accuracy: 99.4,
    responseMs: 120,
    apiStatus: 'ACTIVE',
    uptime: '99.98%',
  });

  // Live event injection
  useEffect(() => {
    let eventIndex = 0;
    const id = setInterval(() => {
      const src = LIVE_EVENTS[eventIndex % LIVE_EVENTS.length];
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
      const newItem: FeedItem = {
        id: Date.now().toString(),
        time: timeStr,
        event: src.event,
        country: src.country,
        severity: src.severity,
        type: src.type,
      };
      setFeed(prev => [newItem, ...prev].slice(0, 20));
      eventIndex++;
    }, 4200);
    return () => clearInterval(id);
  }, []);

  // Auto scroll feed
  useEffect(() => {
    if (feedRef.current) feedRef.current.scrollTop = 0;
  }, [feed]);

  return (
    <div className="flex flex-col gap-4 h-full">

      {/* ── Live Threat Feed ── */}
      <div className="glass-panel rounded-lg border border-cyber-border/40 flex flex-col overflow-hidden" style={{ minHeight: 260 }}>
        <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-cyber-border/40 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyber-cyan" />
            <span className="font-heading font-bold text-sm uppercase tracking-wider text-slate-200">Threat Intelligence Feed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-cyber-success animate-pulse" />
            <span className="text-[9px] font-mono text-cyber-success uppercase tracking-widest">Live</span>
          </div>
        </div>

        <div ref={feedRef} className="flex-1 overflow-y-auto p-2 space-y-1.5" style={{ maxHeight: 220 }}>
          <AnimatePresence initial={false}>
            {feed.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -10, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="flex items-start gap-2 px-2.5 py-2 rounded border bg-slate-900/40 hover:bg-slate-800/40 transition-colors group"
                style={{ borderColor: SCOLOR[item.severity] + '30' }}
              >
                <div className="flex-shrink-0 mt-0.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: SCOLOR[item.severity], boxShadow: `0 0 5px ${SCOLOR[item.severity]}` }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] text-slate-300 font-mono leading-tight truncate">{item.event}</span>
                    <span className="text-[9px] text-slate-600 font-mono flex-shrink-0">{item.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[8.5px] font-mono text-slate-500">{item.country}</span>
                    <span className="text-[8px] uppercase font-bold font-mono tracking-wide" style={{ color: SCOLOR[item.severity] }}>{item.type}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* ── AI Risk Prediction ── */}
      <div className="glass-panel rounded-lg border border-cyber-border/40 p-4">
        <div className="flex items-center gap-2 mb-3 border-b border-cyber-border/40 pb-2">
          <TrendingUp className="w-4 h-4 text-cyber-purple" />
          <span className="font-heading font-bold text-sm uppercase tracking-wider text-slate-200">AI Risk Prediction</span>
          <span className="ml-auto text-[9px] font-mono text-cyber-purple bg-cyber-purple/10 border border-cyber-purple/30 px-1.5 py-0.5 rounded uppercase tracking-widest">AI</span>
        </div>
        <div className="space-y-2.5">
          {RISK_BARS.map(bar => (
            <div key={bar.label}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] font-mono text-slate-400">{bar.label}</span>
                <span className="text-[10px] font-bold font-mono" style={{ color: bar.color }}>{bar.pct}%</span>
              </div>
              <div className="h-1.5 bg-slate-800/80 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${bar.pct}%` }}
                  transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
                  className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, ${bar.color}80, ${bar.color})`, boxShadow: `0 0 6px ${bar.color}60` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── AI Engine Status ── */}
      <div className="glass-panel rounded-lg border border-cyber-border/40 p-4">
        <div className="flex items-center gap-2 mb-3 border-b border-cyber-border/40 pb-2">
          <Cpu className="w-4 h-4 text-cyber-success" />
          <span className="font-heading font-bold text-sm uppercase tracking-wider text-slate-200">AI Engine Status</span>
          <span className="ml-auto text-[9px] font-mono text-cyber-success bg-cyber-success/10 border border-cyber-success/30 px-1.5 py-0.5 rounded uppercase tracking-widest animate-pulse">Online</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
          {[
            { label: 'Detection Model', value: aiStatus.model,        color: 'text-slate-200' },
            { label: 'Accuracy',        value: `${aiStatus.accuracy}%`, color: 'text-cyber-success' },
            { label: 'Response Time',   value: `${aiStatus.responseMs}ms`, color: 'text-cyber-cyan' },
            { label: 'API Status',      value: aiStatus.apiStatus,    color: 'text-cyber-success' },
            { label: 'Uptime',          value: aiStatus.uptime,       color: 'text-cyber-purple' },
            { label: 'Feeds Active',    value: '14 / 14',             color: 'text-cyber-warning' },
          ].map(item => (
            <div key={item.label} className="bg-slate-900/50 border border-cyber-border/20 rounded p-2">
              <div className="text-slate-500 text-[8.5px] uppercase tracking-wider mb-0.5">{item.label}</div>
              <div className={`font-bold ${item.color}`}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Country Threat Ranking ── */}
      <div className="glass-panel rounded-lg border border-cyber-border/40 p-4">
        <div className="flex items-center gap-2 mb-3 border-b border-cyber-border/40 pb-2">
          <Globe className="w-4 h-4 text-cyber-warning" />
          <span className="font-heading font-bold text-sm uppercase tracking-wider text-slate-200">Country Threat Rank</span>
        </div>
        <div className="space-y-1.5">
          {COUNTRY_RANKS.map(cr => (
            <div key={cr.rank} className="flex items-center gap-2 text-[10px] font-mono">
              <span className="text-slate-600 w-4 text-center font-bold">#{cr.rank}</span>
              <span className="text-slate-300 w-16 truncate font-semibold">{cr.country}</span>
              <span className="flex-1 text-slate-500 truncate">{cr.threat}</span>
              <span className="font-bold" style={{ color: SCOLOR[cr.severity] }}>{cr.cases.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default ThreatIntelPanel;
