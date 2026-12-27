import { dosya, tamAdres } from '../i18n';

export const GET = () => new Response(`User-agent: *
Allow: /

Sitemap: ${tamAdres(dosya('sitemap.xml'))}
`);
