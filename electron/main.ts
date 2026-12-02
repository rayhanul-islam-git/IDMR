import { app, BrowserWindow, ipcMain, shell, dialog, Tray, Menu, nativeImage } from 'electron';
import * as path from 'path';
import * as http from 'http';
import { MultiSegmentDownloader } from './engine/downloader';
import { StateStore } from './engine/store';
import { QueueScheduler } from './engine/scheduler';
import {
  AddDownloadPayload,
  AppSettings,
  BatchDownloadPayload,
  QueueConfig,
  expandBatchUrls,
} from './engine/types';

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let bridgeServer: http.Server | null = null;
let store: StateStore;
let downloader: MultiSegmentDownloader;
let scheduler: QueueScheduler;
let saveDebounce: NodeJS.Timeout | null = null;

function persistSoon(): void {
  if (saveDebounce) clearTimeout(saveDebounce);
  saveDebounce = setTimeout(() => {
    store.save({
      downloads: downloader.listDownloads(),
      settings: downloader.getSettings(),
      queues: scheduler.getQueues(),
    });
  }, 500);
}

function sendToRenderer(channel: string, payload: unknown): void {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, payload);
  }
}

function createWindow(): void {
  const iconPath = path.join(__dirname, '..', 'public', 'icon.png');
  mainWindow = new BrowserWindow({
    width: 1120,
    height: 700,
    minWidth: 880,
    minHeight: 540,
    title: 'IDMR — Internet Download Manager by Rayhan',
    icon: iconPath,
    autoHideMenuBar: true,
    backgroundColor: '#ffffff',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    void mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    void mainWindow.loadFile(path.join(__dirname, '..', 'dist-web', 'index.html'));
  }

  mainWindow.on('close', (e) => {
    if (downloader.getSettings().minimizeToTray && !(app as unknown as { isQuitting?: boolean }).isQuitting) {
      e.preventDefault();
      mainWindow?.hide();
    }
  });
}

function createTray(): void {
  const iconPath = path.join(__dirname, '..', 'public', 'icon.png');
  const icon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip('IDMR — Internet Download Manager by Rayhan');
  const menu = Menu.buildFromTemplate([
    {
      label: 'Show IDMR',
      click: () => {
        mainWindow?.show();
        mainWindow?.focus();
      },
    },
    {
      label: 'Stop All Downloads',
      click: () => downloader.pauseAll(),
    },
    { type: 'separator' },
    {
      label: 'Exit IDMR',
      click: () => {
        (app as unknown as { isQuitting?: boolean }).isQuitting = true;
        app.quit();
      },
    },
  ]);
  tray.setContextMenu(menu);
  tray.on('double-click', () => {
    mainWindow?.show();
    mainWindow?.focus();
  });
}

function startExtensionBridge(port: number): void {
  bridgeServer = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method === 'GET' && req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          app: 'IDMR',
          version: app.getVersion(),
          developer: 'Rayhanul Islam (Rayhan)',
          status: 'online',
        })
      );
      return;
    }

    if (req.method === 'POST' && req.url === '/add') {
      let body = '';
      req.on('data', (chunk) => (body += chunk));
      req.on('end', () => {
        try {
          const payload = JSON.parse(body) as AddDownloadPayload;
          if (!payload.url) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Missing url' }));
            return;
          }
          const item = downloader.addDownload(payload);
          persistSoon();
          mainWindow?.show();
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: true, id: item.id, fileName: item.fileName }));
        } catch (err) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: String(err) }));
        }
      });
      return;
    }

    res.writeHead(404);
    res.end();
  });

  bridgeServer.on('error', () => {
    // Port already in use; ignore gracefully
  });
  bridgeServer.listen(port, '127.0.0.1');
}

function registerIpc(): void {
  ipcMain.handle('idmr:init', () => ({
    downloads: downloader.listDownloads(),
    settings: downloader.getSettings(),
    queues: scheduler.getQueues(),
    version: app.getVersion(),
    platform: process.platform,
  }));

  ipcMain.handle('idmr:add', (_e, payload: AddDownloadPayload) => {
    const item = downloader.addDownload(payload);
    persistSoon();
    return item;
  });

  ipcMain.handle('idmr:add-batch', (_e, payload: BatchDownloadPayload) => {
    const urls = expandBatchUrls(payload);
    const created = urls.map((url) =>
      downloader.addDownload({
        url,
        category: payload.category,
        saveDir: payload.saveDir,
        queueId: payload.queueId ?? 'main',
        startNow: payload.startNow ?? false,
      })
    );
    persistSoon();
    return created;
  });

  ipcMain.handle('idmr:start', (_e, id: string) => {
    void downloader.startDownload(id);
    return true;
  });

  ipcMain.handle('idmr:pause', (_e, id: string) => {
    downloader.pauseDownload(id);
    persistSoon();
    return true;
  });

  ipcMain.handle('idmr:pause-all', () => {
    downloader.pauseAll();
    persistSoon();
    return true;
  });

  ipcMain.handle('idmr:remove', (_e, id: string, deleteFile: boolean) => {
    downloader.removeDownload(id, deleteFile);
    persistSoon();
    return true;
  });

  ipcMain.handle('idmr:remove-completed', () => {
    const removed = downloader.removeCompleted();
    persistSoon();
    return removed;
  });

  ipcMain.handle('idmr:set-speed-limit', (_e, id: string, limitKBps: number | null) => {
    downloader.setSpeedLimit(id, limitKBps);
    persistSoon();
    return true;
  });

  ipcMain.handle('idmr:update-settings', (_e, next: Partial<AppSettings>) => {
    const updated = downloader.updateSettings(next);
    persistSoon();
    return updated;
  });

  ipcMain.handle('idmr:queue-start', (_e, queueId: 'main' | 'sync') => {
    const q = scheduler.startQueue(queueId);
    persistSoon();
    return q;
  });

  ipcMain.handle('idmr:queue-stop', (_e, queueId: 'main' | 'sync') => {
    const q = scheduler.stopQueue(queueId);
    persistSoon();
    return q;
  });

  ipcMain.handle('idmr:queue-update', (_e, config: QueueConfig) => {
    const q = scheduler.updateQueue(config);
    persistSoon();
    return q;
  });

  ipcMain.handle('idmr:open-file', (_e, filePath: string) => shell.openPath(filePath));
  ipcMain.handle('idmr:open-folder', (_e, filePath: string) => {
    shell.showItemInFolder(filePath);
    return true;
  });
  ipcMain.handle('idmr:open-external', (_e, url: string) => shell.openExternal(url));
  ipcMain.handle('idmr:pick-folder', async () => {
    if (!mainWindow) return null;
    const res = await dialog.showOpenDialog(mainWindow, { properties: ['openDirectory'] });
    return res.canceled ? null : res.filePaths[0];
  });
}

app.whenReady().then(() => {
  store = new StateStore(app.getPath('userData'));
  const initial = store.load();
  downloader = new MultiSegmentDownloader(initial.settings, initial.downloads);
  scheduler = new QueueScheduler(downloader, initial.queues, (queues) => {
    sendToRenderer('idmr:queues', queues);
    persistSoon();
  });

  downloader.on('update', (item) => {
    sendToRenderer('idmr:download-update', item);
    persistSoon();
  });
  downloader.on('removed', (id) => sendToRenderer('idmr:download-removed', id));
  downloader.on('bulk-removed', (ids) => sendToRenderer('idmr:downloads-bulk-removed', ids));

  registerIpc();
  createWindow();
  createTray();
  startExtensionBridge(initial.settings.browserIntegrationPort || 17890);
});

app.on('before-quit', () => {
  (app as unknown as { isQuitting?: boolean }).isQuitting = true;
  downloader?.pauseAll();
  scheduler?.dispose();
  bridgeServer?.close();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
