import Script from 'next/script';
import { Header, Footer } from './chrome';
import { Hero, Services, WhyAgento, Deliverables } from './sections';
import { structuredData } from './site';
import AgentoLoader from './components/AgentoLoader';
import SmoothScrollProvider from './components/SmoothScrollProvider';

export default function Home() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    <AgentoLoader />
    <SmoothScrollProvider />
    <Header />
    <main id="contenido-principal" tabIndex={-1}>
      <Hero />
      <Services />
      <WhyAgento />
      <Deliverables />
    </main>
    <Footer />
    <Script src="/landing.js" strategy="afterInteractive" />
  </>;
}
