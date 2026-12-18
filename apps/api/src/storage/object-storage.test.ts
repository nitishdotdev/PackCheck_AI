import { mkdtemp, readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { AppError } from '../errors.js';
import { LocalObjectStorage, sanitizeFilename } from './object-storage.js';

const INSPECTION_ID = '11111111-1111-1111-1111-111111111111';

function pngFixture(width: number, height: number): Buffer {
  const buf = Buffer.alloc(24);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(buf, 0);
  buf.writeUInt32BE(13, 8);
  buf.write('IHDR', 12, 'ascii');
  buf.writeUInt32BE(width, 16);
  buf.writeUInt32BE(height, 20);
  return buf;
}

function jpegFixture(width: number, height: number): Buffer {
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

function webpFixture(width: number, height: number): Buffer {
  const buf = Buffer.alloc(32);
  buf.write('RIFF', 0, 'ascii');
  buf.writeUInt32LE(24, 4);
  buf.write('WEBP', 8, 'ascii');
  buf.write('VP8X', 12, 'ascii');
  buf.writeUInt32LE(10, 16);
  buf.writeUIntLE(width - 1, 24, 3);
  buf.writeUIntLE(height - 1, 27, 3);
  return buf;
}

async function freshStorage(): Promise<LocalObjectStorage> {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'packcheck-storage-'));
  return new LocalObjectStorage(dir);
}

describe('object storage', () => {
  it('sanitizes filenames and rejects unsupported types', async () => {
    expect(sanitizeFilename('../etc/passwd')).toBe('passwd');
    const storage = await freshStorage();
    await expect(
      storage.putImage({
        inspectionId: INSPECTION_ID,
        originalFilename: 'x.txt',
        mimeType: 'text/plain',
        bytes: Buffer.from('nope'),
      }),
    ).rejects.toBeInstanceOf(AppError);
  });

  it('writes jpeg bytes under the inspection prefix', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'packcheck-storage-'));
    const storage = new LocalObjectStorage(dir);
    const bytes = jpegFixture(640, 480);
    const stored = await storage.putImage({
      inspectionId: INSPECTION_ID,
      originalFilename: 'front.jpg',
      mimeType: 'image/jpeg',
      bytes,
    });
    expect(stored.storageKey.startsWith(`inspections/${INSPECTION_ID}/`)).toBe(true);
    const written = await readFile(path.join(dir, stored.storageKey));
    expect(written.equals(bytes)).toBe(true);
    const roundTrip = await storage.read(stored.storageKey);
    expect(roundTrip.equals(bytes)).toBe(true);
  });

  it('rejects a file whose bytes do not match its declared image type', async () => {
    const storage = await freshStorage();
    // PNG content labelled as JPEG must not be stored as JPEG.
    await expect(
      storage.putImage({
        inspectionId: INSPECTION_ID,
        originalFilename: 'spoof.jpg',
        mimeType: 'image/jpeg',
        bytes: pngFixture(64, 48),
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('rejects non-image bytes declared as an image', async () => {
    const storage = await freshStorage();
    await expect(
      storage.putImage({
        inspectionId: INSPECTION_ID,
        originalFilename: 'script.png',
        mimeType: 'image/png',
        bytes: Buffer.from('<script>alert(1)</script>'),
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('rejects a truncated JPEG signature', async () => {
    const storage = await freshStorage();
    await expect(
      storage.putImage({
        inspectionId: INSPECTION_ID,
        originalFilename: 'short.jpg',
        mimeType: 'image/jpeg',
        bytes: Buffer.from([0xff, 0xd8]),
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('accepts PNG and WebP files whose signatures and headers match', async () => {
    const storage = await freshStorage();
    const png = await storage.putImage({
      inspectionId: INSPECTION_ID,
      originalFilename: 'label.png',
      mimeType: 'image/png',
      bytes: pngFixture(800, 600),
    });
    expect(png.mimeType).toBe('image/png');
    const webp = await storage.putImage({
      inspectionId: INSPECTION_ID,
      originalFilename: 'label.webp',
      mimeType: 'image/webp',
      bytes: webpFixture(800, 600),
    });
    expect(webp.storageKey.endsWith('.webp')).toBe(true);
  });

  it('rejects an image whose side exceeds the limit, from the header alone', async () => {
    const storage = await freshStorage();
    await expect(
      storage.putImage({
        inspectionId: INSPECTION_ID,
        originalFilename: 'wide.png',
        mimeType: 'image/png',
        bytes: pngFixture(7000, 100),
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('rejects a pixel-count bomb even when each side is within limits', async () => {
    const storage = await freshStorage();
    // 6000 x 6000 = 36 MP, above the 25 MP ceiling, though each side is allowed.
    await expect(
      storage.putImage({
        inspectionId: INSPECTION_ID,
        originalFilename: 'bomb.jpg',
        mimeType: 'image/jpeg',
        bytes: jpegFixture(6000, 6000),
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('rejects an image whose header cannot be read', async () => {
    const storage = await freshStorage();
    // Signature is valid but the header is truncated, so dimensions are unknown.
    await expect(
      storage.putImage({
        inspectionId: INSPECTION_ID,
        originalFilename: 'stub.png',
        mimeType: 'image/png',
        bytes: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]),
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('saves PDF bytes under the reports prefix', async () => {
    const storage = await freshStorage();
    const stored = await storage.savePdf(Buffer.from('%PDF-1.4 test'));
    expect(stored.storageKey.startsWith('reports/')).toBe(true);
    const written = await storage.read(stored.storageKey);
    expect(written.toString()).toContain('%PDF-1.4');
  });
});
