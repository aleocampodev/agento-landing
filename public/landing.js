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

const mast = document.querySelector('.mast-wrap');
const backToTop = document.querySelector('.back-to-top');

function updateNavigation() {
  const services = document.querySelector('#servicios');
  const overLight = services
    ? services.getBoundingClientRect().top <= 68
    : window.scrollY > window.innerHeight * 0.85;
  mast?.classList.toggle('is-scrolled', overLight);
  if (backToTop) {
    backToTop.hidden = window.scrollY < Math.min(480, window.innerHeight * .7);
  }
}

window.addEventListener('scroll', updateNavigation, {passive:true});
window.addEventListener('resize', updateNavigation);
window.addEventListener('pageshow', updateNavigation);
backToTop?.addEventListener('click', () => mast?.querySelector('.brand')?.focus({preventScroll:true}));
updateNavigation();
