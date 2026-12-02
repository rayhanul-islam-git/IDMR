export type DownloadStatus =
  | 'queued'
  | 'connecting'
  | 'downloading'
  | 'paused'
  | 'merging'
  | 'complete'
  | 'error';

export type CategoryId =
  | 'Compressed'
  | 'Documents'
  | 'Music'
  | 'Programs'
  | 'Video'
  | 'General';

export type SidebarFilter =
  | 'all'
  | 'cat:Compressed'
  | 'cat:Documents'
  | 'cat:Music'
  | 'cat:Programs'
  | 'cat:Video'
  | 'unfinished'
  | 'finished'
  | 'grabber'
  | 'queue:main'
  | 'queue:sync';

export interface SegmentState {
  id: number;
  start: number;
  end: number;
  downloaded: number;
  status: 'idle' | 'connecting' | 'receiving' | 'paused' | 'complete' | 'error';
  speedBps: number;
}

export interface DownloadItem {
  id: string;
  url: string;
  fileName: string;
  saveDir: string;
  savePath: string;
  category: CategoryId;
  queueId: 'main' | 'sync' | null;
  totalBytes: number;
  downloadedBytes: number;
  status: DownloadStatus;
  resumable: boolean;
  speedBps: number;
  etaSeconds: number | null;
  segments: SegmentState[];
  maxConnections: number;
  speedLimitKBps: number | null;
  description: string;
  addedAt: string;
  lastTryAt: string;
  completedAt: string | null;
  errorMessage: string | null;
  sha256?: string;
}

export interface QueueConfig {
  id: 'main' | 'sync';
  name: string;
  maxConcurrent: number;
  startAtEnabled: boolean;
  startAtTime: string;
  stopAtEnabled: boolean;
  stopAtTime: string;
  onCompleteAction: 'none' | 'exit' | 'sleep' | 'shutdown';
  running: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  defaultSaveDir: string;
  tempDir: string;
  maxConnections: number;
  globalSpeedLimitEnabled: boolean;
  globalSpeedLimitKBps: number;
  autoStartDownloads: boolean;
  clipboardMonitoring: boolean;
  browserIntegrationPort: number;
  playSoundOnComplete: boolean;
  showProgressDialogOnStart: boolean;
  minimizeToTray: boolean;
  fileTypes: Record<CategoryId, string[]>;
  proxyEnabled: boolean;
  proxyHost: string;
  proxyPort: number;
}

export interface AddDownloadPayload {
  url: string;
  fileName?: string;
  saveDir?: string;
  category?: CategoryId;
  description?: string;
  queueId?: 'main' | 'sync' | null;
  startNow?: boolean;
  maxConnections?: number;
  authUser?: string;
  authPass?: string;
}

export interface BatchDownloadPayload {
  patternUrl: string;
  mode: 'numbers' | 'letters';
  from: string;
  to: string;
  wildcardSize: number;
  category?: CategoryId;
  saveDir?: string;
  queueId?: 'main' | 'sync' | null;
  startNow?: boolean;
}

export interface IdmrBridge {
  isDesktop: boolean;
  init: () => Promise<{
    downloads: DownloadItem[];
    settings: AppSettings;
    queues: QueueConfig[];
    version: string;
    platform: string;
  }>;
  addDownload: (payload: AddDownloadPayload) => Promise<DownloadItem>;
  addBatch: (payload: BatchDownloadPayload) => Promise<DownloadItem[]>;
  startDownload: (id: string) => Promise<boolean>;
  pauseDownload: (id: string) => Promise<boolean>;
  pauseAll: () => Promise<boolean>;
  removeDownload: (id: string, deleteFile?: boolean) => Promise<boolean>;
  removeCompleted: () => Promise<string[]>;
  setSpeedLimit: (id: string, limitKBps: number | null) => Promise<boolean>;
  updateSettings: (next: Partial<AppSettings>) => Promise<AppSettings>;
  startQueue: (queueId: 'main' | 'sync') => Promise<QueueConfig[]>;
  stopQueue: (queueId: 'main' | 'sync') => Promise<QueueConfig[]>;
  updateQueue: (config: QueueConfig) => Promise<QueueConfig[]>;
  openFile: (filePath: string) => Promise<string>;
  openFolder: (filePath: string) => Promise<boolean>;
  openExternal: (url: string) => Promise<void>;
  pickFolder: () => Promise<string | null>;
  onDownloadUpdate: (cb: (item: DownloadItem) => void) => () => void;
  onDownloadRemoved: (cb: (id: string) => void) => () => void;
  onBulkRemoved: (cb: (ids: string[]) => void) => () => void;
  onQueuesUpdate: (cb: (queues: QueueConfig[]) => void) => () => void;
}

declare global {
  interface Window {
    idmr?: IdmrBridge;
  }
}
