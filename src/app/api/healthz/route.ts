import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' } as const;

function resolveSha(): string {
  const gitSha = process.env.GIT_SHA?.trim();
  if (gitSha) return gitSha;

  const commitSha = process.env.COMMIT_SHA?.trim();
  if (commitSha) return commitSha;

  return 'unknown';
}

export async function GET() {
  return NextResponse.json(
    { status: 'ok', sha: resolveSha() },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
