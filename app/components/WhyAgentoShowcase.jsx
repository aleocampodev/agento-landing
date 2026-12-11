'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const OBJECTIONS = [
  {
    id: 'plazo',
    title: 'Fecha de entrega',
    count: '6 de 12',
    pct: 50,
    quote: '«¿Me llega antes del viernes a Medellín?»',
    fix: 'Mostramos la fecha estimada por ciudad antes de pedir el pago.',
  },
  {
    id: 'envio',
    title: 'Valor del envío',
    count: '4 de 12',
    pct: 33,
    quote: '«¿Cuánto queda con el envío a Cali?»',
    fix: 'Mostramos el total completo ($80.000 + $12.000 = $92.000 COP) desde el inicio.',
  },
  {
    id: 'pago',
    title: 'Abono inicial',
    count: '2 de 12',
    pct: 17,
    quote: '«¿Puedo separar con un anticipo?»',
    fix: 'Activamos reserva con $50.000 COP y recordatorio al saldo pendiente.',
  },
];

export default function WhyAgentoShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const rootRef = useRef(null);
  const flowRef = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.from('.ag-bar-fill', {
        scaleX: 0,
        transformOrigin: 'left center',
        stagger: 0.12,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.ag-sim-tabs',
          start: 'top 86%',
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !flowRef.current) return;
    gsap.fromTo(
      flowRef.current.children,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, stagger: 0.07, duration: 0.4, ease: 'power3.out' }
    );
  }, [activeIdx]);

  const current = OBJECTIONS[activeIdx];

  return (
    <div className="ag-why-white" ref={rootRef}>
      <div className="shell">
        {/* Arcord-style asymmetric human editorial block */}
        <div className="ag-arcord-grid" data-reveal="">
          <div className="ag-arcord-label">Por qué Agento</div>
          <div className="ag-arcord-main">
            <h2 id="why-title">
              Una agencia te entrega piezas. Nosotros nos quedamos hasta el pedido.
            </h2>
            <div className="ag-arcord-cols">
              <p className="ag-arcord-lead">
                Todos los días pasa lo mismo: alguien pregunta precio, nadie responde a tiempo y la venta se enfría. Por eso no separamos tu web de tu WhatsApp ni tus anuncios de tus cierres.
              </p>
              <p className="ag-arcord-note">
                Hablas directo con quienes arman tu marca, tu página y tu seguimiento. Sin teléfonos rotos ni reportes llenos de clics que no pagan cuentas.
              </p>
            </div>
          </div>
        </div>

        {/* Editorial studio visual + live objections side by side */}
        <div className="ag-why-visual-row" id="revision">
          <figure className="ag-editorial-figure" data-parallax="">
            <img
              src="/assets/img/editorial-why.jpg"
              alt="Vista de pedido confirmado en celular"
              className="ag-editorial-img"
            />
          </figure>

          <div className="ag-sim-light">
            <div className="ag-sim-light-head">
              <div className="ag-eyebrow">Resumen semanal</div>
              <h3 id="report-title">Cada semana sabes por qué no te compraron.</h3>
            </div>

            <div className="ag-sim-tabs" role="tablist" aria-label="Objeciones semanales">
              {OBJECTIONS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIdx}
                  className="ag-sim-tab"
                  onClick={() => setActiveIdx(idx)}
                >
                  <div className="ag-sim-tab-top">
                    <span>{item.title}</span>
                    <small>{item.count}</small>
                  </div>
                  <span className="ag-sim-bar" aria-hidden="true">
                    <i className="ag-bar-fill" style={{ width: `${item.pct}%` }} />
                  </span>
                </button>
              ))}
            </div>

            <div className="ag-sim-flow" ref={flowRef} aria-live="polite" aria-atomic="true">
              <div className="ag-flow-step">
                <span className="ag-flow-tag">Lo que preguntó el cliente</span>
                <blockquote>{current.quote}</blockquote>
              </div>
              <div className="ag-flow-step is-fix">
                <span className="ag-flow-tag is-blue">Lo que ajustamos para la próxima semana</span>
                <p>{current.fix}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
