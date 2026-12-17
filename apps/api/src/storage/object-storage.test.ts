import { mkdtemp, readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { AppError } from '../errors.js';
import { LocalObjectStorage, sanitizeFilename } from './object-storage.js';

describe('object storage', () => {
  it('sanitizes filenames and rejects unsupported types', async () => {
    expect(sanitizeFilename('../etc/passwd')).toBe('passwd');
    const dir = await mkdtemp(path.join(os.tmpdir(), 'packcheck-storage-'));
    const storage = new LocalObjectStorage(dir);
    await expect(
      storage.putImage({
        inspectionId: '11111111-1111-1111-1111-111111111111',
        originalFilename: 'x.txt',
        mimeType: 'text/plain',
        bytes: Buffer.from('nope'),
      }),
    ).rejects.toBeInstanceOf(AppError);
  });

  it('writes jpeg bytes under the inspection prefix', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'packcheck-storage-'));
    const storage = new LocalObjectStorage(dir);
    const stored = await storage.putImage({
      inspectionId: '11111111-1111-1111-1111-111111111111',
      originalFilename: 'front.jpg',
      mimeType: 'image/jpeg',
      bytes: Buffer.from([0xff, 0xd8, 0xff]),
    });
    expect(stored.storageKey.startsWith('inspections/11111111-1111-1111-1111-111111111111/')).toBe(
      true,
    );
    const written = await readFile(path.join(dir, stored.storageKey));
    expect(written.length).toBe(3);
    const roundTrip = await storage.read(stored.storageKey);
    expect(roundTrip.equals(written)).toBe(true);
  });

  it('rejects a file whose bytes do not match its declared image type', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'packcheck-storage-'));
    const storage = new LocalObjectStorage(dir);
    const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
    // PNG content labelled as JPEG must not be stored as JPEG.
    await expect(
      storage.putImage({
        inspectionId: '11111111-1111-1111-1111-111111111111',
        originalFilename: 'spoof.jpg',
        mimeType: 'image/jpeg',
        bytes: pngBytes,
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('rejects non-image bytes declared as an image', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'packcheck-storage-'));
    const storage = new LocalObjectStorage(dir);
    await expect(
      storage.putImage({
        inspectionId: '11111111-1111-1111-1111-111111111111',
        originalFilename: 'script.png',
        mimeType: 'image/png',
        bytes: Buffer.from('<script>alert(1)</script>'),
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('rejects a truncated JPEG signature', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'packcheck-storage-'));
    const storage = new LocalObjectStorage(dir);
    await expect(
      storage.putImage({
        inspectionId: '11111111-1111-1111-1111-111111111111',
        originalFilename: 'short.jpg',
        mimeType: 'image/jpeg',
        bytes: Buffer.from([0xff, 0xd8]),
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('accepts PNG and WebP files whose signatures match', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'packcheck-storage-'));
    const storage = new LocalObjectStorage(dir);
    const png = await storage.putImage({
      inspectionId: '11111111-1111-1111-1111-111111111111',
      originalFilename: 'label.png',
      mimeType: 'image/png',
      bytes: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]),
    });
    expect(png.mimeType).toBe('image/png');
    const webpBytes = Buffer.alloc(12);
    webpBytes.write('RIFF', 0, 'ascii');
    webpBytes.write('WEBP', 8, 'ascii');
    const webp = await storage.putImage({
      inspectionId: '11111111-1111-1111-1111-111111111111',
      originalFilename: 'label.webp',
      mimeType: 'image/webp',
      bytes: webpBytes,
    });
    expect(webp.storageKey.endsWith('.webp')).toBe(true);
  });

  it('saves PDF bytes under the reports prefix', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'packcheck-storage-'));
    const storage = new LocalObjectStorage(dir);
    const stored = await storage.savePdf(Buffer.from('%PDF-1.4 test'));
    expect(stored.storageKey.startsWith('reports/')).toBe(true);
    const written = await storage.read(stored.storageKey);
    expect(written.toString()).toContain('%PDF-1.4');
  });
});
