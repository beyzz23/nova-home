import type { Metin } from '../i18n/tr';

/** Sayfanın dilindeki metinler, Sablon.astro içinde JSON olarak gelir. */
export const t: Pick<Metin, 'dil' | 'ev' | 'tur' | 'tasarla' | 'sarkit' | 'enerji' | 'kisiler' | 'iletisim' | 'sepet' | 'urun' | 'set' | 'hakkinda' | 'yok'> =
  JSON.parse(document.getElementById('metinler')!.textContent!);

export const sec = <E extends Element = HTMLElement>(s: string, kok: ParentNode = document) => kok.querySelector<E>(s);
export const hepsi = <E extends Element = HTMLElement>(s: string, kok: ParentNode = document) => [...kok.querySelectorAll<E>(s)];
export const doldur = (kalip: string, deger: Record<string, string | number>) => kalip.replace(/\{(\w+)\}/g, (_, a) => String(deger[a] ?? ''));
const yerel = t.dil === 'tr' ? 'tr-TR' : 'en-GB';
export const sayi = (n: number) => n.toLocaleString(yerel);

/** Gizli sekmede localStorage kapalı olabilir, site yine de çalışmalı. */
export const oku = <T>(ad: string, yedek: T): T => {
  try { return { ...yedek, ...JSON.parse(localStorage.getItem(ad) ?? '{}') }; } catch { return yedek; }
};
export const yaz = (ad: string, deger: unknown) => { try { localStorage.setItem(ad, JSON.stringify(deger)); } catch { /* kayıt yok */ } };

let zaman = 0;
export const bilgi = (metin: string) => {
  const el = sec('[data-bilgi]')!;
  el.textContent = metin;
  el.classList.add('gorun');
  clearTimeout(zaman);
  zaman = window.setTimeout(() => el.classList.remove('gorun'), 4000);
};

/** Pencereyi açar; dışına tıklanınca da kapanır. Esc'yi tarayıcı kendisi yönetir. */
export const pencere = (d: HTMLDialogElement) => {
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  return d;
};
