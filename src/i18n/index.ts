import { tr } from './tr';
import { en } from './en';
import type { Dil } from './rotalar';

export type { Metin } from './tr';
export type { Dil, Sayfa } from './rotalar';
export { yol, dosya, tamAdres, rotalar, diller } from './rotalar';

const sozluk = { tr, en };
export const metinler = (dil: Dil) => sozluk[dil];

/** "{n} ışık açık" gibi kalıpları doldurur. */
export const doldur = (kalip: string, deger: Record<string, string | number>) =>
  kalip.replace(/\{(\w+)\}/g, (_, ad) => String(deger[ad] ?? ''));
export const tl = (tutar: number, dil: Dil) => tutar.toLocaleString(dil === 'tr' ? 'tr-TR' : 'en-GB') + ' TL';
export const sayi = (deger: number, dil: Dil) => deger.toLocaleString(dil === 'tr' ? 'tr-TR' : 'en-GB');
