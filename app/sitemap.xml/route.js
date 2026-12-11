export function GET(request) {
  const url = new URL('/', process.env.SITE_URL || request.url);
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+url.href+'</loc></url></urlset>', { headers: { 'Content-Type': 'application/xml' } });
}
