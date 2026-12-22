'use client';

import { useEffect, useRef, useState } from 'react';

import { getSurface, ease } from './waveContact';
import { OrbitPhoto, Reel } from './OrbitMedia';

const TAU = Math.PI * 2;

// Staggered latitude rings. Every image has a specific commercial takeaway.
const rings = [
  [0, [
    ['orbit/videos-interactivos.webp','Videos interactivos','En tus videos, el cliente puede elegir qué le interesa y pasar directo a la oferta.'],
    ['orbit/anuncio-reserva.webp','Del anuncio a la reserva','Quien ve tu cabaña en redes puede consultar fechas sin volver a buscar el alojamiento.'],
    ['editorial-web','Tu marca, tus activos','El dominio, la web y las cuentas quedan a tu nombre. Si cambias de proveedor, te los llevas.'],
    ['orbit/respuestas.webp','Respuestas con respaldo','Agento consulta tu catálogo antes de responder sobre precios y disponibilidad.'],
    ['orbit/aprendizaje.webp','Aprender de cada venta','Cruzamos las dudas del chat con las búsquedas en Google para ajustar tu oferta.'],
    ['demo-catering.webp','Cotizaciones a medida','Tu cliente elige el menú y el número de invitados. El precio se ajusta al instante.'],
    ['orbit/equipo.webp','Un solo equipo','Quienes crean el contenido también diseñan lo que pasa después del clic.'],
    ['service-visibilidad','Cotizar al instante','El cliente calcula el precio con tus reglas antes de escribirte.'],
  ]],
  [-1.14, [
    ['orbit/ventas-pausa.webp','Ventas en pausa','Detectamos qué frenó la compra para retomar la conversación con una respuesta útil.'],
    ['editorial-pedidos','Sin repetir datos','El producto y la cantidad elegidos en la web llegan contigo a WhatsApp.'],
    ['orbit/pregunta-clic.webp','La pregunta detrás del clic','Si muchos preguntan por el envío, mostramos el costo antes de que tengan que escribir.'],
    ['orbit/venta-rastreable.webp','Una venta rastreable','Podemos seguir el recorrido desde la publicación hasta la confirmación del pedido.'],
  ]],
  [-.59, [
    ['orbit/confirmacion.webp','Compra confirmada','Al pagar, el cliente recibe la confirmación en el mismo chat donde hizo su pedido.'],
    ['orbit/identidad.webp','Una sola voz','La promesa que haces en redes coincide con lo que ofrecen tu web y tu chat.'],
    ['orbit/video-chat.webp','Del video al chat','Al tocar el reel, el cliente abre WhatsApp con el producto elegido. No necesita explicar qué vio.'],
    ['orbit/metricas.webp','Más allá de los likes','Un reel puede tener mil vistas. Te mostramos cuántas consultas y pedidos nacieron de él.'],
    ['orbit/decisiones.webp','Decisiones semanales','Cada semana recibes las dudas que más se repiten y qué cambiaríamos en tu oferta.'],
    ['orbit/web-medida.webp','Web a tu medida','Diseñamos la página alrededor de cómo vendes, ya sea por reserva, pedido o cotización.'],
    ['orbit/reservas-chat.webp','Reservas en el chat','Tu cliente elige una fecha y recibe la confirmación en la misma conversación.'],
  ]],
  [.59, [
    ['orbit/mejoras.webp','Mejoras paso a paso','Usamos las preguntas de tus clientes para decidir qué aclarar primero en la web.'],
    ['orbit/formularios.webp','Menos formularios','Preguntamos solo lo necesario para ofrecer una opción y un precio.'],
    ['orbit/compra-guiada.webp','Una compra guiada','El cliente puede preguntar por un producto del video y recibir el enlace para comprarlo.'],
    ['orbit/atencion-nocturna.webp','Mientras descansas','Tu catálogo sigue disponible para consultas por WhatsApp fuera del horario de atención.'],
    ['orbit/seguimiento-contexto.webp','Seguimiento con contexto','Si una compra se detiene, retomamos la duda que quedó sin resolver.'],
    ['editorial-why','El siguiente paso','Al confirmar una reserva, enviamos la ubicación y los detalles de llegada en el mismo chat.'],
    ['mkt-06','Pedidos con horario','Tus clientes eligen cuándo recoger su pedido según la disponibilidad de tu negocio.'],
  ]],
  [1.14, [
    ['orbit/precios.webp','Precios bajo control','Tú defines las tarifas que se usan en las cotizaciones y las respuestas del chat.'],
    ['orbit/audio.webp','Desde un audio','El cliente puede explicar por voz lo que busca y recibir opciones de tu catálogo.'],
    ['editorial-canales','Una oferta compartida','Cuando cambia una tarifa, actualizamos la oferta en la web y en el chat.'],
    ['mkt-12','Una oferta clara','Mostramos qué incluye tu servicio y cuánto cuesta antes de pedir datos de contacto.'],
  ]],
];
const SPHERE_CARDS = rings.flatMap(([lat,items])=>items.map(([asset,title,caption],i)=>({
  id:title,title,asset,caption,lat,lon:TAU*(i+(Math.abs(lat)===.59 ? .5 : 0))/items.length,
  img:'/assets/img/'+asset+(asset.endsWith('.webp')?'':'.webp'),color:['#007e89','#174ccc','#7133d9'][i%3],
})));

function shortestAngleDiff(from, to) {
  let diff = ((to - from + Math.PI) % TAU) - Math.PI;
  if (diff < -Math.PI) diff += TAU;
  return diff;
}

export default function WhyAgentoShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);

  const [expanded,setExpanded] = useState(null);
  const stageRef = useRef(null);
  const viewportRef = useRef(null);
  const canvasRef = useRef(null);
  const cardRefs = useRef([]);
  const ctrlRef = useRef({
    rotY: 0,
    rotX: 0.1,
    velY: 0,
    velX: 0,
    targetY: null,
    targetX: null,
    dragging: false,
    lastX: 0,
    lastY: 0,
    activeIdx: 0,
  });

  const focusAgentoCard = (idx) => {
    const card = SPHERE_CARDS[idx];
    if (!card) return;
    setActiveIdx(idx);
    setExpanded(idx);
    const c = ctrlRef.current;
    c.activeIdx = idx;
    c.targetY = -card.lon;
    c.targetX = card.lat;
    c.locked = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      c.rotY = c.targetY;
      c.rotX = c.targetX;
      c.redraw?.();
    }
    c.velY = 0;
    c.velX = 0;
  };

  useEffect(() => {
    const stage = stageRef.current;
    const viewport = viewportRef.current;
    const canvas = canvasRef.current;
    if (!stage || !viewport || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const opening = getSurface(viewport);
    let frame = 0;
    let near = !('IntersectionObserver' in window);
    let width = 800;
    let height = 450;
    let dpr = 1;

    function onResize() {
      // Measure the layout independently of the sphere entrance scale.
      width = Math.max(1, viewport.clientWidth);
      height = Math.max(1, viewport.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function onPointerDown(e) {
      if (!viewport.contains(e.target) || e.target.closest('.orbit-reel')) return;
      const c = ctrlRef.current;
      c.dragging = true;
      c.distance = 0;
      c.targetY = null;
      c.targetX = null;
      c.lastX = e.clientX;
      c.lastY = e.clientY;
      stage.classList.add('is-dragging');
    }

    function onPointerMove(e) {
      const c = ctrlRef.current;
      if (!c.dragging) return;
      const dx = e.clientX - c.lastX;
      const dy = e.clientY - c.lastY;
      c.lastX = e.clientX;
      c.lastY = e.clientY;
      c.distance += Math.hypot(dx,dy);
      if (c.distance < 5) return;
      if(c.locked) setExpanded(null);
      c.locked = false;
      c.rotY += dx * 0.0068;
      c.rotX = Math.max(-1.22, Math.min(1.22, c.rotX - dy * 0.0048));
      c.velY = dx * 0.004;
      c.velX = -dy * 0.0025;
      if (reduced) tick();
    }

    function onPointerUp() {
      const c = ctrlRef.current;
      if (!c.dragging) return;
      c.dragging = false;
      stage.classList.remove('is-dragging');
    }

    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('resize', onResize, { passive: true });

    function drawGlobe(cx, cy, R) {
      ctx.clearRect(0, 0, width, height);

      const sphereGrad = ctx.createRadialGradient(
        cx - R * 0.25,
        cy - R * 0.25,
        R * 0.08,
        cx,
        cy,
        R * 1.06
      );
      sphereGrad.addColorStop(0, 'rgba(244, 247, 255, 0.85)');
      sphereGrad.addColorStop(0.68, 'rgba(236, 240, 252, 0.42)');
      sphereGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.04, 0, TAU);
      ctx.fillStyle = sphereGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.01, 0, TAU);
      ctx.strokeStyle = 'rgba(0, 164, 195, 0.09)';
      ctx.lineWidth = 1;
      ctx.stroke();

    }

    let lastTime = 0;
    function tick() {
      frame = 0;
      if (!near || document.hidden) return;

      const c = ctrlRef.current;

      const now = performance.now();
      const dt = Math.min(3,(now-lastTime)/16.67);
      lastTime = now;
      const reveal = reduced ? 1 : opening.unfold ?? 1;
      const ready = reveal >= .995;
      if (stage.inert === ready) stage.inert = !ready;
      stage.style.setProperty('--orbit-ready',String(ease(reveal,.73,1)));
      if (!ready && c.locked) {
        c.locked=false;
        c.targetY=null;
        c.targetX=null;
        setExpanded(null);
      }
      if (!c.dragging) {
        if (c.targetY !== null) {
          const dy = shortestAngleDiff(c.rotY, c.targetY);
          const dx = (c.targetX ?? 0.1) - c.rotX;
          c.rotY += dy * (1-.91**dt);
          c.rotX += dx * (1-.91**dt);
          if (Math.abs(dy) < 0.003 && Math.abs(dx) < 0.003) {
            c.rotY = c.targetY;
            c.rotX = c.targetX ?? 0.1;
            c.targetY = null;
            c.targetX = null;
          }
        } else if (ready && !c.locked && !reduced && !c.hovered) {
          c.rotY += (c.velY + .00155)*dt;
          c.rotX = Math.max(-1.22, Math.min(1.22, c.rotX + c.velX*dt));
          c.velY *= .93**dt;
          c.velX *= .91**dt;
        }
      }

      const isMobile = width < 640;
      const R = isMobile
        ? Math.min(width * .447, height * .445)
        : Math.min(width * .42, height * .456);

      const yaw = c.rotY - .62*(1-ease(reveal,.04,.97));
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosX = Math.cos(c.rotX);
      const sinX = Math.sin(c.rotX);

      canvas.style.opacity = String(ease(reveal,.36,.94));
      drawGlobe(width / 2, height / 2, R);

      let closestAgento = c.activeIdx;
      let bestZ = -2;

      for (let i = 0; i < SPHERE_CARDS.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const item = SPHERE_CARDS[i];

        const rLat = Math.cos(item.lat);
        const sx = Math.sin(item.lon) * rLat;
        const sy = Math.sin(item.lat);
        const sz = Math.cos(item.lon) * rLat;

        const x1 = sx * cosY + sz * sinY;
        const z1 = -sx * sinY + sz * cosY;
        const y2 = sy * cosX - z1 * sinX;
        const z2 = sy * sinX + z1 * cosX;

        if (z2 > bestZ) {
          bestZ = z2;
          closestAgento = i;
        }

        const depth = (z2 + 1) / 2;
        // Latitude sets the release order. Longitude staggers neighbours.
        const delay = .045 + Math.abs(item.lat)*.205 + .075*(1-Math.cos(item.lon));
        const u = ease(reveal,delay,delay+.54);
        const travel = u + .045*Math.sin(u*Math.PI*2)*u;
        const arc = (1-u)*.38;
        const tx = (x1*Math.cos(arc)-y2*Math.sin(arc))*R*travel;
        const ty = (x1*Math.sin(arc)+y2*Math.cos(arc))*R*travel;
        // Keep the neighbouring rows visible around an expanded mobile card.
        const lift = isMobile ? Math.max(-1,Math.min(1,y2*2))*Math.max(0, height*.43-R*.72) : 0;
        el.style.setProperty('--row-shift',lift.toFixed(1)+'px');
        const tiltY = Math.asin(x1)*43;
        const tiltX = -Math.asin(y2)*43;
        const facing = Math.max(0,z2);
        const scale = (.62 + .28*facing + .18*facing**12)*u;
        el.classList.toggle('is-centered', z2 > .97);
        const opacity = .035 + .965*Math.min(1, Math.max(0, (z2+.15)/.53));

        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotateY(${tiltY.toFixed(1)}deg) rotateX(${tiltX.toFixed(1)}deg)`;
        el.style.opacity = (opacity*ease(u,0,.17)).toFixed(3);
        el.style.zIndex = String(Math.round(depth * 100));
        el.style.pointerEvents = ready && z2 > -.03 ? 'auto' : 'none';
      }

      if (ready && !c.locked && closestAgento !== c.activeIdx && c.targetY === null) {
        c.activeIdx = closestAgento;
        setActiveIdx(closestAgento);
      }

      if (!reduced) {
        frame = requestAnimationFrame(tick);
      }
    }

    function refresh() {
      cancelAnimationFrame(frame);
      frame = 0;
      onResize();
      if (near && !document.hidden) {
        frame = requestAnimationFrame(tick);
      }
    }

    ctrlRef.current.redraw = refresh;
    let obs;
    if ('IntersectionObserver' in window) {
      obs = new IntersectionObserver(([entry]) => {
        near = entry.isIntersecting;
        refresh();
      }, { rootMargin: '200px 0px' });
      obs.observe(stage);
    } else {
      refresh();
    }
    document.addEventListener('visibilitychange', refresh);

    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', refresh);
      if (obs) obs.disconnect();
    };
  }, []);

  function closeCard(){
    setExpanded(null);
    ctrlRef.current.locked=false;
  }

  return (
    <div className="ag-why-white">
      <div className="shell">
        <div className="ag-orbit-stage" onKeyDown={e=>{if(e.key==='Escape') closeCard()}} id="revision" ref={stageRef}>
          <div className="ag-orbit-tl">
            <div className="ag-eyebrow">Por qué Agento</div>
            <h2 id="why-title">
              Tu contenido y tus ventas, <em>en el mismo equipo.</em>
            </h2>
          </div>

          <div className="ag-orbit-tr" aria-hidden="true">
            <span>Explora la esfera</span>
            <small>Gira y elige una imagen</small>
          </div>

          <div
            className="ag-orbit-viewport"
            onPointerEnter={e=>{ctrlRef.current.hovered=e.pointerType==="mouse"}}
            onPointerLeave={()=>{ctrlRef.current.hovered=false}}
            ref={viewportRef}
            aria-label="Diferenciales de Agento"
          >
            {expanded===0 && <Reel close={closeCard}/>}
            <canvas className="ag-orbit-globe" ref={canvasRef} aria-hidden="true" />
            {SPHERE_CARDS.map((card, i) => (
              <button
                key={card.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                type="button"
                className={`ag-orbit-card ${i===activeIdx?'is-focused':''} ${expanded===i?(i===0?'is-playing':'is-open'):''}`}
                style={{'--card-accent':card.color}}
                onClick={e=>{
                  if(e.detail && ctrlRef.current.distance>=5) return;
                  if(expanded===i) closeCard(); else focusAgentoCard(i);
                }}
                aria-expanded={expanded===i}
                aria-label={expanded===i ? card.title+'. '+card.caption+' Cerrar' : card.title}
                tabIndex={i===activeIdx?0:-1}
              >
                <span className="ag-orbit-photo">
                  <OrbitPhoto card={card}/>
                  {i===0 && <span className="reel-icon">▶</span>}
                </span>
                {expanded===i && i!==0 && <span className="ag-orbit-info" aria-live="polite">
                  <strong>{card.title}</strong>
                  <span>{card.caption}</span>
                  <i aria-hidden="true">×</i>
                </span>}
                {i===activeIdx && <span className="ag-orbit-tag is-agento"><i/>{card.title}</span>}
              </button>
            ))}
          </div>

          <div className="ag-orbit-bottom">
            <div className="orbit-picks" aria-label="Explorar diferencias">
              {['Tu marca, tus activos','Del video al chat','Más allá de los likes'].map(title=>{
                const n=SPHERE_CARDS.findIndex(item=>item.title===title);
                return <button key={title} aria-pressed={expanded===n} onClick={()=>focusAgentoCard(n)}>{title}</button>
              })}
            </div>
            <div className="ag-orbit-dock">
              <button type="button" onClick={()=>focusAgentoCard(0)}>▶ Ver reel</button>
              <button type="button" aria-label="Imagen anterior" onClick={()=>focusAgentoCard((activeIdx+SPHERE_CARDS.length-1)%SPHERE_CARDS.length)}>←</button>
              <span>{String(activeIdx+1).padStart(2,'0')} / {SPHERE_CARDS.length}</span>
              <button type="button" aria-label="Imagen siguiente" onClick={()=>focusAgentoCard((activeIdx+1)%SPHERE_CARDS.length)}>→</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
