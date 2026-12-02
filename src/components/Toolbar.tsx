import React from 'react';
import {
  PlusCircle,
  Play,
  Square,
  OctagonX,
  Trash2,
  CheckCheck,
  Settings,
  CalendarClock,
  PlaySquare,
  StopCircle,
  Globe,
  Moon,
  Sun,
  Info,
  Layers,
} from 'lucide-react';

interface ToolbarProps {
  theme: 'light' | 'dark';
  canResume: boolean;
  canPause: boolean;
  hasSelection: boolean;
  hasActive: boolean;
  mainQueueRunning: boolean;
  onAddUrl: () => void;
  onAddBatch: () => void;
  onResume: () => void;
  onPause: () => void;
  onPauseAll: () => void;
  onDelete: () => void;
  onDeleteCompleted: () => void;
  onOptions: () => void;
  onScheduler: () => void;
  onStartQueue: () => void;
  onStopQueue: () => void;
  onGrabber: () => void;
  onToggleTheme: () => void;
  onAbout: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  theme,
  canResume,
  canPause,
  hasSelection,
  hasActive,
  mainQueueRunning,
  onAddUrl,
  onAddBatch,
  onResume,
  onPause,
  onPauseAll,
  onDelete,
  onDeleteCompleted,
  onOptions,
  onScheduler,
  onStartQueue,
  onStopQueue,
  onGrabber,
  onToggleTheme,
  onAbout,
}) => {
  return (
    <div className="idm-toolbar" role="toolbar" aria-label="IDMR Main Toolbar">
      <button className="idm-tool-btn" onClick={onAddUrl} title="Add a new download URL (Ctrl+N)">
        <span className="idm-tool-icon" style={{ color: '#16a34a' }}>
          <PlusCircle size={19} strokeWidth={2.2} />
        </span>
        <span>Add URL</span>
      </button>

      <button className="idm-tool-btn" onClick={onAddBatch} title="Add batch download with wildcards (Ctrl+B)">
        <span className="idm-tool-icon" style={{ color: '#0284c7' }}>
          <Layers size={18} strokeWidth={2.1} />
        </span>
        <span>Batch</span>
      </button>

      <div className="idm-tool-sep" />

      <button className="idm-tool-btn" onClick={onResume} disabled={!canResume} title="Resume selected download">
        <span className="idm-tool-icon" style={{ color: '#1ea844' }}>
          <Play size={18} strokeWidth={2.3} />
        </span>
        <span>Resume</span>
      </button>

      <button className="idm-tool-btn" onClick={onPause} disabled={!canPause} title="Stop / Pause selected download">
        <span className="idm-tool-icon" style={{ color: '#d97706' }}>
          <Square size={16} strokeWidth={2.3} />
        </span>
        <span>Stop</span>
      </button>

      <button className="idm-tool-btn" onClick={onPauseAll} disabled={!hasActive} title="Stop all active downloads">
        <span className="idm-tool-icon" style={{ color: '#dc2626' }}>
          <OctagonX size={18} strokeWidth={2.2} />
        </span>
        <span>Stop All</span>
      </button>

      <div className="idm-tool-sep" />

      <button className="idm-tool-btn" onClick={onDelete} disabled={!hasSelection} title="Delete selected download (Del)">
        <span className="idm-tool-icon" style={{ color: '#dc2626' }}>
          <Trash2 size={18} strokeWidth={2.1} />
        </span>
        <span>Delete</span>
      </button>

      <button className="idm-tool-btn" onClick={onDeleteCompleted} title="Delete all completed downloads from list">
        <span className="idm-tool-icon" style={{ color: '#0d9488' }}>
          <CheckCheck size={18} strokeWidth={2.2} />
        </span>
        <span>Del Done</span>
      </button>

      <div className="idm-tool-sep" />

      <button className="idm-tool-btn" onClick={onOptions} title="IDMR Configuration & Options (Ctrl+,)">
        <span className="idm-tool-icon" style={{ color: '#2563eb' }}>
          <Settings size={18} strokeWidth={2.1} />
        </span>
        <span>Options</span>
      </button>

      <button className="idm-tool-btn" onClick={onScheduler} title="Download Scheduler & Queues">
        <span className="idm-tool-icon" style={{ color: '#4f46e5' }}>
          <CalendarClock size={18} strokeWidth={2.1} />
        </span>
        <span>Scheduler</span>
      </button>

      <button
        className="idm-tool-btn"
        onClick={onStartQueue}
        disabled={mainQueueRunning}
        title="Start Main Download Queue"
      >
        <span className="idm-tool-icon" style={{ color: '#15803d' }}>
          <PlaySquare size={18} strokeWidth={2.1} />
        </span>
        <span>Start Q</span>
      </button>

      <button
        className="idm-tool-btn"
        onClick={onStopQueue}
        disabled={!mainQueueRunning}
        title="Stop Main Download Queue"
      >
        <span className="idm-tool-icon" style={{ color: '#b91c1c' }}>
          <StopCircle size={18} strokeWidth={2.1} />
        </span>
        <span>Stop Q</span>
      </button>

      <button className="idm-tool-btn" onClick={onGrabber} title="IDMR Site Grabber">
        <span className="idm-tool-icon" style={{ color: '#d97706' }}>
          <Globe size={18} strokeWidth={2.1} />
        </span>
        <span>Grabber</span>
      </button>

      <div className="idm-toolbar-spacer" />

      <button
        className="idm-tool-btn"
        onClick={onToggleTheme}
        title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode (Ctrl+D)`}
      >
        <span className="idm-tool-icon" style={{ color: theme === 'light' ? '#334155' : '#facc15' }}>
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </span>
        <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
      </button>

      <button className="idm-tool-btn" onClick={onAbout} title="About IDMR (IDM by Rayhan)">
        <span className="idm-tool-icon" style={{ color: '#1d4ed8' }}>
          <Info size={18} strokeWidth={2.2} />
        </span>
        <span>About Us</span>
      </button>
    </div>
  );
};
