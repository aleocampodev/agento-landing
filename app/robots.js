export default function robots() {
  const raw = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
  const base = raw ? raw.replace(/\/$/, '') : '';
  return {
    rules: [
      {
        userAgent: ['*', 'Googlebot', 'OAI-SearchBot', 'GPTBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended'],
        allow: '/',
      },
    ],
    ...(base && { sitemap: `${base}/sitemap.xml` }),
  };
}
