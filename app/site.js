export const title = "Agento | Marca, web y seguimiento de ventas en Colombia";
export const description = "Agento ayuda a negocios que están empezando a presentar su oferta, atraer clientes y dar seguimiento a cotizaciones y pedidos por WhatsApp.";
export const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "#agento",
      "name": "Agento",
      "description": "Agencia nativa de IA en Colombia",
      "areaServed": "Colombia"
    },
    {
      "@type": "Service",
      "@id": "#servicios",
      "name": "Lanzamiento de negocios y seguimiento de ventas",
      "provider": {
        "@id": "#agento"
      },
      "areaServed": "Colombia",
      "description": "Marca base y web para cotizar, microherramientas interactivas y atención en WhatsApp Business con agenda y reporte semanal de objeciones."
    }
  ]
};
