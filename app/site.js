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
        "@id": "#servicios"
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
    }
  ]
};
