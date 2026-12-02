import React, { useState } from 'react';
import { X, Play, Square, Save } from 'lucide-react';
import { QueueConfig } from '../types/idmr';

interface SchedulerDialogProps {
  queues: QueueConfig[];
  onClose: () => void;
  onUpdateQueue: (q: QueueConfig) => void;
  onStartQueue: (id: 'main' | 'sync') => void;
  onStopQueue: (id: 'main' | 'sync') => void;
}

export const SchedulerDialog: React.FC<SchedulerDialogProps> = ({
  queues,
  onClose,
  onUpdateQueue,
  onStartQueue,
  onStopQueue,
}) => {
  const [selectedId, setSelectedId] = useState<'main' | 'sync'>('main');
  const current = queues.find((q) => q.id === selectedId) || queues[0];
  const [draft, setDraft] = useState<QueueConfig>(current);

  const switchQueue = (id: 'main' | 'sync') => {
    setSelectedId(id);
    const found = queues.find((q) => q.id === id);
    if (found) setDraft(found);
  };

  return (
    <div className="idm-modal-backdrop" onClick={onClose}>
      <div className="idm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="idm-modal-header">
          <span>IDMR Scheduler &amp; Queues</span>
          <button className="idm-modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="idm-modal-body">
          <div className="idm-tabs">
            {queues.map((q) => (
              <button
                key={q.id}
                className={`idm-tab ${selectedId === q.id ? 'active' : ''}`}
                onClick={() => switchQueue(q.id)}
              >
                {q.name} {q.running ? '●' : ''}
              </button>
            ))}
          </div>

          <div className="idm-row">
            <div className="idm-field">
              <label>Download files at the same time</label>
              <input
                type="number"
                min={1}
                max={16}
                className="idm-input"
                value={draft.maxConcurrent}
                onChange={(e) =>
                  setDraft({ ...draft, maxConcurrent: Math.max(1, Number(e.target.value) || 1) })
                }
              />
            </div>

            <div className="idm-field">
              <label>When queue completes</label>
              <select
                className="idm-select"
                value={draft.onCompleteAction}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    onCompleteAction: e.target.value as QueueConfig['onCompleteAction'],
                  })
                }
              >
                <option value="none">Do nothing</option>
                <option value="exit">Exit IDMR</option>
                <option value="sleep">Put PC to Sleep</option>
                <option value="shutdown">Turn off Computer</option>
              </select>
            </div>
          </div>

          <div className="idm-row">
            <div className="idm-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="checkbox"
                  checked={draft.startAtEnabled}
                  onChange={(e) => setDraft({ ...draft, startAtEnabled: e.target.checked })}
                />
                Start download at
              </label>
              <input
                type="time"
                className="idm-input"
                disabled={!draft.startAtEnabled}
                value={draft.startAtTime}
                onChange={(e) => setDraft({ ...draft, startAtTime: e.target.value })}
              />
            </div>

            <div className="idm-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="checkbox"
                  checked={draft.stopAtEnabled}
                  onChange={(e) => setDraft({ ...draft, stopAtEnabled: e.target.checked })}
                />
                Stop download at
              </label>
              <input
                type="time"
                className="idm-input"
                disabled={!draft.stopAtEnabled}
                value={draft.stopAtTime}
                onChange={(e) => setDraft({ ...draft, stopAtTime: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="idm-modal-footer">
          {current?.running ? (
            <button className="idm-btn danger" onClick={() => onStopQueue(selectedId)}>
              <Square size={13} /> Stop Now
            </button>
          ) : (
            <button className="idm-btn success" onClick={() => onStartQueue(selectedId)}>
              <Play size={13} /> Start Now
            </button>
          )}
          <button
            className="idm-btn primary"
            onClick={() => {
              onUpdateQueue(draft);
              onClose();
            }}
          >
            <Save size={14} /> Apply
          </button>
          <button className="idm-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
