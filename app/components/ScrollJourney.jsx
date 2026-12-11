'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const COPY = {
  greenfield: {
    s1k: 'Tu web y tu marca',
    s1t: 'Que entiendan qué vendes en cinco segundos',
    s1p: 'Armamos tu marca y una página donde la gente ve precios claros y pide cotización sin escribir tres veces lo mismo.',
    s2k: 'Donde ya te buscan',
    s2t: 'Redes sociales y Google apuntando al mismo lugar',
    s2p: 'Instagram, TikTok, Facebook y Google conectados para saber qué publicación o búsqueda sí trajo pedidos.',
    s3k: 'Respuesta en WhatsApp',
    s3t: 'Contesta a las diez de la noche o a una nota de voz',
    s3p: 'Quien pregunta recibe precio, disponibilidad o link de pago al instante, sin esperar al día siguiente.',
    s4k: 'Nada se queda en visto',
    s4t: 'Si alguien no volvió a escribir, le recordamos a tiempo',
    s4p: 'Hacemos seguimiento a cotizaciones pendientes y cada semana ves qué frenó a quienes no compraron.',
  },
  growth: {
    s1k: 'Sobre tu marca actual',
    s1t: 'Sumamos ventas sin tirar tu marca a la basura',
    s1p: 'Nos conectamos sobre tu web o perfil actual para que cada visita pueda cotizar en segundos.',
    s2k: 'Donde ya te buscan',
    s2t: 'Mide qué canal sí paga las cuentas',
    s2p: 'Instagram, TikTok, Facebook y Google conectados al mismo punto para dejar de adivinar de dónde vienen los clientes.',
    s3k: 'Respuesta en WhatsApp',
    s3t: 'Adiós a responder cuatro horas tarde',
    s3p: 'Atendemos texto, notas de voz y fotos 24/7 con tus precios aprobados, agenda y link de abono.',
    s4k: 'Nada se queda en visto',
    s4t: 'Recupera cotizaciones que hoy se enfrían',
    s4p: 'Recordatorios automáticos a chats abiertos y un resumen semanal con las dudas reales de tus clientes.',
  },
};

const QUOTES = [
  { id: 'zero', label: 'Empiezo desde cero', time: 'En días', ref: 'Marca, web y WhatsApp listos' },
  { id: 'brand', label: 'Ya tengo marca', time: '48 horas', ref: 'Cotizador + WhatsApp sobre tu marca' },
  { id: 'full', label: 'Con agenda y cobro', time: '1 semana', ref: 'Cotización, reserva y seguimiento' },
];

export default function ScrollJourney() {
  const [mode, setMode] = useState('greenfield');
  const [comparePct, setComparePct] = useState(50);
  const [quoteIdx, setQuoteIdx] = useState(0);

  const stageRef = useRef(null);
  const pathRef = useRef(null);
  const headRef = useRef(null);
  const bw1Ref = useRef(null);
  const bw2Ref = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const path = pathRef.current;
      const head = headRef.current;
      if (path && head) {
        const len = path.getTotalLength();
        path.style.strokeDasharray = `${len}`;
        path.style.strokeDashoffset = `${len}`;

        ScrollTrigger.create({
          trigger: stageRef.current,
          start: 'top 75%',
          end: 'bottom 70%',
          scrub: 0.55,
          onUpdate: (self) => {
            const p = self.progress;
            path.style.strokeDashoffset = `${len * (1 - p)}`;
            const pt = path.getPointAtLength(len * p);
            head.setAttribute('cx', String(pt.x));
            head.setAttribute('cy', String(pt.y));
            head.setAttribute(
              'fill',
              p < 0.38 ? '#00c4d4' : p < 0.72 ? '#1265f7' : '#782df5'
            );
          },
        });
      }

      if (bw1Ref.current) {
        gsap.to(bw1Ref.current, {
          xPercent: 12,
          ease: 'none',
          scrollTrigger: { trigger: stageRef.current, start: 'top bottom', end: 'bottom top', scrub: 1 },
        });
      }
      if (bw2Ref.current) {
        gsap.to(bw2Ref.current, {
          xPercent: -12,
          ease: 'none',
          scrollTrigger: { trigger: stageRef.current, start: 'top bottom', end: 'bottom top', scrub: 1 },
        });
      }

      // Station 1 stays immediately visible (no empty gap!); Stations 2-4 animate in early
      gsap.utils.toArray('.ag-station').forEach((st, idx) => {
        if (idx === 0) {
          st.classList.add('is-lit');
          return;
        }
        gsap.from(st, {
          y: 34,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: st,
            start: 'top 90%',
            once: true,
            onEnter: () => st.classList.add('is-lit'),
          },
        });
      });

      gsap.from('.ag-brand-tile', {
        y: 18,
        scale: 0.92,
        opacity: 0,
        stagger: 0.07,
        duration: 0.5,
        ease: 'back.out(1.5)',
        scrollTrigger: {
          trigger: '.ag-channels-card',
          start: 'top 86%',
          once: true,
        },
      });
    }, stageRef);

    return () => ctx.revert();
  }, []);

  const copy = COPY[mode];
  const currentQuote = QUOTES[quoteIdx];

  const handleCompareMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(12, Math.min(88, ((e.clientX - r.left) / r.width) * 100));
    setComparePct(pct);
  };

  return (
    <div className="ag-journey" id="como-funciona">
      <div className="shell ag-journey-controls">
        <div className="ag-mode-switch" role="group" aria-label="Punto de partida">
          <button
            type="button"
            aria-pressed={mode === 'greenfield'}
            onClick={() => setMode('greenfield')}
          >
            Estoy lanzando desde cero
          </button>
          <button
            type="button"
            aria-pressed={mode === 'growth'}
            onClick={() => setMode('growth')}
          >
            Ya tengo marca y quiero crecer
          </button>
        </div>
      </div>

      <div className="ag-path-stage" ref={stageRef}>
        <div className="ag-bg-words" aria-hidden="true">
          <span className="ag-bg-word" ref={bw1Ref} style={{ top: '4%', left: '-3%' }}>
            AGENTO
          </span>
          <span className="ag-bg-word" ref={bw2Ref} style={{ top: '54%', right: '-4%' }}>
            PEDIDOS
          </span>
        </div>

        <svg
          className="ag-journey-svg"
          viewBox="0 0 1000 1540"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="agPathGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#00c4d4" />
              <stop offset="50%" stopColor="#1265f7" />
              <stop offset="100%" stopColor="#782df5" />
            </linearGradient>
          </defs>
          <path
            d="M 500 16 C 500 110, 810 130, 790 270 C 770 410, 190 440, 210 620 C 230 800, 815 830, 795 1020 C 775 1200, 215 1230, 255 1380 C 285 1480, 500 1500, 500 1528"
            fill="none"
            stroke="#e4e7f4"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            ref={pathRef}
            d="M 500 16 C 500 110, 810 130, 790 270 C 770 410, 190 440, 210 620 C 230 800, 815 830, 795 1020 C 775 1200, 215 1230, 255 1380 C 285 1480, 500 1500, 500 1528"
            fill="none"
            stroke="url(#agPathGrad)"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <circle ref={headRef} cx="500" cy="16" r="8.5" fill="#00c4d4" />
        </svg>

        <div className="shell ag-stations">
          {/* Parada 01 */}
          <article className="ag-station">
            <div className="ag-st-copy">
              <div className="ag-st-num">
                <i /> 01 · {copy.s1k}
              </div>
              <h3>{copy.s1t}</h3>
              <p>{copy.s1p}</p>
            </div>
            <div className="ag-st-demo">
              <div className="ag-compare-hint">Mueve el cursor para comparar</div>
              <div
                className="ag-compare"
                onPointerMove={handleCompareMove}
                role="region"
                aria-label="Comparador página tradicional frente a Agento"
              >
                <div className="ag-compare-side ag-side-old">
                  <span className="ag-chip ag-chip-bad">Página común</span>
                  <div className="ag-mock-box">
                    <strong>Formulario de contacto</strong>
                    <span>«Déjanos tu correo...»</span>
                    <small>Sin precios · Nadie responde</small>
                  </div>
                </div>
                <div
                  className="ag-compare-side ag-side-new"
                  style={{ clipPath: `inset(0 0 0 ${comparePct}%)` }}
                >
                  <span className="ag-chip ag-chip-good">Con Agento</span>
                  <div className="ag-mock-box">
                    <strong>Precios claros + Cotizador</strong>
                    <span>Total estimado en COP</span>
                    <small>Pasa a WhatsApp listo ✓</small>
                  </div>
                </div>
                <div
                  className="ag-compare-divider"
                  style={{ left: `${comparePct}%` }}
                  aria-hidden="true"
                />
              </div>
            </div>
          </article>

          {/* Parada 02: Logos reales */}
          <article className="ag-station is-flip">
            <div className="ag-st-copy">
              <div className="ag-st-num">
                <i /> 02 · {copy.s2k}
              </div>
              <h3>{copy.s2t}</h3>
              <p>{copy.s2p}</p>
            </div>
            <div className="ag-st-demo">
              <div className="ag-channels-card">
                <div className="ag-card-kicker">Tus canales conectados</div>
                <div className="ag-brand-grid">
                  <div className="ag-brand-tile">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <defs>
                        <linearGradient id="igG" x1="0" y1="1" x2="1" y2="0">
                          <stop offset="0%" stopColor="#f58529" />
                          <stop offset="50%" stopColor="#dd2a7b" />
                          <stop offset="100%" stopColor="#8134af" />
                        </linearGradient>
                      </defs>
                      <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#igG)" />
                      <circle cx="12" cy="12" r="4.2" fill="none" stroke="#fff" strokeWidth="1.8" />
                      <circle cx="17.2" cy="6.8" r="1.2" fill="#fff" />
                    </svg>
                    <span>Instagram</span>
                  </div>
                  <div className="ag-brand-tile">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <rect x="2" y="2" width="20" height="20" rx="6" fill="#111229" />
                      <path d="M14.5 6.5c.6 1.5 1.8 2.4 3.3 2.5v2.2c-1.2 0-2.3-.4-3.3-1v4.4a4.1 4.1 0 1 1-4.1-4.1c.3 0 .6 0 .9.1v2.2a1.9 1.9 0 1 0 1.3 1.8V6.5h1.9z" fill="#25f4ee" />
                      <path d="M14 6c.6 1.5 1.8 2.4 3.3 2.5v2.2c-1.2 0-2.3-.4-3.3-1v4.4a4.1 4.1 0 1 1-4.1-4.1c.3 0 .6 0 .9.1v2.2a1.9 1.9 0 1 0 1.3 1.8V6h1.9z" fill="#fe2c55" opacity="0.85" />
                      <path d="M14.2 6.2c.6 1.5 1.8 2.4 3.3 2.5v2.2c-1.2 0-2.3-.4-3.3-1v4.4a4.1 4.1 0 1 1-4.1-4.1c.3 0 .6 0 .9.1v2.2a1.9 1.9 0 1 0 1.3 1.8V6.2h1.9z" fill="#fff" />
                    </svg>
                    <span>TikTok</span>
                  </div>
                  <div className="ag-brand-tile">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <rect x="2" y="2" width="20" height="20" rx="6" fill="#1877f2" />
                      <path d="M15.4 12.8l.4-2.6h-2.5V8.5c0-.7.3-1.4 1.5-1.4h1.1V4.9s-1-.2-2-.2c-2 0-3.3 1.2-3.3 3.4v2.1H8.3v2.6h2.3v6.2h2.7v-6.2h2.1z" fill="#fff" />
                    </svg>
                    <span>Facebook</span>
                  </div>
                  <div className="ag-brand-tile">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#4285f4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.8 3-4.3 3-7.3z" />
                      <path fill="#34a853" d="M12 22c2.7 0 5-.9 6.6-2.5l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" />
                      <path fill="#fbbc05" d="M6.4 13.9a6 6 0 0 1 0-3.8V7.5H3.1a10 10 0 0 0 0 9l3.3-2.6z" />
                      <path fill="#ea4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.8-2.8A10 10 0 0 0 3.1 7.5l3.3 2.6C7.2 7.8 9.4 6 12 6z" />
                    </svg>
                    <span>Google</span>
                  </div>
                  <div className="ag-brand-tile">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <rect x="2" y="2" width="20" height="20" rx="6" fill="#25d366" />
                      <path d="M12 6.2a5.8 5.8 0 0 0-5 8.7l-.7 2.8 2.9-.7A5.8 5.8 0 1 0 12 6.2zm3.3 8.2c-.1.4-.8.7-1.1.8-.3 0-.7.1-2-.4a7.5 7.5 0 0 1-3.1-2.8c-.3-.4-.8-1.1-.8-2 0-.9.4-1.3.6-1.5.2-.2.4-.2.6-.2h.4c.1 0 .3 0 .5.4l.6 1.5c.1.2.1.3 0 .5l-.3.4c-.1.1-.2.2-.1.4.2.3.7 1.1 1.4 1.7.9.8 1.6 1 1.9 1.1.2.1.4.1.5-.1l.6-.7c.1-.2.3-.2.5-.1l1.4.7c.2.1.3.2.3.3 0 .2 0 .6-.1 1z" fill="#fff" />
                    </svg>
                    <span>WhatsApp</span>
                  </div>
                  <div className="ag-brand-tile">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <defs>
                        <linearGradient id="aiG" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#00c4d4" />
                          <stop offset="100%" stopColor="#782df5" />
                        </linearGradient>
                      </defs>
                      <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#aiG)" />
                      <path d="M12 6l1.5 4.5L18 12l-4.5 1.5L12 18l-1.5-4.5L6 12l4.5-1.5L12 6z" fill="#fff" />
                    </svg>
                    <span>Buscadores IA</span>
                  </div>
                </div>
                <div className="ag-channel-trace">
                  <div>
                    <small>Sabes de dónde vino cada cliente</small>
                    <strong>Instagram o Google → Pedido</strong>
                  </div>
                  <span className="ag-trace-badge">Medido ✓</span>
                </div>
              </div>
            </div>
          </article>

          {/* Parada 03: WhatsApp */}
          <article className="ag-station">
            <div className="ag-st-copy">
              <div className="ag-st-num">
                <i /> 03 · {copy.s3k}
              </div>
              <h3>{copy.s3t}</h3>
              <p>{copy.s3p}</p>
              <div className="ag-mini-quoter">
                <div className="ag-q-opts">
                  {QUOTES.map((q, idx) => (
                    <button
                      key={q.id}
                      type="button"
                      className={idx === quoteIdx ? 'is-sel' : ''}
                      onClick={() => setQuoteIdx(idx)}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
                <div className="ag-q-res">
                  <span>{currentQuote.ref}</span>
                  <strong>{currentQuote.time}</strong>
                </div>
              </div>
            </div>
            <div className="ag-st-demo">
              <div className="ag-wa-widget">
                <div className="ag-wa-top">
                  <div className="ag-wa-id">
                    <img src="/assets/img/agento-simbolo.png" alt="" width={22} height={22} />
                    <span className="ag-online-dot" aria-hidden="true" />
                    <strong>Agento · En línea</strong>
                  </div>
                  <small>Responde al instante</small>
                </div>
                <div className="ag-wa-body">
                  <div className="ag-wa-msg is-in">
                    <span className="ag-voice" aria-hidden="true">
                      <i /><i /><i /><i />
                    </span>
                    0:18 · «Hola, necesito cotizar para 40 personas este viernes en Medellín»
                  </div>
                  <div className="ag-wa-msg is-out">
                    <strong>Agento:</strong> Para 40 personas en Medellín queda en <strong>$1.920.000 COP</strong> con envío. ¿Separas la fecha con $100.000 aquí?
                  </div>
                  <div className="ag-wa-msg is-in">«Sí, pásame el link porfa»</div>
                </div>
              </div>
            </div>
          </article>

          {/* Parada 04: Seguimiento */}
          <article className="ag-station is-flip">
            <div className="ag-st-copy">
              <div className="ag-st-num">
                <i /> 04 · {copy.s4k}
              </div>
              <h3>{copy.s4t}</h3>
              <p>{copy.s4p}</p>
            </div>
            <div className="ag-st-demo">
              <div className="ag-follow-card">
                <div className="ag-follow-row">
                  <span>Pedido #104 · Laura M.</span>
                  <strong className="ag-ok">Pagado ✓</strong>
                </div>
                <div className="ag-follow-row">
                  <span>Cotización #105 · Carlos R.</span>
                  <strong className="ag-pend">Recordatorio enviado</strong>
                </div>
                <div className="ag-follow-row is-highlight">
                  <span>Duda más repetida esta semana</span>
                  <strong>Fecha de entrega ↓</strong>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
