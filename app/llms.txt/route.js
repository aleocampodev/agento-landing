import { description } from '../site';

export function GET(request) {
  const home = new URL('/', process.env.SITE_URL || request.url).href;
  return new Response('# Agento\n\n> ' + description + '\n\n- [Servicios y recorrido comercial](' + home + '): disponible en Markdown con Accept: text/markdown.\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
