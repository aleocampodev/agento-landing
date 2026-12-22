export const title = "Agento | Tu marca, cotización y ventas en un mismo lugar";
export const description = "Ayudamos a negocios que arrancan desde cero en Colombia a lanzar su web, cotizadores interactivos y atención conectada hasta la reserva o el pedido.";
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
