import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { AppSettings, DEFAULT_FILE_TYPES, DownloadItem, QueueConfig } from './types';

export interface PersistedState {
  downloads: DownloadItem[];
  settings: AppSettings;
  queues: QueueConfig[];
}

export function createDefaultSettings(): AppSettings {
  const downloadsDir = path.join(os.homedir(), 'Downloads', 'IDMR');
  return {
    theme: 'light',
    defaultSaveDir: downloadsDir,
    tempDir: path.join(os.tmpdir(), 'IDMR_Temp'),
    maxConnections: 8,
    globalSpeedLimitEnabled: false,
    globalSpeedLimitKBps: 512,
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

export function createDefaultQueues(): QueueConfig[] {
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

export class StateStore {
  private filePath: string;

  constructor(baseDir: string) {
    fs.mkdirSync(baseDir, { recursive: true });
    this.filePath = path.join(baseDir, 'idmr-state.json');
  }

  public load(): PersistedState {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        return {
          downloads: Array.isArray(parsed.downloads) ? parsed.downloads : [],
          settings: { ...createDefaultSettings(), ...(parsed.settings || {}) },
          queues:
            Array.isArray(parsed.queues) && parsed.queues.length > 0
              ? parsed.queues
              : createDefaultQueues(),
        };
      }
    } catch {
      // fallback to defaults
    }
    return {
      downloads: [],
      settings: createDefaultSettings(),
      queues: createDefaultQueues(),
    };
  }

  public save(state: PersistedState): void {
    try {
      const tmp = `${this.filePath}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf-8');
      fs.renameSync(tmp, this.filePath);
    } catch {
      // ignore write error
    }
  }
}
