import React from 'react';
import { X, Github, Linkedin, Mail, Award, BookOpen, Cpu, Download } from 'lucide-react';
import { DEVELOPER_INFO } from '../data/developer';

interface AboutDialogProps {
  onClose: () => void;
}

export const AboutDialog: React.FC<AboutDialogProps> = ({ onClose }) => {
  return (
    <div className="idm-modal-backdrop" onClick={onClose}>
      <div className="idm-modal wide" onClick={(e) => e.stopPropagation()}>
        <div className="idm-modal-header">
          <span>About {DEVELOPER_INFO.fullName}</span>
          <button className="idm-modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="idm-modal-body">
          {/* App & Developer Hero */}
          <div className="about-hero">
            <img
              className="about-avatar"
              src={DEVELOPER_INFO.avatarUrl}
              alt={DEVELOPER_INFO.developerName}
            />
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
                <img src="./favicon.svg" alt="IDMR Logo" width={24} height={24} style={{ borderRadius: 5 }} />
                <span>{DEVELOPER_INFO.fullName}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-accent)', fontWeight: 600 }}>
                Version {DEVELOPER_INFO.version} · Crafted by {DEVELOPER_INFO.developerName} ({DEVELOPER_INFO.shortName})
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                {DEVELOPER_INFO.title} — {DEVELOPER_INFO.institution}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 5, fontSize: 11.5, color: 'var(--idm-amber)', fontWeight: 600 }}>
                <Award size={14} />
                <span>{DEVELOPER_INFO.honors}</span>
              </div>
            </div>
          </div>

          {/* Bio & Links */}
          <div className="about-card">
            <div style={{ fontWeight: 700, marginBottom: 4 }}>About the Developer</div>
            <p style={{ margin: 0, lineHeight: 1.5, color: 'var(--text-secondary)' }}>
              {DEVELOPER_INFO.bio}
            </p>
            <div className="about-links">
              <a className="about-link-pill" href={DEVELOPER_INFO.githubUrl} target="_blank" rel="noreferrer">
                <Github size={13} /> GitHub (@rayhanul-islam-git)
              </a>
              <a className="about-link-pill" href={DEVELOPER_INFO.linkedinUrl} target="_blank" rel="noreferrer">
                <Linkedin size={13} /> LinkedIn (in/rayhanuftb)
              </a>
              <a className="about-link-pill" href={`mailto:${DEVELOPER_INFO.email}`}>
                <Mail size={13} /> {DEVELOPER_INFO.email}
              </a>
              <a className="about-link-pill" href={DEVELOPER_INFO.releasesUrl} target="_blank" rel="noreferrer">
                <Download size={13} /> Windows .EXE &amp; Extension
              </a>
            </div>
          </div>

          {/* Research & Publications Highlights */}
          <div className="about-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 6 }}>
              <BookOpen size={14} color="var(--idm-blue)" />
              <span>Selected Publications &amp; Research</span>
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              {DEVELOPER_INFO.publications.map((pub, i) => (
                <li key={i}>{pub}</li>
              ))}
            </ul>
          </div>

          {/* REA Reverse Engineering Traceability */}
          <div className="about-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 4 }}>
              <Cpu size={14} color="var(--idm-green)" />
              <span>Reverse-Engineered Architecture (REA Verified)</span>
            </div>
            <p style={{ margin: 0, fontSize: 11.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {DEVELOPER_INFO.reaEvidence.summary}
            </p>
            <div style={{ marginTop: 6, fontSize: 11, fontFamily: 'monospace', color: 'var(--text-muted)' }}>
              <div>PE Evidence: {DEVELOPER_INFO.reaEvidence.binaryEvidenceId}</div>
              <div>CRX Evidence: {DEVELOPER_INFO.reaEvidence.extensionEvidenceId}</div>
            </div>
          </div>
        </div>

        <div className="idm-modal-footer">
          <button className="idm-btn primary" onClick={onClose}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
};
