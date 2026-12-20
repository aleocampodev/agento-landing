import PageWave from './components/PageWave';
import ServiceMotion from './components/ServiceMotion';
import { OrbBridge, OrbLanding } from './components/OrbBridge';
import AgentoWaveHero from './components/AgentoWaveHero';
import ScrollJourney from './components/ScrollJourney';
import WhyAgentoShowcase from './components/WhyAgentoShowcase';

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
              {"¿Estás lanzando un negocio? Ponemos tu oferta en el mercado y acompañamos cada consulta hasta la cotización, la reserva o el cobro."}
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
    badge: 'De cero a operar en días',
    titleStart: 'Tu negocio en línea ',
    titleAccent: 'listo desde el primer día',
    copy: 'Pensado para negocios que nacen desde cero. Creamos tu identidad base y una página diseñada para recibir consultas y cotizar en días, con tu dominio y tus cuentas 100% a tu nombre.',
    img: '/assets/img/service-visibilidad.jpg',
    alt: 'Negocio en línea listo desde el primer día',
    bg: '#ecfafc',
    accent: '#00838f',
    pillBg: '#00838f',
    pillGlow: 'rgba(0, 196, 212, 0.28)',
  },
  {
    id: 'pauta',
    badge: 'Cotizadores en 48h',
    titleStart: 'Herramientas interactivas que ',
    titleAccent: 'cotizan en 30 segundos',
    copy: 'Creamos cotizadores, calculadoras o diagnósticos a la medida de tu negocio. Tu cliente elige lo que necesita, ve opciones reales al instante y llega a tu chat listo para decidir.',
    img: '/assets/img/service-pauta.jpg',
    alt: 'Cotizadores y calculadoras interactivas en 30 segundos',
    bg: '#eef4ff',
    accent: '#006bee',
    pillBg: '#006bee',
    pillGlow: 'rgba(0, 107, 238, 0.25)',
  },
  {
    id: 'whatsapp',
    badge: 'Catálogo cerrado 24/7',
    titleStart: 'Atiende audios, fotos y cobros ',
    titleAccent: 'con tus precios exactos',
    copy: 'Tu atención consulta siempre tu catálogo aprobado antes de responder. Entiende notas de voz e imágenes las 24 horas, agenda citas y envía cotizaciones con enlace de pago cumpliendo la Ley 1581.',
    img: '/assets/img/service-wifi.webp',
    alt: 'Atención 24/7 con catálogo cerrado, audios, fotos y enlace de pago',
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
    copy: 'Cada semana revisamos las dudas reales que detuvieron compras en tu chat junto con cómo te buscan en Google e IA. Con esos datos ajustamos tu oferta y retomamos interesados con una respuesta útil.',
    img: '/assets/img/service-stairs.webp',
    alt: 'Lectura semanal de objeciones reales y métricas en Google',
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
          {"Cuando arrancas desde cero, cada consulta que tarda en responderse y cada precio que no queda claro es una venta que se enfría."}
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
              <img src={item.img} alt={item.alt} className="ag-clay-photo" />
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
        {"Agento entrega un sistema comercial listo para operar en días: página diseñada para cotizar, herramientas interactivas en 48h, atención 24/7 con tu catálogo cerrado bajo Ley 1581 y lectura semanal de objeciones reales."}
      </p>
    </section>
  </>;
}
