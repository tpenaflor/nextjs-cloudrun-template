export const dynamic = 'force-dynamic';

export default function HomePage() {
  const appEnv = process.env.APP_ENV?.trim() || 'development';
  const gitSha = process.env.GIT_SHA?.trim() || 'unknown';
  const serviceName = process.env.K_SERVICE?.trim() || 'local';

  return (
    <main style={{ maxWidth: 640, margin: '0 auto' }}>
      <h1>Next.js on Cloud Run</h1>
      <p>This app was bootstrapped from <code>tpenaflor/nextjs-cloudrun-template</code>.</p>
      <dl>
        <dt><strong>Environment</strong></dt>
        <dd>{appEnv}</dd>
        <dt><strong>Commit SHA</strong></dt>
        <dd><code>{gitSha}</code></dd>
        <dt><strong>Service</strong></dt>
        <dd><code>{serviceName}</code></dd>
      </dl>
    </main>
  );
}
