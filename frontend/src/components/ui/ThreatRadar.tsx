import React from 'react';

interface ThreatItem {
  id: number;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  label: string;
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

const threatDots: ThreatItem[] = [
  { id: 1, x: 25, y: 35, label: 'Spoofed CBI WhatsApp Host', level: 'CRITICAL' },
  { id: 2, x: 75, y: 20, label: 'Insecure KYC Link Spammer', level: 'HIGH' },
  { id: 3, x: 45, y: 70, label: 'Vishing Deepfake Bot', level: 'CRITICAL' },
  { id: 4, x: 60, y: 55, label: 'Phishing Registry Host', level: 'MEDIUM' },
  { id: 5, x: 15, y: 80, label: 'Suspicious Bank Gateway', level: 'LOW' },
];

export const ThreatRadar: React.FC = () => {
  const getLevelColor = (level: string) => {
    switch (level) {
      case 'CRITICAL': return 'bg-cyber-danger shadow-[0_0_10px_#ff1744]';
      case 'HIGH': return 'bg-cyber-warning shadow-[0_0_10px_#f59e0b]';
      case 'MEDIUM': return 'bg-cyber-purple shadow-[0_0_10px_#8b5cf6]';
      default: return 'bg-cyber-cyan shadow-[0_0_10px_#00e5ff]';
    }
  };

  return (
    <div className="relative w-full aspect-square max-w-[280px] mx-auto bg-cyber-bg border border-cyber-cyan/20 rounded-full overflow-hidden flex items-center justify-center">
      {/* Radar sweep lines */}
      <div className="absolute inset-0 rounded-full border border-cyber-cyan/10" />
      <div className="absolute inset-[15%] rounded-full border border-cyber-cyan/10" />
      <div className="absolute inset-[30%] rounded-full border border-cyber-cyan/10" />
      <div className="absolute inset-[45%] rounded-full border border-cyber-cyan/10" />
      <div className="absolute inset-[60%] rounded-full border border-cyber-cyan/10" />
      <div className="absolute inset-[75%] rounded-full border border-cyber-cyan/10" />

      {/* Axis crosshair */}
      <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-cyber-cyan/10 pointer-events-none" />
      <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-cyber-cyan/10 pointer-events-none" />

      {/* Radar rotating sweep sweep */}
      <div className="absolute inset-0 rounded-full origin-center animate-radar-sweep pointer-events-none"
           style={{
             background: 'conic-gradient(from 0deg at 50% 50%, rgba(0, 229, 255, 0.15) 0deg, rgba(0, 229, 255, 0.05) 90deg, transparent 180deg)'
           }} 
      />

      {/* Dynamic Threat Blips */}
      {threatDots.map((dot) => (
        <div
          key={dot.id}
          className={`absolute w-2 h-2 rounded-full cursor-pointer group transition-transform hover:scale-150 duration-200 ${getLevelColor(dot.level)}`}
          style={{ left: `${dot.x}%`, top: `${dot.y}%` }}
        >
          {/* Tooltip tooltip */}
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-cyber-card border border-cyber-cyan/30 text-[10px] p-2 rounded pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-xl backdrop-blur-md">
            <p className="font-bold text-cyber-cyan tracking-wider uppercase">{dot.level} threat</p>
            <p className="text-slate-300 mt-0.5">{dot.label}</p>
          </div>
        </div>
      ))}

      {/* Pulsing Core */}
      <div className="relative w-3 h-3 rounded-full bg-cyber-cyan shadow-[0_0_12px_#00e5ff] animate-ping" />
      <div className="absolute w-2.5 h-2.5 rounded-full bg-cyber-cyan z-10" />
    </div>
  );
};

export default ThreatRadar;
