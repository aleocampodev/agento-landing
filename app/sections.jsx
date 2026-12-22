import PageWave from './components/PageWave';
import ServiceMotion from './components/ServiceMotion';
import { OrbBridge, OrbLanding } from './components/OrbBridge';
import AgentoWaveHero from './components/AgentoWaveHero';
import ScrollJourney from './components/ScrollJourney';
import WhyAgentoShowcase from './components/WhyAgentoShowcase';
import { faqItems, facts } from './site';

export function Hero() {
  return <>
    <OrbBridge />
    <section className="intro-stage" aria-labelledby="titular">
      <div className="intro">
        <AgentoWaveHero />
        <div className="shell intro-inner">
          <div className="intro-copy">
            <h1 id="titular">
              {"Tu marca y tu presencia digital "}
              <em>
                {"en un mismo lugar."}
              </em>
            </h1>
            <p>
              {"¿Estás lanzando tu negocio o ya vendes sin despegar? Ordenamos tu oferta y acompañamos cada consulta hasta la cotización, la reserva o el pedido."}
            </p>
            <div className="actions">
              <a className="pill" href="#contacto" data-contact="" data-magnetic="">
                {"Cuéntanos tu proyecto"}
                <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none">
                  <path d="M4 16 16 4M5 4h11v11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <a className="example-link" href="#como-funciona">
                {"Ver un ejemplo"}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  </>;
}

const CLAY_SERVICES = [
  {
    id: 'visibilidad',
    badge: 'Lanzamiento o despegue',
    titleStart: 'Tu negocio en línea ',
    titleAccent: 'listo para convertir en días',
    copy: 'Creamos u ordenamos tu página para que te encuentren en Google e IA y coticen fácil.',
    img: '/assets/img/service-visibilidad.webp',
    alt: 'Negocio en línea listo para convertir en días',
    bg: '#ecfafc',
    accent: '#007782',
    pillBg: '#007782',
    pillGlow: 'rgba(0, 196, 212, 0.28)',
  },
  {
    id: 'pauta',
    badge: 'Cotizadores en 48h',
    titleStart: 'Herramientas interactivas que ',
    titleAccent: 'cotizan en 30 segundos',
    copy: 'Tu cliente elige lo que busca, ve el precio real y llega listo al chat.',
    img: '/assets/img/service-pauta.webp',
    alt: 'Cotizadores y calculadoras interactivas en 30 segundos',
    bg: '#eef4ff',
    accent: '#0646c2',
    pillBg: '#0646c2',
    pillGlow: 'rgba(0, 107, 238, 0.25)',
  },
  {
    id: 'whatsapp',
    badge: 'Catálogo cerrado 24/7',
    titleStart: 'Atiende audios, fotos y citas ',
    titleAccent: 'con tus precios exactos',
    copy: 'Responde 24/7 con tu catálogo aprobado, entiende audios y fotos, y agenda citas al instante.',
    img: '/assets/img/service-wifi.webp',
    alt: 'Atención 24/7 con catálogo cerrado, audios, fotos y agenda de citas',
    bg: '#f5eeff',
    accent: '#7c2ae8',
    pillBg: '#7c2ae8',
    pillGlow: 'rgba(135, 50, 255, 0.25)',
  },
  {
    id: 'metricas',
    badge: 'Lectura semanal',
    titleStart: 'Descubre qué frena tus ventas ',
    titleAccent: 'y recupera consultas en pausa',
    copy: 'Cada semana ves las dudas que detuvieron compras y el ajuste exacto para cerrarlas.',
    img: '/assets/img/service-stairs.webp',
    alt: 'Resumen semanal de objeciones reales y ajustes de oferta',
    bg: '#ecfdf5',
    accent: '#047857',
    pillBg: '#047857',
    pillGlow: 'rgba(16, 185, 129, 0.25)',
  },
];

export function Services({ story } = {}) {
  return <>
    <PageWave />
    <section className="ag-clay-section" id="servicios" aria-labelledby="clay-title">
      <header className="shell ag-clay-head">
        <div className="ag-eyebrow">{"Servicios"}</div>
        <h2 id="clay-title">
          {"Lo que una agencia tarda meses y un software te deja armar solo."}
        </h2>
        <p className="ag-clay-sub">
          {"Cada consulta sin respuesta y cada precio confuso es un cliente menos."}
        </p>
      </header>

      <div className="shell ag-clay-stack">
        {CLAY_SERVICES.map((item, idx) => (
          <article
            key={item.id}
            className="ag-clay-card"
            style={{
              '--i': idx,
              '--clay-bg': item.bg,
              '--clay-accent': item.accent,
              '--clay-pill': item.pillBg,
              '--clay-glow': item.pillGlow,
            }}
          >
            <div className="ag-clay-copy">
              <span className="ag-clay-pill">{item.badge}</span>
              <h3>
                {item.titleStart}
                <span>{item.titleAccent}</span>
              </h3>
              <p>{item.copy}</p>
            </div>
            <div className="ag-clay-media">
              <img src={item.img} alt={item.alt} width={480} height={360} loading="lazy" decoding="async" className="ag-clay-photo" />
              {idx === 0 && <OrbLanding />}
              <ServiceMotion id={item.id} img={item.img} />
            </div>
          </article>
        ))}
      </div>
    </section>

    {story ?? <section className="ag-services-section" id="como-funciona" aria-labelledby="serv-title">
      <header className="shell ag-services-head">
        <div className="ag-eyebrow">{"Cómo trabajamos"}</div>
        <h2 id="serv-title">
          {"De la idea al pedido pagado."}
        </h2>
        <p>
          {"Si arrancas desde cero o ya vendes por redes: tu oferta clara, tus canales conectados y cada pregunta respondida a tiempo."}
        </p>
      </header>
      <ScrollJourney />
    </section>}
  </>;
}

export function WhyAgento() {
  return <>
    <section className="ag-why-section" aria-labelledby="why-title">
      <span id="por-que-agento" aria-hidden="true" />
      <WhyAgentoShowcase />
    </section>
  </>;
}

export function Report() {
  return <>
    <section aria-labelledby="report-md-title">
      <h2 id="report-md-title">{"Por qué Agento"}</h2>
      <p>
        {"Agento entrega un sistema comercial listo para operar en días: página diseñada para cotizar y aparecer en Google e IA, herramientas interactivas en 48h, atención 24/7 con catálogo cerrado y agenda de citas bajo Ley 1581 y Ley 2300, más un resumen semanal de objeciones reales."}
      </p>
    </section>
  </>;
}

export function Faq() {
  return <>
    <section className="ag-faq-section" id="preguntas-frecuentes" aria-labelledby="faq-title">
      <header className="shell ag-services-head">
        <div className="ag-eyebrow">{"Preguntas frecuentes"}</div>
        <h2 id="faq-title">
          {"Lo que necesitas saber antes de cotizar."}
        </h2>
        <p>
          {"Respuestas directas sobre alcance, plazos, atención 24/7 y tratamiento de datos en Colombia."}
        </p>
      </header>
      <div className="shell ag-faq-layout">
        <dl className="ag-facts">
          {facts.map(item => (
            <div key={item.value}>
              <dt>{item.value}</dt>
              <dd>{item.label}</dd>
            </div>
          ))}
        </dl>
        <div className="ag-faq-list">
          {faqItems.map(item => (
            <details key={item.question} className="ag-faq-item">
              <summary>
                <h3>{item.question}</h3>
              </summary>
              <p>{item.answer}</p>
              {item.sources && (
                <p>
                  {"Texto oficial: "}
                  {item.sources.map((source, idx) => (
                    <span key={source.href}>
                      {idx > 0 && " · "}
                      <a href={source.href}>{source.label}</a>
                    </span>
                  ))}
                </p>
              )}
            </details>
          ))}
        </div>
      </div>
    </section>
  </>;
}
