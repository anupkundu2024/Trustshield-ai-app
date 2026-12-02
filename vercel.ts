const backend = process.env.TRUSTSHIELD_BACKEND_ORIGIN;

if (!backend) {
  throw new Error(
    'Set TRUSTSHIELD_BACKEND_ORIGIN to the HTTPS origin of the TrustShield API.',
  );
}

const upstream = new URL(backend);
if (upstream.protocol !== 'https:' || upstream.origin !== backend) {
  throw new Error(
    'TRUSTSHIELD_BACKEND_ORIGIN must be an HTTPS origin without a trailing slash or path.',
  );
}

export const config = {
  framework: 'vite',
  installCommand: 'npm ci',
  buildCommand: 'npm run build --workspace client',
  outputDirectory: 'client/dist',
  headers: [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'no-referrer' },
      ],
    },
    ...['/app/:path*', '/login', '/signup'].map((source) => ({
      source,
      headers: [
        { key: 'X-Robots-Tag', value: 'noindex' },
        { key: 'Cache-Control', value: 'no-store' },
      ],
    })),
  ],
  rewrites: [
    { source: '/api/:path*', destination: backend + '/api/:path*' },
    { source: '/privacy', destination: '/privacy/index.html' },
    {
      source: '/screenshot-scanner',
      destination: '/screenshot-scanner/index.html',
    },
    ...['/app/:path*', '/login', '/signup'].map((source) => ({
      source,
      destination: '/index.html',
    })),
  ],
};
