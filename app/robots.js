export default function robots() {
  const base = process.env.SITE_URL ? process.env.SITE_URL.replace(/\/$/, '') : '';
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
