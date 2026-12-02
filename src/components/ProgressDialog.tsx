import React, { useState } from 'react';
import { X, Play, Pause, FolderOpen } from 'lucide-react';
import { DownloadItem } from '../types/idmr';
import { formatBytes, formatEta, formatSpeed } from '../data/categories';

interface ProgressDialogProps {
  item: DownloadItem;
  onClose: () => void;
  onResume: (id: string) => void;
  onPause: (id: string) => void;
  onSetSpeedLimit: (id: string, limitKBps: number | null) => void;
  onOpenFolder: (item: DownloadItem) => void;
}

export const ProgressDialog: React.FC<ProgressDialogProps> = ({
  item,
  onClose,
  onResume,
  onPause,
  onSetSpeedLimit,
  onOpenFolder,
}) => {
  const [tab, setTab] = useState<'status' | 'limiter' | 'completion'>('status');
  const [limitEnabled, setLimitEnabled] = useState(Boolean(item.speedLimitKBps));
  const [limitVal, setLimitVal] = useState(String(item.speedLimitKBps || 512));
  const [showCompletePopup, setShowCompletePopup] = useState(true);

  const pct =
    item.totalBytes > 0
      ? Math.min(100, (item.downloadedBytes / item.totalBytes) * 100)
      : item.status === 'complete'
        ? 100
        : 0;

  const applyLimit = (enabled: boolean, raw: string) => {
    setLimitEnabled(enabled);
    setLimitVal(raw);
    const num = parseInt(raw, 10);
    onSetSpeedLimit(item.id, enabled && num > 0 ? num : null);
  };

  return (
    <div className="idm-modal-backdrop" onClick={onClose}>
      <div className="idm-modal wide" onClick={(e) => e.stopPropagation()}>
        <div className="idm-modal-header">
          <span>
            {pct.toFixed(1)}% — {item.fileName} (IDMR)
          </span>
          <button className="idm-modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="idm-modal-body">
          <div className="idm-tabs">
            <button
              className={`idm-tab ${tab === 'status' ? 'active' : ''}`}
              onClick={() => setTab('status')}
            >
              Download status
            </button>
            <button
              className={`idm-tab ${tab === 'limiter' ? 'active' : ''}`}
              onClick={() => setTab('limiter')}
            >
              Speed Limiter
            </button>
            <button
              className={`idm-tab ${tab === 'completion' ? 'active' : ''}`}
              onClick={() => setTab('completion')}
            >
              Options on completion
            </button>
          </div>

          {tab === 'status' && (
            <>
              <div className="idm-progress-grid">
                <span className="k">URL:</span>
                <span className="v selectable" title={item.url}>
                  {item.url}
                </span>

                <span className="k">Status:</span>
                <span className="v" style={{ fontWeight: 600 }}>
                  {item.status === 'downloading'
                    ? 'Receiving data...'
                    : item.status === 'complete'
                      ? 'Download complete'
                      : item.status === 'paused'
                        ? 'Paused by user'
                        : item.status === 'error'
                          ? `Error: ${item.errorMessage}`
                          : item.status}
                </span>

                <span className="k">File size:</span>
                <span className="v">{formatBytes(item.totalBytes)}</span>

                <span className="k">Downloaded:</span>
                <span className="v">
                  {formatBytes(item.downloadedBytes)} ({pct.toFixed(2)}%)
                </span>

                <span className="k">Transfer rate:</span>
                <span className="v" style={{ color: 'var(--idm-green)', fontWeight: 600 }}>
                  {formatSpeed(item.speedBps) || '0 KB/sec'}
                </span>

                <span className="k">Time left:</span>
                <span className="v">
                  {item.status === 'downloading' ? formatEta(item.etaSeconds) || 'Calculating...' : '—'}
                </span>

                <span className="k">Resume capability:</span>
                <span className="v" style={{ color: item.resumable ? 'var(--idm-green)' : 'var(--idm-amber)', fontWeight: 600 }}>
                  {item.resumable ? 'Yes (HTTP Range 206 supported)' : 'No (Single-stream)'}
                </span>
              </div>

              <div className="idm-big-progress">
                <div className="idm-big-progress-fill" style={{ width: `${pct}%` }} />
                <div className="idm-big-progress-text">{pct.toFixed(2)}%</div>
              </div>

              <div>
                <div style={{ fontSize: 11.5, fontWeight: 600, marginBottom: 4, color: 'var(--text-secondary)' }}>
                  Start positions and download progress by connections ({item.segments.length} segments):
                </div>
                <div className="idm-segments-bar">
                  {item.segments.map((seg) => {
                    const segLen = Math.max(1, seg.end - seg.start + 1);
                    const segPct = Math.min(100, (seg.downloaded / segLen) * 100);
                    return (
                      <div key={seg.id} className="idm-seg-slot" title={`Segment #${seg.id}: ${segPct.toFixed(1)}%`}>
                        <div
                          className={`idm-seg-fill ${seg.status === 'complete' ? 'complete' : ''}`}
                          style={{ width: `${segPct}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ maxHeight: 160, overflowY: 'auto' }}>
                <table className="idm-seg-table">
                  <thead>
                    <tr>
                      <th style={{ width: '12%' }}>N.</th>
                      <th style={{ width: '32%' }}>Downloaded</th>
                      <th style={{ width: '28%' }}>Info</th>
                      <th style={{ width: '28%' }}>Speed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {item.segments.map((seg) => (
                      <tr key={seg.id}>
                        <td>{seg.id}</td>
                        <td>{formatBytes(seg.downloaded)}</td>
                        <td>
                          {seg.status === 'receiving'
                            ? 'Receiving data...'
                            : seg.status === 'complete'
                              ? 'Complete'
                              : seg.status === 'paused'
                                ? 'Paused'
                                : seg.status}
                        </td>
                        <td>{formatSpeed(seg.speedBps) || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === 'limiter' && (
            <div className="about-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={limitEnabled}
                  onChange={(e) => applyLimit(e.target.checked, limitVal)}
                />
                Use speed limiter for this download
              </label>
              <div className="idm-field" style={{ maxWidth: 260 }}>
                <label>Maximum download speed (KB/sec)</label>
                <input
                  type="number"
                  min={16}
                  max={100000}
                  className="idm-input"
                  disabled={!limitEnabled}
                  value={limitVal}
                  onChange={(e) => applyLimit(limitEnabled, e.target.value)}
                />
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                Per-download speed limit overrides the global IDMR speed limiter in real time.
              </div>
            </div>
          )}

          {tab === 'completion' && (
            <div className="about-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="checkbox"
                  checked={showCompletePopup}
                  onChange={(e) => setShowCompletePopup(e.target.checked)}
                />
                Show download complete notification
              </label>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                Saved path: <code className="selectable">{item.savePath}</code>
              </div>
              {item.sha256 && (
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  Verified SHA-256: <code className="selectable">{item.sha256}</code>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="idm-modal-footer">
          {item.status === 'complete' ? (
            <button className="idm-btn primary" onClick={() => onOpenFolder(item)}>
              <FolderOpen size={14} /> Open Folder
            </button>
          ) : item.status === 'downloading' ? (
            <button className="idm-btn" onClick={() => onPause(item.id)}>
              <Pause size={14} /> Pause
            </button>
          ) : (
            <button className="idm-btn success" onClick={() => onResume(item.id)}>
              <Play size={14} /> Resume
            </button>
          )}
          <button className="idm-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
