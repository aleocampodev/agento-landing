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

const siteUrl = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');

export const metadata = {
  title,
  description,
  keywords: [
    'agencia digital con IA Colombia',
    'agencia digital con inteligencia artificial',
    'agencia que me ayude a vender',
    'agencia para vender por internet Colombia',
    'cotizadores interactivos web',
    'atención comercial 24/7 WhatsApp Colombia',
    'lanzamiento digital negocios Colombia',
  ],
  openGraph: {
    title,
    description,
    type: 'website',
    locale: 'es_CO',
    siteName: 'Agento',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
  ...(siteUrl && {
    metadataBase: new URL(siteUrl),
    alternates: { canonical: '/' }
  })
};

export default function Layout({ children }) {
  return <html lang="es-CO" className={`${inter.variable} ${sourceSerif.variable}`}><body id="inicio">{children}</body></html>;
}
