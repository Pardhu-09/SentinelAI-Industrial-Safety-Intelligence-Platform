import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Globe, AlertTriangle, Loader2, ShieldAlert } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { getThreatMapData, type ThreatMapData } from '../../services/threatMapService';

// ─── Map projection helper ────────────────────────────────────────────────────
// Converts lat/lng to SVG pixel coords for a 1000×500 equirectangular projection
function latLngToXY(lat: number, lng: number): [number, number] {
  const W = 1000;
  const H = 500;
  const x = ((lng + 180) / 360) * W;
  const y = ((90 - lat) / 180) * H;
  return [x, y];
}

// ─── Attack routes (lat/lng pairs) ────────────────────────────────────────────
const ATTACK_ROUTES = [
  { from: [61.52, 105.32] as [number, number], to: [20.59, 78.96] as [number, number], label: 'Russia → India',   color: '#FF1744' },
  { from: [30.00, -30.00] as [number, number], to: [37.09, -95.71] as [number, number], label: 'Unknown → USA',   color: '#F59E0B' },
  { from: [35.86, 104.20] as [number, number], to: [50.11,  8.68] as [number, number],  label: 'China → Europe',  color: '#00E5FF' },
  { from: [1.35,  103.82] as [number, number], to: [-33.87, 151.21] as [number, number], label: 'Asia → Australia', color: '#8B5CF6' },
  { from: [51.51,  -0.13] as [number, number], to: [-23.55, -46.63] as [number, number], label: 'UK → Brazil',    color: '#FF6D00' },
];

// ─── Static threat hotspots (when API not available) ──────────────────────────
const STATIC_THREATS: ThreatMapData[] = [
  { country: 'India',          attackType: 'Digital Arrest', severity: 'CRITICAL', caseCount: 1482, coordinates: [20.59, 78.96] },
  { country: 'USA',            attackType: 'Phishing',       severity: 'HIGH',     caseCount:  943, coordinates: [37.09, -95.71] },
  { country: 'Russia',         attackType: 'Identity Theft', severity: 'CRITICAL', caseCount:  712, coordinates: [61.52, 105.32] },
  { country: 'China',          attackType: 'Bank Fraud',     severity: 'HIGH',     caseCount:  589, coordinates: [35.86, 104.20] },
  { country: 'Germany',        attackType: 'Ransomware',     severity: 'MEDIUM',   caseCount:  341, coordinates: [51.17, 10.45] },
  { country: 'Brazil',         attackType: 'Phishing',       severity: 'MEDIUM',   caseCount:  278, coordinates: [-14.24, -51.93] },
  { country: 'Nigeria',        attackType: 'Identity Theft', severity: 'HIGH',     caseCount:  504, coordinates: [9.08, 8.68] },
  { country: 'Australia',      attackType: 'Bank Fraud',     severity: 'MEDIUM',   caseCount:  192, coordinates: [-25.27, 133.78] },
  { country: 'United Kingdom', attackType: 'Digital Arrest', severity: 'HIGH',     caseCount:  367, coordinates: [55.38, -3.44] },
  { country: 'Pakistan',       attackType: 'Digital Arrest', severity: 'CRITICAL', caseCount:  823, coordinates: [30.37, 69.35] },
];

function severityColor(s: string): string {
  if (s === 'CRITICAL') return '#FF1744';
  if (s === 'HIGH')     return '#F59E0B';
  if (s === 'MEDIUM')   return '#8B5CF6';
  return '#00FF88';
}

// ─── Cubic bezier arc control point for attack arcs ──────────────────────────
function arcPath(x1: number, y1: number, x2: number, y2: number): string {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - Math.abs(x2 - x1) * 0.28;
  return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
}

// ─── World map SVG path (simplified continents) ───────────────────────────────
// Uses a minimal geo-approximation for quick rendering without external GeoJSON
const WORLD_PATH = `
  M 75,120 L 90,110 L 130,105 L 160,115 L 175,130 L 180,145 L 170,165 L 155,180 
  L 140,195 L 125,205 L 100,200 L 80,190 L 70,170 L 68,150 Z
  M 195,60 L 230,50 L 270,55 L 305,65 L 340,60 L 375,65 L 400,80 L 410,100
  L 420,120 L 415,145 L 400,165 L 375,175 L 350,180 L 320,185 L 295,190
  L 270,185 L 245,175 L 225,160 L 210,140 L 200,115 L 195,90 Z
  M 430,90 L 470,80 L 510,85 L 545,90 L 575,100 L 600,115 L 615,135
  L 620,160 L 610,185 L 590,205 L 560,220 L 530,225 L 500,220 L 470,210
  L 450,195 L 435,175 L 425,150 L 425,125 Z
  M 560,220 L 590,215 L 610,230 L 620,255 L 615,280 L 600,300 L 575,315
  L 545,320 L 520,310 L 505,290 L 500,265 L 510,245 L 535,230 Z
  M 625,80 L 660,70 L 700,75 L 730,85 L 755,100 L 765,125 L 760,150
  L 745,170 L 720,185 L 690,192 L 660,190 L 635,178 L 618,158 L 615,132 Z
  M 660,190 L 690,192 L 720,195 L 740,210 L 750,235 L 745,265 L 730,288
  L 705,305 L 675,315 L 645,310 L 622,295 L 610,270 L 615,245 L 630,220 Z
  M 730,285 L 755,280 L 780,290 L 800,310 L 810,335 L 808,360 L 795,380
  L 773,395 L 748,400 L 722,393 L 705,375 L 700,350 L 708,325 Z
  M 200,230 L 235,220 L 270,225 L 300,235 L 320,255 L 325,280 L 315,305
  L 295,325 L 265,340 L 232,345 L 205,335 L 185,315 L 180,290 L 188,265 Z
  M 220,340 L 250,335 L 278,345 L 298,365 L 305,392 L 298,420 L 278,440
  L 252,450 L 224,446 L 205,428 L 198,403 L 204,377 Z
  M 810,290 L 845,280 L 880,285 L 910,298 L 928,318 L 930,345 L 918,370
  L 895,388 L 865,396 L 835,390 L 812,372 L 800,348 L 802,320 Z
  M 840,385 L 870,380 L 895,390 L 912,410 L 915,435 L 903,458 L 880,472
  L 852,476 L 828,464 L 815,443 L 815,418 L 828,400 Z
`;

// ─── Component ────────────────────────────────────────────────────────────────
export const CyberThreatMap: React.FC = () => {
  const { token } = useAuthStore();
  const [threats, setThreats] = useState<ThreatMapData[]>(STATIC_THREATS);
  const [filterType, setFilterType] = useState('ALL');
  const [filterSeverity, setFilterSeverity] = useState('ALL');
  const [selectedThreat, setSelectedThreat] = useState<ThreatMapData | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [tick, setTick] = useState(0);

  const [liveStats, setLiveStats] = useState({
    activeThreats: 348,
    blocked: 12450,
    countries: 67,
  });

  // Boot delay
  useEffect(() => {
    const t = setTimeout(() => setInitializing(false), 1800);
    return () => clearTimeout(t);
  }, []);

  // Try to fetch real data
  useEffect(() => {
    if (!token) return;
    getThreatMapData(token)
      .then(data => { if (data?.length) setThreats(data); })
      .catch(() => {});
  }, [token]);

  // Live counter simulation
  useEffect(() => {
    const id = setInterval(() => {
      setLiveStats(prev => ({
        activeThreats: prev.activeThreats + (Math.random() > 0.75 ? (Math.random() > 0.5 ? 1 : -1) : 0),
        blocked: prev.blocked + Math.floor(Math.random() * 5) + 1,
        countries: prev.countries + (Math.random() > 0.95 ? 1 : 0),
      }));
      setTick(t => t + 1);
    }, 3500);
    return () => clearInterval(id);
  }, []);

  const filteredThreats = useMemo(() => {
    return threats.filter(t => {
      if (filterSeverity !== 'ALL' && t.severity.toUpperCase() !== filterSeverity) return false;
      if (filterType !== 'ALL') {
        const tl = t.attackType.toLowerCase();
        const fl = filterType.toLowerCase();
        if (!tl.includes(fl.split(' ')[0])) return false;
      }
      return true;
    });
  }, [threats, filterType, filterSeverity]);

  if (initializing) {
    return (
      <div className="w-full rounded border border-cyber-border/40 bg-[#020617] flex flex-col items-center justify-center text-center p-6 relative overflow-hidden" style={{ minHeight: 380 }}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,229,255,0.08)_0%,transparent_70%)] animate-pulse" />
        <Loader2 className="w-10 h-10 text-cyber-cyan animate-spin mb-4 relative z-10" />
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ repeat: Infinity, duration: 1.4, repeatType: 'reverse' }}
          className="text-xs font-mono tracking-widest text-cyber-cyan relative z-10 uppercase"
        >
          Initializing Global Threat Network...
        </motion.p>
      </div>
    );
  }

  return (
    <div className="w-full rounded border border-cyber-border/40 bg-[#020617] flex flex-col select-none overflow-hidden">

      {/* ── SVG World Map ─────────────────────────────────────────────────── */}
      <div className="relative w-full overflow-hidden bg-[#020617]" style={{ height: 360 }}>

        {/* Scanline overlay */}
        <div className="absolute inset-0 pointer-events-none z-10"
          style={{
            background: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,229,255,0.015) 3px, rgba(0,229,255,0.015) 4px)',
          }}
        />
        {/* Radial glow */}
        <div className="absolute inset-0 pointer-events-none z-10"
          style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(0,229,255,0.04) 0%, transparent 70%)' }}
        />

        <svg
          viewBox="0 0 1000 500"
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full"
          style={{ display: 'block' }}
        >
          {/* ── Graticule grid ── */}
          <defs>
            <pattern id="grid" width="100" height="50" patternUnits="userSpaceOnUse">
              <path d="M 100 0 L 0 0 0 50" fill="none" stroke="rgba(0,229,255,0.06)" strokeWidth="0.5"/>
            </pattern>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2.5" result="blur"/>
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <filter id="markerGlow">
              <feGaussianBlur stdDeviation="4" result="blur"/>
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            {/* animated dashes for attack arcs */}
            {ATTACK_ROUTES.map((_, i) => (
              <style key={i}>{`
                .arc-${i} {
                  stroke-dasharray: 8 18;
                  animation: arcFlow${i} ${2.5 + i * 0.4}s linear infinite;
                }
                @keyframes arcFlow${i} {
                  to { stroke-dashoffset: -52; }
                }
              `}</style>
            ))}
          </defs>

          <rect width="1000" height="500" fill="#020617"/>
          <rect width="1000" height="500" fill="url(#grid)" opacity="0.7"/>

          {/* ── Continent silhouettes ── */}
          <path
            d={WORLD_PATH}
            fill="rgba(0,229,255,0.07)"
            stroke="rgba(0,229,255,0.22)"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />

          {/* ── Attack arcs ── */}
          {ATTACK_ROUTES.map((route, i) => {
            const [x1, y1] = latLngToXY(route.from[0], route.from[1]);
            const [x2, y2] = latLngToXY(route.to[0],   route.to[1]);
            const d = arcPath(x1, y1, x2, y2);
            return (
              <g key={`arc-${i}`} filter="url(#glow)">
                {/* glow shadow */}
                <path d={d} fill="none" stroke={route.color} strokeWidth="2.5" opacity="0.2"/>
                {/* animated dash */}
                <path d={d} fill="none" stroke={route.color} strokeWidth="1.4"
                  opacity="0.85" className={`arc-${i}`}/>
                {/* arrowhead at destination */}
                <circle cx={x2} cy={y2} r="4" fill={route.color} opacity="0.9" filter="url(#glow)"/>
              </g>
            );
          })}

          {/* ── Threat markers ── */}
          {filteredThreats.map((t, idx) => {
            const [cx, cy] = latLngToXY(t.coordinates[0], t.coordinates[1]);
            const col = severityColor(t.severity);
            const isSelected = selectedThreat === t;
            return (
              <g key={idx} style={{ cursor: 'pointer' }} onClick={() => setSelectedThreat(isSelected ? null : t)}>
                {/* Pulse ring */}
                <circle cx={cx} cy={cy} r={isSelected ? 14 : 10} fill="none"
                  stroke={col} strokeWidth="1" opacity={0.35}
                  style={{ animation: `pulse-${idx % 4} ${1.8 + (idx % 3) * 0.5}s ease-in-out infinite` }}
                />
                <circle cx={cx} cy={cy} r="5" fill={col} opacity="0.95" filter="url(#markerGlow)"/>
                <circle cx={cx} cy={cy} r="2.5" fill="#020617"/>
                {/* Country label on hover */}
                {isSelected && (
                  <text x={cx + 8} y={cy - 8} fontSize="8" fill={col} fontFamily="monospace" fontWeight="bold">
                    {t.country}
                  </text>
                )}
              </g>
            );
          })}

          {/* ── Attack source pulses ── */}
          {ATTACK_ROUTES.map((route, i) => {
            const [sx, sy] = latLngToXY(route.from[0], route.from[1]);
            return (
              <g key={`src-${i}`}>
                <circle cx={sx} cy={sy} r="3.5" fill={route.color} opacity="0.8" filter="url(#glow)"/>
                <circle cx={sx} cy={sy} r="7" fill="none" stroke={route.color} strokeWidth="0.8"
                  opacity="0.4" style={{ animation: `scaleUp ${1.5 + i * 0.2}s ease-out infinite` }}/>
              </g>
            );
          })}

          {/* ── Legend top-left ── */}
          <g>
            <rect x="12" y="12" width="115" height="62" rx="4" fill="rgba(2,6,23,0.85)" stroke="rgba(0,229,255,0.25)" strokeWidth="0.7"/>
            <text x="20" y="27" fontSize="7.5" fill="#00E5FF" fontFamily="monospace" fontWeight="bold" letterSpacing="1.5">THREAT LEGEND</text>
            {[['CRITICAL','#FF1744'],['HIGH','#F59E0B'],['MEDIUM','#8B5CF6'],['LOW','#00FF88']].map(([label, col], i) => (
              <g key={label} transform={`translate(20, ${38 + i * 11})`}>
                <circle cx="4" cy="0" r="3.5" fill={col as string}/>
                <text x="12" y="4" fontSize="7" fill="#94a3b8" fontFamily="monospace">{label}</text>
              </g>
            ))}
          </g>
        </svg>

        {/* ── Popup tooltip ── */}
        {selectedThreat && (() => {
          const [px, py] = latLngToXY(selectedThreat.coordinates[0], selectedThreat.coordinates[1]);
          // Convert SVG coords to percentage of the container
          const left = `${(px / 1000) * 100}%`;
          const top  = `${(py / 500) * 100}%`;
          const col  = severityColor(selectedThreat.severity);
          return (
            <div
              className="absolute z-30 pointer-events-none"
              style={{ left, top, transform: 'translate(10px, -50%)' }}
            >
              <div
                className="bg-slate-950/95 border rounded p-2.5 text-[9.5px] font-mono space-y-1 min-w-[140px] backdrop-blur-sm shadow-lg"
                style={{ borderColor: col, boxShadow: `0 0 12px ${col}40` }}
              >
                <div className="flex items-center gap-1 font-bold uppercase" style={{ color: col }}>
                  <AlertTriangle className="w-3 h-3" /> {selectedThreat.country}
                </div>
                <div className="text-slate-400">{selectedThreat.attackType}</div>
                <div className="text-slate-300">Cases: <strong style={{ color: col }}>{selectedThreat.caseCount.toLocaleString()}</strong></div>
                <div className="text-slate-300">Severity: <strong style={{ color: col }}>{selectedThreat.severity}</strong></div>
                <div className="text-cyber-success text-[8px] pt-0.5 border-t border-slate-800">AI Confidence: 98%</div>
              </div>
            </div>
          );
        })()}

        {/* Click-to-dismiss hint */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[8px] font-mono text-slate-600 pointer-events-none">
          Click a marker to inspect threat
        </div>
      </div>

      {/* ── Footer: Filters + Global Monitor ─────────────────────────────── */}
      <div className="p-3 bg-slate-950 border-t border-cyber-border/40 grid grid-cols-1 md:grid-cols-2 gap-3 flex-shrink-0">

        {/* Threat Filters */}
        <div className="bg-slate-900/40 border border-cyber-border/20 rounded p-2.5 space-y-2">
          <span className="text-[9px] font-mono font-bold tracking-widest text-slate-500 uppercase block">
            Threat Filters
          </span>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="bg-slate-950 border border-cyber-border/60 text-[10px] text-slate-200 px-2 py-1.5 focus:outline-none focus:border-cyber-cyan rounded"
            >
              <option value="ALL">All Categories</option>
              <option value="Digital Arrest">Digital Arrest</option>
              <option value="Phishing">Phishing</option>
              <option value="Bank Fraud">Bank Fraud</option>
              <option value="Identity Theft">Identity Theft</option>
              <option value="Ransomware">Ransomware</option>
            </select>
            <select
              value={filterSeverity}
              onChange={e => setFilterSeverity(e.target.value)}
              className="bg-slate-950 border border-cyber-border/60 text-[10px] text-slate-200 px-2 py-1.5 focus:outline-none focus:border-cyber-cyan rounded"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>
        </div>

        {/* Global Monitor */}
        <div className="bg-slate-900/40 border border-cyber-border/20 rounded p-2.5 flex justify-between items-center">
          <div>
            <div className="flex items-center gap-1.5 text-cyber-cyan font-bold tracking-widest text-[9.5px] uppercase">
              <Globe className="w-3.5 h-3.5 animate-pulse" /> GLOBAL TELEMETRY
            </div>
            <p className="text-[8px] text-slate-500 font-mono mt-0.5 uppercase">Threat feed active</p>
          </div>
          <div className="flex gap-2 font-mono text-[10px] text-center">
            <div className="bg-slate-950/70 border border-cyber-border/20 px-2 py-1 rounded min-w-[64px]">
              <span className="text-[7px] text-slate-500 block uppercase">Active</span>
              <span className="text-cyber-danger font-bold">{liveStats.activeThreats}</span>
            </div>
            <div className="bg-slate-950/70 border border-cyber-border/20 px-2 py-1 rounded min-w-[72px]">
              <span className="text-[7px] text-slate-500 block uppercase">Blocked</span>
              <span className="text-cyber-success font-bold">{liveStats.blocked.toLocaleString()}</span>
            </div>
            <div className="bg-slate-950/70 border border-cyber-border/20 px-2 py-1 rounded min-w-[54px]">
              <span className="text-[7px] text-slate-500 block uppercase">Nations</span>
              <span className="text-slate-300 font-bold">{liveStats.countries}</span>
            </div>
          </div>
        </div>

      </div>

      {/* CSS pulse animations */}
      <style>{`
        @keyframes scaleUp {
          0%   { r: 6; opacity: 0.5; }
          100% { r: 18; opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default CyberThreatMap;
