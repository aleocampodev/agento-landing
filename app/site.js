export const title = "Agento | Agencia digital con IA en Colombia para ayudarte a vender";
export const description = "Agencia digital con IA en Colombia diseñada para ayudarte a vender: creamos u ordenamos tu página web, cotizadores interactivos en 48h y atención 24/7 con tu catálogo aprobado.";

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
      "knowsLanguage": "es-CO"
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
      "mainEntity": [
        {
          "@type": "Question",
          "name": "¿Qué hace Agento como agencia digital con IA?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Agento es una agencia digital con inteligencia artificial en Colombia que ayuda a negocios nuevos o que ya están en línea a vender más: diseña tu página web optimizada para Google e IA, construye cotizadores interactivos en 48 horas, conecta atención 24/7 con catálogo cerrado y entrega una lectura semanal de dudas reales."
          }
        },
        {
          "@type": "Question",
          "name": "¿Sirve si ya tengo página web o redes sociales pero no vendo lo suficiente?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Sí. Si ya estás en línea, Agento no te obliga a empezar de cero: ordena tu oferta para que te encuentren en Google y respuestas de IA, instala un cotizador interactivo y conecta tu atención para evitar que las consultas se enfríen."
          }
        },
        {
          "@type": "Question",
          "name": "¿El dominio, la página y las cuentas quedan a mi nombre?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Sí. El dominio, el sitio web, el número y tus activos digitales quedan registrados 100% a tu nombre."
          }
        },
        {
          "@type": "Question",
          "name": "¿La atención automatizada inventa precios o condiciones?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "No. La atención consulta siempre tu catálogo aprobado antes de responder sobre precios, disponibilidad o condiciones, cumpliendo la Ley 1581 de 2012 y los horarios de la Ley 2300 de 2023 en Colombia."
          }
        },
        {
          "@type": "Question",
          "name": "¿Agento integra pasarelas de pago?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "No. Agento acompaña todo el recorrido comercial desde el descubrimiento hasta la cotización, la reserva de cita o el pedido listo para cerrar, sin operar ni intermediar pasarelas de pago."
          }
        }
      ]
    }
  ]
};
