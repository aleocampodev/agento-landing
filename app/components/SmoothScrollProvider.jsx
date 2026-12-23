'use client';

import { useEffect } from 'react';

let scrollController = null;
export function scrollToLandingPosition(top) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (scrollController) scrollController.scrollTo(top, { duration: .85, force: true, immediate: reduced });
  else window.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
}


export default function SmoothScrollProvider() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let disposed = false;
    let booted = false;
    let cleanup = null;

    async function boot() {
      if (booted || disposed) return;
      booted = true;
      const [{ default: gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('lenis'),
      ]);
      if (disposed) return;

      gsap.registerPlugin(ScrollTrigger);

      const coarse = window.matchMedia('(pointer: coarse)').matches;
      let lenis = null;
      let raf = null;
      const onScroll = () => ScrollTrigger.update();

      if (!coarse) {
        lenis = new Lenis({
          duration: 1.05,
          smoothWheel: true,
          touchMultiplier: 1.35,
        });
        scrollController = lenis;
        lenis.on('scroll', onScroll);
        raf = (time) => {
          lenis.raf(time * 1000);
        };
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);
      }

      const mm = gsap.matchMedia();

      // Let tall cards scroll far enough to expose their last line before pinning.
      const sizes = new ResizeObserver(entries => {
        for (const {target} of entries) {
          target.style.setProperty('--card-height',target.offsetHeight+'px');
        }
      });
      const stackCtx = gsap.context(() => {
        const pairs = [
          ['#como-funciona', '.ag-why-section', 0.96, 0.36],
          ['.ag-why-section', '.brand-foot', 0.94, 0.32],
        ];

        pairs.forEach(([prevSel, nextSel, targetScale, targetOpacity]) => {
          const prevEl = document.querySelector(prevSel);
          const nextEl = document.querySelector(nextSel);
          if (!prevEl || !nextEl) return;

          gsap.to(prevEl, {
            scale: targetScale,
            opacity: targetOpacity,
            transformOrigin: 'center bottom',
            ease: 'none',
            scrollTrigger: {
              trigger: nextEl,
              start: 'top bottom',
              end: 'top 15%',
              scrub: 0.45,
            },
          });
        });

        const clayCards = gsap.utils.toArray('.ag-clay-card');
        clayCards.forEach((card, idx) => {
          sizes.observe(card);
          const photo = card.querySelector('.ag-clay-media');
          gsap.fromTo(photo, { y: 18, scale: .965 }, {
            y: -3, scale: 1, ease: 'power1.out',
            scrollTrigger: {
              trigger: card, start: 'top bottom', end: 'top 14%', scrub: .55,
            },
          });
          const nextCard = clayCards[idx + 1];
          if (!nextCard) return;
          gsap.to(card, {
            scale: 0.96,
            ease: 'none',
            scrollTrigger: {
              trigger: nextCard,
              start: 'top 80%',
              end: 'top 18%',
              scrub: 0.4,
            },
          });
        });
      });

      const revealCtx = gsap.context(() => {
        gsap.utils.toArray('[data-parallax]').forEach((el) => {
          gsap.fromTo(
            el,
            { y: 24 },
            {
              y: -24,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              },
            }
          );
        });

        const cards = gsap.utils.toArray('.ag-bento-card');
        if (cards.length) {
          gsap.from(cards, {
            y: 34,
            opacity: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.ag-bento-grid',
              start: 'top 88%',
              once: true,
            },
          });
        }

        gsap.utils.toArray('[data-reveal]').forEach((el) => {
          gsap.from(el, {
            y: 26,
            opacity: 0,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          });
        });
      });

      const magnetCleanups = [];
      if (!coarse) {
        document.querySelectorAll('[data-magnetic]').forEach((btn) => {
          const onMove = (e) => {
            const r = btn.getBoundingClientRect();
            const dx = ((e.clientX - r.left) / r.width - 0.5) * 14;
            const dy = ((e.clientY - r.top) / r.height - 0.5) * 10;
            btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
          };
          const onLeave = () => {
            btn.style.transform = '';
          };
          btn.addEventListener('pointermove', onMove, { passive: true });
          btn.addEventListener('pointerleave', onLeave);
          magnetCleanups.push(() => {
            btn.removeEventListener('pointermove', onMove);
            btn.removeEventListener('pointerleave', onLeave);
          });
        });
      }

      ScrollTrigger.refresh();

      cleanup = () => {
        magnetCleanups.forEach((fn) => fn());
        revealCtx.revert();
        sizes.disconnect();
        stackCtx.revert();
        mm.revert();
        if (raf) gsap.ticker.remove(raf);
        if (lenis) {
          if (scrollController === lenis) scrollController = null;
          lenis.off('scroll', onScroll);
          lenis.destroy();
        }
      };
    }

    const triggerEvents = ['scroll', 'wheel', 'touchstart', 'pointermove'];
    const ac = new AbortController();
    const onIntent = () => {
      ac.abort();
      boot();
    };
    if (window.scrollY > 0) {
      boot();
    } else {
      for (const ev of triggerEvents) {
        window.addEventListener(ev, onIntent, { passive: true, once: true, signal: ac.signal });
      }
    }

    return () => {
      disposed = true;
      ac.abort();
      cleanup?.();
    };
  }, []);

  return null;
}
