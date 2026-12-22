import { useEffect, useRef, useState } from 'react';

const scenes = [
  ['Miga Taller','Recién horneados','Ver caja de 6','¿Puedo recoger los croissants hoy?','Sí, te guardamos una caja hasta las 6.'],
  ['Alba Botánica','Vitamina C','Consultar envío','¿Envían el sérum a Cali?','Sí, el envío está incluido.'],
  ['Casa Niebla','Escápate al bosque','Ver disponibilidad','¿Hay cabaña para dos el sábado?','Sí, con desayuno para dos.'],
];

export function Reel({close}){
  const video=useRef(null);
  const [index,setIndex]=useState(0);
  const [chat,setChat]=useState(false);
  const [paused,setPaused]=useState(true);
  const [error,setError]=useState(false);
  const [brand,title,action,question,answer]=scenes[index];
  function play(){video.current.play().catch(()=>setPaused(true))}
  useEffect(()=>{
    const el=video.current;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) play();
    const obs=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)el.pause()});
    obs.observe(el);
    return ()=>obs.disconnect();
  },[]);
  return <div className="orbit-reel" role="group" aria-label="Videos interactivos" onPointerDown={e=>e.stopPropagation()}>
    <video ref={video} muted playsInline loop preload="auto" aria-label="Reel de panadería, belleza y turismo"
      onPlay={()=>setPaused(false)} onPause={()=>setPaused(true)} onError={()=>setError(true)}
      onTimeUpdate={e=>{
        const t=e.currentTarget.currentTime;
        setIndex(Math.min(2,Math.floor(t/3.2)));
        e.currentTarget.parentElement.style.setProperty('--progress',String(t/9.6));
      }}>
      <source src="/assets/agento-reel.webm" type="video/webm"/>
      <source src="/assets/agento-reel.mp4" type="video/mp4"/>
    </video>
    <div className="reel-bar"/>
    <button className="reel-close" aria-label="Cerrar reel" onClick={close}>×</button>
    {!chat && !error && <button className="reel-pause" aria-label={paused?'Reproducir':'Pausar'} onClick={()=>paused?play():video.current.pause()}>{paused?'▶':'Ⅱ'}</button>}
    <div className="reel-copy" key={index}>
      <small>{brand} · Demo</small>
      {chat ? <><p>{question}</p><p>{answer}</p></> : <strong>{title}</strong>}
      <button onClick={()=>{if(chat){setChat(false);play()}else{video.current.pause();setChat(true)}}}>{chat?'Volver al reel':action+' ↗'}</button>
      <span>Del video al chat con el producto elegido.</span>
    </div>
  </div>
}

const examples = {
  'service-visibilidad': ['quote', '3 unidades × $18.000', 'Total   $54.000'],
  'mkt-06': ['calendar', 'Viernes 18', 'Cita confirmada  ✓'],
  'mkt-12': ['web', 'Plan para dos', 'Incluye desayuno   ✓'],
};

export function OrbitPhoto({card}){
  const example = examples[card.asset];
  if (!example) return <img src={card.img} alt="" width={280} height={144} loading="lazy" decoding="async" draggable="false" />;
  const [type,first,last]=example;
  return <svg aria-hidden="true" viewBox="0 0 280 144" style={{width:'100%',height:'100%',background:'color-mix(in srgb,var(--card-accent) 10%, white)'}}>
    <rect x="26" y="13" width="228" height="118" fill="white" rx="16"/>
    <g fill="var(--card-accent)">
    {type === 'calendar' ? <><rect x="45" y="29" width="38" height="32" rx="6"/><path d="M46 39h36M54 27v9M74 27v9" stroke="white" strokeWidth="3"/></> :
      type === 'web' ? <><rect x="44" y="28" width="72" height="37" rx="5"/><path d="M45 38h70M53 33h3m4 0h3m4 0h3" stroke="white" strokeWidth="2"/></> :
      <text x="45" y="59" fontSize="36" fontWeight="bold">$</text>}

    </g>
    <text x="44" y="86" fontSize="14" fontWeight="700" fill="#171931">{first}</text>
    <text x="44" y="111" fontSize="13" fontWeight="600" fill="var(--card-accent)">{last}</text>
  </svg>
}
