/* Bounded HTTP upload streaming with idle timeout and abort handling. */
import crypto from 'node:crypto';
import fs from 'node:fs';
import { HEAD_BYTES, MediaError } from './media-config.js';

export function contentLength(req) {
  const raw = req.headers?.['content-length'];
  if (raw == null || raw === '') return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n >= 0 ? n : null;
}
// Reads and discards what is left of a refused upload, so the answer reaches the client instead
// of a connection reset (closing a socket with unread bytes makes the kernel send RST, and a
// client that sees it before parsing the answer reports a dropped connection — see readBody in
// server.js). A client that keeps sending past `limit` is not a mistaken one and is cut off.
export function drain(req, limit) {
  if (req.readableEnded || req.destroyed) return;
  let seen = 0;
  req.on('data', d => { seen += d.length; if (seen > limit) req.destroy(); });
  req.on('error', () => {});
  req.resume();
}

/**
 * Streams `req` into a new file at `file`, hashing and counting on the way. Resolves with
 * { size, sha, head } once every byte is on disk and the file is closed. Rejects with a
 * MediaError past `max` bytes (413) or after `idleMs` without a byte (408), with the socket's
 * own error (marked clientGone) when the client hangs up, and with the disk's error otherwise.
 * On every rejection the write stream has closed before the promise settles, so the caller can
 * unlink the file without racing a late open().
 */
export function streamToFile(req, file, { max, maxMB, idleMs }) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const head = [];
    let headLen = 0, size = 0, ended = false, settled = false, timer = null;
    const out = fs.createWriteStream(file, { flags: 'wx', mode: 0o600, highWaterMark: 256 * 1024 });
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => settle(new MediaError(408, 'timeout', {}, { Connection: 'close' })), idleMs);
    };
    const detach = () => {
      clearTimeout(timer);
      req.off('data', onData); req.off('end', onEnd); req.off('error', onReqError); req.off('close', onClose);
      out.off('drain', onDrain);
      // A socket that errors again after this must not become an unhandled 'error' event.
      req.on('error', () => {});
    };
    function settle(err, val) {
      if (settled) return;
      settled = true;
      detach();
      if (!err) return resolve(val);
      if (err.code === 'ENOSPC') err = new MediaError(507, 'storage-full');
      if (out.closed) return reject(err);
      out.once('close', () => reject(err));
      out.destroy();
    }
    function onData(chunk) {
      arm();
      size += chunk.length;
      if (size > max) return settle(new MediaError(413, 'media-too-large', { maxMB }));
      hash.update(chunk);
      if (headLen < HEAD_BYTES) {
        // Copied, so the head does not keep a whole 64 KB socket chunk alive.
        const part = Buffer.from(chunk.subarray(0, HEAD_BYTES - headLen));
        head.push(part);
        headLen += part.length;
      }
      if (!out.write(chunk)) req.pause();
    }
    function onDrain() { if (!settled && !ended) { arm(); req.resume(); } }
    function onEnd() {
      ended = true;
      clearTimeout(timer);
      out.end();
      out.once('close', () => {
        if (settled) return;
        settled = true;
        detach();
        resolve({ size, sha: hash.digest('hex'), head: Buffer.concat(head) });
      });
    }
    function onReqError(e) { settle(Object.assign(e || new Error('aborted'), { clientGone: true })); }
    // 'close' before 'end' is a client that went away without an error event (an aborted
    // request on some Node versions); after 'end' it is the ordinary end of the request.
    function onClose() { if (!ended) settle(Object.assign(new Error('client went away mid-upload'), { clientGone: true })); }
    out.on('error', e => settle(e));
    out.on('drain', onDrain);
    req.on('data', onData);
    req.on('end', onEnd);
    req.on('error', onReqError);
    req.on('close', onClose);
    arm();
    req.resume();
  });
}
