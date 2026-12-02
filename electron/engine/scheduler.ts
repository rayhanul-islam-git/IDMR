import { MultiSegmentDownloader } from './downloader';
import { QueueConfig } from './types';

export class QueueScheduler {
  private queues = new Map<'main' | 'sync', QueueConfig>();
  private downloader: MultiSegmentDownloader;
  private timer: NodeJS.Timeout | null = null;
  private onQueuesChanged: (queues: QueueConfig[]) => void;

  constructor(
    downloader: MultiSegmentDownloader,
    initialQueues: QueueConfig[],
    onQueuesChanged: (queues: QueueConfig[]) => void
  ) {
    this.downloader = downloader;
    this.onQueuesChanged = onQueuesChanged;
    for (const q of initialQueues) {
      this.queues.set(q.id, { ...q, running: false });
    }
    this.downloader.on('complete', () => this.tickQueues());
    this.timer = setInterval(() => this.checkClockSchedules(), 15000);
  }

  public getQueues(): QueueConfig[] {
    return Array.from(this.queues.values());
  }

  public updateQueue(config: QueueConfig): QueueConfig[] {
    this.queues.set(config.id, config);
    this.onQueuesChanged(this.getQueues());
    return this.getQueues();
  }

  public startQueue(queueId: 'main' | 'sync'): QueueConfig[] {
    const q = this.queues.get(queueId);
    if (!q) return this.getQueues();
    q.running = true;
    this.onQueuesChanged(this.getQueues());
    this.tickQueues();
    return this.getQueues();
  }

  public stopQueue(queueId: 'main' | 'sync'): QueueConfig[] {
    const q = this.queues.get(queueId);
    if (!q) return this.getQueues();
    q.running = false;
    for (const d of this.downloader.listDownloads()) {
      if (d.queueId === queueId && (d.status === 'downloading' || d.status === 'connecting')) {
        this.downloader.pauseDownload(d.id);
      }
    }
    this.onQueuesChanged(this.getQueues());
    return this.getQueues();
  }

  public tickQueues(): void {
    const all = this.downloader.listDownloads();
    for (const q of this.queues.values()) {
      if (!q.running) continue;
      const active = all.filter(
        (d) => d.queueId === q.id && (d.status === 'downloading' || d.status === 'connecting')
      );
      const pending = all.filter(
        (d) => d.queueId === q.id && (d.status === 'queued' || d.status === 'paused')
      );
      const slots = Math.max(0, q.maxConcurrent - active.length);
      for (const next of pending.slice(0, slots)) {
        void this.downloader.startDownload(next.id);
      }
      if (active.length === 0 && pending.length === 0) {
        q.running = false;
        this.onQueuesChanged(this.getQueues());
      }
    }
  }

  private checkClockSchedules(): void {
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    for (const q of this.queues.values()) {
      if (q.startAtEnabled && q.startAtTime === hhmm && !q.running) {
        this.startQueue(q.id);
      }
      if (q.stopAtEnabled && q.stopAtTime === hhmm && q.running) {
        this.stopQueue(q.id);
      }
    }
  }

  public dispose(): void {
    if (this.timer) clearInterval(this.timer);
  }
}
