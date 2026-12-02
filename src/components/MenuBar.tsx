import React, { useEffect, useRef, useState } from 'react';

interface MenuBarProps {
  theme: 'light' | 'dark';
  hasSelection: boolean;
  onAddUrl: () => void;
  onAddBatch: () => void;
  onOpenGrabber: () => void;
  onResumeSelected: () => void;
  onPauseSelected: () => void;
  onPauseAll: () => void;
  onDeleteSelected: () => void;
  onDeleteCompleted: () => void;
  onOpenScheduler: () => void;
  onStartMainQueue: () => void;
  onStopMainQueue: () => void;
  onOpenOptions: () => void;
  onToggleTheme: () => void;
  onOpenAbout: () => void;
  onToggleSpeedLimiter: () => void;
  speedLimiterEnabled: boolean;
}

export const MenuBar: React.FC<MenuBarProps> = ({
  theme,
  hasSelection,
  onAddUrl,
  onAddBatch,
  onOpenGrabber,
  onResumeSelected,
  onPauseSelected,
  onPauseAll,
  onDeleteSelected,
  onDeleteCompleted,
  onOpenScheduler,
  onStartMainQueue,
  onStopMainQueue,
  onOpenOptions,
  onToggleTheme,
  onOpenAbout,
  onToggleSpeedLimiter,
  speedLimiterEnabled,
}) => {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, []);

  const act = (fn: () => void) => {
    setOpenMenu(null);
    fn();
  };

  return (
    <div className="idm-menubar" ref={barRef}>
      <div className="idm-menu-list">
        {/* Tasks */}
        <div className="idm-menu-wrap">
          <button
            className={`idm-menu-trigger ${openMenu === 'tasks' ? 'open' : ''}`}
            onClick={() => setOpenMenu(openMenu === 'tasks' ? null : 'tasks')}
          >
            Tasks
          </button>
          {openMenu === 'tasks' && (
            <div className="idm-dropdown">
              <button className="idm-dropdown-item" onClick={() => act(onAddUrl)}>
                <span>Add new download...</span>
                <span className="idm-shortcut">Ctrl+N</span>
              </button>
              <button className="idm-dropdown-item" onClick={() => act(onAddBatch)}>
                <span>Add batch download...</span>
                <span className="idm-shortcut">Ctrl+B</span>
              </button>
              <button className="idm-dropdown-item" onClick={() => act(onOpenGrabber)}>
                <span>Run Site Grabber...</span>
                <span className="idm-shortcut">Ctrl+G</span>
              </button>
              <div className="idm-dropdown-sep" />
              <button className="idm-dropdown-item" onClick={() => act(onPauseAll)}>
                <span>Stop all downloads</span>
              </button>
              <button className="idm-dropdown-item" onClick={() => act(onDeleteCompleted)}>
                <span>Remove all completed</span>
              </button>
            </div>
          )}
        </div>

        {/* File */}
        <div className="idm-menu-wrap">
          <button
            className={`idm-menu-trigger ${openMenu === 'file' ? 'open' : ''}`}
            onClick={() => setOpenMenu(openMenu === 'file' ? null : 'file')}
          >
            File
          </button>
          {openMenu === 'file' && (
            <div className="idm-dropdown">
              <button
                className="idm-dropdown-item"
                disabled={!hasSelection}
                onClick={() => act(onResumeSelected)}
              >
                <span>Resume Download</span>
              </button>
              <button
                className="idm-dropdown-item"
                disabled={!hasSelection}
                onClick={() => act(onPauseSelected)}
              >
                <span>Stop Download</span>
              </button>
              <div className="idm-dropdown-sep" />
              <button
                className="idm-dropdown-item"
                disabled={!hasSelection}
                onClick={() => act(onDeleteSelected)}
              >
                <span>Delete Selected</span>
                <span className="idm-shortcut">Del</span>
              </button>
            </div>
          )}
        </div>

        {/* Downloads */}
        <div className="idm-menu-wrap">
          <button
            className={`idm-menu-trigger ${openMenu === 'downloads' ? 'open' : ''}`}
            onClick={() => setOpenMenu(openMenu === 'downloads' ? null : 'downloads')}
          >
            Downloads
          </button>
          {openMenu === 'downloads' && (
            <div className="idm-dropdown">
              <button className="idm-dropdown-item" onClick={() => act(onOpenScheduler)}>
                <span>Scheduler...</span>
              </button>
              <button className="idm-dropdown-item" onClick={() => act(onStartMainQueue)}>
                <span>Start Queue (Main)</span>
              </button>
              <button className="idm-dropdown-item" onClick={() => act(onStopMainQueue)}>
                <span>Stop Queue (Main)</span>
              </button>
              <div className="idm-dropdown-sep" />
              <button className="idm-dropdown-item" onClick={() => act(onToggleSpeedLimiter)}>
                <span>Speed Limiter: {speedLimiterEnabled ? 'ON' : 'OFF'}</span>
              </button>
              <div className="idm-dropdown-sep" />
              <button className="idm-dropdown-item" onClick={() => act(onOpenOptions)}>
                <span>Options...</span>
                <span className="idm-shortcut">Ctrl+,</span>
              </button>
            </div>
          )}
        </div>

        {/* View */}
        <div className="idm-menu-wrap">
          <button
            className={`idm-menu-trigger ${openMenu === 'view' ? 'open' : ''}`}
            onClick={() => setOpenMenu(openMenu === 'view' ? null : 'view')}
          >
            View
          </button>
          {openMenu === 'view' && (
            <div className="idm-dropdown">
              <button className="idm-dropdown-item" onClick={() => act(onToggleTheme)}>
                <span>Switch to {theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
                <span className="idm-shortcut">Ctrl+D</span>
              </button>
            </div>
          )}
        </div>

        {/* Help */}
        <div className="idm-menu-wrap">
          <button
            className={`idm-menu-trigger ${openMenu === 'help' ? 'open' : ''}`}
            onClick={() => setOpenMenu(openMenu === 'help' ? null : 'help')}
          >
            Help
          </button>
          {openMenu === 'help' && (
            <div className="idm-dropdown">
              <button className="idm-dropdown-item" onClick={() => act(onOpenAbout)}>
                <span>About IDMR (IDM by Rayhan)...</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="idm-brand-pill">
        <img
          src="./favicon.svg"
          alt="IDMR Logo"
          width={18}
          height={18}
          style={{ borderRadius: 3 }}
        />
        <span>IDMR — Internet Download Manager by Rayhan</span>
      </div>
    </div>
  );
};
