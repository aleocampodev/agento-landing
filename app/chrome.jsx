import FooterWave from './components/FooterWave';
import { dateModified, dateModifiedLabel } from './site';

export function Header() {
  return <>
    <a href="#contenido-principal" className="skip-link">
      {"Ir al contenido"}
    </a>
    <header className="mast-wrap">
      <div className="mast shell">
        <a className="brand" href="#inicio" aria-label="Agento, inicio">
          <img src="/assets/brand/isotipo-color-claro.svg" alt="" width={28} height={28} className="brand-mark" />
          <span className="brand-word">{"Agento"}</span>
        </a>
        <nav aria-label="Navegación principal">
          <a href="#servicios">
            {"Servicios"}
          </a>
          <a href="#como-funciona">
            {"Cómo trabajamos"}
          </a>
          <a className="pill" href="#contacto" data-contact="" data-magnetic="">
            {"Hablemos"}
          </a>
        </nav>
      </div>
    </header>
  </>;
}
export function Footer() {
  return <>
    <footer className="brand-foot" id="pie">
      <div className="foot-inner">
        <div className="foot-top">
          <div className="foot-about">
            <a className="foot-logo" href="#inicio" aria-label="Agento, volver al inicio">
              <img alt="Agento" src="/assets/brand/logo-color-oscuro.svg" width={132} height={36} loading="lazy" decoding="async" />
            </a>
            <p>
              {"Diseñamos y operamos sistemas comerciales para negocios que arrancan desde cero o buscan vender sin fugas en Colombia."}
            </p>
            <p className="foot-byline">
              {"Contenido de "}
              <a rel="author" href="#inicio">{"Agento, agencia digital con IA en Colombia"}</a>
              {". Última actualización: "}
              <time dateTime={dateModified}>{dateModifiedLabel}</time>
              {"."}
            </p>
          </div>
          <nav className="foot-column" aria-labelledby="foot-explore">
            <h2 id="foot-explore">
              {"Explora Agento"}
            </h2>
            <a href="#como-funciona">
              {"Cómo funciona"}
            </a>
            <a href="#servicios">
              {"Servicios"}
            </a>
            <a href="#revision">
              {"Informe semanal"}
            </a>
            <a href="#por-que-agento">
              {"Por qué Agento"}
            </a>
            <a href="#preguntas-frecuentes">
              {"Preguntas frecuentes"}
            </a>
            <a href="#contacto" data-contact="">
              {"Hablemos"}
            </a>
          </nav>
          <div className="foot-column">
            <h2>
              {"Qué podemos poner en marcha"}
            </h2>
            <ul>
              <li>
                {"Marca y web para cotizar"}
              </li>
              <li>
                {"Cotizadores y diagnósticos"}
              </li>
              <li>
                {"Atención y agenda"}
              </li>
            </ul>
          </div>
        </div>
        <FooterWave />
        <div className="foot-bottom">
          <details id="privacidad">
            <summary>
              {"Tratamiento de datos y privacidad"}
            </summary>
            <p>
              {"Tu consulta se redacta en este navegador. Cuando eliges el envío, el borrador pasa a la aplicación de mensajería para que lo revises. Consulta el texto oficial de "}
              <a href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981">
                {"Ley 1581 de 2012"}
              </a>
              {" y de "}
              <a href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=213990">
                {"Ley 2300 de 2023"}
              </a>
              {"."}
            </p>
          </details>
        </div>
      </div>
    </footer>
    <a className="back-to-top" href="#inicio" aria-label="Volver al inicio" hidden>
      <span aria-hidden="true" />
    </a>
    <dialog className="contact-dialog" id="project-message" data-whatsapp="57XXXXXXXXXX" data-booking-url="" aria-labelledby="project-title">
      <div className="project-layout">
        <button type="button" className="dismiss" aria-label="Cerrar">
          {"×"}
        </button>
        <header className="project-intro">
          <div className="project-emblem" aria-hidden="true">
            <img src="/assets/brand/isotipo-color-claro.svg" alt="" width={40} height={40} loading="lazy" decoding="async" />
          </div>
          <h2 id="project-title" tabIndex="-1">
            {"Cuéntanos tu proyecto"}
          </h2>
          <p id="project-intro-copy">
            {"Elige lo que necesitas poner en marcha y preparamos tu consulta lista para enviar."}
          </p>
        </header>
        <div className="project-content">
          <form id="project-editor">
            <fieldset className="project-options">
              <legend>
                {"¿Qué te gustaría trabajar?"}
              </legend>
              <label>
                <input type="checkbox" name="area" value="Marca y web" />
                <span>
                  {"Marca y web"}
                </span>
              </label>
              <label>
                <input type="checkbox" name="area" value="Cotizador o diagnóstico" />
                <span>
                  {"Cotizador o diagnóstico"}
                </span>
              </label>
              <label>
                <input type="checkbox" name="area" value="Atención y reservas" />
                <span>
                  {"Atención y reservas"}
                </span>
              </label>
            </fieldset>
            <label htmlFor="project-body" className="project-question">
              {"¿Qué tienes en mente?"}
            </label>
            <textarea id="project-body" rows="3" placeholder="Voy a lanzar un negocio de eventos y quiero cotizar según la fecha y el número de invitados." />
            <button type="submit" className="pill" id="project-preview">
              {"Preparar mi consulta"}
            </button>
            <p id="project-validation" className="contact-feedback" role="status" />
          </form>
          <section id="project-review" aria-label="Consulta para Agento" hidden>
            <label htmlFor="project-result" className="project-question">
              {"Tu mensaje para Agento"}
            </label>
            <textarea id="project-result" rows="5" readOnly />
            <div className="contact-actions">
              <a className="pill whatsapp-link" href="https://wa.me/" target="_blank" rel="noopener noreferrer">
                {"Enviar por WhatsApp"}
              </a>
              <a className="call-link" href="#contacto" target="_blank" rel="noopener noreferrer">
                {"Agendar llamada de 15 min"}
              </a>
              <button type="button" className="copy-message">
                {"Copiar consulta"}
              </button>
              <small className="contact-pending" hidden />
            </div>
            <button type="button" className="project-back">
              {"Editar mi consulta"}
            </button>
            <p className="contact-feedback" role="status" id="project-feedback" />
            <small>
              {"Podrás revisar tu mensaje antes de enviarlo."}
            </small>
          </section>
        </div>
      </div>
    </dialog>
  </>;
}
