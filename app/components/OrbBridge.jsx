'use client';

import { useEffect, useRef } from 'react';
import { getSurface, transfer, drawFolds, ease, arriveOnWave } from './waveContact';
import { serviceJourney } from './serviceJourney';
import { deskFrame, exitDesk, leaveDesk, waveX } from './deskFlight';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function OrbBridge() {
  const stage = useRef(null);
  const flight = useRef(null);
  useEffect(() => {
    const orb = flight.current;
    const hero = document.querySelector('.hero-wave');
    const stack = document.querySelector('.ag-clay-stack');
    const dock = stack?.querySelector('.orb-dock');
    if (!hero || !dock) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    const copy = document.querySelector('.intro-copy');
    const section = stack.closest('.ag-clay-section');
    const heading = section.querySelector('.ag-clay-head h2');
    const image = dock.parentElement;
    const apex = hero.querySelector('.wave-apex');
    const mark = hero.querySelector('.wave-mark');
    const baseNodes = [...mark.querySelectorAll('.wave-base')];
    const card = dock.closest('.ag-clay-card');
    const layers = [
      drawFolds(hero.parentElement.querySelector('.wave-folds')),
    ];
    const titleText = document.createRange();
    titleText.selectNodeContents(copy.querySelector('h1'));
    const paragraph = copy.querySelector('p');
    const pointer = {x:.5,y:.5,force:0,wake:0};
    let travel = innerHeight, extra = 0;
    const example = copy.querySelector('.example-link');
    const description = card.querySelector('.ag-clay-copy');
    let rectsCache = null;
    let lastScrollY = -1;
    function readRects() {
      const sy = window.scrollY;
      if (rectsCache && sy === lastScrollY) return rectsCache;
      lastScrollY = sy;
      const copyRect = copy.getBoundingClientRect();
      const right = Math.max(
        titleText.getBoundingClientRect().right,
        paragraph.getBoundingClientRect().right,
        example.getBoundingClientRect().right
      );
      rectsCache = {
        hero: hero.getBoundingClientRect(),
        apex: apex.getBoundingClientRect(),
        dock: dock.getBoundingClientRect(),
        copy: copyRect,
        image: image.getBoundingClientRect(),
        heading: heading.getBoundingClientRect(),
        description: description.getBoundingClientRect(),
        card: card.getBoundingClientRect(),
        right,
      };
      return rectsCache;
    }
    const invalidateRects = () => { rectsCache = null; };
    function path(p, time) {
      const r = readRects();
      return transfer(p, time, r.hero, r.apex, r.dock, r.copy, r.image, pointer, travel, r.right, r.heading, r.description, r.card.top);
    }
    media.add('(prefers-reduced-motion: reduce)', () => {
      const draw = () => { invalidateRects(); layers[0].paint(path(0, 0)); };
      draw();
      window.addEventListener('resize', draw);
      return () => {
        window.removeEventListener('resize', draw);
        layers[0].hide();
      };
    });
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const state = getSurface(hero);
      const journey = serviceJourney(stack,orb,dock);
      const canvas = stage.current;
      const target = {...pointer};
      const events = new AbortController();
      const options = {passive:true,signal:events.signal};
      const intro = hero.parentElement;
      const glassMove = event => {
        const rect = image.getBoundingClientRect();
        image.style.setProperty('--glass-x',String(2*(event.clientX-rect.left)/rect.width-1));
        image.style.setProperty('--glass-y',String(2*(event.clientY-rect.top)/rect.height-1));
      };
      const glassReset = () => {
        image.style.removeProperty('--glass-x');
        image.style.removeProperty('--glass-y');
      };
      image.addEventListener('pointermove',glassMove,options);
      image.addEventListener('pointerleave',glassReset,options);
      image.addEventListener('pointercancel',glassReset,options);
      const move = e => {
        if (!e.isPrimary) return;
        target.x = e.clientX/innerWidth;
        target.y = e.clientY/innerHeight;
        if (!target.force) {
          pointer.x = target.x;
          pointer.y = target.y;
          pointer.wake = 0;
        }
        target.force = 1;
      };
      for (const name of ['pointermove','pointerdown']) intro.addEventListener(name,move,options);
      for (const name of ['pointerleave','pointercancel','pointerup']) {
        intro.addEventListener(name,()=>{target.force=0;},options);
      }
      let scene, cancelled = false, sceneLoaded = false;
      const loadScene = () => {
        if (sceneLoaded || cancelled) return;
        sceneLoaded = true;
        import('./transitionScene').then(({transitionScene})=>{
          if (!cancelled) scene=transitionScene(canvas);
        });
      };
      for (const ev of ['scroll', 'wheel', 'touchstart', 'pointerdown', 'pointermove']) {
        window.addEventListener(ev, loadScene, { passive: true, once: true, signal: events.signal });
      }
      const narrow = () => window.innerWidth <= 900;
      // End before the card becomes sticky so the sphere can travel with it.
      function distance() {
        const center = image.offsetTop + dock.offsetTop;
        const top = Math.max(narrow() ? -image.offsetTop : 86, innerHeight*.64-center);
        // Spend the additional sticky distance on the bounces only.
        extra = parseFloat(getComputedStyle(hero.closest('.intro-stage'),'::after').height)*(narrow() ? .55 : .65);
        travel = stack.getBoundingClientRect().top + scrollY - top - extra;
        journey.measure(travel+extra);
        return travel + extra;
      }

      function position() {
        const pixels = state.p*(travel+extra);
        const split = travel*.32 + extra;
        const p = state.p >= 1 ? 1 : pixels < split
          ? .32*pixels/split : (pixels-extra)/travel;
        const landed = p >= 1;
        if (!landed) journey.reset();
        const flying = p > 0 && !landed;
        if (p > 0) {
          image.style.setProperty('--arch-light',ease(p,.81,.99).toFixed(3));
          hero.classList.add('orb-away');
          const fade = ease(p,.025,.135);
          hero.style.setProperty('--mark-opacity',String(1-fade));
          hero.style.setProperty('--feet-opacity',String(1-ease(p,.045,.135)));
        } else if (hero.classList.contains('orb-away')) {
          image.style.setProperty('--arch-light','0');
          hero.classList.remove('orb-away');
          hero.style.setProperty('--mark-opacity','1');
          hero.style.setProperty('--feet-opacity','1');
        }

        orb.hidden = !flying;
        if (landed) {
          drawServices();
          layers.forEach(layer => layer.hide());
          return;
        }
        const r = readRects();
        const right = r.right;
        const trajectory = path(p,state.time || 0);
        if (p === 0 && state.introStarted && !hero.classList.contains('intro-finished')) {
          arriveOnWave(mark, baseNodes, apex, trajectory, (performance.now() - state.introStarted) / 1000);
        }
        if (p > 0) {
          const space = ease(p,.28,.39);
          copy.style.transform = 'scale('+(1-space*(narrow() ? .055 : .045))+')';
          // Reflected cyan peaks as the sphere passes the glass, then warms the floor.
          const pass = ease(p,.904,.94)*(1-ease(p,.94,.97));
          image.style.setProperty('--lens-refract',String(pass+.32*ease(p,.954,1)));
          image.style.setProperty('--lens-turn',`${-6*pass}deg`);
          image.style.setProperty('--floor-shadow',String(ease(p,.949,.969)));
          const {x,y,diameter,contact,flightOpacity} = trajectory;
          // The original photographed node travels with the sphere until its
          // material is seamlessly handed to the live 3D renderer.
          const anchor = r.apex;
          apex.style.setProperty('--apex-flight-x', `${x - anchor.left - anchor.width / 2}px`);
          apex.style.setProperty('--apex-flight-y', `${y - anchor.top - anchor.height / 2}px`);
          apex.style.setProperty('--apex-flight-scale', String(diameter / Math.max(1, anchor.width)));
          apex.style.setProperty('--apex-flight-opacity', String(1 - ease(p, .052, .075)));
          orb.style.clipPath = 'none';
          orb.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${diameter/100})`;
          orb.style.setProperty('--contact',String(contact));
          orb.style.opacity=String(trajectory.reveal * flightOpacity);
        } else if (copy.style.transform) {
          copy.style.removeProperty('transform');
        }
        if(scene && !scene.context.isContextLost()){
          scene.paint(p,state.time || 0,trajectory,right,
            r.copy,r.heading,r.card,r.image);
          canvas.style.visibility='visible';
          orb.hidden=true;
          layers.forEach(layer=>layer.hide());
        } else {
          canvas.style.visibility='hidden';
          for (const layer of layers) layer.paint(trajectory);
        }
      }

      function drawServices() {
        const finished = journey.draw(travel + extra, scene);
        const visible = !finished && scene && !scene.context.isContextLost();
        canvas.style.visibility = visible ? 'visible' : 'hidden';
        if (!visible) canvas.style.clipPath = 'none';
      }

      let mobileAcc = 0;
      const tick = (_,ms) => {
        if (document.hidden) return;
        const dt = Math.min(ms, 80);
        if (narrow() && state.p === 0 && !scene) {
          mobileAcc += dt;
          if (mobileAcc < 50) return;
          state.time = (state.time || 0) + mobileAcc / 1000;
          mobileAcc = 0;
        } else {
          state.time = (state.time || 0) + dt / 1000;
        }
        if (state.p>=1) {
          drawServices();
          return;
        }
        const follow=1-Math.exp(-dt*.012);
        const speed = gsap.utils.clamp(-1,1,(target.x-pointer.x)*7);
        pointer.wake += (speed-pointer.wake)*(1-Math.exp(-dt*.006));
        for(const key of ['x','y','force']) pointer[key]+=(target[key]-pointer[key])*follow;
        position();
      };
      window.addEventListener('resize', invalidateRects, { passive: true, signal: events.signal });
      gsap.ticker.add(tick);
      card.classList.add('orb-active');
      const tween = gsap.to(state,{
        p:1,ease:'none',
        onUpdate:() => { if (state.p===0 || state.p===1) position(); },
        scrollTrigger:{
          start:0,end:distance,scrub:true,
          onRefresh:() => { invalidateRects(); position(); },
        },
      });
      position();
      return () => {
        copy.style.removeProperty('transform');
        events.abort();
        cancelled=true;
        journey.dispose();
        scene?.dispose();
        canvas.style.visibility='hidden';
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.ticker.remove(tick);
        state.p = 0;
        hero.classList.remove('orb-away');
        glassReset();
        for (const key of ['--arch-light','--lens-turn','--lens-refract','--floor-shadow']) {
          image.style.removeProperty(key);
        }
        card.classList.remove('orb-active');
        dock.classList.remove('is-landed');
        orb.hidden = true;
        layers.forEach(layer=>layer.hide());
        hero.style.removeProperty('--mark-opacity');
        hero.style.removeProperty('--feet-opacity');
        for (const key of ['--apex-flight-x','--apex-flight-y','--apex-flight-scale','--apex-flight-opacity']) apex.style.removeProperty(key);
      };
    });
    return () => media.revert();
  },[]);
  return <>
    <canvas ref={stage} aria-hidden="true" className="transition-scene" />
    <span ref={flight} hidden aria-hidden="true" className="bridge-orb orb-flight" />
  </>;
}

export function OrbLanding() {
  return <span className="bridge-orb orb-dock" aria-hidden="true" />;
}

// The desk, the descending wave, and the service photographs share one orb.
export function ServiceOrbBridge() {
  const stage = useRef(null);
  const flight = useRef(null);
  const wave = useRef(null);
  useEffect(() => {
    const stack = document.querySelector('.ag-clay-stack');
    const dock = stack?.querySelector('.orb-dock');
    const orb = flight.current;
    const canvas = stage.current;
    const waveSvg = wave.current;
    const heroStage = document.querySelector('.desk-intro-stage');
    const hero = heroStage?.querySelector('.desk-intro');
    const desk = hero?.querySelector('[data-desk-scene]');
    const art = desk?.parentElement;
    const copy = hero?.querySelector('.intro-inner');
    const services = stack?.closest('.ag-clay-section');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (!dock || !desk || !copy || !services || !document.querySelector('.ag-journey-svg')) return;
    const card = dock.closest('.ag-clay-card');
    const lanes = [...waveSvg.querySelectorAll('path')];
    const journey = serviceJourney(stack, orb, dock, { seatedOnEntry: true });
    let start, reveal, travel, pinStart, close, wide, edgeBall, departure;
    let cancelled = false;
    let scene;
    let loading = false;
    let lastHeroScroll = -1, lastHeroScene;

    function measure() {
      lastHeroScroll = -1;
      const w = hero.clientWidth;
      const heroHeight = hero.offsetHeight;
      hero.style.setProperty('--desk-hero-height', `${heroHeight}px`);
      const panelTop = services.getBoundingClientRect().top + scrollY;
      // The panel and the sticky stage overlap by one stable viewport.
      const heroBottom = heroStage.getBoundingClientRect().bottom + scrollY;
      const h = Math.max(1, heroBottom - panelTop);
      reveal = panelTop - h;
      pinStart = Math.max(0, heroHeight - h);
      travel = Math.max(1, reveal - pinStart);
      const width = art.offsetWidth;
      close = { left: art.offsetLeft - width * .49, top: art.offsetTop - pinStart, scale: width / 1672 };
      const scale = Math.min(w * .935 / 1672, (h - 108) / 941, close.scale * .84);
      wide = { left: (w - 1672 * scale) / 2, top: 84 + (h - 100 - 941 * scale) * .42, scale };
      edgeBall = deskFrame(exitDesk, close, wide);
      departure = pinStart + exitDesk * travel;
      const stackTop = stack.getBoundingClientRect().top + scrollY;
      const image = dock.parentElement;
      const seatHeight = image.offsetTop + dock.offsetTop;
      // Reserve a downward run into the opening even on short, wide screens.
      const arrival = Math.max(h * .76, edgeBall.y + edgeBall.size * 2);
      start = stackTop - Math.max(88, arrival - seatHeight);
      journey.measure(start);
      waveSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      lanes.forEach((path, i) => {
        const u = i / (lanes.length - 1) - .5;
        const spread = Math.min(w * .13, 148);
        let d = '';
        for (let j = 0; j <= 72; j++) {
          const y = h * j / 72;
          const fold = .62 + .33 * Math.sin(j / 72 * Math.PI * 3 + u * 3);
          const x = waveX(y, edgeBall, w, h) + u * spread * fold;
          d += `${j ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
        }
        path.setAttribute('d', d);
      });
    }
    function loadScene() {
      if (loading) return;
      loading = true;
      import('./transitionScene').then(({ transitionScene }) => {
        if (!cancelled) scene = transitionScene(canvas);
      }).catch(() => {});
    }
    function renderOrb(ball) {
      const { x, y, size, height = 0, squash = 0, shadow = 0, rotation = 0 } = ball;
      if (scene && !scene.context.isContextLost()) {
        orb.hidden = true;
        scene.paintServiceOrb({ x, y, size, height, squash, shadow, rotation, cardIndex:0 });
        canvas.style.visibility = 'visible';
      } else {
        canvas.style.visibility = 'hidden';
        orb.hidden = false;
        orb.style.clipPath = 'none';
        orb.style.opacity = '1';
        orb.style.removeProperty('--planet-mix');
        orb.style.setProperty('--contact', String(shadow * Math.max(0, 1 - height/size)));
        orb.style.transform = `translate3d(${x}px,${y + squash * size/2}px,0) translate(-50%,-50%) scale(${size/100}) scale(${1+squash*.6},${1-squash})`;
      }
    }

    function drawHero(y) {
      const p = Math.max(0, (y - pinStart) / travel);
      const flight = Math.max(0, (y - reveal) / Math.max(1, start - reveal));
      const frame = deskFrame(p, close, wide);
      const lift = ease(flight, 0, .68) * innerHeight * .085;
      art.style.transform = `translate3d(${frame.left-close.left}px,${frame.top-close.top-lift}px,0) scale(${frame.scale/close.scale})`;
      hero.style.setProperty('--desk-recede', String(ease(p, .21, .47)));
      copy.inert = p >= .47;
      const away = p > 0;
      if (desk.dataset.orbAway !== String(away)) desk.dataset.orbAway = String(away);
      if (!away) {
        waveSvg.style.visibility = 'hidden';
        orb.hidden = true;
        canvas.style.visibility = 'hidden';
        return;
      }
      loadScene();
      // The ribbon stays behind the incoming panel. Only the sphere crosses it.
      const opacity = ease(p, .52, .72) * (1 - ease(flight, 0, .87));
      waveSvg.style.visibility = opacity > .005 ? 'visible' : 'hidden';
      waveSvg.style.opacity = String(opacity);
      if (p <= exitDesk) {
        renderOrb(frame);
        return;
      }
      const target = journey.archTarget();
      target.y -= start - y;
      const t = Math.max(0, (y - departure) / Math.max(1, start - departure));
      renderOrb(leaveDesk(t, edgeBall, hero.clientWidth, innerHeight, target));
    }

    function tick() {
      const y = scrollY;
      if (y < start) {
        journey.reset();
        if (y !== lastHeroScroll || scene !== lastHeroScene) {
          drawHero(y);
          lastHeroScroll = y;
          lastHeroScene = scene;
        }
        return;
      }
      if (lastHeroScroll !== -1) {
        // Also handle anchor jumps and pages restored below the hero.
        drawHero(start);
        lastHeroScroll = -1;
      }
      if (desk.dataset.orbAway !== 'true') desk.dataset.orbAway = 'true';
      waveSvg.style.visibility = 'hidden';
      loadScene();
      const finished = journey.draw(start, scene);
      canvas.style.visibility = !finished && scene && !scene.context.isContextLost() ? 'visible' : 'hidden';
    }
    const observer = new ResizeObserver(measure);
    function syncMotion() {
      if (!motion.matches) {
        card.classList.add('orb-active');
        measure();
        observer.observe(hero);
        observer.observe(art);
        observer.observe(stack);
        observer.observe(services);
        window.addEventListener('resize', measure);
        gsap.ticker.add(tick);
        return;
      }
      gsap.ticker.remove(tick);
      observer.disconnect();
      window.removeEventListener('resize', measure);
      journey.reset();
      card.classList.remove('orb-active');
      hero.style.removeProperty('--desk-recede');
      hero.style.removeProperty('--desk-hero-height');
      art.style.removeProperty('transform');
      copy.inert = false;
      delete desk.dataset.orbAway;
      orb.hidden = true;
      canvas.style.visibility = waveSvg.style.visibility = 'hidden';
    }
    syncMotion();
    motion.addEventListener('change', syncMotion);
    return () => {
      cancelled = true;
      motion.removeEventListener('change', syncMotion);
      gsap.ticker.remove(tick);
      observer.disconnect();
      window.removeEventListener('resize', measure);
      journey.dispose();
      scene?.dispose();
      card.classList.remove('orb-active');
      hero.style.removeProperty('--desk-recede');
      hero.style.removeProperty('--desk-hero-height');
      art.style.removeProperty('transform');
      copy.inert = false;
      delete desk.dataset.orbAway;
      orb.hidden = true;
    };
  }, []);
  return <>
    <svg ref={wave} aria-hidden="true" className="desk-transfer-wave" preserveAspectRatio="none">
      <defs>
        <linearGradient id="desk-wave-ink" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#00c4d4" stopOpacity=".15"/>
          <stop offset=".45" stopColor="#1298c2" stopOpacity=".9"/>
          <stop offset="1" stopColor="#6959ec" stopOpacity=".13"/>
        </linearGradient>
      </defs>
      {Array.from({length:25}, (_, i) => (
        <path key={i} fill="none" stroke="url(#desk-wave-ink)" strokeWidth={i === 12 ? 1.6 : 1.5}
          strokeLinecap="round" strokeDasharray={i === 12 ? 'none' : '.35 6'}
          strokeDashoffset={i * 3.7} opacity={1 - Math.abs(i-12) / 13} />
      ))}
    </svg>
    <canvas ref={stage} aria-hidden="true" className="transition-scene" />
    <span ref={flight} hidden aria-hidden="true" className="bridge-orb orb-flight" />
  </>;
}
