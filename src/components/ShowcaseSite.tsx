import React, { useEffect, useState } from 'react';
import {
  Download,
  Github,
  Linkedin,
  Mail,
  Moon,
  Sun,
  Zap,
  ShieldCheck,
  Layers,
  Puzzle,
  Gauge,
  CalendarClock,
  Cpu,
  CheckCircle2,
  MinusCircle,
  Maximize2,
  Minimize2,
  Award,
  BookOpen,
  PlayCircle,
  ExternalLink,
} from 'lucide-react';
import { DEVELOPER_INFO } from '../data/developer';
import { IdmrWorkspace } from './IdmrWorkspace';
import { Hero3DVisualizer } from './Hero3DVisualizer';

interface ParityRow {
  feature: string;
  status: 'pass' | 'omitted';
  category: string;
  details: string;
}

const PARITY_ROWS: ParityRow[] = [
  {
    feature: 'Multi-Segment HTTP/HTTPS Engine (1–32 Connections)',
    status: 'pass',
    category: 'Engine',
    details: 'Verified via Vitest against live local HTTP/1.1 Range 206 server with byte-for-byte SHA-256 check.',
  },
  {
    feature: 'Pause, Resume & Non-Range Fallback',
    status: 'pass',
    category: 'Engine',
    details: 'Persists exact per-segment byte offsets in .idmrpart files; automatically falls back to single-stream.',
  },
  {
    feature: 'Iconic IDM Progress Dialog & Segment Bars',
    status: 'pass',
    category: 'UI',
    details: 'Overall progress bar, segmented connection strip, per-connection table, Speed Limiter & Completion tabs.',
  },
  {
    feature: 'Global & Per-Download Speed Limiter',
    status: 'pass',
    category: 'Engine',
    details: 'Real-time token-bucket KB/sec throttling configurable globally in Options or per download.',
  },
  {
    feature: 'Auto-Categorization Tree & Smart Filters',
    status: 'pass',
    category: 'UI',
    details: 'Compressed, Documents, Music, Programs, Video + Unfinished, Finished, Grabber, and Queues.',
  },
  {
    feature: 'Batch Download with Wildcards (*)',
    status: 'pass',
    category: 'Automation',
    details: 'Supports zero-padded numeric (001..010) and alphabetic (a..z) wildcard ranges with live preview.',
  },
  {
    feature: 'Queue Scheduler (Main & Sync Queues)',
    status: 'pass',
    category: 'Automation',
    details: 'Configurable concurrency, start/stop times, and post-completion actions; verified in QueueScheduler tests.',
  },
  {
    feature: 'Site Grabber Wizard',
    status: 'pass',
    category: 'Automation',
    details: 'Template-driven link discovery (Documents, Videos, Images, All Files) with one-click queue import.',
  },
  {
    feature: 'Chrome / Edge Manifest V3 Extension & Native Host',
    status: 'pass',
    category: 'Browser',
    details: 'Download interception, right-click context menus, floating media button, localhost bridge + stdio native host.',
  },
  {
    feature: 'Light Mode (Default) + Modern Dark Mode',
    status: 'pass',
    category: 'UI',
    details: 'Authentic white/silver/blue IDM Light palette by default with instant Dark Mode toggle.',
  },
  {
    feature: 'Kernel-Mode WFP/TDI Drivers & Legacy IE BHO',
    status: 'omitted',
    category: 'Security',
    details: 'Intentionally omitted for modern Windows driver-signing & security; replaced by MV3 extension + local bridge.',
  },
];

const TECH_STACK = [
  'Electron 33',
  'TypeScript 5',
  'React 18',
  'Vite 6',
  'Node.js HTTP Range 206',
  'Chrome Manifest V3',
  'Vitest (5/5 Passing)',
  'REA Reverse Engineering',
  'GitHub Releases CI',
  'Vercel Edge Hosting',
];

export const ShowcaseSite: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('idmr_site_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });
  const [fullscreenDemo, setFullscreenDemo] = useState(false);
  const [parityFilter, setParityFilter] = useState<'all' | 'pass' | 'omitted'>('all');

  useEffect(() => {
    document.documentElement.classList.add('web-scroll');
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('idmr_site_theme', theme);
    } catch {
      // ignore
    }
    return () => {
      document.documentElement.classList.remove('web-scroll');
    };
  }, [theme]);

  const filteredParity = PARITY_ROWS.filter((r) =>
    parityFilter === 'all' ? true : r.status === parityFilter
  );

  return (
    <div className="site-page">
      {/* Sticky Top Navbar */}
      <header className="site-nav">
        <div className="site-nav-inner">
          <a href="#top" className="site-brand">
            <img src="./favicon.svg" alt="IDMR Logo" />
            <span>
              IDMR
              <span className="site-brand-sub">IDM by Rayhan</span>
            </span>
          </a>

          <nav className="site-nav-links" aria-label="Primary Navigation">
            <a href="#demo">Live Demo</a>
            <a href="#features">Features</a>
            <a href="#architecture">REA Architecture</a>
            <a href="#parity">Parity &amp; Tests</a>
            <a href="#downloads">Downloads</a>
            <a href="#about">About Rayhan</a>
          </nav>

          <div className="site-nav-actions">
            <button
              className="idm-btn"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            >
              {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
              <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>
            <a
              className="idm-btn primary"
              href={DEVELOPER_INFO.releasesUrl}
              target="_blank"
              rel="noreferrer"
              style={{ textDecoration: 'none' }}
            >
              <Download size={14} />
              <span>Download .EXE</span>
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="hero-section">
        <div className="site-container">
          <div className="hero-grid">
            <div className="hero-left">
              <span className="section-kicker">
                <Cpu size={13} /> v1.0.0 · Reverse-Engineered with REA · Open Source
              </span>

              <h1 className="hero-title">
                <span className="hero-gradient">IDMR</span> — Internet Download Manager by Rayhan
              </h1>

              <p className="hero-subtitle">
                A faithful, clean-room reconstruction of Internet Download Manager featuring a real
                multi-segment HTTP/HTTPS Range 206 acceleration engine (up to 32 parallel connections),
                pause/resume recovery, Chrome/Edge Manifest V3 browser integration, and classic IDM
                ergonomics in both Light and Dark themes.
              </p>

              <div className="hero-cta-row">
                <a href="#demo" className="cta-btn primary">
                  <PlayCircle size={16} /> Try Interactive Live Demo
                </a>
                <a
                  href={DEVELOPER_INFO.releasesUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="cta-btn green"
                >
                  <Download size={16} /> Download Windows .EXE
                </a>
                <a
                  href={DEVELOPER_INFO.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="cta-btn"
                >
                  <Github size={16} /> View GitHub Repo
                </a>
              </div>
            </div>

            <Hero3DVisualizer />
          </div>

          <div className="metrics-grid" style={{ margin: '34px auto 0' }}>
            <div className="metric-card">
              <div className="metric-val">1–32×</div>
              <div className="metric-label">Parallel HTTP Range Segments</div>
            </div>
            <div className="metric-card">
              <div className="metric-val">436</div>
              <div className="metric-label">IDMan.exe PE Resources Mapped</div>
            </div>
            <div className="metric-card">
              <div className="metric-val">36,582</div>
              <div className="metric-label">CRX Extension AST Nodes Analyzed</div>
            </div>
            <div className="metric-card">
              <div className="metric-val">5 / 5</div>
              <div className="metric-label">SHA-256 Engine Tests Passing</div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Live Demo Section */}
      <section id="demo" className="site-section alt">
        <div className="site-container">
          <span className="section-kicker">Interactive Live Sandbox</span>
          <h2 className="section-title">Experience IDMR Live in Your Browser</h2>
          <p className="section-desc">
            This is the actual IDMR React workspace running live in browser sandbox mode. Test
            multi-segment progress visualization, pause/resume, speed throttling, batch wildcards,
            queues, and Light/Dark mode right here—no installation needed.
          </p>

          <div className="demo-tips">
            <span className="demo-tip-chip">💡 Select <strong>ubuntu-24.04.1.iso</strong> &amp; click <strong>Resume</strong></span>
            <span className="demo-tip-chip">📊 Double-click any row to open the 8-segment Progress Dialog</span>
            <span className="demo-tip-chip">⚡ Try <strong>Add URL</strong>, <strong>Batch</strong>, or <strong>Grabber</strong></span>
          </div>

          <div className={`demo-window ${fullscreenDemo ? 'fullscreen' : ''}`}>
            <div className="demo-window-bar">
              <div className="demo-window-title">
                <img src="./favicon.svg" alt="IDMR" width={18} height={18} style={{ borderRadius: 4 }} />
                <span>IDMR — Internet Download Manager by Rayhan (Interactive Live Demo)</span>
              </div>
              <button
                className="web-banner-btn"
                onClick={() => setFullscreenDemo((v) => !v)}
                title={fullscreenDemo ? 'Exit Fullscreen Demo' : 'Expand Fullscreen Demo'}
              >
                {fullscreenDemo ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                <span>{fullscreenDemo ? 'Exit Fullscreen' : 'Fullscreen Demo'}</span>
              </button>
            </div>
            <div className="demo-window-body">
              <IdmrWorkspace embedded externalTheme={theme} onThemeChange={setTheme} />
            </div>
          </div>
        </div>
      </section>

      {/* Core Features Section */}
      <section id="features" className="site-section">
        <div className="site-container">
          <span className="section-kicker">Core Capabilities</span>
          <h2 className="section-title">Engineered for Speed, Stability &amp; Familiarity</h2>
          <p className="section-desc">
            Every core workflow of Internet Download Manager—from dynamic byte-range splitting to
            browser download interception—is rebuilt cleanly in modern TypeScript and Node.js.
          </p>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon"><Zap size={20} /></div>
              <h3>Dynamic Multi-Segment Acceleration</h3>
              <p>
                Splits downloadable files into up to 32 concurrent HTTP/HTTPS Range 206 streams,
                writing each chunk directly to its exact byte offset and verifying final SHA-256
                integrity.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon"><ShieldCheck size={20} /></div>
              <h3>Resilient Pause &amp; Resume</h3>
              <p>
                Aborts sockets cleanly on pause while persisting per-segment offsets in{' '}
                <code>.idmrpart</code> files. Automatically falls back to single-stream mode when a
                server lacks <code>Accept-Ranges</code>.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon"><Puzzle size={20} /></div>
              <h3>Chrome &amp; Edge MV3 Extension</h3>
              <p>
                Mirrors <code>IDMGCExt</code> with right-click context menus, automatic browser
                download capture, floating HTML5 video/audio badges, localhost bridge (<code>:17890</code>),
                and stdio Native Messaging.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon"><CalendarClock size={20} /></div>
              <h3>Queues, Scheduler &amp; Site Grabber</h3>
              <p>
                Organize downloads into Main &amp; Synchronization Queues with concurrency caps,
                scheduled start/stop times, wildcard batch generation (<code>001..010</code>), and
                template-based Site Grabber discovery.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon"><Gauge size={20} /></div>
              <h3>Global &amp; Per-Download Speed Limiter</h3>
              <p>
                Throttle bandwidth in real time (KB/sec) either globally across all tasks or
                individually inside the Download Progress dialog without restarting connections.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon"><Layers size={20} /></div>
              <h3>Authentic Light &amp; Dark Themes</h3>
              <p>
                Defaults to IDM&apos;s crisp white/silver/blue desktop palette with a one-click Dark
                Mode toggle, classic category tree, sortable table, and Windows system tray support.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* REA Reverse Engineering & Architecture Section */}
      <section id="architecture" className="site-section alt">
        <div className="site-container">
          <span className="section-kicker">Reverse Engineering &amp; Architecture</span>
          <h2 className="section-title">Clean-Room Reconstruction Backed by REA Evidence</h2>
          <p className="section-desc">
            Rather than guessing UI layouts or extension contracts, IDMR was designed from static
            reverse-engineering evidence gathered via <strong>REA (Reverse Engineer Anything)</strong>.
          </p>

          <div className="arch-grid">
            <div className="arch-card">
              <h3>
                <Cpu size={18} color="var(--idm-blue)" /> Native Binary Inspection (<code>IDMan.exe</code>)
              </h3>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                Parsed PE32 x86 resource directories (6.07 MB) via REA <code>inspect_pe_resources</code>,
                cataloging <strong>436 resources</strong> including 105 dialogs, 174 bitmaps, 37
                string tables, 24 icon groups, 3 toolbar layouts, and 2 menu hierarchies to model
                IDMR&apos;s exact window taxonomy.
              </p>
              <code className="evidence-code">
                Evidence ID: {DEVELOPER_INFO.reaEvidence.binaryEvidenceId}
              </code>
            </div>

            <div className="arch-card">
              <h3>
                <Puzzle size={18} color="var(--idm-green)" /> Extension Inspection (<code>IDMGCExt.crx</code>)
              </h3>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                Analyzed the Manifest V3 Chrome extension (v6.43.1) via REA{' '}
                <code>analyze_javascript_application</code> across 6 JS modules and{' '}
                <strong>36,582 AST nodes</strong>, mapping its <code>downloads</code>,{' '}
                <code>contextMenus</code>, <code>webRequest</code>, and stdio{' '}
                <code>nativeMessaging</code> architecture.
              </p>
              <code className="evidence-code">
                Evidence ID: {DEVELOPER_INFO.reaEvidence.extensionEvidenceId}
              </code>
            </div>
          </div>

          <div className="stack-pills">
            {TECH_STACK.map((t) => (
              <span key={t} className="stack-pill">
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Parity & Automated Test Verification */}
      <section id="parity" className="site-section">
        <div className="site-container">
          <span className="section-kicker">Quality Assurance</span>
          <h2 className="section-title">IDM Feature Parity &amp; Automated Test Matrix</h2>
          <p className="section-desc">
            Transparent breakdown of every IDM feature replicated in IDMR, backed by automated
            Vitest integration tests (<strong>5 / 5 passing</strong>) against a real HTTP/1.1 Range
            server.
          </p>

          <div className="parity-filters">
            <button
              className={`idm-btn ${parityFilter === 'all' ? 'primary' : ''}`}
              onClick={() => setParityFilter('all')}
            >
              All ({PARITY_ROWS.length})
            </button>
            <button
              className={`idm-btn ${parityFilter === 'pass' ? 'primary' : ''}`}
              onClick={() => setParityFilter('pass')}
            >
              Implemented &amp; Verified ({PARITY_ROWS.filter((r) => r.status === 'pass').length})
            </button>
            <button
              className={`idm-btn ${parityFilter === 'omitted' ? 'primary' : ''}`}
              onClick={() => setParityFilter('omitted')}
            >
              Intentionally Omitted ({PARITY_ROWS.filter((r) => r.status === 'omitted').length})
            </button>
          </div>

          <div className="parity-table-card">
            <table className="parity-table">
              <thead>
                <tr>
                  <th style={{ width: '28%' }}>Feature</th>
                  <th style={{ width: '12%' }}>Area</th>
                  <th style={{ width: '18%' }}>Status</th>
                  <th style={{ width: '42%' }}>Verification &amp; Engineering Notes</th>
                </tr>
              </thead>
              <tbody>
                {filteredParity.map((row) => (
                  <tr key={row.feature}>
                    <td style={{ fontWeight: 600 }}>{row.feature}</td>
                    <td>{row.category}</td>
                    <td>
                      {row.status === 'pass' ? (
                        <span className="status-badge pass">
                          <CheckCircle2 size={13} /> Verified
                        </span>
                      ) : (
                        <span className="status-badge omitted">
                          <MinusCircle size={13} /> Omitted
                        </span>
                      )}
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{row.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Download Center */}
      <section id="downloads" className="site-section alt">
        <div className="site-container">
          <span className="section-kicker">GitHub Release v1.0.0</span>
          <h2 className="section-title">Download IDMR for Windows &amp; Browser</h2>
          <p className="section-desc">
            Pre-built Windows x64 executables and the Chrome/Edge Manifest V3 extension are hosted
            directly on GitHub Releases.
          </p>

          <div className="download-grid">
            <div className="download-card featured">
              <div>
                <span className="section-kicker" style={{ marginBottom: 8 }}>Recommended</span>
                <h3 style={{ margin: '0 0 6px', fontSize: 17 }}>Windows x64 Portable (.exe)</h3>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  Single standalone executable—run IDMR immediately with zero installation and full
                  multi-segment HTTP/HTTPS acceleration.
                </p>
              </div>
              <a
                className="cta-btn primary"
                href="https://github.com/rayhanul-islam-git/IDMR/releases/download/v1.0.0/IDMR-v1.0.0-win-x64-portable.exe"
                target="_blank"
                rel="noreferrer"
                style={{ justifyContent: 'center' }}
              >
                <Download size={15} /> IDMR-v1.0.0-win-x64-portable.exe
              </a>
            </div>

            <div className="download-card">
              <div>
                <span className="section-kicker" style={{ marginBottom: 8 }}>Installer</span>
                <h3 style={{ margin: '0 0 6px', fontSize: 17 }}>Windows x64 Setup (.exe)</h3>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  Standard NSIS installer with custom install directory, Desktop shortcut, Start Menu
                  entry, and clean uninstaller.
                </p>
              </div>
              <a
                className="cta-btn"
                href="https://github.com/rayhanul-islam-git/IDMR/releases/download/v1.0.0/IDMR-v1.0.0-win-x64-setup.exe"
                target="_blank"
                rel="noreferrer"
                style={{ justifyContent: 'center' }}
              >
                <Download size={15} /> IDMR-v1.0.0-win-x64-setup.exe
              </a>
            </div>

            <div className="download-card">
              <div>
                <span className="section-kicker" style={{ marginBottom: 8 }}>Chrome / Edge</span>
                <h3 style={{ margin: '0 0 6px', fontSize: 17 }}>Browser Extension (.zip)</h3>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  Manifest V3 Integration Module. Unzip and load via <code>chrome://extensions</code>{' '}
                  → Developer Mode → Load unpacked.
                </p>
              </div>
              <a
                className="cta-btn"
                href="https://github.com/rayhanul-islam-git/IDMR/releases/download/v1.0.0/IDMR-Browser-Extension-v1.0.0.zip"
                target="_blank"
                rel="noreferrer"
                style={{ justifyContent: 'center' }}
              >
                <Puzzle size={15} /> IDMR-Browser-Extension-v1.0.0.zip
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* About Developer — CV Showcase Section */}
      <section id="about" className="site-section">
        <div className="site-container">
          <span className="section-kicker">About the Developer</span>
          <h2 className="section-title">Crafted by {DEVELOPER_INFO.developerName} ({DEVELOPER_INFO.shortName})</h2>

          <div className="dev-cv-card">
            <div className="dev-cv-left">
              <img
                className="dev-cv-avatar"
                src={DEVELOPER_INFO.avatarUrl}
                alt={DEVELOPER_INFO.developerName}
              />
              <div style={{ fontSize: 18, fontWeight: 800 }}>{DEVELOPER_INFO.developerName}</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-accent)', fontWeight: 600 }}>
                {DEVELOPER_INFO.institution}
              </div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: 'var(--idm-amber)',
                }}
              >
                <Award size={14} /> {DEVELOPER_INFO.honors}
              </div>
              <div className="about-links" style={{ justifyContent: 'center', marginTop: 6 }}>
                <a className="about-link-pill" href={DEVELOPER_INFO.githubUrl} target="_blank" rel="noreferrer">
                  <Github size={13} /> GitHub
                </a>
                <a className="about-link-pill" href={DEVELOPER_INFO.linkedinUrl} target="_blank" rel="noreferrer">
                  <Linkedin size={13} /> LinkedIn
                </a>
                <a className="about-link-pill" href={`mailto:${DEVELOPER_INFO.email}`}>
                  <Mail size={13} /> Email
                </a>
              </div>
            </div>

            <div className="dev-cv-right">
              <div>
                <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>Background &amp; Engineering Focus</h3>
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65, color: 'var(--text-secondary)' }}>
                  {DEVELOPER_INFO.bio} Holds a <strong>{DEVELOPER_INFO.title}</strong> from{' '}
                  <strong>{DEVELOPER_INFO.institution}</strong>.
                </p>
              </div>

              <div>
                <h3
                  style={{
                    margin: '0 0 8px',
                    fontSize: 15,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <BookOpen size={16} color="var(--idm-blue)" /> Selected Publications &amp; Research
                </h3>
                <ul
                  style={{
                    margin: 0,
                    paddingLeft: 18,
                    fontSize: 13,
                    lineHeight: 1.65,
                    color: 'var(--text-secondary)',
                  }}
                >
                  {DEVELOPER_INFO.publications.map((p, idx) => (
                    <li key={idx}>{p}</li>
                  ))}
                </ul>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, paddingTop: 4 }}>
                <a
                  className="idm-btn primary"
                  href={DEVELOPER_INFO.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ textDecoration: 'none' }}
                >
                  <ExternalLink size={13} /> Explore IDMR Repository
                </a>
                <a
                  className="idm-btn"
                  href={DEVELOPER_INFO.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ textDecoration: 'none' }}
                >
                  <Github size={13} /> View All Projects by Rayhan
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 6 }}>
          <img src="./favicon.svg" alt="IDMR" width={20} height={20} style={{ borderRadius: 4 }} />
          <strong style={{ color: 'var(--text-primary)' }}>IDMR — Internet Download Manager by Rayhan</strong>
        </div>
        <div>
          © 2026 {DEVELOPER_INFO.developerName} · Open-Source MIT License · Engineered with REA, Electron, TypeScript &amp; React
        </div>
      </footer>
    </div>
  );
};
