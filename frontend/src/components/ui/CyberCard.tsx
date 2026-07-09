import React from 'react';

interface CyberCardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: 'cyan' | 'purple' | 'danger' | 'success' | 'warning';
  glow?: boolean;
  className?: string;
}

export const CyberCard: React.FC<CyberCardProps> = ({
  children,
  title,
  subtitle,
  badge,
  badgeColor = 'cyan',
  glow = false,
  className = '',
}) => {
  const getBadgeClass = () => {
    switch (badgeColor) {
      case 'purple': return 'bg-cyber-purple/20 text-cyber-purple border-cyber-purple/40';
      case 'danger': return 'bg-cyber-danger/20 text-cyber-danger border-cyber-danger/40';
      case 'success': return 'bg-cyber-success/20 text-cyber-success border-cyber-success/40';
      case 'warning': return 'bg-cyber-warning/20 text-cyber-warning border-cyber-warning/40';
      default: return 'bg-cyber-cyan/20 text-cyber-cyan border-cyber-cyan/40';
    }
  };

  const getBorderClass = () => {
    if (glow) {
      switch (badgeColor) {
        case 'purple': return 'neon-border-purple';
        case 'danger': return 'neon-border-danger';
        default: return 'neon-border-cyan';
      }
    }
    return 'border-cyber-border';
  };

  return (
    <div className={`glass-panel rounded-lg p-5 border relative overflow-hidden transition-all duration-300 ${getBorderClass()} ${className}`}>
      {/* Decorative Cyber Corners */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyber-cyan/35 pointer-events-none" />
      <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-cyber-cyan/35 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-cyber-cyan/35 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-cyber-cyan/35 pointer-events-none" />

      {/* Header */}
      {(title || badge) && (
        <div className="flex justify-between items-start mb-4 border-b border-cyber-border/40 pb-3">
          <div>
            {title && <h3 className="font-heading text-lg font-bold tracking-wide uppercase text-slate-200">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-400 font-sans mt-0.5">{subtitle}</p>}
          </div>
          {badge && (
            <span className={`text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded border ${getBadgeClass()}`}>
              {badge}
            </span>
          )}
        </div>
      )}

      {/* Card Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

export default CyberCard;
