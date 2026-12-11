const motion = matchMedia('(prefers-reduced-motion: reduce)');

function animateHero() {
  const box = document.querySelector('.hero-art');
  if (!box) return;
  const image = box.querySelector('img');
  const canvas = box.querySelector('canvas');
  if (!image || !canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const [sx, sy, width, height] = box.querySelector('.slice').dataset.crop.split(',').map(Number);
  canvas.width = width * 2;
  canvas.height = height * 2;
  ctx.scale(2, 2);
  let near = true, frame = 0, last = 0;
  let pointer = .5, pull = 0, target = 0, travel = 0;
  function render(time) {
    frame = 0;
    if (motion.matches || !near || document.hidden || !image.naturalWidth) return;
    if (time - last >= 32) {
      last = time;
      pull += (target - pull) * .18;
      const t = time * .0016 + travel * 1.8;
      const middle = height * .55;
      for (let x = 0; x < width; x += 3) {
        const u = x / width;
        const w = Math.min(3, width - x);
        const edges = Math.sin(u * Math.PI);
        const wave = Math.sin(u * 11 + t) * 3.7 + Math.sin(u * 19 - t * .8) * 1.5;
        const ripple = pull * Math.exp(-((u - pointer) ** 2) / .025);
        const split = middle + (wave + ripple) * edges;
        ctx.drawImage(image, sx+x, sy, w, middle, x, 0, w, split);
        ctx.drawImage(image, sx+x, sy+middle, w, height-middle, x, split, w, height-split);
      }
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(194,27); ctx.lineTo(211,33); ctx.lineTo(273,157);
      ctx.lineTo(288,172); ctx.lineTo(279,187); ctx.lineTo(263,179);
      ctx.lineTo(203,63); ctx.lineTo(121,180); ctx.lineTo(97,186);
      ctx.lineTo(94,172); ctx.lineTo(111,152); ctx.closePath();
      ctx.moveTo(218,25); ctx.arc(199,25,19,0,Math.PI*2);
      ctx.moveTo(121,181); ctx.arc(104,181,17,0,Math.PI*2);
      ctx.moveTo(307,181); ctx.arc(290,181,17,0,Math.PI*2);
      ctx.clip();
      ctx.drawImage(image,sx,sy,width,height,0,0,width,height);
      ctx.restore();
    }
    frame = requestAnimationFrame(render);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    frame = 0;
    canvas.hidden = motion.matches;
    if (!motion.matches && near && !document.hidden && image.naturalWidth) frame = requestAnimationFrame(render);
  }
  function respond(event) {
    const r = (heroZone || box).getBoundingClientRect();
    pointer = Math.max(0,Math.min(1,(event.clientX-r.left)/r.width));
    target = 18 * (1 - 2*(event.clientY-r.top)/r.height);
  }
  const heroZone = document.querySelector('.intro') || box;
  heroZone.addEventListener('pointermove',respond,{passive:true});
  heroZone.addEventListener('pointerdown',respond,{passive:true});
  for (const event of ['pointerleave','pointerup','pointercancel']) heroZone.addEventListener(event,()=>{target=0});
  window.addEventListener('scroll',()=>{travel=Math.min(1,window.scrollY/Math.max(1,box.clientHeight))},{passive:true});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{near=entry.isIntersecting;refresh()}).observe(box);
  }
  image.addEventListener('load',refresh);
  motion.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  refresh();
}
animateHero();

function animateHeroRibbon() {
  const hero = document.querySelector('.intro');
  const canvas = document.querySelector('.hero-ribbon-bg');
  if (!hero || !canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0, h = 0, dpr = 1;
  let frame = 0, near = true;
  let mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5;
  let active = 0, targetActive = 0;

  function resize() {
    const rect = hero.getBoundingClientRect();
    w = Math.max(1, Math.round(rect.width));
    h = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function onPointer(e) {
    const r = hero.getBoundingClientRect();
    tx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    ty = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    targetActive = 1;
  }

  hero.addEventListener('pointermove', onPointer, { passive: true });
  hero.addEventListener('pointerdown', onPointer, { passive: true });
  for (const ev of ['pointerleave', 'pointercancel']) {
    hero.addEventListener(ev, () => { targetActive = 0; });
  }

  const STRANDS = 26;
  const STEPS = 72;

  function draw(time) {
    frame = 0;
    if (motion.matches || !near || document.hidden) return;

    mx += (tx - mx) * 0.08;
    my += (ty - my) * 0.08;
    active += (targetActive - active) * 0.07;

    const progress = parseFloat(hero.dataset.progress || '0') || 0;
    const t = time * 0.00085;

    ctx.clearRect(0, 0, w, h);

    // Full-width horizontal gradient matching the translucent ribbon inside Agento's A
    const strokeGrad = ctx.createLinearGradient(0, 0, w, 0);
    strokeGrad.addColorStop(0.0, 'rgba(0, 212, 226, 0.34)');
    strokeGrad.addColorStop(0.24, 'rgba(0, 198, 224, 0.42)');
    strokeGrad.addColorStop(0.52, 'rgba(41, 118, 255, 0.46)');
    strokeGrad.addColorStop(0.78, 'rgba(135, 50, 255, 0.44)');
    strokeGrad.addColorStop(1.0, 'rgba(155, 84, 255, 0.30)');

    // Soft translucent ribbon fill veil across 100% width
    const veilGrad = ctx.createLinearGradient(0, h * 0.35, w, h * 0.65);
    veilGrad.addColorStop(0.0, 'rgba(0, 216, 232, 0.08)');
    veilGrad.addColorStop(0.45, 'rgba(42, 120, 255, 0.10)');
    veilGrad.addColorStop(0.82, 'rgba(135, 50, 255, 0.10)');
    veilGrad.addColorStop(1.0, 'rgba(160, 92, 255, 0.06)');

    const baseCy = h * 0.505;
    const bandHalf = Math.min(h * 0.145, 114);
    const pointerPullY = (my - 0.5) * 185 * active;

    // Draw soft upper & lower silk veil first
    const topPts = [];
    const botPts = [];
    for (let i = 0; i <= STEPS; i++) {
      const u = i / STEPS;
      const x = u * w;
      const dx = u - mx;
      const mouseInfluence = Math.exp(-(dx * dx) / 0.048) * pointerPullY;
      // Gentle S-curve aligned straight through the middle of the centered A
      const tilt = (0.5 - u) * Math.min(h * 0.20, 145);
      const primaryWave = Math.sin(u * 4.8 + t) * 26 + Math.sin(u * 9.2 - t * 1.1) * 10;
      const center = baseCy + tilt + primaryWave + mouseInfluence;
      const spread = bandHalf * (0.68 + 0.32 * Math.sin(u * Math.PI * 1.4 - t * 0.5));
      topPts.push([x, center - spread]);
      botPts.push([x, center + spread]);
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(topPts[0][0], topPts[0][1]);
    for (let i = 1; i <= STEPS; i++) ctx.lineTo(topPts[i][0], topPts[i][1]);
    for (let i = STEPS; i >= 0; i--) ctx.lineTo(botPts[i][0], botPts[i][1]);
    ctx.closePath();
    ctx.fillStyle = veilGrad;
    ctx.fill();

    // Draw 26 woven silk-mesh strands spanning 100% of viewport width
    ctx.strokeStyle = strokeGrad;
    ctx.lineCap = 'round';

    for (let s = 0; s < STRANDS; s++) {
      const frac = s / (STRANDS - 1); // 0..1
      const offsetNorm = (frac - 0.5) * 2; // -1..1
      const phase = s * 0.22;
      const edgeWeight = 1 - Math.abs(offsetNorm) * 0.55;

      ctx.beginPath();
      for (let i = 0; i <= STEPS; i++) {
        const u = i / STEPS;
        const x = u * w;
        const dx = u - mx;
        const mouseInfluence = Math.exp(-(dx * dx) / 0.046) * pointerPullY * (0.75 + 0.35 * (1 - Math.abs(offsetNorm)));
        const tilt = (0.5 - u) * Math.min(h * 0.20, 145);
        const primaryWave = Math.sin(u * 4.8 + t) * 26 + Math.sin(u * 9.2 - t * 1.1) * 10;
        // Twist/weave oscillation between strands
        const weave = Math.sin(u * 4.4 - t * 0.75 + phase) * 18 * offsetNorm;
        const spread = bandHalf * (0.62 + 0.34 * Math.sin(u * Math.PI * 1.35 + phase * 0.35)) * offsetNorm;
        const y = baseCy + tilt + primaryWave + spread + weave + mouseInfluence;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineWidth = 0.8 + edgeWeight * 0.65;
      ctx.globalAlpha = 0.22 + edgeWeight * 0.42;
      ctx.stroke();
    }
    ctx.restore();

    // As the user scrolls and left headline appears, smoothly clear left half to pure white for 100% legibility
    if (progress > 0.02) {
      const clearW = w * 0.58;
      const maskGrad = ctx.createLinearGradient(0, 0, clearW, 0);
      const a = Math.min(0.96, progress * 1.35);
      maskGrad.addColorStop(0, `rgba(255,255,255,${a})`);
      maskGrad.addColorStop(0.72, `rgba(255,255,255,${a * 0.92})`);
      maskGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = maskGrad;
      ctx.fillRect(0, 0, clearW, h);
    }

    frame = requestAnimationFrame(draw);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    frame = 0;
    resize();
    if (!motion.matches && near && !document.hidden) {
      frame = requestAnimationFrame(draw);
    }
  }

  window.addEventListener('resize', resize, { passive: true });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      refresh();
    }).observe(hero);
  }
  motion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  refresh();
}
animateHeroRibbon();

const contactDialog = document.querySelector('#project-message');
if (contactDialog) {
  const editor = contactDialog.querySelector('#project-editor');
  const review = contactDialog.querySelector('#project-review');
  const field = editor.querySelector('textarea');
  const choices = [...editor.querySelectorAll('[name=area]')];
  const output = review.querySelector('textarea');
  const feedback = review.querySelector('[role=status]');
  const validation = editor.querySelector('[role=status]');
  const whatsappLink = review.querySelector('.whatsapp-link');
  const callLink = review.querySelector('.call-link');
  const pending = review.querySelector('.contact-pending');
  const phone = contactDialog.dataset.whatsapp;
  const hasWhatsApp = /^57\d{10}$/.test(phone);
  const booking = contactDialog.dataset.bookingUrl;
  const title = contactDialog.querySelector('h2');
  const intro = contactDialog.querySelector('#project-intro-copy');
  const initialCopy = intro.textContent;
  const initialPlaceholder = field.placeholder;
  const hints = {
    'Marca y web': 'Estoy por lanzar mi marca. Ya tengo nombre y necesito una identidad y una web.',
    'Cotizador o diagnóstico': 'Para cotizar, necesito saber la cantidad, la ciudad y la fecha de entrega.',
    'Atención y reservas': 'Me llegan consultas por varios canales y pierdo el hilo de algunas conversaciones.'
  };
  function whatsappUrl(message) {
    return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);
  }
  function updateContactLinks(message) {
    whatsappLink.href = hasWhatsApp ? whatsappUrl(message) : '#project-feedback';
    const hasCalendar = booking.startsWith('https://');
    callLink.textContent = hasCalendar ? 'Agendar llamada de 15 min' : 'Solicitar llamada de 15 min';
    callLink.href = hasCalendar ? booking : hasWhatsApp
      ? whatsappUrl(message + '\n\nQuisiera agendar una llamada de 15 minutos. ¿Qué horarios tienen disponibles?')
      : '#project-feedback';
    pending.hidden = hasWhatsApp;
    pending.textContent = hasWhatsApp ? '' : 'Modo de prueba · El contacto de Agento aún no está activo.';
  }
  for (const link of [whatsappLink, callLink]) {
    link.addEventListener('click', event => {
      if (link.getAttribute('href') !== '#project-feedback') return;
      event.preventDefault();
      feedback.textContent = link === whatsappLink
        ? 'Vista previa. Cuando se active el número, se abrirá un chat con tu consulta lista para enviar.'
        : 'Vista previa. Al activar el contacto podrás solicitar una llamada de 15 minutos con Agento.';
    });
  }

  function switchView(showReview) {
    editor.hidden = showReview;
    review.hidden = !showReview;
    title.textContent = showReview ? 'Así queda tu consulta' : 'Cuéntanos tu proyecto';
    intro.textContent = showReview ? 'Revisa tu consulta antes de enviarla.' : initialCopy;
    feedback.textContent = '';
    validation.textContent = '';
  }
  function selectedAreas() {
    return choices.filter(choice => choice.checked).map(choice => choice.value);
  }
  document.querySelectorAll('[data-contact]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    switchView(false);
    contactDialog.showModal();
    title.focus();
  }));
  contactDialog.querySelector('.dismiss').addEventListener('click', () => contactDialog.close());
  editor.addEventListener('input', () => {
    const selected = selectedAreas();
    field.placeholder = selected.length === 1 ? hints[selected[0]] : initialPlaceholder;
    validation.textContent = '';
  });
  editor.addEventListener('submit', event => {
    event.preventDefault();
    const areas = selectedAreas();
    const message = field.value.trim();
    if (!areas.length && !message) {
      validation.textContent = 'Elige un tema o escribe unas palabras sobre tu proyecto.';
      choices[0].focus();
      return;
    }
    const topic = areas.length ? 'Me interesa trabajar en ' + new Intl.ListFormat('es').format(areas.map(area => area.toLocaleLowerCase('es'))) + '.' : '';
    output.value = ['Hola, Agento.', topic, message].filter(Boolean).join('\n\n');
    updateContactLinks(output.value);
    switchView(true);
    title.focus();
  });
  review.querySelector('.project-back').addEventListener('click', () => {
    switchView(false);
    field.focus();
  });
  review.querySelector('.copy-message').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      feedback.textContent = 'Consulta copiada.';
    } catch {
      output.focus();
      output.select();
      feedback.textContent = 'El mensaje está seleccionado. Usa la opción Copiar de tu navegador.';
    }
  });
}

const backToTop = document.querySelector('.back-to-top');
if (backToTop) {
  function updateBackToTop() {
    backToTop.hidden = window.scrollY < Math.min(480, window.innerHeight * .7);
  }
  window.addEventListener('scroll', updateBackToTop, {passive:true});
  window.addEventListener('resize', updateBackToTop);
  window.addEventListener('pageshow', updateBackToTop);
  backToTop.addEventListener('click', () => document.querySelector('.mast .brand')?.focus({preventScroll:true}));
  updateBackToTop();
}
