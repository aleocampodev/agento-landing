import './globals.css';
import { title, description } from './site';

export const metadata = {
  title, description,
  ...(process.env.SITE_URL && {
    metadataBase: new URL(process.env.SITE_URL),
    alternates: { canonical: '/' }
  })
};

export default function Layout({ children }) {
  return <html lang="es-CO"><body id="inicio">{children}</body></html>;
}
