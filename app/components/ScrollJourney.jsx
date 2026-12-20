'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const COPY = {
  greenfield: {
    s1k: 'La oferta',
    s1t: 'Tu oferta, clara y lista para elegir.',
    s1p: 'Precio claro. Cotización en un toque.',
    s2k: 'El descubrimiento',
    s2t: 'Te encuentran donde ya buscan.',
    s2p: 'Cada canal lleva al mismo siguiente paso.',
    s3k: 'La conversación',
    s3t: 'De “me interesa” a una decisión.',
    s3p: 'La respuesta llega con contexto y opciones.',
    s4k: 'El aprendizaje',
    s4t: 'Cada venta afina lo que viene.',
    s4p: 'Las consultas revelan qué destacar después.',
  },
  growth: {
    s1k: 'Tu oferta actual',
    s1t: 'Lo que ya haces, más fácil de elegir.',
    s1p: 'Tu marca sigue. El camino se vuelve más simple.',
    s2k: 'El descubrimiento',
    s2t: 'Descubre qué canal trae intención.',
    s2p: 'Redes y buscadores conectados a resultados.',
    s3k: 'La conversación',
    s3t: 'Responde con el contexto a la mano.',
    s3p: 'Precio, disponibilidad y próximo paso juntos.',
    s4k: 'El aprendizaje',
    s4t: 'Cada venta afina lo que viene.',
    s4p: 'Las consultas revelan qué destacar después.',
  },
};

export default function ScrollJourney() {
  const [mode, setMode] = useState('greenfield');
  const [comparePct, setComparePct] = useState(50);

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
          onRefresh: () => {
            const {width,height} = head.ownerSVGElement.getBoundingClientRect();
            if (!width || !height) return;
            const radius = Math.min(11,Math.max(6,width*.0085));
            head.setAttribute('rx',String(radius*1000/width));
            head.setAttribute('ry',String(radius*1540/height));
          },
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

  const handleCompareMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(12, Math.min(88, ((e.clientX - r.left) / r.width) * 100));
    setComparePct(pct);
  };

  return (
    <div className="ag-journey">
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
          <ellipse ref={headRef} data-journey-head="" cx="500" cy="16" rx="8.5" ry="8.5" fill="#00c4d4" />
        </svg>

        <div className="shell ag-stations">
          {/* Parada 01: Comparador visual minimalista */}
          <article className="ag-station">
            <div className="ag-st-copy">
              <div className="ag-st-num">
                <i /> 01 · {copy.s1k}
              </div>
              <h3>{copy.s1t}</h3>
              <p className="ag-st-support">{copy.s1p}</p>
            </div>
            <div className="ag-st-demo">
              <div
                className="ag-compare"
                onPointerMove={handleCompareMove}
                role="region"
                aria-label="Comparador visual: sin Agento frente a con Agento"
              >
                <div className="ag-compare-side ag-side-old">
                  <span className="ag-chip ag-chip-bad">Sin Agento</span>
                  <div className="ag-ui-wire" aria-hidden="true">
                    <span className="ag-wire-bar w-70" />
                    <span className="ag-wire-bar w-90" />
                    <span className="ag-wire-btn">Sin precio</span>
                  </div>
                </div>
                <div
                  className="ag-compare-side ag-side-new"
                  style={{ clipPath: `inset(0 0 0 ${comparePct}%)` }}
                >
                  <span className="ag-chip ag-chip-good">Con Agento</span>
                  <div className="ag-ui-live">
                    <strong>$180.000 COP</strong>
                    <span className="ag-live-btn">Cotizar →</span>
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

          {/* Parada 02: Logos reales limpios */}
          <article className="ag-station is-flip">
            <div className="ag-st-copy">
              <div className="ag-st-num">
                <i /> 02 · {copy.s2k}
              </div>
              <h3>{copy.s2t}</h3>
              <p className="ag-st-support">{copy.s2p}</p>
            </div>
            <div className="ag-st-demo">
              <div className="ag-channels-card">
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
                  <strong>IG · Google → Pedido</strong>
                  <span className="ag-trace-badge">Medido ✓</span>
                </div>
              </div>
            </div>
          </article>

          {/* Parada 03: WhatsApp visual y ultra-corto */}
          <article className="ag-station">
            <div className="ag-st-copy">
              <div className="ag-st-num">
                <i /> 03 · {copy.s3k}
              </div>
              <h3>{copy.s3t}</h3>
              <p className="ag-st-support">{copy.s3p}</p>
            </div>
            <div className="ag-st-demo">
              <div className="ag-wa-widget">
                <div className="ag-wa-top">
                  <div className="ag-wa-id">
                    <img src="/assets/img/agento-simbolo.png" alt="" width={22} height={22} />
                    <span className="ag-online-dot" aria-hidden="true" />
                    <strong>Agento</strong>
                  </div>
                  <small>24/7</small>
                </div>
                <div className="ag-wa-body">
                  <div className="ag-wa-msg is-in ag-wa-audio">
                    <span className="ag-voice" aria-hidden="true">
                      <i /><i /><i /><i /><i /><i />
                    </span>
                    <span>0:18 · 40 personas</span>
                  </div>
                  <div className="ag-wa-msg is-out ag-wa-offer">
                    <strong>$1.920.000 COP</strong>
                    <span className="ag-pay-pill">Link de pago ✓</span>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Parada 04: Mini-panel visual con curva + estados cortos */}
          <article className="ag-station is-flip">
            <div className="ag-st-copy">
              <div className="ag-st-num">
                <i /> 04 · {copy.s4k}
              </div>
              <h3>{copy.s4t}</h3>
              <p className="ag-st-support">{copy.s4p}</p>
            </div>
            <div className="ag-st-demo">
              <div className="ag-follow-card">
                <div className="ag-spark-wrap" aria-hidden="true">
                  <svg viewBox="0 0 280 76" className="ag-spark-svg">
                    <defs>
                      <linearGradient id="sparkLine" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#00c4d4" />
                        <stop offset="55%" stopColor="#006bee" />
                        <stop offset="100%" stopColor="#8732ff" />
                      </linearGradient>
                      <linearGradient id="sparkFill" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#006bee" stopOpacity="0.16" />
                        <stop offset="100%" stopColor="#006bee" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 8 62 C 48 58, 72 44, 112 46 C 152 48, 178 24, 218 22 C 242 20, 258 12, 272 8 L 272 72 L 8 72 Z"
                      fill="url(#sparkFill)"
                    />
                    <path
                      d="M 8 62 C 48 58, 72 44, 112 46 C 152 48, 178 24, 218 22 C 242 20, 258 12, 272 8"
                      fill="none"
                      stroke="url(#sparkLine)"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle cx="272" cy="8" r="4.5" fill="#8732ff" />
                  </svg>
                </div>
                <div className="ag-follow-chips">
                  <span className="ag-fchip is-ok">#104 Pagado ✓</span>
                  <span className="ag-fchip is-pend">#105 Recordatorio</span>
                  <span className="ag-fchip is-up">Cierre +34%</span>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
