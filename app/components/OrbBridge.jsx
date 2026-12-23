'use client';

import { useEffect, useRef } from 'react';
import { getSurface, transfer, drawFolds, ease, arriveOnWave } from './waveContact';
import { serviceJourney } from './serviceJourney';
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

// Keep the existing service-card journey independent of the new desk hero.
export function ServiceOrbBridge() {
  const stage = useRef(null);
  const flight = useRef(null);
  useEffect(() => {
    const stack = document.querySelector('.ag-clay-stack');
    const dock = stack?.querySelector('.orb-dock');
    const orb = flight.current;
    const canvas = stage.current;
    if (!dock || !document.querySelector('.ag-journey-svg') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const card = dock.closest('.ag-clay-card');
    card.classList.add('orb-active');
    const journey = serviceJourney(stack, orb, dock);
    let start = 0;
    let cancelled = false;
    let scene;
    let loading = false;
    function measure() {
      start = stack.getBoundingClientRect().top + scrollY - Math.max(80, innerHeight * .20);
      journey.measure(start);
    }
    function tick() {
      if (scrollY < start) {
        journey.reset();
        orb.hidden = true;
        canvas.style.visibility = 'hidden';
        return;
      }
      if (!loading) {
        loading = true;
        import('./transitionScene').then(({ transitionScene }) => {
          if (!cancelled) scene = transitionScene(canvas);
        });
      }
      const finished = journey.draw(start, scene);
      canvas.style.visibility = !finished && scene && !scene.context.isContextLost() ? 'visible' : 'hidden';
    }
    measure();
    window.addEventListener('resize', measure);
    gsap.ticker.add(tick);
    return () => {
      cancelled = true;
      gsap.ticker.remove(tick);
      window.removeEventListener('resize', measure);
      journey.dispose();
      scene?.dispose();
      card.classList.remove('orb-active');
      orb.hidden = true;
    };
  }, []);
  return <>
    <canvas ref={stage} aria-hidden="true" className="transition-scene" />
    <span ref={flight} hidden aria-hidden="true" className="bridge-orb orb-flight" />
  </>;
}
