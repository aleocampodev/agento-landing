# Agento

Agento helps new businesses bring their offers to market, attract customers, and follow up on orders. This landing page illustrates that process with an animated ribbon and an interactive weekly report based on sample data.

## Local development

Use Node.js 22 LTS and npm. From the repository root, run:

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To try the main interactions, scroll through the launch, acquisition, and sales stages. Select a reason in the weekly report to see how customer feedback informs the next campaign, then open the contact form at the bottom of the page.

## Where to make changes

| What to edit | File |
| --- | --- |
| Service descriptions, weekly report, and “Why Agento” section | [app/sections.jsx](app/sections.jsx) |
| Navigation, footer, and contact form | [app/chrome.jsx](app/chrome.jsx) |
| Typography, colors, and mobile layout | [app/globals.css](app/globals.css) |
| Scroll animations and form behavior | [public/landing.js](public/landing.js) |
| Page title, description, and structured data | [app/site.js](app/site.js) |

The Next.js entry point is [app/page.jsx](app/page.jsx). The standalone prototype is in [index.html](index.html).

## Production

Set `SITE_URL` to the site's full public URL, including the scheme, at both build time and runtime. The app uses it for the canonical URL, sitemap, and discovery links.

```sh
npm run build
npm start
```

Choose a host that supports the Next.js App Router and server-side route handlers. Before enabling live inquiries, set the contact dialog's `data-whatsapp` and `data-booking-url` attributes in [app/chrome.jsx](app/chrome.jsx) to your WhatsApp number and scheduling URL. The default configuration lets visitors preview a draft inquiry.

## Content for search engines and assistants

The home page serves prerendered HTML. To request the same content as Markdown from a running local server, use:

```sh
curl -H 'Accept: text/markdown' http://localhost:3000/
```

The app also serves [sitemap.xml](app/sitemap.xml/route.js) and [llms.txt](app/llms.txt/route.js).
