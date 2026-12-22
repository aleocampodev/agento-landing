import './globals.css';
import localFont from 'next/font/local';
import { title, description } from './site';

const inter = localFont({
  src: '../public/fonts/agento/inter-latin-variable.woff2',
  weight: '100 900',
  style: 'normal',
  variable: '--font-agento-sans',
  display: 'swap',
});

const sourceSerif = localFont({
  src: '../public/fonts/agento/source-serif-4-latin-italic.woff2',
  weight: '400',
  style: 'italic',
  variable: '--font-agento-serif',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
});

export const metadata = {
  title, description,
  ...(process.env.SITE_URL && {
    metadataBase: new URL(process.env.SITE_URL),
    alternates: { canonical: '/' }
  })
};

export default function Layout({ children }) {
  return <html lang="es-CO" className={`${inter.variable} ${sourceSerif.variable}`}><body id="inicio">{children}</body></html>;
}
