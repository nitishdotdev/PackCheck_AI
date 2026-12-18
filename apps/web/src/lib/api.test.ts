import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiRunExtraction } from './api';

describe('request helper body-less POST', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', { getItem: () => 'test-token' });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('does not declare a JSON content type when there is no body', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    await apiRunExtraction('11111111-2222-4333-8444-555555555555');

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const headers = new Headers(init.headers);
    expect(headers.has('Content-Type')).toBe(false);
    expect(init.body).toBeUndefined();
    expect(headers.get('Authorization')).toBe('Bearer test-token');
  });
});
