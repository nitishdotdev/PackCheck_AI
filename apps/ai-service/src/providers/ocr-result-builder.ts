import type { OcrResult, OcrToken } from '@packcheck/shared';

/**
 * Build an OCR result from plain text that a provider returned without any
 * geometry or confidence signal (for example, Gemini text transcription).
 *
 * Nothing here is invented:
 * - `box` is null for every token and block, because no coordinates were read.
 * - `confidence` is 0, meaning "not reported". Zero falls below every review
 *   threshold, so these results route to human verification instead of
 *   passing as if the text were verified.
 */
export function buildUnlocatedOcrResult(
  text: string,
  provider: string,
  modelVersion: string | null,
): OcrResult {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const lineTokens: OcrToken[][] = lines.map((line) =>
    line
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => ({ text: word, confidence: 0, box: null })),
  );
  const tokens = lineTokens.flat();

  return {
    fullText: text,
    tokens,
    blocks: lines.map((line, index) => ({
      text: line,
      confidence: 0,
      box: null,
      tokens: lineTokens[index] ?? [],
    })),
    meanConfidence: 0,
    provider,
    modelVersion,
  };
}
