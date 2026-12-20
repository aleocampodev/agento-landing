import SocialDemo from './SocialDemo';
import Script from 'next/script';
import { Header, Footer } from '../chrome';
import { Hero, Services, WhyAgento } from '../sections';
import { structuredData } from '../site';
import SmoothScrollProvider from '../components/SmoothScrollProvider';

export const metadata = { robots: { index: false, follow: false } };
export default function Home() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    <SmoothScrollProvider />
    <Header />
    <main id="contenido-principal" tabIndex={-1}>
      <Hero />
      <Services story={<SocialDemo />} />
      <WhyAgento />
    </main>
    <Footer />
    <Script src="/landing.js" strategy="afterInteractive" />
  </>;
}
