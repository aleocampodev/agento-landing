'use client';

import { useEffect, useRef, useState } from 'react';
import css from './social.module.css';
import { scrollToLandingPosition } from '../components/SmoothScrollProvider';

const shops = [
  {name:'Casa Niebla', network:'Facebook', category:'Turismo', product:'Cabaña para dos', price:380000, unit:'noche', question:'¿Incluye desayuno?', reply:'Sí, para los dos. ¿Reservamos?', result:'Reserva confirmada'},
  {name:'Alba Botánica', network:'Instagram', category:'Belleza', product:'Sérum de vitamina C', price:89000, unit:'unidad', question:'¿Hacen envíos a Cali?', reply:'Sí, el envío está incluido.', result:'Compra confirmada'},
  {name:'Miga Taller', network:'TikTok', category:'Panadería', product:'Caja de 6 croissants', price:54000, unit:'caja', question:'¿Puedo recoger el sábado?', reply:'Sí, desde las 8 de la mañana.', result:'Pedido confirmado'},
];
const chapters = [
  ['Te descubren.', 'Una publicación despierta el interés. Elige un negocio y sigue su historia.'],
  ['Te eligen.', 'Del primer clic a una oferta clara, con el precio a la vista.'],
  ['Te escriben.', 'Agento responde en WhatsApp con los detalles del pedido.'],
  ['Cotizas.', 'El cliente recibe el detalle de su pedido y el total en el chat.'],
  ['Cobras.', 'Un enlace de pago le permite completar la compra desde WhatsApp.'],
  ['Confirmas.', 'El cliente recibe la confirmación y sabe qué sigue.'],
];
function documentTop(element) {
  let top = 0;
  for (let current = element; current; current = current.offsetParent) top += current.offsetTop;
  return top;
}

// The final viewport of overlap belongs to the next section, not a seventh stop.
function chapterDistance(el) {
  const next = el.nextElementSibling;
  const end = next ? Math.min(documentTop(next), documentTop(el) + el.offsetHeight) : documentTop(el) + el.offsetHeight;
  return end - documentTop(el) - el.firstElementChild.offsetHeight;
}

function Photo({index}){
  return <span className={css.photo} style={{backgroundPosition:index*50+'% center'}} role="img" aria-label={shops[index].product}/>;
}

export default function SocialDemo(){
  const root=useRef(null);
  const [step,setStep]=useState(0);
  const [index,select]=useState(1);
  const [count,setCount]=useState(1);
  const shop=shops[index];
  const total='$'+(shop.price*count).toLocaleString('es-CO')+' COP';
  useEffect(()=>{
    const el=root.current;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    function update(){
      const distance=chapterDistance(el);
      const progress=Math.max(0,Math.min(1,(scrollY-documentTop(el))/Math.max(1,distance)));
      const chapter=Math.min(chapters.length-1,Math.floor(progress*chapters.length));
      setStep(chapter);
      // Each transition spans the boundary between two reading pauses.
      let position=0;
      ['web','chat','quote','pay','done'].forEach((name,i)=>{
        const t=Math.max(0,Math.min(1,(progress*chapters.length-i-.82)/.36));
        const value=reduced.matches ? Number(chapter>i) : t*t*(3-2*t);
        position+=value;
        el.style.setProperty('--'+name,String(value));
      });
      el.style.setProperty('--position',String(position));
    }
    const params=new URLSearchParams(location.search);
    if(params.get('desde')==='escaleras'){
      window.scrollTo({top:el.getBoundingClientRect().top+scrollY-innerHeight*2.15,behavior:'instant'});
    }else if(params.has('ver')){
      window.scrollTo({top:el.getBoundingClientRect().top+scrollY,behavior:'instant'});
    }
    update();
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
    return ()=>{
      window.removeEventListener('scroll',update);
      window.removeEventListener('resize',update);
    };
  },[]);
  function go(i){
    const el=root.current;
    const distance=chapterDistance(el);
    scrollToLandingPosition(documentTop(el)+distance*(i+.5)/chapters.length);
  }
  function choose(i){
    select(i);
    setCount(1);
  }
  return <section ref={root} id="como-funciona" className={css.track} aria-label="Cómo trabajamos">
    <div className={css.sticky}>
      <div className={css.wrap}>
        <div className={css.copy}>
          <div className={css.tag}>Cómo trabajamos</div>
          <h2>De una publicación<br/> <em>a una venta.</em></h2>
          <div className={css.rail} data-social-rail="">
            <svg className="ag-journey-svg" aria-hidden="true">
              <line x1="11" x2="11" y1="8.333%" y2="91.667%" stroke="#d7dfea" strokeWidth="2"/>
              <line className={css.fill} x1="11" x2="11" y1="8.333%" y2="91.667%" stroke="#06becb" strokeWidth="2"/>
              <circle data-journey-head="" cx="11" cy="8.333%" r="9" fill="#00c4d4"/>
            </svg>
            {chapters.map(([title],i)=><button key={title} aria-current={i===step?'step':undefined} onClick={()=>go(i)}>
              <span>{title}</span>
            </button>)}
          </div>
          <p className={css.detail} key={step} aria-live="polite">{chapters[step][1]}</p>
          <div className={css.tabs}>
            {shops.map((s,i)=><button key={s.name} aria-pressed={i===index} onClick={()=>{choose(i);if(step)go(0)}}>{s.category}</button>)}
          </div>
        </div>
        <div className={css.stage}>
          <div className={css.deck}>
            {shops.map((s,i)=>{
              const side=(i-index+4)%3-1;
              return <article key={s.name} className={css.post} data-side={side}>
                <div className={css.original} aria-hidden={step!==0}>
                  <span className={css.brand}><i data-logo={i}>{['f','◎','♪'][i]}</i>{s.network}<small>•••</small></span>
                  <span className={css.caption}><b>{s.name}</b>{s.product}</span>
                  <span className={css.social}>♡　◯　➤ <b>Ver más ↗</b></span>
                </div>
                <Photo index={i}/>
                <button className={css.open} hidden={step!==0} onClick={()=>side?choose(i):go(1)} aria-label={s.network+' · '+s.name}/>
                {!side && <>
                  <div className={css.header}>
                    <span>{s.name}</span><small>WhatsApp</small>
                  </div>
                  <div className={css.store} inert={step!==1}>
                    <strong>{s.product}</strong>
                    <div className={css.quantity}><button disabled={count===1} aria-label="Restar" onClick={()=>setCount(count-1)}>−</button>
                    {count} {shop.unit}{count>1?(index===1?'es':'s'):''}
                    <button disabled={count>=10} aria-label="Sumar" onClick={()=>setCount(count+1)}>+</button></div>
                    <b aria-live="polite">{total}</b>
                    <button className="pill" onClick={()=>go(2)}>Consultar por WhatsApp ↗</button>
                  </div>
                  <div className={css.chat} inert={step<2 || step>4}>
                    <div className={css.ask}>{shop.question}</div>
                    <div className={css.payment} aria-hidden={step!==4}>
                      <span>↗</span><div>Enlace de pago<br/><b>{shop.name}</b></div>
                    </div>
                    <div className={css.answer}>{shop.reply}</div>
                    <div className={css.order}>{shop.product}<br/><b>{count} × {shop.price.toLocaleString('es-CO')}</b></div>
                    <div className={css.quote}>Total <b>{total}</b></div>
                    <button className="pill" onClick={()=>go(Math.min(5,step+1))}>
                      {step<3?'Ver cotización →':step===3?'Solicitar enlace de pago →':'Simular pago ↗'}
                    </button>
                  </div>
                  <div className={css.receipt} inert={step!==5}>
                    <div className={css.check}>✓</div>
                    <strong>{shop.result}</strong>
                    <span>{['Te enviamos la ubicación al chat.', 'Te avisamos cuando salga tu envío.', 'Recoge tu pedido el sábado desde las 8.'][index]}</span>
                    <b>{total}</b>
                    <a href="#contacto" data-contact="" className="pill">Quiero verlo en mi negocio ↗</a>
                    <button className={css.again} onClick={()=>go(0)}>Volver a empezar</button>
                  </div>
                </>}
              </article>
            })}
          </div>
        </div>
      </div>
    </div>
  </section>;
}
