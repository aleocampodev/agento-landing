import SocialDemo from './demo-b/SocialDemo';
import Script from 'next/script';
import { Header, Footer } from './chrome';
import { Hero, Services, WhyAgento, Faq } from './sections';
import { structuredData } from './site';
import SmoothScrollProvider from './components/SmoothScrollProvider';

export default function Home() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    <SmoothScrollProvider />
    <Header />
    <main id="contenido-principal" tabIndex={-1}>
      <Hero />
      <Services story={<SocialDemo />} />
      <WhyAgento />
      <Faq />
    </main>
    <Footer />
    <Script src="/landing.js" strategy="afterInteractive" />
  </>;
}
