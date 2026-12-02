import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { AppSettings } from '../types/idmr';

interface OptionsDialogProps {
  settings: AppSettings;
  onClose: () => void;
  onSave: (next: Partial<AppSettings>) => void;
}

export const OptionsDialog: React.FC<OptionsDialogProps> = ({ settings, onClose, onSave }) => {
  const [tab, setTab] = useState<'general' | 'connection' | 'filetypes' | 'saveto' | 'proxy'>('general');
  const [draft, setDraft] = useState<AppSettings>({ ...settings });

  const handleSave = () => {
    onSave(draft);
    onClose();
  };

  return (
    <div className="idm-modal-backdrop" onClick={onClose}>
      <div className="idm-modal wide" onClick={(e) => e.stopPropagation()}>
        <div className="idm-modal-header">
          <span>IDMR Configuration — Options</span>
          <button className="idm-modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="idm-modal-body">
          <div className="idm-tabs">
            {(['general', 'connection', 'filetypes', 'saveto', 'proxy'] as const).map((t) => (
              <button
                key={t}
                className={`idm-tab ${tab === t ? 'active' : ''}`}
                onClick={() => setTab(t)}
              >
                {t === 'general'
                  ? 'General'
                  : t === 'connection'
                    ? 'Connection'
                    : t === 'filetypes'
                      ? 'File Types'
                      : t === 'saveto'
                        ? 'Save to'
                        : 'Proxy / Socks'}
              </button>
            ))}
          </div>

          {tab === 'general' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="idm-field" style={{ maxWidth: 260 }}>
                <label>Application Theme (Default: Light Mode)</label>
                <select
                  className="idm-select"
                  value={draft.theme}
                  onChange={(e) => setDraft({ ...draft, theme: e.target.value as 'light' | 'dark' })}
                >
                  <option value="light">IDM Classic Light (White)</option>
                  <option value="dark">IDM Modern Dark</option>
                </select>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="checkbox"
                  checked={draft.clipboardMonitoring}
                  onChange={(e) => setDraft({ ...draft, clipboardMonitoring: e.target.checked })}
                />
                Monitor clipboard for downloadable URLs
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="checkbox"
                  checked={draft.showProgressDialogOnStart}
                  onChange={(e) => setDraft({ ...draft, showProgressDialogOnStart: e.target.checked })}
                />
                Automatically open Download Progress dialog when starting a download
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="checkbox"
                  checked={draft.minimizeToTray}
                  onChange={(e) => setDraft({ ...draft, minimizeToTray: e.target.checked })}
                />
                Minimize IDMR to Windows system tray on close
              </label>
              <div className="idm-field" style={{ maxWidth: 260 }}>
                <label>Browser Extension Bridge Port (127.0.0.1)</label>
                <input
                  type="number"
                  className="idm-input"
                  value={draft.browserIntegrationPort}
                  onChange={(e) =>
                    setDraft({ ...draft, browserIntegrationPort: Number(e.target.value) || 17890 })
                  }
                />
              </div>
            </div>
          )}

          {tab === 'connection' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="idm-field" style={{ maxWidth: 280 }}>
                <label>Default max. connection number (Segments)</label>
                <select
                  className="idm-select"
                  value={draft.maxConnections}
                  onChange={(e) => setDraft({ ...draft, maxConnections: Number(e.target.value) })}
                >
                  {[1, 2, 4, 8, 16, 24, 32].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 8 ? '(Recommended — IDM Standard)' : 'connections'}
                    </option>
                  ))}
                </select>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="checkbox"
                  checked={draft.globalSpeedLimitEnabled}
                  onChange={(e) => setDraft({ ...draft, globalSpeedLimitEnabled: e.target.checked })}
                />
                Enable Global Speed Limiter
              </label>

              <div className="idm-field" style={{ maxWidth: 280 }}>
                <label>Global maximum speed (KB/sec)</label>
                <input
                  type="number"
                  min={16}
                  className="idm-input"
                  disabled={!draft.globalSpeedLimitEnabled}
                  value={draft.globalSpeedLimitKBps}
                  onChange={(e) =>
                    setDraft({ ...draft, globalSpeedLimitKBps: Number(e.target.value) || 512 })
                  }
                />
              </div>
            </div>
          )}

          {tab === 'filetypes' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(['Compressed', 'Documents', 'Music', 'Programs', 'Video'] as const).map((cat) => (
                <div key={cat} className="idm-field">
                  <label>{cat} extensions (space-separated)</label>
                  <input
                    type="text"
                    className="idm-input"
                    value={(draft.fileTypes[cat] || []).join(' ').toUpperCase()}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        fileTypes: {
                          ...draft.fileTypes,
                          [cat]: e.target.value
                            .toLowerCase()
                            .split(/[\s,]+/)
                            .filter(Boolean),
                        },
                      })
                    }
                  />
                </div>
              ))}
            </div>
          )}

          {tab === 'saveto' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="idm-field">
                <label>Default download directory</label>
                <input
                  type="text"
                  className="idm-input"
                  value={draft.defaultSaveDir}
                  onChange={(e) => setDraft({ ...draft, defaultSaveDir: e.target.value })}
                />
              </div>
              <div className="idm-field">
                <label>Temporary segments directory</label>
                <input
                  type="text"
                  className="idm-input"
                  value={draft.tempDir}
                  onChange={(e) => setDraft({ ...draft, tempDir: e.target.value })}
                />
              </div>
            </div>
          )}

          {tab === 'proxy' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="checkbox"
                  checked={draft.proxyEnabled}
                  onChange={(e) => setDraft({ ...draft, proxyEnabled: e.target.checked })}
                />
                Use HTTP/HTTPS Proxy Server
              </label>
              <div className="idm-row">
                <div className="idm-field">
                  <label>Proxy Server Address</label>
                  <input
                    type="text"
                    className="idm-input"
                    disabled={!draft.proxyEnabled}
                    placeholder="127.0.0.1"
                    value={draft.proxyHost}
                    onChange={(e) => setDraft({ ...draft, proxyHost: e.target.value })}
                  />
                </div>
                <div className="idm-field" style={{ maxWidth: 140 }}>
                  <label>Port</label>
                  <input
                    type="number"
                    className="idm-input"
                    disabled={!draft.proxyEnabled}
                    value={draft.proxyPort}
                    onChange={(e) => setDraft({ ...draft, proxyPort: Number(e.target.value) || 8080 })}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="idm-modal-footer">
          <button className="idm-btn primary" onClick={handleSave}>
            <Save size={14} /> OK (Save)
          </button>
          <button className="idm-btn" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
