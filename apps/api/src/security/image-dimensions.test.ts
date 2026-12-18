import { describe, expect, it } from 'vitest';
import { readImageDimensions } from './image-dimensions.js';
import { RequestRateLimiter } from './request-rate-limit.js';

function pngHeader(width: number, height: number): Buffer {
  const buf = Buffer.alloc(24);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(buf, 0);
  buf.writeUInt32BE(13, 8);
  buf.write('IHDR', 12, 'ascii');
  buf.writeUInt32BE(width, 16);
  buf.writeUInt32BE(height, 20);
  return buf;
}

function jpegHeader(width: number, height: number): Buffer {
  // SOI, then a SOF0 segment: marker, length (17), precision, height, width.
  const buf = Buffer.alloc(20);
  buf[0] = 0xff;
  buf[1] = 0xd8;
  buf[2] = 0xff;
  buf[3] = 0xc0;
  buf.writeUInt16BE(17, 4);
  buf[6] = 8;
  buf.writeUInt16BE(height, 7);
  buf.writeUInt16BE(width, 9);
  return buf;
}

function webpContainer(fourcc: string, payload: (buf: Buffer) => void): Buffer {
  const buf = Buffer.alloc(32);
  buf.write('RIFF', 0, 'ascii');
  buf.writeUInt32LE(24, 4);
  buf.write('WEBP', 8, 'ascii');
  buf.write(fourcc, 12, 'ascii');
  buf.writeUInt32LE(18, 16);
  payload(buf);
  return buf;
}

describe('readImageDimensions', () => {
  it('reads PNG dimensions from the IHDR chunk', () => {
    expect(readImageDimensions(pngHeader(1200, 800))).toEqual({ width: 1200, height: 800 });
  });

  it('reads JPEG dimensions from the SOF segment', () => {
    expect(readImageDimensions(jpegHeader(640, 480))).toEqual({ width: 640, height: 480 });
  });

  it('reads WebP VP8X canvas dimensions', () => {
    const buf = webpContainer('VP8X', (b) => {
      b.writeUIntLE(1999, 24, 3); // width - 1
      b.writeUIntLE(999, 27, 3); // height - 1
    });
    expect(readImageDimensions(buf)).toEqual({ width: 2000, height: 1000 });
  });

  it('reads WebP lossy VP8 dimensions', () => {
    const buf = webpContainer('VP8 ', (b) => {
      b[23] = 0x9d;
      b[24] = 0x01;
      b[25] = 0x2a;
      b.writeUInt16LE(320, 26);
      b.writeUInt16LE(240, 28);
    });
    expect(readImageDimensions(buf)).toEqual({ width: 320, height: 240 });
  });

  it('reads WebP lossless VP8L dimensions', () => {
    const buf = webpContainer('VP8L', (b) => {
      b[20] = 0x2f;
      // width-1 in bits 0-13, height-1 in bits 14-27.
      const packed = (499 & 0x3fff) | ((299 & 0x3fff) << 14);
      b.writeUInt32LE(packed >>> 0, 21);
    });
    expect(readImageDimensions(buf)).toEqual({ width: 500, height: 300 });
  });

  it('returns null for truncated or unrecognised data so callers reject it', () => {
    expect(readImageDimensions(Buffer.from([0xff, 0xd8]))).toBeNull();
    expect(readImageDimensions(Buffer.from('<html>not an image</html>'))).toBeNull();
    expect(readImageDimensions(pngHeader(0, 0))).toBeNull();
  });
});

describe('RequestRateLimiter', () => {
  it('allows up to the limit, then refuses until the window resets', () => {
    let now = 0;
    const limiter = new RequestRateLimiter(3, 60_000, () => now);
    limiter.consume('user-1');
    limiter.consume('user-1');
    limiter.consume('user-1');
    expect(() => limiter.consume('user-1')).toThrow(/Too many requests/);
    now = 60_000;
    expect(() => limiter.consume('user-1')).not.toThrow();
  });

  it('keeps separate budgets per key', () => {
    const limiter = new RequestRateLimiter(1, 60_000, () => 0);
    limiter.consume('user-1');
    expect(() => limiter.consume('user-2')).not.toThrow();
    expect(() => limiter.consume('user-1')).toThrow();
  });
});
