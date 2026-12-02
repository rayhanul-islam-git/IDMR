import React from 'react';
import { Download, Github, Puzzle, User, X } from 'lucide-react';
import { DEVELOPER_INFO } from '../data/developer';

interface WebLandingBannerProps {
  onOpenAbout: () => void;
  onDismiss: () => void;
}

export const WebLandingBanner: React.FC<WebLandingBannerProps> = ({ onOpenAbout, onDismiss }) => {
  return (
    <div className="web-banner">
      <div className="web-banner-left">
        <span className="web-banner-badge">LIVE WEB DEMO</span>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          <strong>IDMR (IDM by Rayhan)</strong> — Interactive multi-segment Internet Download Manager clone. Try <strong>Resume</strong>, <strong>Add URL</strong>, or <strong>Dark Mode</strong> below!
        </span>
      </div>

      <div className="web-banner-actions">
        <a
          className="web-banner-btn primary"
          href={DEVELOPER_INFO.releasesUrl}
          target="_blank"
          rel="noreferrer"
        >
          <Download size={13} />
          <span>Download .EXE</span>
        </a>
        <a
          className="web-banner-btn"
          href={DEVELOPER_INFO.releasesUrl}
          target="_blank"
          rel="noreferrer"
        >
          <Puzzle size={13} />
          <span>Extension</span>
        </a>
        <a
          className="web-banner-btn"
          href={DEVELOPER_INFO.repoUrl}
          target="_blank"
          rel="noreferrer"
        >
          <Github size={13} />
          <span>GitHub</span>
        </a>
        <button className="web-banner-btn" onClick={onOpenAbout}>
          <User size={13} />
          <span>About Rayhan</span>
        </button>
        <button
          className="web-banner-btn"
          onClick={onDismiss}
          title="Hide banner for full IDM desktop view"
          style={{ padding: '4px 6px' }}
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
};
