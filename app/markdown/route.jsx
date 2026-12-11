import { Hero, Services, Report, WhyAgento, Deliverables } from '../sections';

// Read the same server-rendered sections as the landing, skipping decorative and navigation elements.
function markdown(node) {
  if (Array.isArray(node)) return node.map(markdown).join('');
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (!node || ['svg','img','canvas','input','nav'].includes(node.type) || node.props['aria-hidden']) return '';
  const body = markdown(node.props.children);
  if (typeof node.type !== "string") return body;
  if (/^h[1-6]$/.test(node.type)) return '\n\n' + '#'.repeat(Number(node.type[1])) + ' ' + body + '\n\n';
  if (node.type === 'li') return '- ' + body + '\n';
  if (node.type === 'blockquote') return '\n> ' + body + '\n\n';
  return typeof node.type === 'string' ? body + '\n' : body;
}

export function GET() {
  const text = [Hero, Services, Report, WhyAgento, Deliverables].map(section => markdown(section())).join('\n');
  return new Response(text.replace(/\n{3,}/g,'\n\n').trim() + '\n', {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8', Vary: 'Accept' }
  });
}
