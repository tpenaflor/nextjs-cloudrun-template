import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    timingSafeEqual(bufA, bufA);
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

function hasValidBasicAuth(req: NextRequest, expectedUser: string, expectedPassword: string): boolean {
  const header = req.headers.get('authorization');
  if (!header || !header.startsWith('Basic ')) return false;

  const decoded = Buffer.from(header.slice(6).trim(), 'base64').toString('utf8');
  const colonIdx = decoded.indexOf(':');
  if (colonIdx === -1) return false;

  const providedUser = decoded.slice(0, colonIdx);
  const providedPassword = decoded.slice(colonIdx + 1);
  const userMatches = safeEqual(providedUser, expectedUser);
  const passMatches = safeEqual(providedPassword, expectedPassword);
  return userMatches && passMatches;
}

export function proxy(req: NextRequest) {
  const host = (req.headers.get('host') ?? '').toLowerCase();
  const isStagingEnv = process.env.APP_ENV === 'staging';
  const isStaging = isStagingEnv || host.startsWith('staging.');
  const canonicalHost = (process.env.CANONICAL_HOST ?? 'none').trim();
  const pathname = req.nextUrl.pathname;
  const isHealthz = pathname === '/api/healthz';
  const isCandidateHost = host.startsWith('candidate---') && host.includes('.run.app');
  const shouldNoIndex = isStaging || isCandidateHost;

  // 1. Optional canonical domain redirect for default *.run.app URLs
  if (
    !isHealthz &&
    !isCandidateHost &&
    host.includes('.run.app') &&
    canonicalHost &&
    canonicalHost.toLowerCase() !== 'none'
  ) {
    const url = req.nextUrl.clone();
    url.host = canonicalHost;
    url.port = '';
    url.protocol = 'https:';
    const res = NextResponse.redirect(url, isStaging ? 302 : 301);
    if (shouldNoIndex) {
      res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    }
    return res;
  }

  // 2. Staging-wide HTTP Basic Auth (exempts /api/healthz)
  if (isStagingEnv && !isHealthz) {
    const expectedUser = process.env.ADMIN_USERNAME;
    const expectedPassword = process.env.ADMIN_PASSWORD;

    if (!expectedUser || !expectedPassword) {
      return new NextResponse('Staging access is disabled: credentials not configured', {
        status: 403,
        headers: { 'X-Robots-Tag': 'noindex, nofollow' },
      });
    }

    if (!hasValidBasicAuth(req, expectedUser, expectedPassword)) {
      return new NextResponse('Staging auth required', {
        status: 401,
        headers: {
          'WWW-Authenticate': 'Basic realm="Staging"',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      });
    }
  }

  const res = NextResponse.next();
  if (shouldNoIndex) {
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
