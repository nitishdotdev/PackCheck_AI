import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { ALLOWED_IMAGE_MIME_TYPES } from '@packcheck/shared';
import { badRequest, notFound } from '../errors.js';
import { readImageDimensions } from '../security/image-dimensions.js';

// Limits are checked from the header before any pixel decoding happens.
export const IMAGE_LIMITS = { maxSide: 6000, maxPixels: 25_000_000 } as const;

const MIME_EXTENSION: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export type StoredObject = {
  storageKey: string;
  byteSize: number;
  mimeType: string;
  originalFilename: string;
};

export type StoredPdf = {
  storageKey: string;
  byteSize: number;
};

export interface ObjectStorage {
  putImage(input: {
    inspectionId: string;
    originalFilename: string;
    mimeType: string;
    bytes: Buffer;
  }): Promise<StoredObject>;
  resolvePath?(storageKey: string): string;
  read?(storageKey: string): Promise<Buffer>;
  savePdf?(bytes: Buffer): Promise<StoredPdf>;
}

export function sanitizeFilename(originalFilename: string): string {
  const base = path.basename(originalFilename).replace(/[^a-zA-Z0-9._-]/g, '_');
  return base.length > 0 ? base.slice(0, 255) : 'upload.bin';
}

export function assertSafeImageUpload(mimeType: string, byteSize: number): void {
  if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mimeType)) {
    throw badRequest('Unsupported image type', { mimeType });
  }
  if (byteSize <= 0 || byteSize > MAX_IMAGE_BYTES) {
    throw badRequest('Image exceeds size limit', { maxBytes: MAX_IMAGE_BYTES });
  }
}

/**
 * Identify an image by its file signature. The client-supplied Content-Type is
 * never trusted on its own: the stored bytes must match the declared type.
 */
export function sniffImageMime(bytes: Buffer): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    bytes.length >= 8 &&
    bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return 'image/png';
  }
  if (
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString('ascii') === 'RIFF' &&
    bytes.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

export class LocalObjectStorage implements ObjectStorage {
  constructor(private readonly rootDir: string) {}

  async putImage(input: {
    inspectionId: string;
    originalFilename: string;
    mimeType: string;
    bytes: Buffer;
  }): Promise<StoredObject> {
    assertSafeImageUpload(input.mimeType, input.bytes.length);
    const detected = sniffImageMime(input.bytes);
    if (detected === null || detected !== input.mimeType) {
      throw badRequest('Image content does not match its declared type', {
        declared: input.mimeType,
        detected,
      });
    }
    const dimensions = readImageDimensions(input.bytes);
    if (dimensions === null) {
      throw badRequest('Image header could not be read; the file may be corrupt');
    }
    if (
      dimensions.width > IMAGE_LIMITS.maxSide ||
      dimensions.height > IMAGE_LIMITS.maxSide ||
      dimensions.width * dimensions.height > IMAGE_LIMITS.maxPixels
    ) {
      throw badRequest('Image dimensions exceed the allowed limit', {
        width: dimensions.width,
        height: dimensions.height,
        maxSide: IMAGE_LIMITS.maxSide,
        maxPixels: IMAGE_LIMITS.maxPixels,
      });
    }
    const originalFilename = sanitizeFilename(input.originalFilename);
    const ext = MIME_EXTENSION[detected] ?? 'bin';
    const storageKey = path.posix.join('inspections', input.inspectionId, `${randomUUID()}.${ext}`);
    const absolute = path.resolve(this.rootDir, storageKey);
    const root = path.resolve(this.rootDir);
    if (!absolute.startsWith(root + path.sep) && absolute !== root) {
      throw badRequest('Invalid storage path');
    }
    await mkdir(path.dirname(absolute), { recursive: true });
    await writeFile(absolute, input.bytes);
    return {
      storageKey,
      byteSize: input.bytes.length,
      mimeType: input.mimeType,
      originalFilename,
    };
  }

  resolvePath(storageKey: string): string {
    if (storageKey.includes('..') || path.isAbsolute(storageKey)) {
      throw badRequest('Invalid storage key');
    }
    const absolute = path.resolve(this.rootDir, storageKey);
    const root = path.resolve(this.rootDir);
    if (!absolute.startsWith(root + path.sep) && absolute !== root) {
      throw badRequest('Invalid storage path');
    }
    return absolute;
  }

  async read(storageKey: string): Promise<Buffer> {
    try {
      return await readFile(this.resolvePath(storageKey));
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') {
        throw notFound('Stored object not found');
      }
      throw error;
    }
  }

  async savePdf(bytes: Buffer): Promise<StoredPdf> {
    const storageKey = path.posix.join('reports', `${randomUUID()}.pdf`);
    const absolute = this.resolvePath(storageKey);
    await mkdir(path.dirname(absolute), { recursive: true });
    await writeFile(absolute, bytes);
    return { storageKey, byteSize: bytes.length };
  }
}
