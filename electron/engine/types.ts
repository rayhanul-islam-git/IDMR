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
  speedLimitKBps: number | null; // per-download override
  description: string;
  addedAt: string;
  lastTryAt: string;
  completedAt: string | null;
  errorMessage: string | null;
  referer?: string;
  userAgent?: string;
  cookies?: string;
  authUser?: string;
  authPass?: string;
  sha256?: string;
}

export interface QueueConfig {
  id: 'main' | 'sync';
  name: string;
  maxConcurrent: number;
  startAtEnabled: boolean;
  startAtTime: string; // HH:mm
  stopAtEnabled: boolean;
  stopAtTime: string; // HH:mm
  onCompleteAction: 'none' | 'exit' | 'sleep' | 'shutdown';
  running: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  defaultSaveDir: string;
  tempDir: string;
  maxConnections: number; // 1..32, default 8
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
  referer?: string;
  cookies?: string;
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

export const DEFAULT_FILE_TYPES: Record<CategoryId, string[]> = {
  Compressed: ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'zst', 'cab', 'iso', 'arj', 'lzh'],
  Documents: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'rtf', 'csv', 'epub', 'md'],
  Music: ['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a', 'wma', 'opus', 'mid'],
  Programs: ['exe', 'msi', 'dmg', 'pkg', 'deb', 'rpm', 'apk', 'appimage', 'bat', 'ps1', 'sh', 'jar'],
  Video: ['mp4', 'mkv', 'avi', 'mov', 'wmv', 'flv', 'webm', 'm4v', 'mpg', 'mpeg', 'ts', '3gp', 'm3u8'],
  General: [],
};

export function detectCategory(fileName: string, fileTypes = DEFAULT_FILE_TYPES): CategoryId {
  const clean = fileName.split('?')[0].split('#')[0];
  const ext = clean.includes('.') ? clean.split('.').pop()!.toLowerCase() : '';
  if (!ext) return 'General';
  for (const cat of ['Compressed', 'Documents', 'Music', 'Programs', 'Video'] as CategoryId[]) {
    if (fileTypes[cat]?.includes(ext)) return cat;
  }
  return 'General';
}

export function extractFileNameFromUrl(urlStr: string): string {
  try {
    const u = new URL(urlStr);
    const segments = u.pathname.split('/').filter(Boolean);
    const last = segments[segments.length - 1];
    if (last) return decodeURIComponent(last).replace(/[<>:"/\\|?*]/g, '_');
  } catch {
    // ignore
  }
  return `download_${Date.now()}.bin`;
}

export function expandBatchUrls(payload: BatchDownloadPayload): string[] {
  const { patternUrl, mode, from, to, wildcardSize } = payload;
  if (!patternUrl.includes('*')) return [patternUrl];
  const results: string[] = [];
  if (mode === 'numbers') {
    const start = Math.max(0, parseInt(from, 10) || 1);
    const end = Math.min(start + 500, parseInt(to, 10) || start);
    for (let i = start; i <= end; i++) {
      const token = String(i).padStart(Math.max(1, wildcardSize), '0');
      results.push(patternUrl.replace('*', token));
    }
  } else {
    const s = (from || 'a').charCodeAt(0);
    const e = Math.min(s + 25, (to || 'z').charCodeAt(0));
    for (let c = s; c <= e; c++) {
      results.push(patternUrl.replace('*', String.fromCharCode(c)));
    }
  }
  return results;
}
