'use client';

import { useEffect, useRef } from 'react';

const WIDTH = 1200;
const HEIGHT = 125;
const STRANDS = 24;
const SAMPLES = 76;
const TAU = Math.PI * 2;

function waveGeometry(phase) {
  const strands = Array.from({ length: STRANDS }, () => []);
  const ribs = [];

  for (let i = 0; i < SAMPLES; i++) {
    const u = i / (SAMPLES - 1);
    const x = (u * WIDTH).toFixed(1);
    const swell = TAU * 1.65 * u - phase;
    const center = 64 + 19 * Math.sin(swell + .3)
      + 7 * Math.sin(TAU * .75 * u - phase * .5 + .8);
    const twist = TAU * .85 * u - phase * .5 + .25;
    const breadth = (22 + 7 * Math.sin(swell * .65)) * Math.cos(twist);

    for (let row = 0; row < STRANDS; row++) {
      const v = 2 * row / (STRANDS - 1) - 1;
      const fold = 4 * (1 - v * v) * Math.sin(twist + v * 1.4);
      strands[row].push(`${x},${(center + breadth * v + fold).toFixed(1)}`);
    }

    if (i % 2 === 0) {
      ribs.push(`M${strands[0][i]} L${strands[STRANDS - 1][i]}`);
    }
  }

  return { strands: strands.map(points => points.join(' ')), ribs: ribs.join(' ') };
}

const initial = waveGeometry(0);

export default function FooterWave() {
  const root = useRef(null);

  useEffect(() => {
    const svg = root.current;
    const strands = svg.querySelectorAll('polyline');
    const ribs = svg.querySelector('.foot-wave-ribs');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let frame = 0;
    let previous = 0;
    let phase = 0;

    function draw() {
      const geometry = waveGeometry(phase);
      strands.forEach((strand, i) => strand.setAttribute('points', geometry.strands[i]));
      ribs.setAttribute('d', geometry.ribs);
    }

    function tick(now) {
      if (previous) phase += Math.min(now - previous, 50) * .00085;
      previous = now;
      draw();
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      const animate = visible && !motion.matches && !document.hidden;
      if (animate && !frame) {
        previous = 0;
        frame = requestAnimationFrame(tick);
      } else if (!animate && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(svg);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return <svg ref={root} className="foot-wave" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="foot-ink">
        <stop stopColor="#36e9ef" stopOpacity=".2" />
        <stop offset=".27" stopColor="#36e9ef" />
        <stop offset=".59" stopColor="#587aff" />
        <stop offset=".85" stopColor="#ae8aff" />
        <stop offset="1" stopColor="#945fff" stopOpacity=".2" />
      </linearGradient>
    </defs>
    <g stroke="url(#foot-ink)" fill="none">
      <path className="foot-wave-ribs" d={initial.ribs} strokeWidth=".5" opacity=".25" />
      {initial.strands.map((points, i) => <polyline key={i} points={points} strokeWidth=".8" />)}
    </g>
  </svg>;
}
