import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { CyberCard } from '../components/ui/CyberCard';
import { 
  Scan, Link2, MessageSquare, AlertTriangle, 
  CheckCircle, History, Clock, Globe
} from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

export const MessageScanner: React.FC = () => {
  const { token } = useAuthStore();
  const [tab, setTab] = useState<'url' | 'message'>('url');
  const [inputUrl, setInputUrl] = useState('');
  const [inputText, setInputText] = useState('');
  
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [history, setHistory] = useState<any[]>([]);

  // Fetch scan history
  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/scan/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(res.data);
    } catch (err) {
      console.error('Error fetching scan history:', err);
    }
  };

  useEffect(() => {
    if (token) fetchHistory();
  }, [token]);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setScanning(true);
    setResult(null);

    const API_URL = 'http://localhost:5000/api';
    try {
      let res;
      if (tab === 'url') {
        res = await axios.post(
          `${API_URL}/scan/url`, 
          { url: inputUrl },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        res = await axios.post(
          `${API_URL}/scan/message`,
          { text: inputText },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      setTimeout(() => {
        setResult(res.data.result);
        setScanning(false);
        fetchHistory(); // Refresh history
      }, 1500);

    } catch (err) {
      console.error(err);
      setScanning(false);
    }
  };

  const getRiskBadge = (level: string) => {
    switch (level) {
      case 'CRITICAL': return 'bg-cyber-danger/20 text-cyber-danger border-cyber-danger';
      case 'HIGH': return 'bg-cyber-warning/20 text-cyber-warning border-cyber-warning';
      case 'MEDIUM': return 'bg-cyber-purple/20 text-cyber-purple border-cyber-purple';
      default: return 'bg-cyber-success/20 text-cyber-success border-cyber-success';
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-wider uppercase text-slate-100 flex items-center gap-3">
          <Scan className="w-8 h-8 text-cyber-cyan" /> Unified Threat Scanner
        </h1>
        <p className="text-xs text-slate-400 font-sans tracking-wide mt-1">Audit web domains and text communications for social engineering vectors.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Input Panel Card */}
        <div className="lg:col-span-1 space-y-6">
          <CyberCard title="Analysis Mode" badge="Shield">
            
            {/* Tab Swappers */}
            <div className="grid grid-cols-2 gap-2 mb-4 bg-slate-950 p-1.5 rounded border border-cyber-border">
              <button 
                onClick={() => { setTab('url'); setResult(null); }}
                className={`py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 ${
                  tab === 'url' ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/35' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Link2 className="w-4 h-4" /> Link Scan
              </button>
              <button 
                onClick={() => { setTab('message'); setResult(null); }}
                className={`py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 ${
                  tab === 'message' ? 'bg-cyber-purple/15 text-cyber-purple border border-cyber-purple/35' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <MessageSquare className="w-4 h-4" /> SMS / Text
              </button>
            </div>

            {/* Forms */}
            <form onSubmit={handleScan} className="space-y-4">
              {tab === 'url' ? (
                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Target Web Address</label>
                  <input
                    type="text"
                    placeholder="https://example-verification-portal.com"
                    value={inputUrl}
                    onChange={(e) => setInputUrl(e.target.value)}
                    required
                    className="w-full bg-slate-950/80 border border-cyber-border rounded px-3 py-2 text-xs focus:outline-none focus:border-cyber-cyan text-slate-200"
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Message Content</label>
                  <textarea
                    placeholder="Paste the SMS message body or suspicious email contents..."
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    required
                    className="w-full h-32 bg-slate-950/80 border border-cyber-border rounded p-3 text-xs focus:outline-none focus:border-cyber-cyan text-slate-200"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={scanning}
                className="w-full py-2 bg-gradient-to-r from-cyber-cyan to-cyber-purple hover:brightness-110 active:scale-95 text-xs font-bold uppercase tracking-widest text-cyber-bg rounded transition-all"
              >
                {scanning ? 'Initializing Scan Engine...' : 'Scan Input'}
              </button>
            </form>

          </CyberCard>
        </div>

        {/* Scan Results and Live History Log */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Scanning Animation loader */}
          {scanning && (
            <CyberCard title="Reviewing contents..." badge="Active Diagnostics" glow>
              <div className="space-y-4 py-8 flex flex-col items-center justify-center text-center">
                <Globe className="w-12 h-12 text-cyber-cyan animate-spin mb-2" />
                <p className="text-xs text-slate-400 font-mono">Resolving domain records & inspecting social headers...</p>
                <div className="w-48 h-1 bg-slate-950 rounded-full overflow-hidden border border-cyber-border/40">
                  <div className="h-full bg-cyber-cyan animate-[loading_2s_ease-in-out_infinite]" style={{ width: '40%' }} />
                </div>
              </div>
            </CyberCard>
          )}

          {/* Results Block */}
          {result && !scanning && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Score Widget */}
                <div className="md:col-span-1 glass-panel border border-cyber-border p-5 rounded-lg flex flex-col items-center justify-center text-center">
                  <h3 className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Risk Index</h3>
                  <p className="text-4xl font-extrabold font-heading text-slate-100 mt-2">{result.riskScore}%</p>
                  <span className={`text-[9px] uppercase font-bold px-2 py-0.5 mt-3 rounded border ${getRiskBadge(result.riskLevel)}`}>
                    {result.riskLevel} Risk
                  </span>
                </div>

                {/* AI Explanation feedback */}
                <div className="md:col-span-2 glass-panel border border-cyber-border p-5 rounded-lg space-y-3">
                  <h4 className="text-xs uppercase font-bold text-cyber-cyan tracking-wider flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4" /> Core Diagnostics
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">{result.explanation}</p>
                </div>

              </div>

              {/* Analysis Lists details */}
              <div className="grid md:grid-cols-2 gap-6">
                <CyberCard title="Indicators Flagged">
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {result.suspiciousIndicators.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-cyber-danger">▪</span> {item}
                      </li>
                    ))}
                  </ul>
                </CyberCard>

                <CyberCard title="Defense Strategy">
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {result.safetyAdvice.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-cyber-success">▪</span> {item}
                      </li>
                    ))}
                  </ul>
                </CyberCard>
              </div>

            </motion.div>
          )}

          {/* History table */}
          <CyberCard title="Recent Security Scans Log" badge="Threat Log">
            <div className="overflow-x-auto w-full">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-cyber-border text-slate-500 font-mono uppercase tracking-widest text-[10px]">
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Asset</th>
                    <th className="py-2.5 px-3">Risk Level</th>
                    <th className="py-2.5 px-3">Score</th>
                    <th className="py-2.5 px-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyber-border/20 text-slate-300">
                  {history.length > 0 ? (
                    history.map((scan) => (
                      <tr key={scan._id} className="hover:bg-slate-900/30 transition-colors">
                        <td className="py-2.5 px-3 capitalize font-bold text-cyber-cyan">{scan.scanType}</td>
                        <td className="py-2.5 px-3 truncate max-w-[200px] font-mono">{scan.input}</td>
                        <td className="py-2.5 px-3">
                          <span className={`text-[9px] uppercase tracking-widest px-1.5 py-0.5 rounded border ${getRiskBadge(scan.result.riskLevel)}`}>
                            {scan.result.riskLevel}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-bold font-heading">{scan.result.riskScore}%</td>
                        <td className="py-2.5 px-3 text-[10px] text-slate-500 font-mono">
                          {new Date(scan.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500 font-mono">No scans checked. Security shield fully clean.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CyberCard>

        </div>
      </div>
    </div>
  );
};

export default MessageScanner;
