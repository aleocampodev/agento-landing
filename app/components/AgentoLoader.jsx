'use client';

import { useEffect, useState } from 'react';

export default function AgentoLoader() {
  const [phase, setPhase] = useState('idle'); // idle | active | exiting | done

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setPhase('done');
      return;
    }

    try {
      if (sessionStorage.getItem('agento_loader_v2') === '1') {
        setPhase('done');
        return;
      }
      sessionStorage.setItem('agento_loader_v2', '1');
    } catch {
      // Ignore storage restrictions
    }

    setPhase('active');
    const exitTimer = setTimeout(() => setPhase('exiting'), 920);
    const doneTimer = setTimeout(() => setPhase('done'), 1620);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'idle' || phase === 'done') return null;

  return (
    <div
      className={`agento-loader${phase === 'exiting' ? ' is-exiting' : ''}`}
      aria-hidden="true"
    >
      <div className="agento-loader-line" />
      <img
        src="/assets/img/agento-simbolo.png"
        alt=""
        className="agento-loader-bgmark"
      />
      <div className="agento-loader-phrase">
        <span className="al-w1">Agento</span>
        <span className="al-sep">·</span>
        <span className="al-w2">Hecho para vender</span>
      </div>
    </div>
  );
}
