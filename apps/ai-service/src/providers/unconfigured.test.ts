import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { UnconfiguredAiProvider, createAiProvider } from './unconfigured.js';

describe('operating modes', () => {
  const saved = { gemini: process.env.GEMINI_API_KEY, gemini2: process.env.GEMINI_API_KEY_2, secondary: process.env.GEMINI_API_KEY_SECONDARY };

  beforeEach(() => {
    delete process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY_2;
    delete process.env.GEMINI_API_KEY_SECONDARY;
  });

  afterEach(() => {
    for (const [key, value] of [
      ['GEMINI_API_KEY', saved.gemini],
      ['GEMINI_API_KEY_2', saved.gemini2],
      ['GEMINI_API_KEY_SECONDARY', saved.secondary],
    ] as const) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  it('unconfigured mode without a key returns empty OCR, never demo text', async () => {
    const service = createAiProvider('unconfigured');
    const result = await service.extractText({ imagePath: '/tmp/x.jpg', mimeType: 'image/jpeg' });
    expect(result.fullText).toBe('');
    expect(result.provider).toBe('unconfigured');
  });

  it('demo mode is labelled as demo-specimen when requested explicitly', async () => {
    const service = createAiProvider('demo');
    const result = await service.extractText({ imagePath: '/tmp/x.jpg', mimeType: 'image/jpeg' });
    expect(result.provider).toBe('demo-specimen');
  });

  it('explicit gemini without a key fails with a configuration error, not demo data', async () => {
    expect(() => createAiProvider('gemini')).toThrow(/GEMINI_API_KEY/);
  });
});

describe('UnconfiguredAiProvider', () => {
  const provider = new UnconfiguredAiProvider();

  it('does not invent OCR text', async () => {
    const result = await provider.extractText({ imagePath: '/tmp/x.jpg', mimeType: 'image/jpeg' });
    expect(result.fullText).toBe('');
    expect(result.tokens).toEqual([]);
    expect(result.provider).toBe('unconfigured');
  });

  it('marks package applicability unknown instead of guessing', async () => {
    const result = await provider.classifyPackage({ imagePaths: [], metadata: {} });
    expect(result.unknownApplicability).toBe(true);
    expect(result.suggestedContext).toEqual({});
    expect(result.flags.imported).toBe('unknown');
  });

  it('does not invent image quality acceptance', async () => {
    const result = await provider.scoreImageQuality({ imagePath: '/tmp/x.jpg', mimeType: 'image/jpeg' });
    expect(result.status).toBe('retake_required');
    expect(result.score).toBe(0);
  });
});
