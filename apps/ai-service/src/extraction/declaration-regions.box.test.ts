import type { OcrResult } from '@packcheck/shared';
import { describe, expect, it } from 'vitest';
import { detectDeclarationRegions } from './declaration-regions.js';

describe('declaration regions without geometry', () => {
  it('does not place a detected declaration at a made-up location', () => {
    const ocr: OcrResult = {
      fullText: 'Manufactured by Acme Foods\nNet Qty 500 g',
      tokens: [
        { text: 'Manufactured', confidence: 0, box: null },
        { text: 'by', confidence: 0, box: null },
      ],
      blocks: [],
      meanConfidence: 0,
      provider: 'gemini-vision',
      modelVersion: 'v1',
    };
    const regions = detectDeclarationRegions(ocr);
    expect(regions.length).toBeGreaterThan(0);
    for (const region of regions) {
      expect(region.box).toBeNull();
    }
  });

  it('uses real token geometry when the provider reports it', () => {
    const ocr: OcrResult = {
      fullText: 'Net Qty 500 g',
      tokens: [
        { text: 'Net', confidence: 0.9, box: { x: 10, y: 20, width: 30, height: 10 } },
        { text: 'Qty', confidence: 0.9, box: { x: 45, y: 20, width: 30, height: 10 } },
      ],
      blocks: [],
      meanConfidence: 0.9,
      provider: 'tesseract',
      modelVersion: null,
    };
    const [region] = detectDeclarationRegions(ocr);
    expect(region?.box).toEqual({ x: 10, y: 20, width: 65, height: 10, imageId: undefined });
  });
});
