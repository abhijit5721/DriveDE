import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import handler from '../../api/hotspots';

function mockRes() {
  const res: any = { statusCode: 0, body: null };
  res.status = (c: number) => { res.statusCode = c; return res; };
  res.json = (b: unknown) => { res.body = b; return res; };
  return res;
}
const get = (query: Record<string, string> = {}) => ({ method: 'GET', query });

describe('api/hotspots', () => {
  const env = { ...process.env };
  beforeEach(() => {
    delete process.env.SUPABASE_URL;
    process.env.VITE_SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key';
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => { process.env = { ...env }; vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it('rejects non-GET', async () => {
    const r = mockRes(); await handler({ method: 'POST', query: {} }, r);
    expect(r.statusCode).toBe(405);
  });

  it('returns an empty list when Supabase is not configured', async () => {
    delete process.env.VITE_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    const r = mockRes(); await handler(get(), r);
    expect(r.statusCode).toBe(200);
    expect(r.body).toEqual({ hotspots: [], count: 0 });
  });

  it('returns an empty list on a Supabase error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    const r = mockRes(); await handler(get(), r);
    expect(r.statusCode).toBe(200);
    expect(r.body).toEqual({ hotspots: [], count: 0 });
  });

  it('returns an empty list when the request throws', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network')));
    const r = mockRes(); await handler(get(), r);
    expect(r.body).toEqual({ hotspots: [], count: 0 });
  });

  it('returns an empty list, not invented rows, for an empty result', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [] }));
    const r = mockRes(); await handler(get(), r);
    expect(r.body).toEqual({ hotspots: [], count: 0 });
  });

  it('passes real rows through', async () => {
    const rows = [{ id: 'x', lat: 53.55, lng: 9.99 }];
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => rows }));
    const r = mockRes(); await handler(get(), r);
    expect(r.body).toEqual({ hotspots: rows, count: 1 });
  });

  it('converts the radius from km to degrees in the bounding box', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [] });
    vi.stubGlobal('fetch', fetchMock);
    // 50 km at lat 60: 50/111 degrees of latitude, twice that in longitude (cos 60 = 0.5)
    const r = mockRes(); await handler(get({ lat: '60', lng: '10', radius: '50' }), r);
    const url = new URL(fetchMock.mock.calls[0][0] as string);
    const num = (k: string, op: string) => Number(url.searchParams.getAll(k).find(v => v.startsWith(`${op}.`))!.slice(op.length + 1));
    const dLat = 50 / 111;
    expect(num('lat', 'lte')).toBeCloseTo(60 + dLat, 5);
    expect(num('lng', 'lte')).toBeCloseTo(10 + dLat * 2, 3);
  });
});
