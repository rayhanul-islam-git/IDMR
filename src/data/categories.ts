import { CategoryId } from '../types/idmr';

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

export function extractFileName(urlStr: string): string {
  try {
    const u = new URL(urlStr);
    const parts = u.pathname.split('/').filter(Boolean);
    const last = parts[parts.length - 1];
    if (last) return decodeURIComponent(last).replace(/[<>:"/\\|?*]/g, '_');
  } catch {
    // ignore
  }
  return `file_${Date.now()}.bin`;
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val.toFixed(idx === 0 ? 0 : 2)} ${units[idx]}`;
}

export function formatSpeed(bps: number): string {
  if (!bps || bps <= 0) return '';
  if (bps < 1024) return `${bps.toFixed(0)} B/sec`;
  if (bps < 1024 * 1024) return `${(bps / 1024).toFixed(1)} KB/sec`;
  return `${(bps / (1024 * 1024)).toFixed(2)} MB/sec`;
}

export function formatEta(seconds: number | null): string {
  if (seconds === null || seconds < 0 || !Number.isFinite(seconds)) return '';
  if (seconds === 0) return '0 sec';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h} hr ${m} min`;
  if (m > 0) return `${m} min ${s} sec`;
  return `${s} sec`;
}

export function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}
