#!/usr/bin/env node
/**
 * IDMR Native Messaging Host (mirrors IDMMsgHost.exe protocol from REA analysis)
 * Reads length-prefixed JSON messages from stdin (Chrome/Edge Native Messaging)
 * and forwards download requests to the running IDMR desktop bridge on 127.0.0.1:17890.
 */
const http = require('http');

function sendMessage(msg) {
  const buf = Buffer.from(JSON.stringify(msg), 'utf8');
  const len = Buffer.alloc(4);
  len.writeUInt32LE(buf.length, 0);
  process.stdout.write(Buffer.concat([len, buf]));
}

function forwardToIdmr(payload) {
  return new Promise((resolve) => {
    const data = Buffer.from(JSON.stringify(payload), 'utf8');
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: 17890,
        path: '/add',
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': data.length },
        timeout: 3000,
      },
      (res) => {
        let body = '';
        res.on('data', (c) => (body += c));
        res.on('end', () => {
          try {
            resolve({ ok: res.statusCode === 200, response: JSON.parse(body) });
          } catch {
            resolve({ ok: false, error: 'Invalid response from IDMR' });
          }
        });
      }
    );
    req.on('error', (err) => resolve({ ok: false, error: err.message }));
    req.write(data);
    req.end();
  });
}

let buffer = Buffer.alloc(0);
process.stdin.on('data', async (chunk) => {
  buffer = Buffer.concat([buffer, chunk]);
  while (buffer.length >= 4) {
    const msgLen = buffer.readUInt32LE(0);
    if (buffer.length < 4 + msgLen) break;
    const raw = buffer.slice(4, 4 + msgLen).toString('utf8');
    buffer = buffer.slice(4 + msgLen);
    try {
      const msg = JSON.parse(raw);
      if (msg.type === 'ping') {
        sendMessage({ ok: true, app: 'IDMR', host: 'com.rayhan.idmr' });
      } else if (msg.url) {
        const res = await forwardToIdmr(msg);
        sendMessage(res);
      } else {
        sendMessage({ ok: false, error: 'Unsupported message' });
      }
    } catch (err) {
      sendMessage({ ok: false, error: String(err) });
    }
  }
});
