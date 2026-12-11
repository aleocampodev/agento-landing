import ScrollJourney from './components/ScrollJourney';
import WhyAgentoShowcase from './components/WhyAgentoShowcase';

export function Hero() {
  return <>
    <section className="intro" aria-labelledby="titular">
      <canvas className="hero-ribbon-bg" aria-hidden="true" />
      <div className="hero-intro-tag" aria-hidden="true">
        {"Agento"}
      </div>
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
            </a>
            <a className="example-link" href="#como-funciona">
              {"Ver un ejemplo"}
            </a>
          </div>
        </div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <span className="slice" data-crop="303,42,380,213" style={{"aspectRatio": "380/213"}}>
          <img src="/assets/img/referencia-agento.webp" alt="" width="683" height="853" style={{"width": "179.736842%", "height": "auto", "left": "-79.736842%", "top": "-19.718310%"}} />
        </span>
        <canvas />
        <i />
      </div>
      <div className="hero-scroll-cue" aria-hidden="true">
        <span>{"Desliza"}</span>
        <i />
      </div>
    </section>
  </>;
}

export function Services() {
  return <>
    <section className="ag-services-section" id="servicios" aria-labelledby="serv-title">
      <header className="shell ag-services-head">
        <div className="ag-eyebrow">{"Qué hacemos"}</div>
        <h2 id="serv-title">
          {"De la idea al pedido pagado."}
        </h2>
        <p>
          {"Si arrancas desde cero o ya vendes por redes: tu oferta clara, tus canales conectados y cada pregunta respondida a tiempo."}
        </p>
      </header>
      <ScrollJourney />
    </section>
  </>;
}

export function WhyAgento() {
  return <>
    <section className="ag-why-section" id="por-que-agento" aria-labelledby="why-title">
      <WhyAgentoShowcase />
    </section>
  </>;
}

export function Report() {
  return <>
    <section aria-labelledby="report-md-title">
      <h2 id="report-md-title">{"Por qué Agento"}</h2>
      <p>
        {"Una agencia te entrega piezas. Nosotros nos quedamos hasta el pedido: tu marca, tu página, tus redes (Instagram, TikTok, Facebook, Google) y tu WhatsApp conectados, más un resumen semanal con las dudas reales que frenaron las ventas."}
      </p>
    </section>
  </>;
}

export function Deliverables() {
  return <>
    <section id="entregables" className="shell ag-deliverables" aria-labelledby="handoff-title">
      <header className="ag-deliv-head" data-reveal="">
        <div className="ag-eyebrow">{"Lo que queda en tus manos"}</div>
        <h2 id="handoff-title">
          {"Hecho a tu medida."}
        </h2>
      </header>

      <div className="ag-bento-grid">
        <article className="ag-bento-card">
          <div className="ag-card-media">
            <img src="/assets/img/editorial-web.jpg" alt="Diseño de página web para cotizar" />
          </div>
          <h3>{"Tu web para vender"}</h3>
          <p>{"Muestra qué ofreces, cuánto cuesta y cómo pedirlo."}</p>
        </article>

        <article className="ag-bento-card">
          <div className="ag-card-media">
            <img src="/assets/img/editorial-canales.jpg" alt="Redes sociales y buscadores conectados" />
          </div>
          <h3>{"Tus redes trayendo clientes"}</h3>
          <p>{"Instagram, TikTok, Facebook y Google midiendo consultas reales."}</p>
        </article>

        <article className="ag-bento-card">
          <div className="ag-card-media">
            <img src="/assets/img/editorial-pedidos.jpg" alt="Pedidos y seguimiento en WhatsApp" />
          </div>
          <h3>{"Tus pedidos en orden"}</h3>
          <p>{"Sabes quién pagó, quién falta por responder y qué ajustar."}</p>
        </article>
      </div>

      <div className="ag-cta-banner" id="contacto" data-reveal="">
        <div>
          <h3>{"Cuéntanos qué vendes y en qué punto estás."}</h3>
          <p>{"Te respondemos directo, sin intermediarios."}</p>
        </div>
        <a href="#contacto" className="pill" data-contact="" data-magnetic="">
          {"Hablemos de tu negocio"}
        </a>
      </div>
    </section>
  </>;
}
