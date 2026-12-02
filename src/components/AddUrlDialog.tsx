import React, { useState } from 'react';
import { X, Download, Clock } from 'lucide-react';
import { AddDownloadPayload, CategoryId } from '../types/idmr';
import { detectCategory, extractFileName } from '../data/categories';

interface AddUrlDialogProps {
  defaultSaveDir: string;
  defaultConnections: number;
  onClose: () => void;
  onSubmit: (payload: AddDownloadPayload) => void;
}

export const AddUrlDialog: React.FC<AddUrlDialogProps> = ({
  defaultSaveDir,
  defaultConnections,
  onClose,
  onSubmit,
}) => {
  const [url, setUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [category, setCategory] = useState<CategoryId>('General');
  const [description, setDescription] = useState('');
  const [queueId, setQueueId] = useState<'main' | 'sync' | ''>('');
  const [maxConnections, setMaxConnections] = useState(defaultConnections);
  const [showAuth, setShowAuth] = useState(false);
  const [authUser, setAuthUser] = useState('');
  const [authPass, setAuthPass] = useState('');

  const handleUrlChange = (val: string) => {
    setUrl(val);
    if (val.startsWith('http://') || val.startsWith('https://')) {
      const name = extractFileName(val);
      setFileName(name);
      setCategory(detectCategory(name));
    }
  };

  const submit = (startNow: boolean) => {
    if (!url.trim()) return;
    onSubmit({
      url: url.trim(),
      fileName: fileName.trim() || undefined,
      category,
      saveDir: `${defaultSaveDir}\\${category}`,
      description: description.trim(),
      queueId: queueId || (startNow ? null : 'main'),
      startNow,
      maxConnections,
      authUser: showAuth ? authUser : undefined,
      authPass: showAuth ? authPass : undefined,
    });
    onClose();
  };

  return (
    <div className="idm-modal-backdrop" onClick={onClose}>
      <div className="idm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="idm-modal-header">
          <span>Enter new address to download — IDMR</span>
          <button className="idm-modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="idm-modal-body">
          <div className="idm-field">
            <label>Address (HTTP / HTTPS URL)</label>
            <input
              type="url"
              className="idm-input"
              placeholder="https://example.com/archive.zip"
              value={url}
              autoFocus
              onChange={(e) => handleUrlChange(e.target.value)}
            />
          </div>

          <div className="idm-row">
            <div className="idm-field">
              <label>Save As (File Name)</label>
              <input
                type="text"
                className="idm-input"
                placeholder="Auto-detected from URL"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
              />
            </div>

            <div className="idm-field">
              <label>Category</label>
              <select
                className="idm-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryId)}
              >
                <option value="Compressed">Compressed</option>
                <option value="Documents">Documents</option>
                <option value="Music">Music</option>
                <option value="Programs">Programs</option>
                <option value="Video">Video</option>
                <option value="General">General</option>
              </select>
            </div>
          </div>

          <div className="idm-row">
            <div className="idm-field">
              <label>Max Connections (Segments)</label>
              <select
                className="idm-select"
                value={maxConnections}
                onChange={(e) => setMaxConnections(Number(e.target.value))}
              >
                {[1, 2, 4, 8, 16, 24, 32].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 8 ? '(IDM Default)' : 'connections'}
                  </option>
                ))}
              </select>
            </div>

            <div className="idm-field">
              <label>Assign to Queue</label>
              <select
                className="idm-select"
                value={queueId}
                onChange={(e) => setQueueId(e.target.value as 'main' | 'sync' | '')}
              >
                <option value="">None</option>
                <option value="main">Main Download Queue</option>
                <option value="sync">Synchronization Queue</option>
              </select>
            </div>
          </div>

          <div className="idm-field">
            <label>Description (Optional)</label>
            <input
              type="text"
              className="idm-input"
              placeholder="Optional note for this download..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
            <input
              type="checkbox"
              checked={showAuth}
              onChange={(e) => setShowAuth(e.target.checked)}
            />
            Use HTTP Basic Authorization (Login / Password)
          </label>

          {showAuth && (
            <div className="idm-row">
              <div className="idm-field">
                <label>Login</label>
                <input
                  type="text"
                  className="idm-input"
                  value={authUser}
                  onChange={(e) => setAuthUser(e.target.value)}
                />
              </div>
              <div className="idm-field">
                <label>Password</label>
                <input
                  type="password"
                  className="idm-input"
                  value={authPass}
                  onChange={(e) => setAuthPass(e.target.value)}
                />
              </div>
            </div>
          )}
        </div>

        <div className="idm-modal-footer">
          <button className="idm-btn" onClick={() => submit(false)} disabled={!url.trim()}>
            <Clock size={14} /> Download Later
          </button>
          <button className="idm-btn primary" onClick={() => submit(true)} disabled={!url.trim()}>
            <Download size={14} /> Start Download
          </button>
          <button className="idm-btn" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
