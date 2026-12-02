import { contextBridge, ipcRenderer } from 'electron';
import type {
  AddDownloadPayload,
  AppSettings,
  BatchDownloadPayload,
  DownloadItem,
  QueueConfig,
} from './engine/types';

const api = {
  isDesktop: true,
  init: () => ipcRenderer.invoke('idmr:init'),
  addDownload: (payload: AddDownloadPayload) => ipcRenderer.invoke('idmr:add', payload),
  addBatch: (payload: BatchDownloadPayload) => ipcRenderer.invoke('idmr:add-batch', payload),
  startDownload: (id: string) => ipcRenderer.invoke('idmr:start', id),
  pauseDownload: (id: string) => ipcRenderer.invoke('idmr:pause', id),
  pauseAll: () => ipcRenderer.invoke('idmr:pause-all'),
  removeDownload: (id: string, deleteFile = false) =>
    ipcRenderer.invoke('idmr:remove', id, deleteFile),
  removeCompleted: () => ipcRenderer.invoke('idmr:remove-completed'),
  setSpeedLimit: (id: string, limitKBps: number | null) =>
    ipcRenderer.invoke('idmr:set-speed-limit', id, limitKBps),
  updateSettings: (next: Partial<AppSettings>) => ipcRenderer.invoke('idmr:update-settings', next),
  startQueue: (queueId: 'main' | 'sync') => ipcRenderer.invoke('idmr:queue-start', queueId),
  stopQueue: (queueId: 'main' | 'sync') => ipcRenderer.invoke('idmr:queue-stop', queueId),
  updateQueue: (config: QueueConfig) => ipcRenderer.invoke('idmr:queue-update', config),
  openFile: (filePath: string) => ipcRenderer.invoke('idmr:open-file', filePath),
  openFolder: (filePath: string) => ipcRenderer.invoke('idmr:open-folder', filePath),
  openExternal: (url: string) => ipcRenderer.invoke('idmr:open-external', url),
  pickFolder: () => ipcRenderer.invoke('idmr:pick-folder'),
  onDownloadUpdate: (cb: (item: DownloadItem) => void) => {
    const handler = (_e: Electron.IpcRendererEvent, item: DownloadItem) => cb(item);
    ipcRenderer.on('idmr:download-update', handler);
    return () => ipcRenderer.removeListener('idmr:download-update', handler);
  },
  onDownloadRemoved: (cb: (id: string) => void) => {
    const handler = (_e: Electron.IpcRendererEvent, id: string) => cb(id);
    ipcRenderer.on('idmr:download-removed', handler);
    return () => ipcRenderer.removeListener('idmr:download-removed', handler);
  },
  onBulkRemoved: (cb: (ids: string[]) => void) => {
    const handler = (_e: Electron.IpcRendererEvent, ids: string[]) => cb(ids);
    ipcRenderer.on('idmr:downloads-bulk-removed', handler);
    return () => ipcRenderer.removeListener('idmr:downloads-bulk-removed', handler);
  },
  onQueuesUpdate: (cb: (queues: QueueConfig[]) => void) => {
    const handler = (_e: Electron.IpcRendererEvent, queues: QueueConfig[]) => cb(queues);
    ipcRenderer.on('idmr:queues', handler);
    return () => ipcRenderer.removeListener('idmr:queues', handler);
  },
};

contextBridge.exposeInMainWorld('idmr', api);
