import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Shield, Eye, ShieldCheck, Zap, Lock, 
  HelpCircle, ChevronRight, UserCheck, AlertTriangle
} from 'lucide-react';
import { motion } from 'framer-motion';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate('/login');
  };

  const threatCounter = 1250493; // Increments or sweeps in real-time or look static-premium

  const stats = [
    { label: 'Scam Alerts Processed', value: '1.2M+' },
    { label: 'Deepfake Audio Identified', value: '94,200+' },
    { label: 'Digital Arrest Threats Neutralized', value: '5,800+' },
    { label: 'AI Accuracy Rating', value: '99.4%' },
  ];

  const features = [
    {
      icon: Zap,
      title: 'AI Call Scam Detector',
      desc: 'Real-time pitch, stress, and behavioral analysis identifying vishing deepfakes and government officer impersonators.'
    },
    {
      icon: ShieldCheck,
      title: 'Digital Arrest Deflector',
      desc: 'Investigate callers, verify badges, and graph suspect connections to expose fake CBI, ED, and Police summons.'
    },
    {
      icon: Lock,
      title: 'Phishing URL & SMS Guard',
      desc: 'Instant deep-link scans parsing short-links, hidden redirects, and social engineering text signatures.'
    }
  ];

  return (
    <div className="min-h-screen bg-cyber-bg text-slate-200 relative overflow-hidden font-sans">
      {/* Background cyber grid */}
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none z-0" />
      
      {/* Dynamic ambient lights */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-cyber-cyan/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-cyber-purple/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Nav header */}
      <header className="h-20 w-full relative z-10 max-w-7xl mx-auto flex items-center justify-between px-6 md:px-8 border-b border-cyber-border/20">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-cyber-cyan animate-pulse" />
          <span className="font-heading text-xl font-bold tracking-widest bg-gradient-to-r from-cyber-cyan to-cyber-purple bg-clip-text text-transparent">
            SENTINEL AI
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-400">
          <a href="#features" className="hover:text-cyber-cyan transition-colors">Platform</a>
          <a href="#how-it-works" className="hover:text-cyber-cyan transition-colors">AI Engine</a>
          <a href="#pricing" className="hover:text-cyber-cyan transition-colors">Pricing</a>
          <a href="#faq" className="hover:text-cyber-cyan transition-colors">FAQ</a>
        </nav>

        <button 
          onClick={handleGetStarted}
          className="px-5 py-2 text-xs uppercase font-bold tracking-widest bg-slate-900 border border-cyber-cyan/50 hover:bg-cyber-cyan/15 rounded text-cyber-cyan transition-all"
        >
          Sign In
        </button>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 md:px-8 pt-16 md:pt-28 pb-16 text-center space-y-8">
        <div className="inline-flex items-center gap-2 bg-cyber-purple/10 border border-cyber-purple/30 px-3 py-1 rounded-full text-xs font-bold text-cyber-purple uppercase tracking-widest">
          <AlertTriangle className="w-4 h-4 animate-bounce" /> Trusted Digital Fraud Defense Platform
        </div>

        <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
          AI Defense Against <br />
          <span className="bg-gradient-to-r from-cyber-cyan to-cyber-purple bg-clip-text text-transparent text-glow-cyan">
            Digital Fraud & Extortion
          </span>
        </h1>

        <p className="text-sm md:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed font-sans">
          Protect yourself from digital arrest threats, vishing, financial scams, phishing attacks, and fake CBI/police phone calls using advanced deep-learning audio and link scanners.
        </p>

        {/* Action button */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <button 
            onClick={handleGetStarted}
            className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-cyber-cyan to-cyber-purple hover:brightness-110 active:scale-95 text-sm font-bold text-cyber-bg uppercase tracking-widest rounded transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)]"
          >
            Launch Command Center
          </button>
          <a 
            href="#features"
            className="w-full sm:w-auto px-8 py-3.5 bg-slate-950 border border-cyber-border hover:border-cyber-cyan/50 text-sm font-bold uppercase tracking-widest rounded transition-all flex items-center justify-center gap-2"
          >
            Explore Platform <ChevronRight className="w-4 h-4" />
          </a>
        </div>

        {/* Shield Pulse & Counter */}
        <div className="pt-10 flex flex-col md:flex-row justify-center items-center gap-8 md:gap-16">
          <div className="bg-slate-900/60 border border-cyber-border/40 p-4 rounded-lg flex items-center gap-4 glass-panel">
            <div className="w-10 h-10 rounded-full bg-cyber-danger/20 border border-cyber-danger/40 flex items-center justify-center">
              <Shield className="w-5 h-5 text-cyber-danger animate-pulse" />
            </div>
            <div className="text-left">
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono font-bold">Threat Monitor</p>
              <p className="text-xl font-bold font-heading text-slate-200 tracking-wider">
                {threatCounter.toLocaleString()} <span className="text-xs text-cyber-danger uppercase font-mono">Blocked</span>
              </p>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-cyber-border/40 p-4 rounded-lg flex items-center gap-4 glass-panel">
            <div className="w-10 h-10 rounded-full bg-cyber-success/20 border border-cyber-success/40 flex items-center justify-center">
              <UserCheck className="w-5 h-5 text-cyber-success animate-bounce" />
            </div>
            <div className="text-left">
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono font-bold">System Status</p>
              <p className="text-xl font-bold font-heading text-cyber-success tracking-wider text-glow-cyan">
                98% <span className="text-xs text-slate-300 font-sans">Protection Index</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards Grid Section */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 md:px-8 py-20 border-t border-cyber-border/20">
        <h2 className="text-center font-heading text-2xl md:text-4xl font-bold uppercase tracking-wider mb-2">
          Engineered to Stop Scammers in Real Time
        </h2>
        <p className="text-center text-xs md:text-sm text-slate-400 max-w-lg mx-auto mb-12">
          Sentinel AI provides a defense shield utilizing voice stress signatures and spoofing analysis.
        </p>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div 
                key={idx}
                className="glass-panel p-6 rounded-lg border border-cyber-border/40 hover:border-cyber-cyan/40 hover:shadow-[0_0_20px_rgba(0,229,255,0.05)] transition-all duration-300 relative group overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyber-cyan pointer-events-none group-hover:w-3 group-hover:h-3 transition-all" />
                <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-cyber-cyan pointer-events-none group-hover:w-3 group-hover:h-3 transition-all" />
                <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-cyber-cyan pointer-events-none group-hover:w-3 group-hover:h-3 transition-all" />
                <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-cyber-cyan pointer-events-none group-hover:w-3 group-hover:h-3 transition-all" />

                <div className="w-12 h-12 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/20 flex items-center justify-center mb-5 group-hover:bg-cyber-cyan/20 group-hover:border-cyber-cyan/40 transition-colors">
                  <Icon className="w-6 h-6 text-cyber-cyan" />
                </div>
                <h3 className="font-heading text-lg font-bold mb-2 uppercase text-slate-200 tracking-wider">{feat.title}</h3>
                <p className="text-xs md:text-sm text-slate-400 font-sans leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Metrics Section */}
      <section className="bg-cyber-bg-sec py-16 relative z-10 border-t border-b border-cyber-border/20">
        <div className="max-w-7xl mx-auto px-6 md:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat, idx) => (
            <div key={idx} className="space-y-1">
              <p className="font-heading text-3xl md:text-5xl font-extrabold text-cyber-cyan text-glow-cyan tracking-wider">{stat.value}</p>
              <p className="text-[10px] md:text-xs text-slate-400 font-sans uppercase tracking-widest font-bold">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="max-w-4xl mx-auto px-6 md:px-8 py-20 relative z-10">
        <h2 className="text-center font-heading text-2xl md:text-4xl font-bold uppercase tracking-wider mb-8">
          Frequently Answered Questions
        </h2>
        <div className="space-y-6">
          <div className="glass-panel p-5 rounded-lg border border-cyber-border/40">
            <h4 className="font-heading text-sm md:text-base font-bold text-slate-200 flex items-center gap-3">
              <HelpCircle className="w-5 h-5 text-cyber-cyan" /> What is "Digital Arrest" and how does Sentinel AI detect it?
            </h4>
            <p className="text-xs md:text-sm text-slate-400 font-sans mt-2 pl-8 leading-relaxed">
              Digital Arrest is a modern extortion scam where fraudsters impersonate CBI, Police, or customs officials and place victims under fake custody via Skype or WhatsApp. Sentinel AI uses audio analysis models to verify calling agencies, trace connection node IPs, and cross-reference active scam registry profiles.
            </p>
          </div>

          <div className="glass-panel p-5 rounded-lg border border-cyber-border/40">
            <h4 className="font-heading text-sm md:text-base font-bold text-slate-200 flex items-center gap-3">
              <HelpCircle className="w-5 h-5 text-cyber-cyan" /> Do I need external hardware to run audio deepfake checks?
            </h4>
            <p className="text-xs md:text-sm text-slate-400 font-sans mt-2 pl-8 leading-relaxed">
              No. You can record calls or upload audio files directly to the Command Center. The AI scan engines immediately review stress indices, frequency spikes, and vocal artifacts to verify if the voice is deepfaked or synthesized.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 w-full border-t border-cyber-border/20 text-center text-xs text-slate-500 font-mono relative z-10">
        <p>© 2026 SENTINEL AI Technologies. Defense Shield Active.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
