export type Dil = 'tr' | 'en';
export const diller: Dil[] = ['tr', 'en'];

/** Her sayfanın iki dildeki adresi. Yeni sayfa eklemek için buraya bir satır yazmak yeterli. */
export const rotalar = {
  ana: { tr: '', en: '' },
  urunler: { tr: 'urunler', en: 'products' },
  sarkit: { tr: 'urunler/nova-sarkit', en: 'products/nova-pendant' },
  tur: { tr: 'ev-turu', en: 'house-tour' },
  tasarla: { tr: 'evinizi-tasarlayin', en: 'design-your-home' },
  enerji: { tr: 'enerji', en: 'energy' },
  kisiler: { tr: 'evde-kim-var', en: 'whos-home' },
  iletisim: { tr: 'iletisim', en: 'contact' },
  hakkinda: { tr: 'hakkinda', en: 'about' },
  yok: { tr: '404', en: '404' },
} as const;
export type Sayfa = keyof typeof rotalar;

/** Kök klasör dahil adres, sonunda eğik çizgi ile. */
const kok = import.meta.env.BASE_URL.replace(/\/*$/, '/');
export const yol = (sayfa: Sayfa, dil: Dil, bolum = '') => {
  const parca = [dil === 'en' ? 'en' : '', rotalar[sayfa][dil]].filter(Boolean).join('/');
  return kok + (parca ? parca + '/' : '') + (bolum ? '#' + bolum : '');
};
export const dosya = (ad: string) => kok + ad;
export const tamAdres = (adres: string) => new URL(adres, import.meta.env.SITE).href;
