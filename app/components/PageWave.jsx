'use client';

import { ease, pageFlow } from './waveContact';
import { useEffect, useRef } from 'react';

// One field in document coordinates. Only draw rows inside the viewport.
export default function PageWave() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    let current, ctx, disposed = false;
    const services = document.getElementById('servicios');
    const footer = document.getElementById('pie');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    if (!services || !footer) return;
    let w, h, frame, previous = 0, time = 0, strength = 0;
    const pointer = {x:0,y:0,active:false};
    const target = {x:0,y:0};
    const colors = ['#298cf6','#116bff','#00a7ec','#245cff','#6445fa'];

    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (current) { current.resize(w,h); schedule(); return; }
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.width = w*ratio;
      canvas.height = h*ratio;
      ctx.setTransform(ratio,0,0,ratio,0,0);
      schedule();
    }

    function draw(now) {
      frame = 0;
      const top = services.getBoundingClientRect().top;
      const bottom = footer.getBoundingClientRect().top;
      const outside = top>=h || bottom<=0;
      canvas.style.visibility = outside ? 'hidden' : 'visible';
      if (outside) return;
      // Let the incoming hero ribbon lead until the first service is established.
      canvas.style.opacity = String(.18 + .82 * ease(-top, 0, h * 1.3));
      if (!reduce.matches) {
        const dt = Math.min(50,now-previous)*.001;
        time += dt;
        const follow = 1-Math.exp(-dt*8);
        pointer.x += (target.x-pointer.x)*follow;
        pointer.y += (target.y-pointer.y)*follow;
        strength += ((pointer.active ? 1 : 0)-strength)*follow;
        schedule();
      } else {
        time = strength = 0;
      }
      previous = now;
      pageFlow.time = time;
      pageFlow.top = top;
      if (current) return current.draw(w,h,top,bottom,time,pointer,strength);
      ctx.clearRect(0,0,w,h);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0,0,w,Math.min(h,bottom));
      ctx.clip();
      const spread = Math.min(w*.62,940);
      const columns = Math.ceil(spread/7)+8;
      const period = Math.min(1550,850+w*.5);
      const start = Math.max(0,-top);
      const end = Math.min(h,bottom)-top;
      const radius = Math.min(185,w*.29);
      const fadeAt = y => Math.max(0,Math.min(1,y/140,(bottom-top-y)/48));
      // A soft cyan core follows the same folds as the individual particles.
      const center = phase => w*.855 + spread*.105*Math.cos(phase+.17*Math.sin(phase*2-time*.64))
        + 12*Math.sin(phase*3-time+2);
      const glow = ctx.createLinearGradient(-spread*.4,0,spread*.4,0);
      glow.addColorStop(0,'#507aff00');
      glow.addColorStop(.38,'#488cff10');
      glow.addColorStop(.59,'#00c6ff22');
      glow.addColorStop(1,'#544dff00');
      ctx.fillStyle = glow;
      for(let y=start;y<end;y+=4){
        const x = center(y*2*Math.PI/period);
        ctx.globalAlpha = fadeAt(y);
        ctx.translate(x,0);
        ctx.fillRect(-spread*.4,Math.round(top+y),spread*.8,4);
        ctx.translate(-x,0);
      }
      const step = 7;
      for (let i=0;i<columns;i++) {
        const u = i/(columns-1);
        const edge = Math.sin(Math.PI*u)**.8;
        const speed = 72+35*edge+21*Math.sin(i*17);
        const offset = time*speed+i*31.17;
        ctx.fillStyle = colors[Math.floor(u*colors.length*.999)];
        let lastX;
        for (let j=Math.floor((start-offset)/step)-1;j*step+offset<end+step;j++) {
          const y=j*step+offset+2.6*Math.sin(j*63.7+i*12.3);
          const phase = y*2*Math.PI/period;
          const depth = Math.sin(phase*2.6-time*1.1+u*3);
          const screenY = top+y;
          const x = center(phase)+spread*(u-.5)*(.96+.12*depth);
          const dx = x-pointer.x, dy = screenY-pointer.y;
          const influence = strength*Math.exp(-(dx*dx+dy*dy)/(radius*radius));
          const shift = influence*(dx*.58+radius*.16*Math.sin(dy/radius*4-time*3));
          const px = x+shift;
          const slope = (px-(lastX ?? px))/step;
          lastX = px;
          if (px<0 || px>w || y<start) continue;
          // Lean each fleck into the flow and keep its contrast through bends.
          ctx.globalAlpha = fadeAt(y)*edge*(.54+.06*depth+.18*influence);
          const size = 1.08+.12*depth+.35*influence;
          const length = 2.55+.55*depth+influence;
          ctx.fillRect(px,screenY,size,length*.55);
          ctx.fillRect(px+slope*length*.5,screenY+length*.55,size,length*.45);
        }
      }
      ctx.restore();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function move(e) {
      target.x = e.clientX;
      target.y = e.clientY;
      if (strength<.01) Object.assign(pointer,target);
      pointer.active = true;
    }
    function leave() { pointer.active = false; }
    let cleanup;
    let loaded = false;
    function boot() {
      if (loaded || disposed) return;
      loaded = true;
      import('./transitionScene').then(({pageCurrent})=>{
        if(disposed) return;
        current=pageCurrent(canvas);
        if (!current) ctx=canvas.getContext('2d');
        if (!current && !ctx) return;
        cleanup=listen();
      });
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        boot();
      }
    }, { rootMargin: '400px 0px' });
    observer.observe(services);
    return () => {
      disposed=true;
      observer.disconnect();
      cleanup?.();
      current?.dispose();
    };

    function listen() {
      const events = new AbortController();
      const options = {signal:events.signal,passive:true};
      for (const event of ['pointermove','pointerdown']) window.addEventListener(event,move,options);
      for (const event of ['pointercancel','pointerup','blur']) window.addEventListener(event,leave,options);
      document.documentElement.addEventListener('pointerleave',leave,options);
      resize();
      window.addEventListener('resize',resize);
      window.addEventListener('scroll',schedule,{passive:true});

      reduce.addEventListener('change',schedule);
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener('resize',resize);
        window.removeEventListener('scroll',schedule);
        events.abort();
        reduce.removeEventListener('change',schedule);
      };
    }
  },[]);
  return <canvas ref={ref} className="page-wave" aria-hidden="true" />;
}
