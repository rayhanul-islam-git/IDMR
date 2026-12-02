import {
  AddDownloadPayload,
  AppSettings,
  BatchDownloadPayload,
  DownloadItem,
  IdmrBridge,
  QueueConfig,
  SegmentState,
} from '../types/idmr';
import { DEFAULT_FILE_TYPES, detectCategory, extractFileName } from './categories';

const STORAGE_KEY = 'idmr_web_demo_state_v1';

function makeSegments(totalBytes: number, count: number, ratio: number, status: SegmentState['status']): SegmentState[] {
  const chunk = Math.floor(totalBytes / count);
  return Array.from({ length: count }, (_, i) => {
    const start = i * chunk;
    const end = i === count - 1 ? totalBytes - 1 : (i + 1) * chunk - 1;
    const len = end - start + 1;
    const downloaded = status === 'complete' ? len : Math.floor(len * ratio);
    return {
      id: i + 1,
      start,
      end,
      downloaded,
      status,
      speedBps: status === 'receiving' ? Math.floor(650_000 + Math.random() * 550_000) : 0,
    };
  });
}

function createInitialDemoDownloads(): DownloadItem[] {
  const now = new Date();
  const ago = (mins: number) => new Date(now.getTime() - mins * 60_000).toISOString();

  const items: DownloadItem[] = [
    {
      id: 'demo_1',
      url: 'https://releases.ubuntu.com/24.04/ubuntu-24.04.1-desktop-amd64.iso',
      fileName: 'ubuntu-24.04.1-desktop-amd64.iso',
      saveDir: 'C:\\Users\\Rayhan\\Downloads\\IDMR\\Compressed',
      savePath: 'C:\\Users\\Rayhan\\Downloads\\IDMR\\Compressed\\ubuntu-24.04.1-desktop-amd64.iso',
      category: 'Compressed',
      queueId: 'main',
      totalBytes: 5_980_000_000,
      downloadedBytes: 3_767_400_000,
      status: 'paused',
      resumable: true,
      speedBps: 0,
      etaSeconds: null,
      segments: makeSegments(5_980_000_000, 8, 0.63, 'paused'),
      maxConnections: 8,
      speedLimitKBps: null,
      description: 'Ubuntu 24.04 LTS Desktop ISO (Click Resume to test 8-segment acceleration)',
      addedAt: ago(45),
      lastTryAt: ago(5),
      completedAt: null,
      errorMessage: null,
    },
    {
      id: 'demo_2',
      url: 'https://github.com/rayhanul-islam-git/IDMR/releases/download/v1.0.0/IDMR-v1.0.0-win-x64-portable.exe',
      fileName: 'IDMR-v1.0.0-win-x64-portable.exe',
      saveDir: 'C:\\Users\\Rayhan\\Downloads\\IDMR\\Programs',
      savePath: 'C:\\Users\\Rayhan\\Downloads\\IDMR\\Programs\\IDMR-v1.0.0-win-x64-portable.exe',
      category: 'Programs',
      queueId: null,
      totalBytes: 84_210_432,
      downloadedBytes: 84_210_432,
      status: 'complete',
      resumable: true,
      speedBps: 0,
      etaSeconds: 0,
      segments: makeSegments(84_210_432, 8, 1, 'complete'),
      maxConnections: 8,
      speedLimitKBps: null,
      description: 'IDMR (IDM by Rayhan) Windows x64 Portable Release',
      addedAt: ago(120),
      lastTryAt: ago(118),
      completedAt: ago(118),
      errorMessage: null,
    },
    {
      id: 'demo_3',
      url: 'https://cdn.example.org/research/BreastNet-WVX-Paper-2026.pdf',
      fileName: 'BreastNet-WVX-Paper-2026.pdf',
      saveDir: 'C:\\Users\\Rayhan\\Downloads\\IDMR\\Documents',
      savePath: 'C:\\Users\\Rayhan\\Downloads\\IDMR\\Documents\\BreastNet-WVX-Paper-2026.pdf',
      category: 'Documents',
      queueId: null,
      totalBytes: 14_820_110,
      downloadedBytes: 14_820_110,
      status: 'complete',
      resumable: true,
      speedBps: 0,
      etaSeconds: 0,
      segments: makeSegments(14_820_110, 8, 1, 'complete'),
      maxConnections: 8,
      speedLimitKBps: null,
      description: 'Medical Imaging & XAI Research Manuscript',
      addedAt: ago(210),
      lastTryAt: ago(209),
      completedAt: ago(209),
      errorMessage: null,
    },
    {
      id: 'demo_4',
      url: 'https://media.example.org/lectures/4K_Deep_Learning_Lecture_01.mp4',
      fileName: '4K_Deep_Learning_Lecture_01.mp4',
      saveDir: 'C:\\Users\\Rayhan\\Downloads\\IDMR\\Video',
      savePath: 'C:\\Users\\Rayhan\\Downloads\\IDMR\\Video\\4K_Deep_Learning_Lecture_01.mp4',
      category: 'Video',
      queueId: 'main',
      totalBytes: 642_500_000,
      downloadedBytes: 218_450_000,
      status: 'queued',
      resumable: true,
      speedBps: 0,
      etaSeconds: null,
      segments: makeSegments(642_500_000, 8, 0.34, 'paused'),
      maxConnections: 8,
      speedLimitKBps: null,
      description: 'Queued in Main Download Queue',
      addedAt: ago(90),
      lastTryAt: ago(40),
      completedAt: null,
      errorMessage: null,
    },
    {
      id: 'demo_5',
      url: 'https://audio.example.org/soundtracks/focus_ambient_flac.flac',
      fileName: 'focus_ambient_flac.flac',
      saveDir: 'C:\\Users\\Rayhan\\Downloads\\IDMR\\Music',
      savePath: 'C:\\Users\\Rayhan\\Downloads\\IDMR\\Music\\focus_ambient_flac.flac',
      category: 'Music',
      queueId: 'sync',
      totalBytes: 48_900_000,
      downloadedBytes: 48_900_000,
      status: 'complete',
      resumable: true,
      speedBps: 0,
      etaSeconds: 0,
      segments: makeSegments(48_900_000, 4, 1, 'complete'),
      maxConnections: 4,
      speedLimitKBps: null,
      description: 'Lossless coding focus audio',
      addedAt: ago(320),
      lastTryAt: ago(319),
      completedAt: ago(319),
      errorMessage: null,
    },
  ];
  return items;
}

function createDefaultSettings(): AppSettings {
  return {
    theme: 'light',
    defaultSaveDir: 'C:\\Users\\Rayhan\\Downloads\\IDMR',
    tempDir: 'C:\\Users\\Rayhan\\AppData\\Local\\Temp\\IDMR_Temp',
    maxConnections: 8,
    globalSpeedLimitEnabled: false,
    globalSpeedLimitKBps: 1024,
    autoStartDownloads: true,
    clipboardMonitoring: true,
    browserIntegrationPort: 17890,
    playSoundOnComplete: true,
    showProgressDialogOnStart: true,
    minimizeToTray: true,
    fileTypes: { ...DEFAULT_FILE_TYPES },
    proxyEnabled: false,
    proxyHost: '',
    proxyPort: 8080,
  };
}

function createDefaultQueues(): QueueConfig[] {
  return [
    {
      id: 'main',
      name: 'Main Download Queue',
      maxConcurrent: 4,
      startAtEnabled: false,
      startAtTime: '02:00',
      stopAtEnabled: false,
      stopAtTime: '06:00',
      onCompleteAction: 'none',
      running: false,
    },
    {
      id: 'sync',
      name: 'Synchronization Queue',
      maxConcurrent: 2,
      startAtEnabled: false,
      startAtTime: '03:00',
      stopAtEnabled: false,
      stopAtTime: '05:00',
      onCompleteAction: 'none',
      running: false,
    },
  ];
}

export function createWebDemoBridge(): IdmrBridge {
  let downloads: DownloadItem[] = createInitialDemoDownloads();
  let settings: AppSettings = createDefaultSettings();
  let queues: QueueConfig[] = createDefaultQueues();

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed.downloads) && parsed.downloads.length > 0) downloads = parsed.downloads;
      if (parsed.settings) settings = { ...settings, ...parsed.settings };
      if (Array.isArray(parsed.queues) && parsed.queues.length > 0) queues = parsed.queues;
    }
  } catch {
    // ignore storage error
  }

  const updateListeners = new Set<(item: DownloadItem) => void>();
  const removeListeners = new Set<(id: string) => void>();
  const bulkRemoveListeners = new Set<(ids: string[]) => void>();
  const queueListeners = new Set<(q: QueueConfig[]) => void>();

  const persist = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ downloads, settings, queues }));
    } catch {
      // ignore
    }
  };

  const emitUpdate = (item: DownloadItem) => {
    persist();
    const copy: DownloadItem = { ...item, segments: item.segments.map((s) => ({ ...s })) };
    updateListeners.forEach((cb) => cb(copy));
  };

  const emitQueues = () => {
    persist();
    queueListeners.forEach((cb) => cb(queues.map((q) => ({ ...q }))));
  };

  // Interactive 400ms multi-segment download simulation loop for Web Demo
  window.setInterval(() => {
    const active = downloads.filter((d) => d.status === 'downloading');
    for (const item of active) {
      const limitKBps =
        item.speedLimitKBps ??
        (settings.globalSpeedLimitEnabled ? settings.globalSpeedLimitKBps : null);
      const maxTotalBps = limitKBps ? limitKBps * 1024 : 18_500_000; // ~18.5 MB/s simulated high-speed
      const activeSegs = item.segments.filter((s) => s.status !== 'complete');
      if (activeSegs.length === 0) {
        item.status = 'complete';
        item.downloadedBytes = item.totalBytes;
        item.speedBps = 0;
        item.etaSeconds = 0;
        item.completedAt = new Date().toISOString();
        emitUpdate(item);
        continue;
      }

      let tickTotalBytes = 0;
      const perSegTarget = maxTotalBps / activeSegs.length;

      for (const seg of activeSegs) {
        seg.status = 'receiving';
        const jitter = 0.72 + Math.random() * 0.56;
        const bps = Math.max(12_000, Math.round(perSegTarget * jitter));
        const delta = Math.round(bps * 0.4);
        const segLen = seg.end - seg.start + 1;
        const remaining = Math.max(0, segLen - seg.downloaded);
        const added = Math.min(remaining, delta);
        seg.downloaded += added;
        seg.speedBps = Math.round(added / 0.4);
        tickTotalBytes += added;
        if (seg.downloaded >= segLen) {
          seg.downloaded = segLen;
          seg.status = 'complete';
          seg.speedBps = 0;
        }
      }

      item.downloadedBytes = item.segments.reduce((acc, s) => acc + s.downloaded, 0);
      item.speedBps = Math.round(tickTotalBytes / 0.4);
      item.etaSeconds =
        item.speedBps > 0
          ? Math.max(0, Math.ceil((item.totalBytes - item.downloadedBytes) / item.speedBps))
          : null;

      if (item.downloadedBytes >= item.totalBytes) {
        item.downloadedBytes = item.totalBytes;
        item.status = 'complete';
        item.speedBps = 0;
        item.etaSeconds = 0;
        item.completedAt = new Date().toISOString();
      }
      emitUpdate(item);
    }

    // Tick active queues
    for (const q of queues) {
      if (!q.running) continue;
      const qActive = downloads.filter((d) => d.queueId === q.id && d.status === 'downloading');
      const qPending = downloads.filter(
        (d) => d.queueId === q.id && (d.status === 'queued' || d.status === 'paused')
      );
      const slots = Math.max(0, q.maxConcurrent - qActive.length);
      for (const next of qPending.slice(0, slots)) {
        next.status = 'downloading';
        emitUpdate(next);
      }
      if (qActive.length === 0 && qPending.length === 0) {
        q.running = false;
        emitQueues();
      }
    }
  }, 400);

  return {
    isDesktop: false,
    init: async () => ({
      downloads: downloads.map((d) => ({ ...d, segments: d.segments.map((s) => ({ ...s })) })),
      settings: { ...settings },
      queues: queues.map((q) => ({ ...q })),
      version: '1.0.0',
      platform: 'web-demo',
    }),
    addDownload: async (payload: AddDownloadPayload) => {
      const fileName = payload.fileName?.trim() || extractFileName(payload.url);
      const category = payload.category || detectCategory(fileName, settings.fileTypes);
      const saveDir = payload.saveDir?.trim() || `${settings.defaultSaveDir}\\${category}`;
      const totalBytes = Math.floor(45_000_000 + Math.random() * 280_000_000);
      const maxConn = payload.maxConnections || settings.maxConnections || 8;
      const now = new Date().toISOString();
      const item: DownloadItem = {
        id: `web_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        url: payload.url.trim(),
        fileName,
        saveDir,
        savePath: `${saveDir}\\${fileName}`,
        category,
        queueId: payload.queueId ?? null,
        totalBytes,
        downloadedBytes: 0,
        status: payload.startNow === false ? 'queued' : 'downloading',
        resumable: true,
        speedBps: 0,
        etaSeconds: null,
        segments: makeSegments(totalBytes, maxConn, 0, payload.startNow === false ? 'idle' : 'receiving'),
        maxConnections: maxConn,
        speedLimitKBps: null,
        description: payload.description || '',
        addedAt: now,
        lastTryAt: now,
        completedAt: null,
        errorMessage: null,
      };
      downloads = [item, ...downloads];
      emitUpdate(item);
      return item;
    },
    addBatch: async (payload: BatchDownloadPayload) => {
      const urls: string[] = [];
      if (!payload.patternUrl.includes('*')) {
        urls.push(payload.patternUrl);
      } else if (payload.mode === 'numbers') {
        const s = Math.max(0, parseInt(payload.from, 10) || 1);
        const e = Math.min(s + 50, parseInt(payload.to, 10) || s);
        for (let i = s; i <= e; i++) {
          urls.push(payload.patternUrl.replace('*', String(i).padStart(payload.wildcardSize || 1, '0')));
        }
      } else {
        const s = (payload.from || 'a').charCodeAt(0);
        const e = Math.min(s + 25, (payload.to || 'z').charCodeAt(0));
        for (let c = s; c <= e; c++) {
          urls.push(payload.patternUrl.replace('*', String.fromCharCode(c)));
        }
      }
      const created: DownloadItem[] = [];
      for (const u of urls) {
        const item = await createWebDemoAdd(u);
        created.push(item);
      }
      return created;

      async function createWebDemoAdd(url: string): Promise<DownloadItem> {
        const fileName = extractFileName(url);
        const category = payload.category || detectCategory(fileName, settings.fileTypes);
        const saveDir = payload.saveDir || `${settings.defaultSaveDir}\\${category}`;
        const totalBytes = Math.floor(15_000_000 + Math.random() * 85_000_000);
        const now = new Date().toISOString();
        const item: DownloadItem = {
          id: `batch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          url,
          fileName,
          saveDir,
          savePath: `${saveDir}\\${fileName}`,
          category,
          queueId: payload.queueId ?? 'main',
          totalBytes,
          downloadedBytes: 0,
          status: payload.startNow ? 'downloading' : 'queued',
          resumable: true,
          speedBps: 0,
          etaSeconds: null,
          segments: makeSegments(totalBytes, settings.maxConnections, 0, payload.startNow ? 'receiving' : 'idle'),
          maxConnections: settings.maxConnections,
          speedLimitKBps: null,
          description: 'Added via Batch Download',
          addedAt: now,
          lastTryAt: now,
          completedAt: null,
          errorMessage: null,
        };
        downloads = [item, ...downloads];
        emitUpdate(item);
        return item;
      }
    },
    startDownload: async (id: string) => {
      const item = downloads.find((d) => d.id === id);
      if (item && item.status !== 'complete') {
        item.status = 'downloading';
        item.lastTryAt = new Date().toISOString();
        emitUpdate(item);
      }
      return true;
    },
    pauseDownload: async (id: string) => {
      const item = downloads.find((d) => d.id === id);
      if (item && item.status === 'downloading') {
        item.status = 'paused';
        item.speedBps = 0;
        item.etaSeconds = null;
        item.segments.forEach((s) => {
          if (s.status !== 'complete') {
            s.status = 'paused';
            s.speedBps = 0;
          }
        });
        emitUpdate(item);
      }
      return true;
    },
    pauseAll: async () => {
      downloads.forEach((item) => {
        if (item.status === 'downloading') {
          item.status = 'paused';
          item.speedBps = 0;
          item.etaSeconds = null;
          item.segments.forEach((s) => {
            if (s.status !== 'complete') {
              s.status = 'paused';
              s.speedBps = 0;
            }
          });
          emitUpdate(item);
        }
      });
      return true;
    },
    removeDownload: async (id: string) => {
      downloads = downloads.filter((d) => d.id !== id);
      persist();
      removeListeners.forEach((cb) => cb(id));
      return true;
    },
    removeCompleted: async () => {
      const removed = downloads.filter((d) => d.status === 'complete').map((d) => d.id);
      downloads = downloads.filter((d) => d.status !== 'complete');
      persist();
      if (removed.length) bulkRemoveListeners.forEach((cb) => cb(removed));
      return removed;
    },
    setSpeedLimit: async (id: string, limitKBps: number | null) => {
      const item = downloads.find((d) => d.id === id);
      if (item) {
        item.speedLimitKBps = limitKBps && limitKBps > 0 ? limitKBps : null;
        emitUpdate(item);
      }
      return true;
    },
    updateSettings: async (next: Partial<AppSettings>) => {
      settings = { ...settings, ...next };
      persist();
      return { ...settings };
    },
    startQueue: async (queueId: 'main' | 'sync') => {
      queues = queues.map((q) => (q.id === queueId ? { ...q, running: true } : q));
      emitQueues();
      return queues;
    },
    stopQueue: async (queueId: 'main' | 'sync') => {
      queues = queues.map((q) => (q.id === queueId ? { ...q, running: false } : q));
      downloads.forEach((d) => {
        if (d.queueId === queueId && d.status === 'downloading') {
          d.status = 'paused';
          d.speedBps = 0;
          d.etaSeconds = null;
          emitUpdate(d);
        }
      });
      emitQueues();
      return queues;
    },
    updateQueue: async (config: QueueConfig) => {
      queues = queues.map((q) => (q.id === config.id ? config : q));
      emitQueues();
      return queues;
    },
    openFile: async () => '',
    openFolder: async () => true,
    openExternal: async (url: string) => {
      window.open(url, '_blank', 'noopener,noreferrer');
    },
    pickFolder: async () => null,
    onDownloadUpdate: (cb) => {
      updateListeners.add(cb);
      return () => updateListeners.delete(cb);
    },
    onDownloadRemoved: (cb) => {
      removeListeners.add(cb);
      return () => removeListeners.delete(cb);
    },
    onBulkRemoved: (cb) => {
      bulkRemoveListeners.add(cb);
      return () => bulkRemoveListeners.delete(cb);
    },
    onQueuesUpdate: (cb) => {
      queueListeners.add(cb);
      return () => queueListeners.delete(cb);
    },
  };
}
