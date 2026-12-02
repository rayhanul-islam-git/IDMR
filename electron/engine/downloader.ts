import * as fs from 'fs';
import * as path from 'path';
import * as http from 'http';
import * as https from 'https';
import * as crypto from 'crypto';
import { EventEmitter } from 'events';
import {
  AddDownloadPayload,
  AppSettings,
  DownloadItem,
  SegmentState,
  detectCategory,
  extractFileNameFromUrl,
} from './types';

interface ActiveTask {
  item: DownloadItem;
  controllers: Set<http.ClientRequest>;
  paused: boolean;
  cancelled: boolean;
  lastTickBytes: number;
  lastTickTime: number;
  timer?: NodeJS.Timeout;
}

interface ProbeResult {
  finalUrl: string;
  totalBytes: number;
  resumable: boolean;
  fileName?: string;
}

export class MultiSegmentDownloader extends EventEmitter {
  private tasks = new Map<string, ActiveTask>();
  private downloads = new Map<string, DownloadItem>();
  private settings: AppSettings;

  constructor(settings: AppSettings, initialDownloads: DownloadItem[] = []) {
    super();
    this.settings = settings;
    for (const d of initialDownloads) {
      // Any download that was in-flight when app closed becomes paused
      if (d.status === 'downloading' || d.status === 'connecting' || d.status === 'merging') {
        d.status = 'paused';
        d.speedBps = 0;
        d.etaSeconds = null;
        d.segments = d.segments.map((s) =>
          s.status === 'complete' ? s : { ...s, status: 'paused', speedBps: 0 }
        );
      }
      this.downloads.set(d.id, d);
    }
  }

  public updateSettings(next: Partial<AppSettings>): AppSettings {
    this.settings = { ...this.settings, ...next };
    return this.settings;
  }

  public getSettings(): AppSettings {
    return this.settings;
  }

  public listDownloads(): DownloadItem[] {
    return Array.from(this.downloads.values());
  }

  public getDownload(id: string): DownloadItem | undefined {
    return this.downloads.get(id);
  }

  public addDownload(payload: AddDownloadPayload): DownloadItem {
    const id = `dl_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const fileName = payload.fileName?.trim() || extractFileNameFromUrl(payload.url);
    const category = payload.category || detectCategory(fileName, this.settings.fileTypes);
    const saveDir = payload.saveDir?.trim() || path.join(this.settings.defaultSaveDir, category);
    const savePath = path.join(saveDir, fileName);
    const now = new Date().toISOString();

    const item: DownloadItem = {
      id,
      url: payload.url.trim(),
      fileName,
      saveDir,
      savePath,
      category,
      queueId: payload.queueId ?? null,
      totalBytes: 0,
      downloadedBytes: 0,
      status: payload.startNow === false ? 'queued' : 'connecting',
      resumable: false,
      speedBps: 0,
      etaSeconds: null,
      segments: [],
      maxConnections: payload.maxConnections || this.settings.maxConnections || 8,
      speedLimitKBps: null,
      description: payload.description || '',
      addedAt: now,
      lastTryAt: now,
      completedAt: null,
      errorMessage: null,
      referer: payload.referer,
      cookies: payload.cookies,
      authUser: payload.authUser,
      authPass: payload.authPass,
    };

    this.downloads.set(id, item);
    this.emitUpdate(item);

    if (payload.startNow !== false) {
      void this.startDownload(id);
    }
    return item;
  }

  public async startDownload(id: string): Promise<void> {
    const item = this.downloads.get(id);
    if (!item || item.status === 'complete') return;
    if (this.tasks.has(id)) return;

    item.status = 'connecting';
    item.errorMessage = null;
    item.lastTryAt = new Date().toISOString();
    this.emitUpdate(item);

    const task: ActiveTask = {
      item,
      controllers: new Set(),
      paused: false,
      cancelled: false,
      lastTickBytes: item.downloadedBytes,
      lastTickTime: Date.now(),
    };
    this.tasks.set(id, task);

    try {
      fs.mkdirSync(item.saveDir, { recursive: true });

      const headers = this.buildRequestHeaders(item);
      let probe: ProbeResult;
      if (item.segments.length > 0 && item.totalBytes > 0 && item.resumable) {
        probe = {
          finalUrl: item.url,
          totalBytes: item.totalBytes,
          resumable: item.resumable,
        };
      } else {
        probe = await this.probeUrl(item.url, headers);
        item.url = probe.finalUrl;
        item.totalBytes = probe.totalBytes;
        item.resumable = probe.resumable;
        if (probe.fileName && (!item.fileName || item.fileName.startsWith('download_'))) {
          item.fileName = probe.fileName;
          item.category = detectCategory(item.fileName, this.settings.fileTypes);
          item.savePath = path.join(item.saveDir, item.fileName);
        }
      }

      if (task.paused || task.cancelled) {
        this.cleanupTask(id);
        return;
      }

      const partPath = `${item.savePath}.idmrpart`;

      // Initialize segments if fresh download
      if (item.segments.length === 0) {
        if (item.resumable && item.totalBytes > 64 * 1024) {
          const segCount = Math.min(
            Math.max(1, item.maxConnections),
            Math.max(1, Math.floor(item.totalBytes / (32 * 1024)))
          );
          const chunkSize = Math.floor(item.totalBytes / segCount);
          item.segments = [];
          for (let i = 0; i < segCount; i++) {
            const start = i * chunkSize;
            const end = i === segCount - 1 ? item.totalBytes - 1 : (i + 1) * chunkSize - 1;
            item.segments.push({
              id: i + 1,
              start,
              end,
              downloaded: 0,
              status: 'idle',
              speedBps: 0,
            });
          }
          // Pre-allocate sparse part file
          const fd = fs.openSync(partPath, 'w');
          fs.ftruncateSync(fd, item.totalBytes);
          fs.closeSync(fd);
        } else {
          // Single-stream fallback
          item.segments = [
            {
              id: 1,
              start: 0,
              end: item.totalBytes > 0 ? item.totalBytes - 1 : -1,
              downloaded: 0,
              status: 'idle',
              speedBps: 0,
            },
          ];
          fs.writeFileSync(partPath, Buffer.alloc(0));
        }
      } else if (!fs.existsSync(partPath)) {
        // Part file was removed externally; reset segments
        for (const s of item.segments) {
          s.downloaded = 0;
          s.status = 'idle';
        }
        item.downloadedBytes = 0;
        const fd = fs.openSync(partPath, 'w');
        if (item.totalBytes > 0) fs.ftruncateSync(fd, item.totalBytes);
        fs.closeSync(fd);
      }

      item.status = 'downloading';
      this.emitUpdate(item);

      // Start 500ms telemetry tick
      task.timer = setInterval(() => {
        const now = Date.now();
        const dt = Math.max(0.1, (now - task.lastTickTime) / 1000);
        const totalDownloaded = item.segments.reduce((acc, s) => acc + s.downloaded, 0);
        const delta = Math.max(0, totalDownloaded - task.lastTickBytes);
        item.downloadedBytes = totalDownloaded;
        item.speedBps = Math.round(delta / dt);
        item.etaSeconds =
          item.totalBytes > 0 && item.speedBps > 0
            ? Math.max(0, Math.ceil((item.totalBytes - item.downloadedBytes) / item.speedBps))
            : null;
        task.lastTickBytes = totalDownloaded;
        task.lastTickTime = now;
        this.emitUpdate(item);
      }, 400);

      // Run all incomplete segments in parallel
      const incomplete = item.segments.filter((s) => s.status !== 'complete');
      await Promise.all(
        incomplete.map((seg) => this.downloadSegment(task, seg, partPath, headers))
      );

      if (task.paused) {
        item.status = 'paused';
        item.speedBps = 0;
        item.etaSeconds = null;
        this.emitUpdate(item);
        return;
      }

      if (task.cancelled) {
        return;
      }

      // Finalize file
      item.status = 'merging';
      this.emitUpdate(item);

      const finalPath = this.resolveUniquePath(item.savePath);
      item.savePath = finalPath;
      item.fileName = path.basename(finalPath);
      fs.renameSync(partPath, finalPath);

      const stat = fs.statSync(finalPath);
      item.downloadedBytes = stat.size;
      if (item.totalBytes === 0) item.totalBytes = stat.size;
      item.sha256 = await this.computeSha256(finalPath);
      item.status = 'complete';
      item.speedBps = 0;
      item.etaSeconds = 0;
      item.completedAt = new Date().toISOString();
      this.emitUpdate(item);
      this.emit('complete', item);
    } catch (err) {
      if (!task.paused && !task.cancelled) {
        item.status = 'error';
        item.speedBps = 0;
        item.etaSeconds = null;
        item.errorMessage = err instanceof Error ? err.message : String(err);
        this.emitUpdate(item);
      }
    } finally {
      this.cleanupTask(id);
    }
  }

  public pauseDownload(id: string): void {
    const task = this.tasks.get(id);
    const item = this.downloads.get(id);
    if (task) {
      task.paused = true;
      for (const req of task.controllers) {
        req.destroy();
      }
      task.controllers.clear();
    }
    if (item && (item.status === 'downloading' || item.status === 'connecting')) {
      item.status = 'paused';
      item.speedBps = 0;
      item.etaSeconds = null;
      for (const seg of item.segments) {
        if (seg.status !== 'complete') {
          seg.status = 'paused';
          seg.speedBps = 0;
        }
      }
      this.emitUpdate(item);
    }
  }

  public pauseAll(): void {
    for (const id of Array.from(this.tasks.keys())) {
      this.pauseDownload(id);
    }
  }

  public setSpeedLimit(id: string, limitKBps: number | null): void {
    const item = this.downloads.get(id);
    if (!item) return;
    item.speedLimitKBps = limitKBps && limitKBps > 0 ? limitKBps : null;
    this.emitUpdate(item);
  }

  public removeDownload(id: string, deleteFile = false): void {
    const task = this.tasks.get(id);
    if (task) {
      task.cancelled = true;
      for (const req of task.controllers) req.destroy();
      task.controllers.clear();
      this.cleanupTask(id);
    }
    const item = this.downloads.get(id);
    if (item) {
      const partPath = `${item.savePath}.idmrpart`;
      try {
        if (fs.existsSync(partPath)) fs.unlinkSync(partPath);
        if (deleteFile && fs.existsSync(item.savePath)) fs.unlinkSync(item.savePath);
      } catch {
        // ignore fs cleanup error
      }
      this.downloads.delete(id);
      this.emit('removed', id);
    }
  }

  public removeCompleted(): string[] {
    const removed: string[] = [];
    for (const [id, item] of this.downloads.entries()) {
      if (item.status === 'complete') {
        this.downloads.delete(id);
        removed.push(id);
      }
    }
    if (removed.length > 0) this.emit('bulk-removed', removed);
    return removed;
  }

  private cleanupTask(id: string): void {
    const task = this.tasks.get(id);
    if (!task) return;
    if (task.timer) clearInterval(task.timer);
    this.tasks.delete(id);
  }

  private emitUpdate(item: DownloadItem): void {
    this.emit('update', {
      ...item,
      segments: item.segments.map((s) => ({ ...s })),
    });
  }

  private buildRequestHeaders(item: DownloadItem): Record<string, string> {
    const headers: Record<string, string> = {
      'User-Agent':
        item.userAgent ||
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) IDMR/1.0 (Internet Download Manager by Rayhan)',
      Accept: '*/*',
    };
    if (item.referer) headers['Referer'] = item.referer;
    if (item.cookies) headers['Cookie'] = item.cookies;
    if (item.authUser) {
      const token = Buffer.from(`${item.authUser}:${item.authPass || ''}`).toString('base64');
      headers['Authorization'] = `Basic ${token}`;
    }
    return headers;
  }

  private probeUrl(
    urlStr: string,
    headers: Record<string, string>,
    redirects = 0
  ): Promise<ProbeResult> {
    if (redirects > 10) return Promise.reject(new Error('Too many HTTP redirects'));
    return new Promise((resolve, reject) => {
      const parsed = new URL(urlStr);
      const client = parsed.protocol === 'https:' ? https : http;
      const req = client.request(
        parsed,
        { method: 'HEAD', headers, timeout: 15000 },
        (res) => {
          res.resume();
          const status = res.statusCode || 0;
          if (status >= 300 && status < 400 && res.headers.location) {
            const nextUrl = new URL(res.headers.location, urlStr).toString();
            resolve(this.probeUrl(nextUrl, headers, redirects + 1));
            return;
          }
          if (status === 405 || status === 501) {
            // Server rejects HEAD; fallback to Range GET 0-0
            resolve(this.probeWithRangeGet(urlStr, headers));
            return;
          }
          if (status >= 400) {
            reject(new Error(`HTTP ${status} while probing URL`));
            return;
          }
          const totalBytes = parseInt(String(res.headers['content-length'] || '0'), 10) || 0;
          const acceptRanges = String(res.headers['accept-ranges'] || '').toLowerCase();
          const resumable = acceptRanges.includes('bytes') && totalBytes > 0;
          const fileName = this.parseContentDisposition(res.headers['content-disposition']);
          resolve({ finalUrl: urlStr, totalBytes, resumable, fileName });
        }
      );
      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy(new Error('Connection timed out while probing URL'));
      });
      req.end();
    });
  }

  private probeWithRangeGet(urlStr: string, headers: Record<string, string>): Promise<ProbeResult> {
    return new Promise((resolve, reject) => {
      const parsed = new URL(urlStr);
      const client = parsed.protocol === 'https:' ? https : http;
      const req = client.request(
        parsed,
        { method: 'GET', headers: { ...headers, Range: 'bytes=0-0' }, timeout: 15000 },
        (res) => {
          res.destroy();
          const status = res.statusCode || 0;
          if (status === 206 && res.headers['content-range']) {
            const m = String(res.headers['content-range']).match(/\/(\d+)$/);
            const totalBytes = m ? parseInt(m[1], 10) : 0;
            resolve({
              finalUrl: urlStr,
              totalBytes,
              resumable: totalBytes > 0,
              fileName: this.parseContentDisposition(res.headers['content-disposition']),
            });
            return;
          }
          const totalBytes = parseInt(String(res.headers['content-length'] || '0'), 10) || 0;
          resolve({
            finalUrl: urlStr,
            totalBytes,
            resumable: false,
            fileName: this.parseContentDisposition(res.headers['content-disposition']),
          });
        }
      );
      req.on('error', reject);
      req.end();
    });
  }

  private downloadSegment(
    task: ActiveTask,
    seg: SegmentState,
    partPath: string,
    baseHeaders: Record<string, string>
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      if (task.paused || task.cancelled) return resolve();

      const item = task.item;
      const startByte = seg.start + seg.downloaded;
      if (seg.end >= 0 && startByte > seg.end) {
        seg.status = 'complete';
        return resolve();
      }

      seg.status = 'connecting';
      const headers: Record<string, string> = { ...baseHeaders };
      if (item.resumable && seg.end >= 0) {
        headers['Range'] = `bytes=${startByte}-${seg.end}`;
      }

      const parsed = new URL(item.url);
      const client = parsed.protocol === 'https:' ? https : http;

      const req = client.request(parsed, { method: 'GET', headers, timeout: 30000 }, (res) => {
        const status = res.statusCode || 0;
        if (status >= 400) {
          reject(new Error(`Segment ${seg.id} HTTP ${status}`));
          return;
        }

        seg.status = 'receiving';
        const writeStream = fs.createWriteStream(partPath, {
          flags: 'r+',
          start: startByte,
        });

        let segWindowBytes = 0;
        let segWindowStart = Date.now();

        res.on('data', (chunk: Buffer) => {
          if (task.paused || task.cancelled) {
            res.destroy();
            return;
          }
          writeStream.write(chunk);
          seg.downloaded += chunk.length;
          segWindowBytes += chunk.length;

          const now = Date.now();
          const elapsedMs = now - segWindowStart;
          if (elapsedMs >= 250) {
            seg.speedBps = Math.round((segWindowBytes / elapsedMs) * 1000);
            segWindowBytes = 0;
            segWindowStart = now;
          }

          // Speed Limiter (per-download or global)
          const activeLimitKBps =
            item.speedLimitKBps ??
            (this.settings.globalSpeedLimitEnabled ? this.settings.globalSpeedLimitKBps : null);
          if (activeLimitKBps && activeLimitKBps > 0) {
            const activeSegs = Math.max(
              1,
              item.segments.filter((s) => s.status === 'receiving').length
            );
            const perSegBps = (activeLimitKBps * 1024) / activeSegs;
            const delayMs = Math.round((chunk.length / perSegBps) * 1000);
            if (delayMs > 5) {
              res.pause();
              setTimeout(() => {
                if (!task.paused && !task.cancelled) res.resume();
              }, Math.min(delayMs, 500));
            }
          }
        });

        res.on('end', () => {
          writeStream.end(() => {
            if (!task.paused && !task.cancelled) {
              seg.status = 'complete';
              seg.speedBps = 0;
            }
            resolve();
          });
        });

        res.on('error', (err) => {
          writeStream.end();
          if (task.paused || task.cancelled) resolve();
          else {
            seg.status = 'error';
            reject(err);
          }
        });
      });

      task.controllers.add(req);
      req.on('close', () => task.controllers.delete(req));
      req.on('error', (err) => {
        if (task.paused || task.cancelled) resolve();
        else {
          seg.status = 'error';
          reject(err);
        }
      });
      req.end();
    });
  }

  private parseContentDisposition(header?: string): string | undefined {
    if (!header) return undefined;
    const utf8 = header.match(/filename\*=UTF-8''([^;\s]+)/i);
    if (utf8) return decodeURIComponent(utf8[1]).replace(/[<>:"/\\|?*]/g, '_');
    const plain = header.match(/filename="?([^";]+)"?/i);
    if (plain) return plain[1].trim().replace(/[<>:"/\\|?*]/g, '_');
    return undefined;
  }

  private resolveUniquePath(targetPath: string): string {
    if (!fs.existsSync(targetPath)) return targetPath;
    const dir = path.dirname(targetPath);
    const ext = path.extname(targetPath);
    const base = path.basename(targetPath, ext);
    let idx = 1;
    while (fs.existsSync(path.join(dir, `${base} (${idx})${ext}`))) {
      idx++;
    }
    return path.join(dir, `${base} (${idx})${ext}`);
  }

  private computeSha256(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const hash = crypto.createHash('sha256');
      const stream = fs.createReadStream(filePath);
      stream.on('data', (d) => hash.update(d));
      stream.on('end', () => resolve(hash.digest('hex')));
      stream.on('error', reject);
    });
  }
}
