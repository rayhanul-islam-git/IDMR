import React from 'react';
import { Gauge, ShieldCheck, Laptop, Globe } from 'lucide-react';
import { AppSettings, DownloadItem } from '../types/idmr';
import { formatSpeed } from '../data/categories';

interface StatusBarProps {
  downloads: DownloadItem[];
  filteredCount: number;
  settings: AppSettings;
  isDesktop: boolean;
  onToggleSpeedLimiter: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  downloads,
  filteredCount,
  settings,
  isDesktop,
  onToggleSpeedLimiter,
}) => {
  const active = downloads.filter((d) => d.status === 'downloading');
  const totalSpeed = active.reduce((acc, d) => acc + d.speedBps, 0);

  return (
    <footer className="idm-statusbar">
      <div className="idm-status-group">
        <span>Showing {filteredCount} of {downloads.length} items</span>
        <span>Active: <strong>{active.length}</strong></span>
        {totalSpeed > 0 && (
          <span style={{ color: 'var(--idm-green)', fontWeight: 600 }}>
            Total Speed: {formatSpeed(totalSpeed)}
          </span>
        )}
      </div>

      <div className="idm-status-group">
        <button
          className="idm-status-pill"
          onClick={onToggleSpeedLimiter}
          style={{
            cursor: 'pointer',
            color: settings.globalSpeedLimitEnabled ? 'var(--idm-amber)' : 'var(--text-secondary)',
          }}
          title="Click to toggle global speed limiter"
        >
          <Gauge size={12} />
          <span>
            Limiter: {settings.globalSpeedLimitEnabled ? `${settings.globalSpeedLimitKBps} KB/s` : 'OFF'}
          </span>
        </button>

        <span className="idm-status-pill" title="Connections per download">
          <ShieldCheck size={12} color="var(--idm-green)" />
          <span>{settings.maxConnections} Segments</span>
        </span>

        <span className="idm-status-pill" style={{ color: 'var(--text-accent)' }}>
          {isDesktop ? <Laptop size={12} /> : <Globe size={12} />}
          <span>{isDesktop ? 'Windows Desktop Engine' : 'Vercel Live Web Demo'}</span>
        </span>
      </div>
    </footer>
  );
};
