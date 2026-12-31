import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it } from 'vitest';
import { proxy } from './proxy';

const ENV_KEYS = ['APP_ENV', 'CANONICAL_HOST', 'ADMIN_USERNAME', 'ADMIN_PASSWORD'] as const;
const ORIGINAL_ENV = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));

afterEach(() => {
  for (const key of ENV_KEYS) {
    const prev = ORIGINAL_ENV[key];
    if (prev === undefined) delete process.env[key];
    else process.env[key] = prev;
  }
});

describe('proxy', () => {
  it('allows /api/healthz without auth in staging', () => {
    process.env.APP_ENV = 'staging';
    delete process.env.ADMIN_USERNAME;
    delete process.env.ADMIN_PASSWORD;

    const req = new NextRequest('https://candidate---app-xyz.a.run.app/api/healthz', {
      headers: { host: 'candidate---app-xyz.a.run.app' },
    });
    const res = proxy(req);
    expect(res.status).toBe(200);
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
  });

  it('fails closed (403) in staging when Basic Auth credentials are missing', () => {
    process.env.APP_ENV = 'staging';
    delete process.env.ADMIN_USERNAME;
    delete process.env.ADMIN_PASSWORD;

    const req = new NextRequest('https://staging.example.com/', {
      headers: { host: 'staging.example.com' },
    });
    const res = proxy(req);
    expect(res.status).toBe(403);
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
  });

  it('challenges unauthenticated staging requests (401) and allows valid Basic Auth', () => {
    process.env.APP_ENV = 'staging';
    process.env.ADMIN_USERNAME = 'stage-user';
    process.env.ADMIN_PASSWORD = 'stage-password';

    const unauthReq = new NextRequest('https://app-staging-xyz.a.run.app/', {
      headers: { host: 'app-staging-xyz.a.run.app' },
    });
    const unauthRes = proxy(unauthReq);
    expect(unauthRes.status).toBe(401);
    expect(unauthRes.headers.get('WWW-Authenticate')).toBe('Basic realm="Staging"');
    expect(unauthRes.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');

    const token = Buffer.from('stage-user:stage-password').toString('base64');
    const authReq = new NextRequest('https://app-staging-xyz.a.run.app/', {
      headers: {
        host: 'app-staging-xyz.a.run.app',
        authorization: `Basic ${token}`,
      },
    });
    const authRes = proxy(authReq);
    expect(authRes.status).toBe(200);
    expect(authRes.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
  });

  it('redirects *.run.app to CANONICAL_HOST unless set to none or candidate host', () => {
    process.env.APP_ENV = 'production';
    process.env.CANONICAL_HOST = 'app.example.com';

    const prodReq = new NextRequest('https://app-xyz.a.run.app/hello', {
      headers: { host: 'app-xyz.a.run.app' },
    });
    const prodRes = proxy(prodReq);
    expect(prodRes.status).toBe(301);
    expect(prodRes.headers.get('location')).toBe('https://app.example.com/hello');

    const candReq = new NextRequest('https://candidate---app-xyz.a.run.app/', {
      headers: { host: 'candidate---app-xyz.a.run.app' },
    });
    expect(proxy(candReq).status).toBe(200);

    process.env.CANONICAL_HOST = 'none';
    expect(proxy(prodReq).status).toBe(200);
  });
});
