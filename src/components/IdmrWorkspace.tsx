import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AddDownloadPayload,
  AppSettings,
  BatchDownloadPayload,
  DownloadItem,
  IdmrBridge,
  QueueConfig,
  SidebarFilter,
} from '../types/idmr';
import { createWebDemoBridge } from '../data/demoAdapter';
import { MenuBar } from './MenuBar';
import { Toolbar } from './Toolbar';
import { Sidebar } from './Sidebar';
import { DownloadTable } from './DownloadTable';
import { StatusBar } from './StatusBar';
import { ProgressDialog } from './ProgressDialog';
import { AddUrlDialog } from './AddUrlDialog';
import { BatchDialog } from './BatchDialog';
import { OptionsDialog } from './OptionsDialog';
import { SchedulerDialog } from './SchedulerDialog';
import { GrabberDialog } from './GrabberDialog';
import { AboutDialog } from './AboutDialog';

interface IdmrWorkspaceProps {
  embedded?: boolean;
  externalTheme?: 'light' | 'dark';
  onThemeChange?: (theme: 'light' | 'dark') => void;
}

export const IdmrWorkspace: React.FC<IdmrWorkspaceProps> = ({
  embedded = false,
  externalTheme,
  onThemeChange,
}) => {
  const bridgeRef = useRef<IdmrBridge>(window.idmr ?? createWebDemoBridge());
  const bridge = bridgeRef.current;

  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [queues, setQueues] = useState<QueueConfig[]>([]);
  const [activeFilter, setActiveFilter] = useState<SidebarFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [progressItemId, setProgressItemId] = useState<string | null>(null);

  const [showAddUrl, setShowAddUrl] = useState(false);
  const [showBatch, setShowBatch] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [showScheduler, setShowScheduler] = useState(false);
  const [showGrabber, setShowGrabber] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  useEffect(() => {
    let active = true;
    bridge.init().then((data) => {
      if (!active) return;
      setDownloads(data.downloads);
      setSettings(data.settings);
      setQueues(data.queues);
      if (data.downloads.length > 0) setSelectedId(data.downloads[0].id);
    });

    const unsubUpdate = bridge.onDownloadUpdate((updated) => {
      setDownloads((prev) => {
        const idx = prev.findIndex((d) => d.id === updated.id);
        if (idx === -1) return [updated, ...prev];
        const next = [...prev];
        next[idx] = updated;
        return next;
      });
    });

    const unsubRemoved = bridge.onDownloadRemoved((id) => {
      setDownloads((prev) => prev.filter((d) => d.id !== id));
      setSelectedId((prev) => (prev === id ? null : prev));
      setProgressItemId((prev) => (prev === id ? null : prev));
    });

    const unsubBulk = bridge.onBulkRemoved((ids) => {
      const set = new Set(ids);
      setDownloads((prev) => prev.filter((d) => !set.has(d.id)));
    });

    const unsubQueues = bridge.onQueuesUpdate((q) => setQueues(q));

    return () => {
      active = false;
      unsubUpdate();
      unsubRemoved();
      unsubBulk();
      unsubQueues();
    };
  }, [bridge]);

  const effectiveTheme = externalTheme ?? settings?.theme ?? 'light';

  useEffect(() => {
    if (!embedded) {
      document.documentElement.setAttribute('data-theme', effectiveTheme);
    }
  }, [effectiveTheme, embedded]);

  useEffect(() => {
    if (embedded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setShowAddUrl(true);
      } else if (e.ctrlKey && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setShowBatch(true);
      } else if (e.ctrlKey && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        setShowGrabber(true);
      } else if (e.ctrlKey && e.key === ',') {
        e.preventDefault();
        setShowOptions(true);
      } else if (e.ctrlKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        void toggleTheme();
      } else if (e.key === 'Delete' && selectedId && !showAddUrl && !showBatch && !showOptions) {
        void bridge.removeDownload(selectedId, false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const filteredDownloads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return downloads.filter((d) => {
      if (activeFilter === 'unfinished' && d.status === 'complete') return false;
      if (activeFilter === 'finished' && d.status !== 'complete') return false;
      if (activeFilter.startsWith('cat:') && d.category !== activeFilter.slice(4)) return false;
      if (activeFilter === 'queue:main' && d.queueId !== 'main') return false;
      if (activeFilter === 'queue:sync' && d.queueId !== 'sync') return false;
      if (activeFilter === 'grabber' && !d.description.includes('Site Grabber')) return false;
      if (q) {
        const hay = `${d.fileName} ${d.url} ${d.description} ${d.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [downloads, activeFilter, searchQuery]);

  const selectedItem = useMemo(
    () => downloads.find((d) => d.id === selectedId) || null,
    [downloads, selectedId]
  );

  const progressItem = useMemo(
    () => downloads.find((d) => d.id === progressItemId) || null,
    [downloads, progressItemId]
  );

  const mainQueueRunning = Boolean(queues.find((q) => q.id === 'main')?.running);
  const hasActive = downloads.some((d) => d.status === 'downloading' || d.status === 'connecting');

  const toggleTheme = async () => {
    const next: 'light' | 'dark' = effectiveTheme === 'light' ? 'dark' : 'light';
    if (onThemeChange) onThemeChange(next);
    if (settings) {
      const updated = await bridge.updateSettings({ theme: next });
      setSettings(updated);
    }
  };

  const toggleSpeedLimiter = async () => {
    if (!settings) return;
    const updated = await bridge.updateSettings({
      globalSpeedLimitEnabled: !settings.globalSpeedLimitEnabled,
    });
    setSettings(updated);
  };

  const handleAddUrl = async (payload: AddDownloadPayload) => {
    const created = await bridge.addDownload(payload);
    setSelectedId(created.id);
    if (payload.startNow !== false && settings?.showProgressDialogOnStart) {
      setProgressItemId(created.id);
    }
  };

  const handleAddBatch = async (payload: BatchDownloadPayload) => {
    await bridge.addBatch(payload);
  };

  if (!settings) {
    return (
      <div
        className={`idmr-shell ${embedded ? 'embedded' : ''}`}
        style={{ alignItems: 'center', justifyContent: 'center' }}
      >
        Loading IDMR (IDM by Rayhan)...
      </div>
    );
  }

  return (
    <div className={`idmr-shell ${embedded ? 'embedded' : ''}`}>
      <MenuBar
        theme={effectiveTheme}
        hasSelection={Boolean(selectedItem)}
        onAddUrl={() => setShowAddUrl(true)}
        onAddBatch={() => setShowBatch(true)}
        onOpenGrabber={() => setShowGrabber(true)}
        onResumeSelected={() => selectedItem && void bridge.startDownload(selectedItem.id)}
        onPauseSelected={() => selectedItem && void bridge.pauseDownload(selectedItem.id)}
        onPauseAll={() => void bridge.pauseAll()}
        onDeleteSelected={() => selectedItem && void bridge.removeDownload(selectedItem.id, false)}
        onDeleteCompleted={() => void bridge.removeCompleted()}
        onOpenScheduler={() => setShowScheduler(true)}
        onStartMainQueue={() => void bridge.startQueue('main')}
        onStopMainQueue={() => void bridge.stopQueue('main')}
        onOpenOptions={() => setShowOptions(true)}
        onToggleTheme={() => void toggleTheme()}
        onOpenAbout={() => setShowAbout(true)}
        onToggleSpeedLimiter={() => void toggleSpeedLimiter()}
        speedLimiterEnabled={settings.globalSpeedLimitEnabled}
      />

      <Toolbar
        theme={effectiveTheme}
        canResume={Boolean(
          selectedItem && selectedItem.status !== 'complete' && selectedItem.status !== 'downloading'
        )}
        canPause={Boolean(selectedItem && selectedItem.status === 'downloading')}
        hasSelection={Boolean(selectedItem)}
        hasActive={hasActive}
        mainQueueRunning={mainQueueRunning}
        onAddUrl={() => setShowAddUrl(true)}
        onAddBatch={() => setShowBatch(true)}
        onResume={() => {
          if (selectedItem) {
            void bridge.startDownload(selectedItem.id);
            if (settings.showProgressDialogOnStart) setProgressItemId(selectedItem.id);
          }
        }}
        onPause={() => selectedItem && void bridge.pauseDownload(selectedItem.id)}
        onPauseAll={() => void bridge.pauseAll()}
        onDelete={() => selectedItem && void bridge.removeDownload(selectedItem.id, false)}
        onDeleteCompleted={() => void bridge.removeCompleted()}
        onOptions={() => setShowOptions(true)}
        onScheduler={() => setShowScheduler(true)}
        onStartQueue={() => void bridge.startQueue('main')}
        onStopQueue={() => void bridge.stopQueue('main')}
        onGrabber={() => setShowGrabber(true)}
        onToggleTheme={() => void toggleTheme()}
        onAbout={() => setShowAbout(true)}
      />

      <div className="idm-workspace">
        <Sidebar
          downloads={downloads}
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
        />

        <DownloadTable
          items={filteredDownloads}
          selectedId={selectedId}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelect={setSelectedId}
          onDoubleClick={(item) => setProgressItemId(item.id)}
          onResume={(id) => void bridge.startDownload(id)}
          onPause={(id) => void bridge.pauseDownload(id)}
          onDelete={(id) => void bridge.removeDownload(id, false)}
          onOpenFolder={(item) => void bridge.openFolder(item.savePath)}
          onCopyUrl={(url) => void navigator.clipboard?.writeText(url)}
        />
      </div>

      <StatusBar
        downloads={downloads}
        filteredCount={filteredDownloads.length}
        settings={settings}
        isDesktop={bridge.isDesktop}
        onToggleSpeedLimiter={() => void toggleSpeedLimiter()}
      />

      {progressItem && (
        <ProgressDialog
          item={progressItem}
          onClose={() => setProgressItemId(null)}
          onResume={(id) => void bridge.startDownload(id)}
          onPause={(id) => void bridge.pauseDownload(id)}
          onSetSpeedLimit={(id, limit) => void bridge.setSpeedLimit(id, limit)}
          onOpenFolder={(item) => void bridge.openFolder(item.savePath)}
        />
      )}

      {showAddUrl && (
        <AddUrlDialog
          defaultSaveDir={settings.defaultSaveDir}
          defaultConnections={settings.maxConnections}
          onClose={() => setShowAddUrl(false)}
          onSubmit={(p) => void handleAddUrl(p)}
        />
      )}

      {showBatch && (
        <BatchDialog
          onClose={() => setShowBatch(false)}
          onSubmit={(p) => void handleAddBatch(p)}
        />
      )}

      {showOptions && (
        <OptionsDialog
          settings={{ ...settings, theme: effectiveTheme }}
          onClose={() => setShowOptions(false)}
          onSave={async (next) => {
            const updated = await bridge.updateSettings(next);
            setSettings(updated);
            if (next.theme && onThemeChange) onThemeChange(next.theme);
          }}
        />
      )}

      {showScheduler && (
        <SchedulerDialog
          queues={queues}
          onClose={() => setShowScheduler(false)}
          onUpdateQueue={async (q) => setQueues(await bridge.updateQueue(q))}
          onStartQueue={async (id) => setQueues(await bridge.startQueue(id))}
          onStopQueue={async (id) => setQueues(await bridge.stopQueue(id))}
        />
      )}

      {showGrabber && (
        <GrabberDialog
          onClose={() => setShowGrabber(false)}
          onAddDiscovered={async (payloads) => {
            for (const p of payloads) await bridge.addDownload(p);
          }}
        />
      )}

      {showAbout && <AboutDialog onClose={() => setShowAbout(false)} />}
    </div>
  );
};
