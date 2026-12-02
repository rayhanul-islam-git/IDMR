import React, { useState } from 'react';
import { X, Globe, Download } from 'lucide-react';
import { AddDownloadPayload } from '../types/idmr';

interface GrabberDialogProps {
  onClose: () => void;
  onAddDiscovered: (payloads: AddDownloadPayload[]) => void;
}

export const GrabberDialog: React.FC<GrabberDialogProps> = ({ onClose, onAddDiscovered }) => {
  const [projectName, setProjectName] = useState('Research Assets Grabber');
  const [startUrl, setStartUrl] = useState('https://example.org/resources/');
  const [template, setTemplate] = useState<'all-files' | 'videos' | 'documents' | 'images'>('documents');
  const [discovered, setDiscovered] = useState<string[]>([]);

  const handleScan = () => {
    const base = startUrl.replace(/\/+$/, '');
    const mockMap: Record<string, string[]> = {
      documents: [`${base}/report-2026.pdf`, `${base}/slides-deck.pptx`, `${base}/appendix-data.csv`],
      videos: [`${base}/lecture-01.mp4`, `${base}/lecture-02.mp4`, `${base}/demo-hd.mkv`],
      images: [`${base}/diagram-01.png`, `${base}/chart-02.png`, `${base}/cover.jpg`],
      'all-files': [`${base}/bundle.zip`, `${base}/manual.pdf`, `${base}/intro.mp4`],
    };
    setDiscovered(mockMap[template] || []);
  };

  const handleQueueAll = () => {
    onAddDiscovered(
      discovered.map((url) => ({
        url,
        description: `Site Grabber: ${projectName}`,
        queueId: 'main',
        startNow: false,
      }))
    );
    onClose();
  };

  return (
    <div className="idm-modal-backdrop" onClick={onClose}>
      <div className="idm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="idm-modal-header">
          <span>IDMR Site Grabber Wizard</span>
          <button className="idm-modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="idm-modal-body">
          <div className="idm-field">
            <label>Project Name</label>
            <input
              className="idm-input"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
            />
          </div>

          <div className="idm-field">
            <label>Start Page / Address</label>
            <input
              className="idm-input"
              value={startUrl}
              onChange={(e) => setStartUrl(e.target.value)}
            />
          </div>

          <div className="idm-field">
            <label>Project Template</label>
            <select
              className="idm-select"
              value={template}
              onChange={(e) => setTemplate(e.target.value as typeof template)}
            >
              <option value="documents">All documents (PDF, DOCX, PPTX, CSV)</option>
              <option value="videos">All video files (MP4, MKV, WEBM)</option>
              <option value="images">All images (PNG, JPG, SVG)</option>
              <option value="all-files">All downloadable files from start page</option>
            </select>
          </div>

          <div>
            <button className="idm-btn" onClick={handleScan}>
              <Globe size={14} /> Explore Site Links
            </button>
          </div>

          {discovered.length > 0 && (
            <div className="about-card">
              <div style={{ fontSize: 11.5, fontWeight: 600, marginBottom: 6 }}>
                Discovered {discovered.length} matching links:
              </div>
              <div style={{ fontFamily: 'monospace', fontSize: 11.5 }}>
                {discovered.map((u) => (
                  <div key={u} style={{ padding: '2px 0' }}>
                    ✓ {u}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="idm-modal-footer">
          <button
            className="idm-btn primary"
            disabled={discovered.length === 0}
            onClick={handleQueueAll}
          >
            <Download size={14} /> Add {discovered.length} to Queue
          </button>
          <button className="idm-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
