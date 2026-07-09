import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { CyberCard } from '../components/ui/CyberCard';
import { 
  Briefcase, Search, Download, CheckCircle, 
  Clock, AlertTriangle, FileText, ChevronRight, Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

export const CaseManagement: React.FC = () => {
  const { token } = useAuthStore();
  const [cases, setCases] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCase, setSelectedCase] = useState<any | null>(null);
  const [report, setReport] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);

  const fetchCases = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/api/cases', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCases(res.data);
      // Auto-select first case
      if (res.data.length > 0) setSelectedCase(res.data[0]);
    } catch (err) {
      console.error('Error fetching cases:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchCases();
  }, [token]);

  const handleGenerateReport = async (caseId: string) => {
    setReportLoading(true);
    setReport(null);
    try {
      const res = await axios.get(`http://localhost:5000/api/cases/${caseId}/report`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReport(res.data);
    } catch (err) {
      console.error('Error generating report:', err);
    } finally {
      setReportLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'RESOLVED') return 'bg-cyber-success/20 text-cyber-success border-cyber-success';
    if (status === 'CLOSED') return 'bg-slate-800 text-slate-400 border-slate-700';
    return 'bg-cyber-warning/20 text-cyber-warning border-cyber-warning animate-pulse';
  };

  const filteredCases = cases.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.threatType.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 font-sans h-full">
      
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-wider uppercase text-slate-100 flex items-center gap-3">
          <Briefcase className="w-8 h-8 text-cyber-cyan" /> Investigation Dossier Cases
        </h1>
        <p className="text-xs text-slate-400 font-sans tracking-wide mt-1">Manage scam digital forensics evidence, logs, and export PDF reports.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
        
        {/* Cases List Selector */}
        <div className="lg:col-span-1 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search active cases..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-900 border border-cyber-border rounded pl-10 pr-4 py-2 text-xs focus:outline-none focus:border-cyber-cyan text-slate-200"
            />
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[calc(100vh-260px)] pr-1">
            {loading ? (
              <p className="text-xs text-slate-500 font-mono text-center py-6">Connecting to database...</p>
            ) : filteredCases.length > 0 ? (
              filteredCases.map((c) => (
                <div
                  key={c._id}
                  onClick={() => { setSelectedCase(c); setReport(null); }}
                  className={`p-4 rounded border transition-all duration-200 cursor-pointer relative overflow-hidden ${
                    selectedCase?._id === c._id 
                      ? 'bg-cyber-cyan/10 border-cyber-cyan shadow-[0_0_15px_rgba(0,229,255,0.05)]' 
                      : 'bg-cyber-card border-cyber-border hover:border-slate-700'
                  }`}
                >
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-cyber-cyan opacity-80" />
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[9px] uppercase tracking-widest font-mono text-slate-500">ID: {c._id.slice(-6)}</span>
                    <span className={`text-[8px] uppercase tracking-widest px-1.5 py-0.5 rounded border font-bold ${getStatusBadge(c.status)}`}>
                      {c.status}
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-slate-200 truncate uppercase tracking-wider">{c.title}</h3>
                  <p className="text-[10px] text-slate-400 mt-1 capitalize font-mono">{c.threatType.replace('_', ' ')} • Risk: {c.riskScore}%</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 font-mono text-center py-6">No cases logged.</p>
            )}
          </div>
        </div>

        {/* Selected Case Details & Timeline */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {selectedCase && (
              <motion.div 
                key={selectedCase._id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-6"
              >
                
                {/* Case Info Description panel */}
                <CyberCard title={selectedCase.title} badge="Forensic details">
                  <div className="space-y-4">
                    <p className="text-xs text-slate-300 leading-relaxed font-sans">{selectedCase.description}</p>
                    
                    {/* Key Details Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-900/60 p-3 rounded border border-cyber-border/40 text-xs">
                      <div>
                        <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono block">Threat Level</span>
                        <span className="font-bold text-cyber-danger font-heading">{selectedCase.riskScore}% Risk</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono block">Scam caller name</span>
                        <span className="font-bold text-slate-300">{selectedCase.callerDetails?.name || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono block">Source Caller ID</span>
                        <span className="font-bold text-slate-300 font-mono">{selectedCase.callerDetails?.phone || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono block">Alleged Authority</span>
                        <span className="font-bold text-cyber-cyan uppercase font-mono">{selectedCase.callerDetails?.allegedAuthority || 'N/A'}</span>
                      </div>
                    </div>

                    {/* Timeline and Evidence logs */}
                    <div className="grid md:grid-cols-2 gap-6">
                      
                      {/* Timeline Events */}
                      <div>
                        <h4 className="text-xs uppercase font-bold text-cyber-cyan tracking-wider mb-3">Investigation Timeline</h4>
                        <div className="space-y-3 pl-3 border-l border-cyber-border/60">
                          {selectedCase.timeline.map((item: any, idx: number) => (
                            <div key={idx} className="relative pl-4 space-y-1">
                              <span className="absolute -left-[19px] top-1 w-2.5 h-2.5 rounded-full bg-cyber-cyan border border-cyber-bg" />
                              <p className="text-xs font-bold text-slate-200 uppercase tracking-wider">{item.title}</p>
                              <p className="text-[10px] text-slate-400 font-sans leading-relaxed">{item.description}</p>
                              <span className="text-[8px] text-slate-500 font-mono">{new Date(item.timestamp).toLocaleTimeString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Evidence Files List */}
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-xs uppercase font-bold text-cyber-cyan tracking-wider mb-2">Evidence Vault</h4>
                          <div className="space-y-2">
                            {selectedCase.evidence.length > 0 ? (
                              selectedCase.evidence.map((file: string, idx: number) => (
                                <div key={idx} className="flex items-center gap-2 bg-slate-900/60 p-2.5 rounded border border-cyber-border/20 text-xs font-mono">
                                  <FileText className="w-4 h-4 text-cyber-cyan flex-shrink-0" />
                                  <span className="text-slate-300 truncate max-w-[180px]">{file}</span>
                                </div>
                              ))
                            ) : (
                              <p className="text-xs text-slate-500 font-mono">No physical evidence attached.</p>
                            )}
                          </div>
                        </div>

                        {/* Trigger report PDF generation preview */}
                        <button
                          onClick={() => handleGenerateReport(selectedCase._id)}
                          className="w-full py-2 bg-slate-950 border border-cyber-cyan hover:bg-cyber-cyan/10 text-cyber-cyan text-xs font-bold uppercase tracking-widest rounded transition-all flex items-center justify-center gap-2"
                        >
                          {reportLoading ? 'Analyzing Case Dossier...' : 'Generate security report'}
                        </button>
                      </div>

                    </div>
                  </div>
                </CyberCard>

                {/* PDF Print Report Preview view container */}
                {report && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }} 
                    animate={{ opacity: 1, y: 0 }} 
                  >
                    <CyberCard title="AI Dossier Preview" badge="Print Report">
                      <div className="bg-slate-950 p-6 rounded border border-cyber-border font-sans text-xs space-y-4 text-slate-300">
                        {/* Report Header */}
                        <div className="flex justify-between items-start border-b border-cyber-border pb-3">
                          <div>
                            <h2 className="text-sm font-bold text-cyber-cyan uppercase tracking-widest font-heading">SENTINEL AI - DOSSIER SHIELD</h2>
                            <p className="text-[9px] text-slate-500 font-mono mt-0.5">REPORT ID: {report.reportId}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] font-mono text-slate-500">TIMESTAMP: {new Date(report.generatedAt).toLocaleString()}</span>
                          </div>
                        </div>

                        {/* Subject summary */}
                        <div className="space-y-1">
                          <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">INCIDENT DOSSIER SUBJECT</h4>
                          <p className="font-bold text-slate-200">{report.subject}</p>
                        </div>

                        {/* Analysis findings */}
                        <div className="space-y-2">
                          <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">TECHNICAL FORENSIC ANALYSIS</h4>
                          <p className="text-[11px] leading-relaxed font-sans">{report.summary}</p>
                          <ul className="space-y-1 text-[11px] list-disc pl-4 mt-2">
                            {report.technicalFindings.map((find: string, idx: number) => (
                              <li key={idx}>{find}</li>
                            ))}
                          </ul>
                        </div>

                        {/* Action guidelines */}
                        <div className="space-y-2">
                          <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">PROPOSED MITIGATION ACTION</h4>
                          <ul className="space-y-1 text-[11px] pl-4 list-decimal">
                            {report.remedialSteps.map((step: string, idx: number) => (
                              <li key={idx} className="text-cyber-success">{step}</li>
                            ))}
                          </ul>
                        </div>

                        {/* Download button mockup */}
                        <div className="flex justify-end border-t border-cyber-border/40 pt-4">
                          <button 
                            onClick={() => window.print()}
                            className="px-4 py-2 bg-cyber-cyan text-cyber-bg text-xs font-bold rounded uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
                          >
                            <Download className="w-4 h-4" /> Download PDF report
                          </button>
                        </div>

                      </div>
                    </CyberCard>
                  </motion.div>
                )}

              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
};

export default CaseManagement;
