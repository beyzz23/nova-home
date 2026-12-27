import { diller, rotalar, tamAdres, yol, type Sayfa } from '../i18n';

export const GET = () => {
  const sayfalar = (Object.keys(rotalar) as Sayfa[]).filter((s) => s !== 'yok');
  const kayit = (s: Sayfa) => diller.map((dil) => `  <url>
    <loc>${tamAdres(yol(s, dil))}</loc>
${diller.map((d) => `    <xhtml:link rel="alternate" hreflang="${d}" href="${tamAdres(yol(s, d))}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${tamAdres(yol(s, 'tr'))}"/>
  </url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sayfalar.map(kayit).join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml' } });
};
