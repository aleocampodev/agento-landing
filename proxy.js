import { NextResponse } from 'next/server';

export function proxy(request) {
  const types = (request.headers.get('accept') || '').toLowerCase().split(',').map(entry => {
    const [type, ...params] = entry.trim().split(';');
    const q = params.find(param => param.trim().startsWith('q='));
    return { type, quality: q ? Number(q.split('=')[1]) : 1 };
  });
  const quality = type => Math.max(0, ...types.filter(item => item.type === type).map(item => item.quality));
  const md = quality('text/markdown');
  const response = md > 0 && md >= Math.max(quality('text/html'),quality('*/*'))
    ? NextResponse.rewrite(new URL('/markdown', request.url))
    : NextResponse.next();
  response.headers.append('Vary', 'Accept');
  return response;
}

export const config = { matcher: '/' };
