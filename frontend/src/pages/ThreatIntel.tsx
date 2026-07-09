import React, { useState, useEffect } from 'react';
import { CyberCard } from '../components/ui/CyberCard';
import { ThreatRadar } from '../components/ui/ThreatRadar';
import { 
  Globe, Compass, ShieldAlert, AlertCircle, 
  Terminal, ShieldCheck, Zap
} from 'lucide-react';
import { 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, 
  Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, 
  Tooltip, Cell, LineChart, Line, CartesianGrid
} from 'recharts';

const liveFeedMock = [
  { id: 1, type: 'VISHING', target: '+91 94356 12790', origin: 'VoIP bypass, Delhi NCR', severity: 'CRITICAL', time: '14:23:01' },
  { id: 2, type: 'PHISHING', target: 'cbi-summon-verification.com', origin: 'Domain registry, Romania', severity: 'HIGH', time: '14:22:45' },
  { id: 3, type: 'SMS_SCAM', target: 'Mule bank account link', origin: 'Mule cell tower, Patna', severity: 'MEDIUM', time: '14:21:12' },
  { id: 4, type: 'VISHING', target: 'ED Fake summs Skype', origin: 'Gateway routing, Mumbai', severity: 'CRITICAL', time: '14:20:55' },
];

const vulnerabilityMetrics = [
  { subject: 'Identity Theft', index: 80 },
  { subject: 'Financial Fraud', index: 95 },
  { subject: 'Authority Spoof', index: 75 },
  { subject: 'Phishing URLs', index: 90 },
  { subject: 'Vocal Deepfakes', index: 85 },
];

const trafficLoadData = [
  { sec: '10s', load: 35 },
  { sec: '20s', load: 42 },
  { sec: '30s', load: 68 },
  { sec: '40s', load: 50 },
  { sec: '50s', load: 82 },
  { sec: '60s', load: 74 },
];

export const ThreatIntel: React.FC = () => {
  const [feed, setFeed] = useState(liveFeedMock);

  // Simulated live threat logs streaming feed
  useEffect(() => {
    const interval = setInterval(() => {
      const types = ['VISHING', 'PHISHING', 'SMS_SCAM', 'MULE_ACCOUNT'];
      const origins = ['Bihar Jamtara hub', 'Domain host, Romania', 'Virtual gateway, Mumbai', 'VoIP spoof Delhi'];
      const severities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
      const targetLabels = ['Skype cbi impostor', '+91 98765 00000', 'bank-kyc-scam-alert.xyz', 'fedex customs alert'];

      const newLog = {
        id: Date.now(),
        type: types[Math.floor(Math.random() * types.length)],
        target: targetLabels[Math.floor(Math.random() * targetLabels.length)],
        origin: origins[Math.floor(Math.random() * origins.length)],
        severity: severities[Math.floor(Math.random() * severities.length)],
        time: new Date().toTimeString().split(' ')[0]
      };

      setFeed(prev => [newLog, ...prev.slice(0, 5)]);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const getSeverityStyle = (level: string) => {
    switch (level) {
      case 'CRITICAL': return 'bg-cyber-danger/25 text-cyber-danger border-cyber-danger/55';
      case 'HIGH': return 'bg-cyber-warning/25 text-cyber-warning border-cyber-warning/55';
      case 'MEDIUM': return 'bg-cyber-purple/25 text-cyber-purple border-cyber-purple/55';
      default: return 'bg-cyber-cyan/25 text-cyber-cyan border-cyber-cyan/55';
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-wider uppercase text-slate-100 flex items-center gap-3">
          <Compass className="w-8 h-8 text-cyber-cyan" /> Threat Intelligence Center
        </h1>
        <p className="text-xs text-slate-400 font-sans tracking-wide mt-1">Real-time global syndicates monitoring and attack stream visualizers.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Radar vulnerability distribution */}
        <div className="lg:col-span-1 space-y-6">
          <CyberCard title="Risk Vulnerability vectors" badge="Radar">
            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={vulnerabilityMetrics}>
                  <PolarGrid stroke="#1e293b" opacity={0.3} />
                  <PolarAngleAxis dataKey="subject" stroke="#64748b" fontSize={9} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#64748b" fontSize={8} />
                  <Radar name="Threat Vector" dataKey="index" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CyberCard>

          {/* Core system status */}
          <CyberCard title="Operations Status" badge="Sys Health">
            <div className="space-y-4">
              <div className="flex items-center gap-3 bg-slate-900/60 p-3 rounded border border-cyber-border/40">
                <ShieldCheck className="w-5 h-5 text-cyber-success" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide">Threat Shield Active</h4>
                  <p className="text-[10px] text-slate-500 font-mono">Bypassing VoIP scanners secure</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-slate-900/60 p-3 rounded border border-cyber-border/40">
                <Zap className="w-5 h-5 text-cyber-cyan animate-pulse" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide">Live Diagnostics Stream</h4>
                  <p className="text-[10px] text-slate-500 font-mono">Tracing Delhi & Patna gateway pools</p>
                </div>
              </div>
            </div>
          </CyberCard>
        </div>

        {/* Attack feeds and metrics */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Live streaming feed terminal style */}
          <CyberCard title="Tactical Stream Log" badge="Live Feed">
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded border border-cyber-border/60 font-mono text-[11px] leading-relaxed relative overflow-hidden flex flex-col gap-2 min-h-64 justify-start">
                <div className="absolute top-0 right-0 w-32 h-32 bg-cyber-cyan/5 rounded-full blur-[30px] pointer-events-none" />
                <div className="flex items-center gap-2 text-cyber-cyan border-b border-cyber-border/20 pb-2 mb-2">
                  <Terminal className="w-4 h-4" />
                  <span>SENTINEL ATTACK RADAR PROTOCOL ACTIVE [PORT: 5000]</span>
                </div>
                
                {feed.map((log) => (
                  <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-cyber-border/10 pb-1.5 hover:bg-slate-900/40 px-2 rounded">
                    <div className="flex items-center gap-3">
                      <span className="text-slate-500">[{log.time}]</span>
                      <span className="font-bold text-cyber-cyan uppercase">{log.type}</span>
                      <span className="text-slate-300 font-sans">{log.target}</span>
                      <span className="text-slate-500 font-sans">({log.origin})</span>
                    </div>
                    <span className={`text-[8px] uppercase tracking-widest px-2 py-0.5 rounded border font-bold ${getSeverityStyle(log.severity)}`}>
                      {log.severity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </CyberCard>

          {/* Traffic Network load line chart */}
          <CyberCard title="Scans Bandwidth Load" badge="Metrics">
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trafficLoadData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.2} />
                  <XAxis dataKey="sec" stroke="#64748b" fontSize={9} />
                  <YAxis stroke="#64748b" fontSize={9} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '6px' }} />
                  <Line type="monotone" dataKey="load" stroke="#00e5ff" strokeWidth={2} dot={{ fill: '#00e5ff', r: 3 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CyberCard>

        </div>
      </div>
    </div>
  );
};

export default ThreatIntel;
