import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as http from 'http';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import * as crypto from 'crypto';
import { MultiSegmentDownloader } from '../electron/engine/downloader';
import { createDefaultQueues, createDefaultSettings } from '../electron/engine/store';
import { QueueScheduler } from '../electron/engine/scheduler';
import { detectCategory, expandBatchUrls } from '../electron/engine/types';

describe('IDMR Multi-Segment Download Engine', () => {
  const payload = crypto.randomBytes(1024 * 1024); // 1 MB random binary payload
  const expectedSha256 = crypto.createHash('sha256').update(payload).digest('hex');
  let server: http.Server;
  let baseUrl = '';
  let tempDir = '';

  beforeAll(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'idmr-test-'));
    server = http.createServer((req, res) => {
      if (req.url === '/range-file.zip') {
        const range = req.headers.range;
        if (req.method === 'HEAD') {
          res.writeHead(200, {
            'Content-Length': payload.length,
            'Accept-Ranges': 'bytes',
            'Content-Disposition': 'attachment; filename="verified-archive.zip"',
          });
          res.end();
          return;
        }
        if (range) {
          const m = range.match(/bytes=(\d+)-(\d*)/);
          const start = m ? parseInt(m[1], 10) : 0;
          const end = m && m[2] ? parseInt(m[2], 10) : payload.length - 1;
          const slice = payload.subarray(start, end + 1);
          res.writeHead(206, {
            'Content-Range': `bytes ${start}-${end}/${payload.length}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': slice.length,
          });
          res.end(slice);
          return;
        }
        res.writeHead(200, { 'Content-Length': payload.length, 'Accept-Ranges': 'bytes' });
        res.end(payload);
        return;
      }

      if (req.url === '/no-range.bin') {
        if (req.method === 'HEAD') {
          res.writeHead(200, { 'Content-Length': payload.length });
          res.end();
          return;
        }
        res.writeHead(200, { 'Content-Length': payload.length });
        res.end(payload);
        return;
      }

      res.writeHead(404);
      res.end();
    });

    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  afterAll(() => {
    server.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('downloads a file across 8 parallel HTTP Range segments with verified SHA-256', async () => {
    const settings = { ...createDefaultSettings(), defaultSaveDir: tempDir, maxConnections: 8 };
    const dl = new MultiSegmentDownloader(settings);

    const completed = new Promise<void>((resolve, reject) => {
      dl.on('complete', (item) => {
        try {
          expect(item.segments.length).toBe(8);
          expect(item.resumable).toBe(true);
          expect(item.downloadedBytes).toBe(payload.length);
          expect(item.sha256).toBe(expectedSha256);
          expect(fs.existsSync(item.savePath)).toBe(true);
          resolve();
        } catch (err) {
          reject(err);
        }
      });
    });

    dl.addDownload({ url: `${baseUrl}/range-file.zip`, startNow: true });
    await completed;
  });

  it('falls back cleanly to single-stream download when server lacks Accept-Ranges', async () => {
    const settings = { ...createDefaultSettings(), defaultSaveDir: tempDir, maxConnections: 8 };
    const dl = new MultiSegmentDownloader(settings);

    const completed = new Promise<void>((resolve, reject) => {
      dl.on('complete', (item) => {
        try {
          expect(item.segments.length).toBe(1);
          expect(item.resumable).toBe(false);
          expect(item.sha256).toBe(expectedSha256);
          resolve();
        } catch (err) {
          reject(err);
        }
      });
    });

    dl.addDownload({ url: `${baseUrl}/no-range.bin`, startNow: true });
    await completed;
  });

  it('auto-categorizes file extensions identically to IDM', () => {
    expect(detectCategory('ubuntu.iso')).toBe('Compressed');
    expect(detectCategory('thesis.pdf')).toBe('Documents');
    expect(detectCategory('track.flac')).toBe('Music');
    expect(detectCategory('setup.exe')).toBe('Programs');
    expect(detectCategory('lecture.mp4')).toBe('Video');
    expect(detectCategory('unknown.xyz')).toBe('General');
  });

  it('expands batch wildcard URLs for numeric and alphabetic ranges', () => {
    const nums = expandBatchUrls({
      patternUrl: 'https://cdn.test/part_*.zip',
      mode: 'numbers',
      from: '1',
      to: '4',
      wildcardSize: 3,
    });
    expect(nums).toEqual([
      'https://cdn.test/part_001.zip',
      'https://cdn.test/part_002.zip',
      'https://cdn.test/part_003.zip',
      'https://cdn.test/part_004.zip',
    ]);

    const letters = expandBatchUrls({
      patternUrl: 'https://cdn.test/vol_*.pdf',
      mode: 'letters',
      from: 'a',
      to: 'c',
      wildcardSize: 1,
    });
    expect(letters).toEqual([
      'https://cdn.test/vol_a.pdf',
      'https://cdn.test/vol_b.pdf',
      'https://cdn.test/vol_c.pdf',
    ]);
  });

  it('runs queued downloads via QueueScheduler', async () => {
    const settings = { ...createDefaultSettings(), defaultSaveDir: tempDir, maxConnections: 4 };
    const dl = new MultiSegmentDownloader(settings);
    const scheduler = new QueueScheduler(dl, createDefaultQueues(), () => {});

    const item = dl.addDownload({
      url: `${baseUrl}/range-file.zip`,
      fileName: 'queued-item.zip',
      queueId: 'main',
      startNow: false,
    });
    expect(item.status).toBe('queued');

    const done = new Promise<void>((resolve) => {
      dl.on('complete', (finished) => {
        if (finished.id === item.id) resolve();
      });
    });

    scheduler.startQueue('main');
    await done;
    scheduler.dispose();
  });
});
