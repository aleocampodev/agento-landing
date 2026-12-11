'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

export default function SmoothScrollProvider() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.35,
    });

    const onScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onScroll);

    const raf = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const mm = gsap.matchMedia();

    // Desktop (>= 781px): crisp centered A in 100svh -> tight scroll pin (+=75%) glides A right & reveals Hero copy
    mm.add('(min-width: 781px)', () => {
      const heroSection = document.querySelector('.intro');
      const heroArt = document.querySelector('.intro .hero-art');
      const heroCopy = document.querySelector('.intro .intro-copy');
      const scrollCue = document.querySelector('.intro .hero-scroll-cue');
      const introTag = document.querySelector('.intro .hero-intro-tag');

      if (!heroSection || !heroArt || !heroCopy) return;

      const centerOffsetX = () => -Math.max(0, (window.innerWidth - heroArt.offsetWidth) / 2);

      gsap.set(heroArt, {
        x: centerOffsetX,
        y: 0,
        scale: 1.05,
        transformOrigin: 'right center',
      });
      gsap.set(heroCopy, {
        opacity: 0,
        x: -36,
        pointerEvents: 'none',
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: '+=68%',
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            heroSection.dataset.progress = String(self.progress.toFixed(4));
          },
        },
      });

      if (scrollCue) {
        tl.to(scrollCue, { opacity: 0, y: 10, duration: 0.22, ease: 'power2.out' }, 0);
      }
      if (introTag) {
        tl.to(introTag, { opacity: 0, y: -12, duration: 0.22, ease: 'power2.out' }, 0);
      }

      tl.to(
        heroArt,
        {
          x: 0,
          y: 0,
          scale: 0.96,
          duration: 0.65,
          ease: 'power2.inOut',
        },
        0.04
      ).to(
        heroCopy,
        {
          opacity: 1,
          x: 0,
          pointerEvents: 'auto',
          duration: 0.55,
          ease: 'power3.out',
        },
        0.22
      );
    });

    // Mobile (<= 780px): 100svh pinned Hero
    mm.add('(max-width: 780px)', () => {
      const heroSection = document.querySelector('.intro');
      const heroArt = document.querySelector('.intro .hero-art');
      const heroCopy = document.querySelector('.intro .intro-copy');
      const scrollCue = document.querySelector('.intro .hero-scroll-cue');
      const introTag = document.querySelector('.intro .hero-intro-tag');

      if (!heroSection || !heroArt || !heroCopy) return;

      gsap.set(heroArt, { y: -70, scale: 1.04 });
      gsap.set(heroCopy, { opacity: 0, y: 24, pointerEvents: 'none' });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: '+=65%',
          pin: true,
          scrub: 0.55,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      if (scrollCue) tl.to(scrollCue, { opacity: 0, y: 8, duration: 0.2 }, 0);
      if (introTag) tl.to(introTag, { opacity: 0, y: -8, duration: 0.2 }, 0);

      tl.to(heroArt, { y: 0, scale: 1, duration: 0.6, ease: 'power2.inOut' }, 0.04).to(
        heroCopy,
        { opacity: 1, y: 0, pointerEvents: 'auto', duration: 0.55, ease: 'power3.out' },
        0.2
      );
    });

    // Editorial image parallax + staggered deliverables lift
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

    // Subtle magnetic pull on CTA buttons
    const magnetCleanups = [];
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

    ScrollTrigger.refresh();

    return () => {
      magnetCleanups.forEach((fn) => fn());
      revealCtx.revert();
      mm.revert();
      gsap.ticker.remove(raf);
      lenis.off('scroll', onScroll);
      lenis.destroy();
    };
  }, []);

  return null;
}
