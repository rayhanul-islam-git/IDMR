import React, { useMemo, useState } from 'react';
import { X, Layers } from 'lucide-react';
import { BatchDownloadPayload } from '../types/idmr';

interface BatchDialogProps {
  onClose: () => void;
  onSubmit: (payload: BatchDownloadPayload) => void;
}

export const BatchDialog: React.FC<BatchDialogProps> = ({ onClose, onSubmit }) => {
  const [patternUrl, setPatternUrl] = useState('https://cdn.example.org/dataset/part_*.zip');
  const [mode, setMode] = useState<'numbers' | 'letters'>('numbers');
  const [from, setFrom] = useState('1');
  const [to, setTo] = useState('5');
  const [wildcardSize, setWildcardSize] = useState(3);
  const [startNow, setStartNow] = useState(false);

  const preview = useMemo(() => {
    if (!patternUrl.includes('*')) return [patternUrl];
    const out: string[] = [];
    if (mode === 'numbers') {
      const s = Math.max(0, parseInt(from, 10) || 1);
      const e = Math.min(s + 10, parseInt(to, 10) || s);
      for (let i = s; i <= e; i++) {
        out.push(patternUrl.replace('*', String(i).padStart(wildcardSize, '0')));
      }
    } else {
      const s = (from || 'a').charCodeAt(0);
      const e = Math.min(s + 10, (to || 'e').charCodeAt(0));
      for (let c = s; c <= e; c++) {
        out.push(patternUrl.replace('*', String.fromCharCode(c)));
      }
    }
    return out;
  }, [patternUrl, mode, from, to, wildcardSize]);

  const handleConfirm = () => {
    if (!patternUrl.trim()) return;
    onSubmit({
      patternUrl: patternUrl.trim(),
      mode,
      from,
      to,
      wildcardSize,
      queueId: 'main',
      startNow,
    });
    onClose();
  };

  return (
    <div className="idm-modal-backdrop" onClick={onClose}>
      <div className="idm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="idm-modal-header">
          <span>Add Batch Download — IDMR</span>
          <button className="idm-modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="idm-modal-body">
          <div className="idm-field">
            <label>Address (Use * as wildcard)</label>
            <input
              type="text"
              className="idm-input"
              value={patternUrl}
              onChange={(e) => setPatternUrl(e.target.value)}
            />
          </div>

          <div className="idm-row">
            <div className="idm-field">
              <label>Replace asterisk (*) with</label>
              <select
                className="idm-select"
                value={mode}
                onChange={(e) => {
                  const next = e.target.value as 'numbers' | 'letters';
                  setMode(next);
                  setFrom(next === 'numbers' ? '1' : 'a');
                  setTo(next === 'numbers' ? '5' : 'e');
                }}
              >
                <option value="numbers">Numbers (001, 002...)</option>
                <option value="letters">Letters (a, b, c...)</option>
              </select>
            </div>
            <div className="idm-field">
              <label>From</label>
              <input className="idm-input" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div className="idm-field">
              <label>To</label>
              <input className="idm-input" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
            {mode === 'numbers' && (
              <div className="idm-field">
                <label>Wildcard digits</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  className="idm-input"
                  value={wildcardSize}
                  onChange={(e) => setWildcardSize(Number(e.target.value) || 1)}
                />
              </div>
            )}
          </div>

          <div className="about-card">
            <div style={{ fontSize: 11.5, fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>
              Generated URL Preview (first {preview.length} items):
            </div>
            <div style={{ maxHeight: 110, overflowY: 'auto', fontSize: 11.5, fontFamily: 'monospace' }}>
              {preview.map((u, idx) => (
                <div key={idx} style={{ padding: '2px 0' }}>
                  {u}
                </div>
              ))}
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={startNow}
              onChange={(e) => setStartNow(e.target.checked)}
            />
            Start downloading immediately (otherwise add to Main Download Queue)
          </label>
        </div>

        <div className="idm-modal-footer">
          <button className="idm-btn primary" onClick={handleConfirm}>
            <Layers size={14} /> Add Batch ({preview.length}+)
          </button>
          <button className="idm-btn" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
