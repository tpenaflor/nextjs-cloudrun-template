import { afterEach, describe, expect, it } from 'vitest';
import { GET } from './route';

const ORIGINAL_GIT_SHA = process.env.GIT_SHA;
const ORIGINAL_COMMIT_SHA = process.env.COMMIT_SHA;

afterEach(() => {
  if (ORIGINAL_GIT_SHA === undefined) delete process.env.GIT_SHA;
  else process.env.GIT_SHA = ORIGINAL_GIT_SHA;
  if (ORIGINAL_COMMIT_SHA === undefined) delete process.env.COMMIT_SHA;
  else process.env.COMMIT_SHA = ORIGINAL_COMMIT_SHA;
});

describe('GET /api/healthz', () => {
  it('returns status ok with GIT_SHA and no-store header', async () => {
    process.env.GIT_SHA = 'abc1234';
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(await res.json()).toEqual({ status: 'ok', sha: 'abc1234' });
  });

  it('falls back to COMMIT_SHA and then unknown', async () => {
    delete process.env.GIT_SHA;
    process.env.COMMIT_SHA = 'def5678';
    expect(await (await GET()).json()).toEqual({ status: 'ok', sha: 'def5678' });

    delete process.env.COMMIT_SHA;
    expect(await (await GET()).json()).toEqual({ status: 'ok', sha: 'unknown' });
  });
});
