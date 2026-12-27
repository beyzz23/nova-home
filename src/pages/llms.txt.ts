/* Yapay zekâ arama motorları için sitenin düz metin özeti (llmstxt.org) */
import { metinler, rotalar, tamAdres, tl, yol, type Dil, type Sayfa } from '../i18n';
import { fiyat, setler, type UrunId } from '../veri/urunler';

const bolum = (dil: Dil) => {
  const t = metinler(dil);
  const sayfalar = (Object.keys(rotalar) as Sayfa[]).filter((s) => s !== 'yok');
  return `## ${dil === 'tr' ? 'Sayfalar (Türkçe)' : 'Pages (English)'}

${sayfalar.map((s) => `- [${t.seo[s].baslik.split(' | ')[0]}](${tamAdres(yol(s, dil))}): ${t.seo[s].aciklama}`).join('\n')}

## ${dil === 'tr' ? 'Ürünler ve fiyatlar' : 'Products and prices'}

${(Object.keys(fiyat) as UrunId[]).map((id) => `- ${t.urun[id].ad}: ${t.urun[id].metin}. ${tl(fiyat[id], dil)}`).join('\n')}
${setler.map((s) => `- ${t.set[s.id].sepetAdi}: ${s.icerik.map(([id, n]) => `${n} × ${t.urun[id].ad}`).join(', ')}. ${tl(s.fiyat, dil)}`).join('\n')}

## ${dil === 'tr' ? 'Sık sorulanlar' : 'Common questions'}

${t.iletisim.sorular.map(([s, y]) => `- ${s} ${y}`).join('\n')}`;
};
export const GET = () => new Response(`# Nova Home

> ${metinler('tr').hakkinda.giris}

> ${metinler('en').hakkinda.giris}

${bolum('tr')}

${bolum('en')}
`);
