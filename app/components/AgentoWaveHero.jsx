'use client';

import { useEffect, useRef } from 'react';
import { getSurface } from './waveContact';

const symbol = '/assets/img/agento-marca-3d.webp';
const width = 1324;
const height = 1188;
const nodes = [
  { name: 'blue', className: 'wave-base wave-blue', x: 186, y: 961, rx: 131, ry: 139 },
  { name: 'violet', className: 'wave-base wave-violet', x: 1108, y: 1004, rx: 156, ry: 153 },
  { name: 'cyan', className: 'wave-apex', x: 663, y: 227, rx: 171, ry: 151 },
];

function MarkNode({ className, x, y, rx, ry }) {
  return <span className={className} style={{
    left: `${x / width * 100}%`, top: `${y / height * 100}%`,
    width: `${rx * 2 / width * 100}%`, height: `${ry * 2 / height * 100}%`,
  }}>
    <svg viewBox={`${x - rx} ${y - ry} ${rx * 2} ${ry * 2}`}>
      <image href={symbol} width={width} height={height} />
    </svg>
    <span className="wave-node-surface" />
  </span>;
}

export default function AgentoWaveHero() {
  const root = useRef(null);

  useEffect(() => {
    const host = root.current;
    const image = host.querySelector('img');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let cancelled = false, doneTimer;
    const finish = () => {
      clearTimeout(doneTimer);
      host.classList.add('intro-finished');
    };
    const onScroll = () => {
      if (window.scrollY > 0) finish();
    };
    const onMotion = () => {
      if (motion.matches) finish();
    };
    if (window.scrollY > 0 || motion.matches) finish();
    window.addEventListener('scroll', onScroll, { passive: true });
    motion.addEventListener('change', onMotion);
    image.decode().then(() => {
      if (cancelled) return;
      getSurface(host).introStarted = performance.now();
      host.classList.add('is-ready');
      if (!host.classList.contains('intro-finished')) doneTimer = window.setTimeout(finish, 2780);
    }).catch(() => {
      if (!cancelled) finish();
    });
    return () => {
      cancelled = true;
      clearTimeout(doneTimer);
      window.removeEventListener('scroll', onScroll);
      motion.removeEventListener('change', onMotion);
    };
  }, []);

  return <>
    <canvas className="wave-folds" aria-hidden="true" />
    <div ref={root} className="hero-wave" aria-hidden="true">
      <div className="wave-mark">
        <img className="wave-complete" src={symbol} width={width} height={height} alt="" fetchPriority="high" draggable="false" />
        <svg className="wave-poster" viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <mask id="agMarkBody" maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
              <rect width={width} height={height} fill="white" />
              {nodes.map(({name, x, y, rx, ry}) => <ellipse key={name} cx={x} cy={y} rx={rx - 3} ry={ry - 3} fill="black" />)}
            </mask>
            <mask id="agMarkReveal" maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
              <g fill="none" stroke="white" strokeLinecap="round" strokeLinejoin="round">
                <path className="wave-reveal-left" pathLength="1" d="M186 961 L663 227" strokeWidth="320" />
                <path className="wave-reveal-right" pathLength="1" d="M1108 1004 L663 227" strokeWidth="330" />
                <path className="wave-reveal-bridge" pathLength="1" d="M186 961 C420 665 690 690 1108 1004" strokeWidth="320" />
              </g>
              <rect className="wave-reveal-finish" width={width} height={height} fill="white" />
            </mask>
          </defs>
          <g mask="url(#agMarkBody)">
            <image href={symbol} width={width} height={height} mask="url(#agMarkReveal)" />
          </g>
        </svg>
        {nodes.map(node => <MarkNode key={node.name} {...node} />)}
      </div>
    </div>
  </>;
}
