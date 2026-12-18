import { describe, expect, it } from 'vitest';
import { isWithinEffectiveWindow } from './effective-window.js';

describe('isWithinEffectiveWindow', () => {
  const window = { effectiveFrom: '2024-01-01', effectiveTo: '2024-12-31' };

  it('rejects an inspection dated before the version takes effect', () => {
    expect(isWithinEffectiveWindow(window, '2023-12-31')).toBe(false);
  });

  it('accepts an inspection inside the window, including both boundary dates', () => {
    expect(isWithinEffectiveWindow(window, '2024-06-15')).toBe(true);
    expect(isWithinEffectiveWindow(window, '2024-01-01')).toBe(true);
    expect(isWithinEffectiveWindow(window, '2024-12-31')).toBe(true);
  });

  it('rejects an inspection after the version was superseded or ended', () => {
    expect(isWithinEffectiveWindow(window, '2025-01-01')).toBe(false);
  });

  it('treats a null effectiveTo as open-ended', () => {
    expect(isWithinEffectiveWindow({ effectiveFrom: '2024-01-01', effectiveTo: null }, '2030-05-05')).toBe(true);
  });

  it('fails closed when the inspection reference date is missing or malformed', () => {
    expect(isWithinEffectiveWindow(window, undefined)).toBe(false);
    expect(isWithinEffectiveWindow(window, '')).toBe(false);
    expect(isWithinEffectiveWindow(window, '2024-02-30')).toBe(false);
    expect(isWithinEffectiveWindow(window, '2024/06/15')).toBe(false);
  });

  it('fails closed when effectiveFrom is missing or malformed', () => {
    expect(isWithinEffectiveWindow({ effectiveFrom: '', effectiveTo: null }, '2024-06-15')).toBe(false);
    expect(isWithinEffectiveWindow({ effectiveFrom: undefined, effectiveTo: null }, '2024-06-15')).toBe(false);
    expect(isWithinEffectiveWindow({ effectiveFrom: 'not-a-date', effectiveTo: null }, '2024-06-15')).toBe(false);
  });

  it('fails closed when effectiveTo is present but malformed', () => {
    expect(isWithinEffectiveWindow({ effectiveFrom: '2024-01-01', effectiveTo: 'soon' }, '2024-06-15')).toBe(false);
  });
});
