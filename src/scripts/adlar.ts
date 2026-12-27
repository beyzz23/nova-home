/* Kişi adları "Evde kim var?" sayfasında değiştirilebilir. Yeni ad, adın geçtiği bütün metinlerde kullanılır. */
import { hepsi, oku, yaz } from './ortak';

export type KisiId = 'elif' | 'ada' | 'deniz';
const ornek: Record<KisiId, RegExp> = { elif: /Elif( Yılmaz)?/g, ada: /\bAda\b/g, deniz: /\bDeniz\b/g };
const idler = Object.keys(ornek) as KisiId[];
export const kisiKaydi = oku('nova-kisiler', { eklenen: [] as string[], haber: false, adlar: {} as Partial<Record<KisiId, string>> });
export const kisiYaz = () => yaz('nova-kisiler', kisiKaydi);

/** Metindeki örnek adların yerine kullanıcının yazdıklarını koyar. */
export const adla = (metin: string) => {
  // Önce yer tutucu konur: yeni adlardan biri başka bir örnek adla aynı olabilir
  const isaretli = idler.reduce((m, id, i) => (kisiKaydi.adlar[id] ? m.replace(ornek[id], `<<${i}>>`) : m), metin);
  return isaretli.replace(/<<(\d)>>/g, (_, i) => kisiKaydi.adlar[idler[Number(i)]]!);
};

export const adlariYaz = () => hepsi('[data-adli]').forEach((e) => {
  e.dataset.adli ||= e.textContent!;
  e.textContent = adla(e.dataset.adli);
});
adlariYaz();
