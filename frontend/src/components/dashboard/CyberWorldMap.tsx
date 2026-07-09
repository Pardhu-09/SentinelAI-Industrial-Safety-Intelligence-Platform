import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, SearchIcon, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface ThreatLocation {
  id: string;
  country: string;
  city?: string;
  lat: number;
  lng: number;
  attackType: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  cases: number;
  aiConfidence: number;
  lastDetected: string;
}

// ─── Static threat data ───────────────────────────────────────────────────────
const THREAT_DATA: ThreatLocation[] = [
  { id: '1', country: 'India',         city: 'New Delhi', lat: 28.61, lng: 77.21, attackType: 'Digital Arrest Scam',  severity: 'CRITICAL', cases: 12430, aiConfidence: 98, lastDetected: 'Live' },
  { id: '2', country: 'India',         city: 'Mumbai',    lat: 19.08, lng: 72.88, attackType: 'UPI Fraud',            severity: 'CRITICAL', cases: 8241,  aiConfidence: 97, lastDetected: 'Live' },
  { id: '3', country: 'USA',           city: 'New York',  lat: 40.71, lng: -74.01,attackType: 'Phishing',             severity: 'HIGH',     cases: 5830,  aiConfidence: 95, lastDetected: '2m ago' },
  { id: '4', country: 'China',         city: 'Shanghai',  lat: 31.23, lng: 121.47,attackType: 'Bank Fraud',           severity: 'HIGH',     cases: 4120,  aiConfidence: 92, lastDetected: '5m ago' },
  { id: '5', country: 'Russia',        city: 'Moscow',    lat: 55.76, lng: 37.62, attackType: 'Identity Theft',       severity: 'CRITICAL', cases: 3870,  aiConfidence: 94, lastDetected: 'Live' },
  { id: '6', country: 'Nigeria',       city: 'Lagos',     lat: 6.52,  lng: 3.38,  attackType: 'Advance Fee Fraud',   severity: 'HIGH',     cases: 3201,  aiConfidence: 91, lastDetected: '8m ago' },
  { id: '7', country: 'Germany',       city: 'Berlin',    lat: 52.52, lng: 13.40, attackType: 'Ransomware',           severity: 'MEDIUM',   cases: 1840,  aiConfidence: 88, lastDetected: '12m ago' },
  { id: '8', country: 'Brazil',        city: 'São Paulo', lat: -23.55,lng: -46.63,attackType: 'Phishing',             severity: 'MEDIUM',   cases: 1520,  aiConfidence: 86, lastDetected: '15m ago' },
  { id: '9', country: 'Pakistan',      city: 'Karachi',   lat: 24.86, lng: 67.01, attackType: 'Digital Arrest Scam',  severity: 'CRITICAL', cases: 2980,  aiConfidence: 96, lastDetected: 'Live' },
  { id: '10',country: 'United Kingdom',city: 'London',    lat: 51.51, lng: -0.13, attackType: 'CEO Impersonation',   severity: 'HIGH',     cases: 1340,  aiConfidence: 90, lastDetected: '10m ago' },
  { id: '11',country: 'Australia',     city: 'Sydney',    lat: -33.87,lng: 151.21,attackType: 'Bank Fraud',           severity: 'MEDIUM',   cases: 890,   aiConfidence: 85, lastDetected: '20m ago' },
  { id: '12',country: 'South Korea',   city: 'Seoul',     lat: 37.57, lng: 126.98,attackType: 'Phishing',             severity: 'MEDIUM',   cases: 730,   aiConfidence: 84, lastDetected: '25m ago' },
];

// ─── Attack routes (source → target) ─────────────────────────────────────────
const ATTACK_ROUTES = [
  { from: [55.76, 37.62] as [number,number], to: [28.61, 77.21] as [number,number], color: '#FF1744', label: 'Russia → India' },
  { from: [31.23, 121.47]as [number,number], to: [52.52, 13.40] as [number,number], color: '#00E5FF', label: 'China → Europe' },
  { from: [6.52,   3.38] as [number,number], to: [40.71,-74.01] as [number,number], color: '#F59E0B', label: 'Nigeria → USA' },
  { from: [24.86, 67.01] as [number,number], to: [19.08, 72.88] as [number,number], color: '#FF1744', label: 'Pakistan → India' },
  { from: [31.23, 121.47]as [number,number], to: [37.57,126.98] as [number,number], color: '#8B5CF6', label: 'China → Korea' },
];

// ─── Country search map ───────────────────────────────────────────────────────
const COUNTRY_COORDS: Record<string, [number, number]> = {
  'india': [20.59, 78.96], 'usa': [37.09, -95.71], 'china': [35.86, 104.19],
  'russia': [61.52, 105.32], 'nigeria': [9.08, 8.68], 'germany': [51.17, 10.45],
  'brazil': [-14.24, -51.93], 'pakistan': [30.37, 69.35], 'uk': [55.38, -3.44],
  'australia': [-25.27, 133.78], 'korea': [37.57, 126.98],
};

// ─── Severity helpers ─────────────────────────────────────────────────────────
const SEVERITY_CONFIG = {
  CRITICAL: { color: '#FF1744', ring: 'rgba(255,23,68,0.35)',  size: 14, pulse: '1.4s' },
  HIGH:     { color: '#F59E0B', ring: 'rgba(245,158,11,0.35)', size: 11, pulse: '1.8s' },
  MEDIUM:   { color: '#8B5CF6', ring: 'rgba(139,92,246,0.35)', size: 9,  pulse: '2.2s' },
  LOW:      { color: '#00FF88', ring: 'rgba(0,255,136,0.35)',  size: 8,  pulse: '2.8s' },
};

function createCyberDivIcon(severity: ThreatLocation['severity']) {
  const cfg = SEVERITY_CONFIG[severity];
  return L.divIcon({
    className: '',
    iconSize: [cfg.size * 2 + 12, cfg.size * 2 + 12],
    iconAnchor: [(cfg.size + 6), (cfg.size + 6)],
    html: `
      <div style="position:relative;width:${cfg.size*2+12}px;height:${cfg.size*2+12}px;display:flex;align-items:center;justify-content:center;">
        <div style="position:absolute;width:${cfg.size*2+12}px;height:${cfg.size*2+12}px;border-radius:50%;background:${cfg.ring};animation:cyberPulse ${cfg.pulse} ease-out infinite;"></div>
        <div style="position:absolute;width:${cfg.size+4}px;height:${cfg.size+4}px;border-radius:50%;border:1.5px solid ${cfg.color};opacity:0.55;animation:cyberPulse ${cfg.pulse} ease-out infinite 0.3s;"></div>
        <div style="width:${cfg.size}px;height:${cfg.size}px;border-radius:50%;background:${cfg.color};box-shadow:0 0 10px ${cfg.color},0 0 20px ${cfg.color}60;z-index:2;"></div>
      </div>
    `,
  });
}

// ─── Map camera controller ────────────────────────────────────────────────────
const MapCameraController: React.FC<{
  flyTo: [number, number, number] | null;
  onMapReady: (m: L.Map) => void;
}> = ({ flyTo, onMapReady }) => {
  const map = useMap();
  useEffect(() => { onMapReady(map); }, [map]);
  useEffect(() => {
    if (flyTo) map.flyTo([flyTo[0], flyTo[1]], flyTo[2], { duration: 1.8 });
  }, [flyTo]);
  return null;
};

// ─── Main Component ───────────────────────────────────────────────────────────
interface CyberWorldMapProps {
  filterSeverity?: string;
  filterType?: string;
}

export const CyberWorldMap: React.FC<CyberWorldMapProps> = ({ filterSeverity = 'ALL', filterType = 'ALL' }) => {
  const [mapReady, setMapReady] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);
  const [flyTo, setFlyTo] = useState<[number, number, number] | null>(null);
  const [search, setSearch] = useState('');
  const [tick, setTick] = useState(0);

  // Boot loading
  useEffect(() => {
    const t = setTimeout(() => setInitializing(false), 1500);
    return () => clearTimeout(t);
  }, []);

  // Pulse animation CSS injection
  useEffect(() => {
    const style = document.createElement('style');
    style.id = 'cyber-marker-style';
    style.textContent = `
      @keyframes cyberPulse {
        0%   { transform: scale(0.85); opacity: 0.9; }
        70%  { transform: scale(1.4);  opacity: 0; }
        100% { transform: scale(0.85); opacity: 0; }
      }
      .leaflet-container { background: #020617 !important; }
      .leaflet-tile-container img {
        filter: brightness(0.65) saturate(0.4) hue-rotate(180deg) invert(1) !important;
      }
      .cyber-popup .leaflet-popup-content-wrapper {
        background: rgba(2,6,23,0.97) !important;
        border: 1px solid rgba(0,229,255,0.5) !important;
        box-shadow: 0 0 20px rgba(0,229,255,0.2), 0 0 40px rgba(0,229,255,0.08) !important;
        border-radius: 8px !important;
        font-family: monospace !important;
        color: #e2e8f0 !important;
        min-width: 200px;
      }
      .cyber-popup .leaflet-popup-tip { background: rgba(2,6,23,0.97) !important; border: 1px solid rgba(0,229,255,0.4) !important; }
      .cyber-popup .leaflet-popup-close-button { color: #00e5ff !important; font-size: 16px !important; }
      .cyber-arc-line { stroke-dasharray: 8 14; animation: cyberArcFlow 2.5s linear infinite; }
      @keyframes cyberArcFlow { to { stroke-dashoffset: -44; } }
    `;
    if (!document.getElementById('cyber-marker-style')) document.head.appendChild(style);
    return () => { document.getElementById('cyber-marker-style')?.remove(); };
  }, []);

  const filteredThreats = useMemo(() => {
    return THREAT_DATA.filter(t => {
      if (filterSeverity !== 'ALL' && t.severity !== filterSeverity) return false;
      if (filterType !== 'ALL') {
        const tl = t.attackType.toLowerCase();
        const fl = filterType.toLowerCase();
        if (!tl.includes(fl.split(' ')[0])) return false;
      }
      return true;
    });
  }, [filterSeverity, filterType]);

  const handleSearch = useCallback(() => {
    const key = search.trim().toLowerCase();
    const coords = COUNTRY_COORDS[key];
    if (coords) {
      setFlyTo([coords[0], coords[1], 5]);
    }
  }, [search]);

  const handleZoomIn  = () => mapInstance?.zoomIn();
  const handleZoomOut = () => mapInstance?.zoomOut();
  const handleReset   = () => { mapInstance?.setView([20, 0], 2); setSearch(''); };

  if (initializing) {
    return (
      <div className="w-full flex flex-col items-center justify-center gap-4" style={{ height: 420, background: '#020617' }}>
        <div className="relative">
          <div className="absolute inset-0 rounded-full animate-ping" style={{ background: 'rgba(0,229,255,0.15)' }} />
          <Loader2 className="w-12 h-12 text-cyber-cyan animate-spin relative z-10" />
        </div>
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ repeat: Infinity, duration: 1.2, repeatType: 'reverse' }}
          className="text-center"
        >
          <p className="text-cyber-cyan font-mono text-sm tracking-[0.3em] uppercase">
            Initializing Sentinel Global Defense Network
          </p>
          <p className="text-slate-500 font-mono text-[10px] mt-1 tracking-widest">
            Connecting to threat intelligence feeds...
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col" style={{ height: 420 }}>

      {/* Search Bar */}
      <div className="flex items-center gap-2 px-3 py-2 bg-slate-950/80 border-b border-cyber-border/40 flex-shrink-0">
        <div className="flex-1 flex items-center gap-2 bg-slate-900/60 border border-cyber-border/40 rounded px-2.5 py-1.5">
          <SearchIcon className="w-3.5 h-3.5 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="Search country... (e.g. India, USA, China)"
            className="flex-1 bg-transparent text-[11px] text-slate-300 placeholder-slate-600 outline-none font-mono"
          />
        </div>
        <button onClick={handleSearch}
          className="px-3 py-1.5 text-[10px] font-bold font-mono uppercase tracking-wider bg-cyber-cyan/10 border border-cyber-cyan/40 text-cyber-cyan hover:bg-cyber-cyan/20 rounded transition-all">
          GO
        </button>
        <button onClick={handleZoomIn}
          className="w-7 h-7 flex items-center justify-center bg-slate-900 border border-cyber-border hover:border-cyber-cyan/50 text-slate-400 hover:text-cyber-cyan rounded transition-all">
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button onClick={handleZoomOut}
          className="w-7 h-7 flex items-center justify-center bg-slate-900 border border-cyber-border hover:border-cyber-cyan/50 text-slate-400 hover:text-cyber-cyan rounded transition-all">
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button onClick={handleReset}
          className="w-7 h-7 flex items-center justify-center bg-slate-900 border border-cyber-border hover:border-cyber-cyan/50 text-slate-400 hover:text-cyber-cyan rounded transition-all"
          title="Reset view">
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Map */}
      <div className="flex-1 relative overflow-hidden">
        {/* Scanlines overlay */}
        <div className="absolute inset-0 pointer-events-none z-[500]"
          style={{ background: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,229,255,0.012) 3px, rgba(0,229,255,0.012) 4px)' }} />

        <MapContainer
          center={[20, 0]}
          zoom={2}
          minZoom={1.5}
          maxZoom={10}
          scrollWheelZoom
          dragging
          touchZoom
          zoomControl={false}
          style={{ height: '100%', width: '100%', background: '#020617' }}
        >
          <MapCameraController flyTo={flyTo} onMapReady={m => { setMapInstance(m); setMapReady(true); }} />

          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
            subdomains="abcd"
            maxZoom={20}
          />

          {/* Attack vector arcs */}
          {ATTACK_ROUTES.map((route, i) => (
            <Polyline
              key={i}
              positions={[route.from, route.to]}
              pathOptions={{
                color: route.color,
                weight: 2,
                opacity: 0.75,
                dashArray: '8 14',
                className: 'cyber-arc-line',
              }}
            />
          ))}

          {/* Threat markers */}
          {filteredThreats.map(threat => (
            <Marker
              key={threat.id}
              position={[threat.lat, threat.lng]}
              icon={createCyberDivIcon(threat.severity)}
            >
              <Popup className="cyber-popup" closeButton maxWidth={240}>
                <div className="p-1 space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
                    <div>
                      <div className="text-[9px] uppercase tracking-widest text-slate-500 font-mono">🛡 SENTINEL ALERT</div>
                      <div className="text-slate-100 font-bold text-sm mt-0.5">{threat.country}</div>
                      {threat.city && <div className="text-slate-400 text-[10px] font-mono">{threat.city}</div>}
                    </div>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border"
                      style={{
                        color: SEVERITY_CONFIG[threat.severity].color,
                        borderColor: SEVERITY_CONFIG[threat.severity].color + '60',
                        background: SEVERITY_CONFIG[threat.severity].color + '15',
                      }}>
                      {threat.severity}
                    </span>
                  </div>
                  <div className="space-y-1 text-[11px] font-mono">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Threat</span>
                      <span className="text-slate-200 font-bold">{threat.attackType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Cases</span>
                      <span style={{ color: SEVERITY_CONFIG[threat.severity].color }} className="font-bold">
                        {threat.cases.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">AI Confidence</span>
                      <span className="text-cyber-success font-bold">{threat.aiConfidence}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Last Detected</span>
                      <span className="text-cyber-cyan font-bold animate-pulse">{threat.lastDetected}</span>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Legend overlay */}
        <div className="absolute bottom-3 left-3 z-[1000] bg-slate-950/90 border border-cyber-border/50 rounded p-2 text-[9px] font-mono space-y-1.5 pointer-events-none backdrop-blur-sm">
          <div className="text-slate-500 uppercase tracking-wider font-bold border-b border-slate-800 pb-1 mb-1">Legend</div>
          {(Object.entries(SEVERITY_CONFIG) as [string, typeof SEVERITY_CONFIG['CRITICAL']][]).map(([sev, cfg]) => (
            <div key={sev} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: cfg.color, boxShadow: `0 0 5px ${cfg.color}` }} />
              <span className="text-slate-400">{sev}</span>
            </div>
          ))}
        </div>

        {/* Attack routes legend */}
        <div className="absolute top-3 right-3 z-[1000] bg-slate-950/90 border border-cyber-border/50 rounded p-2 text-[9px] font-mono space-y-1.5 pointer-events-none backdrop-blur-sm max-w-[150px]">
          <div className="text-slate-500 uppercase tracking-wider font-bold border-b border-slate-800 pb-1 mb-1">Attack Vectors</div>
          {ATTACK_ROUTES.map((r, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <div className="w-4 h-0.5 rounded" style={{ background: r.color }} />
              <span className="text-slate-400 truncate">{r.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CyberWorldMap;
