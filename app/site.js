export const title = "Agento | Agencia digital con IA en Colombia para ayudarte a vender";
export const description = "Agencia digital con IA en Colombia diseñada para ayudarte a vender: creamos u ordenamos tu página web, cotizadores interactivos en 48h y atención 24/7 con tu catálogo aprobado.";

export const datePublished = "2026-12-11";
export const dateModified = "2026-12-22";
export const dateModifiedLabel = "22 de diciembre de 2026";

export const facts = [
  { value: "48 h", label: "para construir un cotizador o diagnóstico interactivo con las reglas de tu negocio" },
  { value: "30 s", label: "para que tu cliente elija lo que busca y vea el precio real" },
  { value: "24/7", label: "atención con catálogo cerrado en texto, notas de voz e imágenes" },
  { value: "100%", label: "del dominio, la web y las cuentas registrados a nombre del cliente" },
  { value: "1", label: "informe semanal con las objeciones reales que frenaron compras" },
];

export const legalSources = [
  {
    label: "Ley 1581 de 2012 (protección de datos personales)",
    href: "https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981",
  },
  {
    label: "Ley 2300 de 2023 (protección de la intimidad de los consumidores)",
    href: "https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=213990",
  },
];

export const faqItems = [
  {
    question: "¿Qué hace Agento como agencia digital con IA?",
    answer: "Agento es una agencia digital con inteligencia artificial en Colombia que ayuda a negocios nuevos o que ya están en línea a vender más: diseña tu página web optimizada para Google e IA, construye cotizadores interactivos en 48 horas, conecta atención 24/7 con catálogo cerrado y entrega una lectura semanal de dudas reales.",
  },
  {
    question: "¿Sirve si ya tengo página web o redes sociales pero no vendo lo suficiente?",
    answer: "Sí. Si ya estás en línea, Agento no te obliga a empezar de cero: ordena tu oferta para que te encuentren en Google y respuestas de IA, instala un cotizador interactivo y conecta tu atención para evitar que las consultas se enfríen.",
  },
  {
    question: "¿Qué incluye cada proyecto y cómo se cotiza?",
    answer: "Cada proyecto se define según el alcance: página para cotizar y aparecer en Google e IA, cotizador o diagnóstico interactivo, atención 24/7 con catálogo cerrado y lectura semanal de objeciones. Agento no publica una tarifa fija en esta página: el valor exacto se confirma según tu alcance en una llamada de 15 minutos.",
  },
  {
    question: "¿En cuánto tiempo queda listo?",
    answer: "Los cotizadores y diagnósticos interactivos se construyen en 48 horas con las reglas y precios reales de tu negocio. El lanzamiento o despegue de la página se planea en días, y el plazo exacto se confirma según el alcance antes de empezar.",
  },
  {
    question: "¿Cómo funciona la atención 24/7 con catálogo cerrado?",
    answer: "Responde texto, notas de voz e imágenes a cualquier hora usando solo tu catálogo aprobado, y agenda citas al instante. Antes de responder sobre precios, disponibilidad o condiciones consulta ese catálogo; si algo no está en él, no lo inventa.",
  },
  {
    question: "¿El dominio, la página y las cuentas quedan a mi nombre?",
    answer: "Sí. El dominio, el sitio web, el número y tus activos digitales quedan registrados 100% a tu nombre.",
  },
  {
    question: "¿Cómo tratan mis datos y qué leyes cumplen?",
    answer: "Tratamos los datos personales bajo la Ley 1581 de 2012 y respetamos los horarios y límites de contacto de la Ley 2300 de 2023 en Colombia. Tu consulta se redacta en tu navegador y solo se envía cuando tú eliges hacerlo.",
    sources: legalSources,
  },
  {
    question: "¿Agento integra pasarelas de pago?",
    answer: "No. Agento acompaña todo el recorrido comercial desde el descubrimiento hasta la cotización, la reserva de cita o el pedido listo para cerrar, sin operar ni intermediar pasarelas de pago.",
  },
];

export const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "#agento",
      "name": "Agento",
      "alternateName": "Agento Agencia Digital con IA",
      "description": "Agencia digital con inteligencia artificial (IA) en Colombia enfocada en ayudar a negocios nuevos o estancados a vender más mediante páginas web claras, cotizadores interactivos y atención 24/7 con catálogo cerrado.",
      "areaServed": {
        "@type": "Country",
        "name": "Colombia"
      },
      "knowsLanguage": "es-CO",
      "knowsAbout": [
        "Marketing digital con inteligencia artificial",
        "Páginas web orientadas a cotizar y vender",
        "Cotizadores interactivos",
        "Atención al cliente 24/7 con catálogo cerrado",
        "Protección de datos personales en Colombia (Ley 1581 de 2012)",
        "Protección de la intimidad de los consumidores en Colombia (Ley 2300 de 2023)"
      ]
    },
    {
      "@type": "WebPage",
      "@id": "#webpage",
      "name": title,
      "description": description,
      "inLanguage": "es-CO",
      "datePublished": datePublished,
      "dateModified": dateModified,
      "author": {
        "@id": "#agento"
      },
      "publisher": {
        "@id": "#agento"
      },
      "about": {
        "@id": "#servicios"
      },
      "mainEntity": {
        "@id": "#faq"
      }
    },
    {
      "@type": "ProfessionalService",
      "@id": "#servicios",
      "name": "Agento — Sistemas comerciales y lanzamiento digital",
      "provider": {
        "@id": "#agento"
      },
      "areaServed": {
        "@type": "Country",
        "name": "Colombia"
      },
      "description": "Lanzamiento o despegue digital, cotizadores interactivos en 48 horas, atención 24/7 con catálogo cerrado y lectura semanal de objeciones reales. Todo a nombre del cliente y bajo Ley 1581 y Ley 2300.",
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Servicios de Agento",
        "itemListElement": [
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "Lanzamiento o despegue digital",
              "description": "Creamos u ordenamos tu página para que te encuentren en Google e IA y tus clientes coticen fácil. Dominio y cuentas 100% a tu nombre."
            }
          },
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "Cotizadores y diagnósticos interactivos en 48h",
              "description": "Herramientas a medida donde el cliente elige lo que busca, ve el precio real en 30 segundos y pasa al chat con sus datos listos."
            }
          },
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "Atención 24/7 con catálogo cerrado",
              "description": "Responde texto, notas de voz e imágenes las 24 horas solo con tu catálogo aprobado y agenda citas al instante bajo Ley 1581 y Ley 2300."
            }
          },
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "Lectura semanal de objeciones",
              "description": "Resumen semanal con las dudas reales que frenaron compras y el ajuste concreto para afinar tu oferta y recuperar consultas en pausa."
            }
          }
        ]
      }
    },
    {
      "@type": "FAQPage",
      "@id": "#faq",
      "mainEntity": faqItems.map(item => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.answer
        }
      }))
    }
  ]
};
