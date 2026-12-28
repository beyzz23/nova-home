/* Ev tasarımının verisi ve kat planı. Üç boyutla ilgisi yoktur; aynı plan hem 3D evi hem de küçük çizimi üretir.
   Plan düzlemi: x sağ, y arka (metre). Ön sıra sokağa, arka sıra bahçeye bakar; aralarında koridor vardır. */
export const turler = ['salon', 'mutfak', 'yemek', 'yatak', 'cocuk', 'calisma', 'banyo'] as const;
export type Tur = (typeof turler)[number];
export type Zemin = 'mese' | 'parke' | 'koyu' | 'karo' | 'terra' | 'mermer' | 'beton' | 'hali';
export type Ahsap = 'ceviz' | 'mese' | 'beyaz' | 'siyah';
export type Cephe = 'siva' | 'sedir' | 'tas' | 'beton' | 'murdum';
export type Cati = 'duz' | 'besik';
export interface Dekor { duvar: string; zemin: Zemin; kumas: string; ahsap: Ahsap }
export interface OdaSecim extends Dekor { id: number; tur: Tur; sira: 0 | 1; boy: 0 | 1 | 2; yok: string[] }
export interface Tasarim { odalar: OdaSecim[]; cephe: Cephe; cati: Cati; havuz: boolean; agac: boolean }

export const duvarlar = { beyaz: '#f1ece5', krem: '#e3d3be', pudra: '#d9b3a0', kiremit: '#b0634b', adacayi: '#93a68e', cam: '#435f4f', gok: '#a5b9c6', gece: '#36445c', murdum: '#5a2a3e', antrasit: '#4b4748' } as const;
export const kumaslar = { krem: '#dccfbe', gri: '#8d8a8a', murdum: '#6f3049', kiremit: '#b0654e', hardal: '#c88d3a', adacayi: '#7b9178', gece: '#3b4c69', siyah: '#2e2b2c' } as const;
export const ahsaplar: Record<Ahsap, string> = { ceviz: '#6b4630', mese: '#c49a6c', beyaz: '#ebe6df', siyah: '#2b2829' };
export const zeminler: Zemin[] = ['mese', 'parke', 'koyu', 'karo', 'terra', 'mermer', 'beton', 'hali'];
export const cepheler: Cephe[] = ['siva', 'sedir', 'tas', 'beton', 'murdum'];
export const tarzlar = {
  sicak: { duvar: 'krem', zemin: 'parke', kumas: 'kiremit', ahsap: 'ceviz', islak: 'terra' },
  sade: { duvar: 'beyaz', zemin: 'mese', kumas: 'gri', ahsap: 'beyaz', islak: 'karo' },
  dogal: { duvar: 'adacayi', zemin: 'mese', kumas: 'krem', ahsap: 'mese', islak: 'beton' },
  koyu: { duvar: 'murdum', zemin: 'koyu', kumas: 'hardal', ahsap: 'siyah', islak: 'mermer' },
} as const;
export type Tarz = keyof typeof tarzlar;
export const tarzUygula = (ad: Tarz, tur: Tur): Dekor => { const t = tarzlar[ad]; return { duvar: t.duvar, zemin: tur === 'banyo' || tur === 'mutfak' ? t.islak : t.zemin, kumas: t.kumas, ahsap: t.ahsap }; };

/** Her türden en az ve en çok kaç oda olabileceği; evde toplam en çok 10 oda */
export const sinir: Record<Tur, [number, number]> = { salon: [1, 2], mutfak: [1, 1], yemek: [0, 1], yatak: [0, 4], cocuk: [0, 3], calisma: [0, 2], banyo: [1, 3] };
export const ENCOK = 10;
/** Odada çıkarılıp geri konabilen eşyalar */
export const esyalar: Record<Tur, string[]> = {
  salon: ['kanepe', 'sehpa', 'tv', 'kitaplik', 'berjer', 'lambader', 'hali', 'tablo', 'perde', 'bitki'],
  mutfak: ['ada', 'sarkit', 'tablo', 'bitki'],
  yemek: ['masa', 'konsol', 'sarkit', 'hali', 'tablo', 'perde', 'bitki'],
  yatak: ['yatak', 'komodin', 'gardirop', 'ayna', 'hali', 'tablo', 'perde', 'bitki'],
  cocuk: ['yatak', 'cadir', 'raf', 'oyuncak', 'hali', 'tablo', 'perde'],
  calisma: ['masa', 'kitaplik', 'berjer', 'hali', 'tablo', 'perde', 'bitki'],
  banyo: ['kuvet', 'dus', 'lavabo', 'klozet', 'hali', 'havlu'],
};

export const ODA_D = 4.6, KOR = 1.7, T = 0.2, H = 2.7, HOL = 2.1;
const EN: Record<Tur, number> = { salon: 6, mutfak: 4.4, yemek: 4.2, yatak: 4.6, cocuk: 3.8, calisma: 3.6, banyo: 2.7 };
const OLCEK = [0.88, 1, 1.2];

export type Kutu = [x0: number, x1: number, y0: number, y1: number];
export interface PlanOda { id: number; tur: Tur | 'hol' | 'koridor'; kutu: Kutu; sira: 0 | 1; secim?: OdaSecim }
export interface Plan { en: number; boy: number; odalar: PlanOda[]; teras: Kutu | null; hol: Kutu; alan: number }

export function planla(t: Tasarim): Plan {
  const sira = [0, 1].map((s) => t.odalar.filter((o) => o.sira === s)), genis = sira.map((s) => s.map((o) => EN[o.tur] * OLCEK[o.boy]));
  const top = genis.map((g) => g.reduce((a, b) => a + b, 0)), W = Math.max(top[0] + HOL, top[1], 7), boy = 2 * ODA_D + KOR;
  const odalar: PlanOda[] = [], X0 = -W / 2, Y0 = -boy / 2;
  let teras: Kutu | null = null, hol: Kutu = [0, 0, 0, 0];
  for (const s of [0, 1] as const) {
    const yer = W - (s ? 0 : HOL); let k = top[s] ? yer / top[s] : 1;
    if (k > 1.32) k = Math.min(1.12, k); // çok kısa kalan sıranın ucu üstü kapalı terasa döner
    const y0 = s ? Y0 + ODA_D + KOR : Y0, y1 = y0 + ODA_D; let x = X0;
    const holKoy = () => { hol = [x, x + HOL, y0, y1]; odalar.push({ id: -1, tur: 'hol', kutu: hol, sira: 0 }); x += HOL; };
    if (!s && !sira[0].length) holKoy();
    sira[s].forEach((o, i) => { const w = genis[s][i] * k; odalar.push({ id: o.id, tur: o.tur, kutu: [x, x + w, y0, y1], sira: s, secim: o }); x += w; if (!s && !i) holKoy(); });
    if (X0 + W - x > 0.05) teras = [x, X0 + W, y0, y1];
  }
  odalar.push({ id: -2, tur: 'koridor', kutu: [X0, X0 + W, Y0 + ODA_D, Y0 + ODA_D + KOR], sira: 0 });
  const alan = odalar.reduce((a, o) => a + (o.kutu[1] - o.kutu[0] - T) * (o.kutu[3] - o.kutu[2] - T), 0);
  return { en: W, boy, odalar, teras, hol, alan };
}

export const genisKapi = (t: Tur) => t === 'salon' || t === 'mutfak' || t === 'yemek';
/** Koridor kapısı, odanın sol ucunda (arka sırada ev döndüğü için sağ ucunda) */
export const kapi = (o: PlanOda): [number, number, number] => {
  const g = genisKapi(o.tur as Tur) ? 1.6 : 0.9, z = g > 1 ? 2.3 : 2.1;
  return o.sira ? [o.kutu[1] - 0.45 - g, o.kutu[1] - 0.45, z] : [o.kutu[0] + 0.45, o.kutu[0] + 0.45 + g, z];
};

export const varsayilan = (): Tasarim => {
  const o = (id: number, tur: Tur, sira: 0 | 1, ek: Partial<OdaSecim> = {}): OdaSecim => ({ id, tur, sira, boy: 1, yok: [], ...tarzUygula('sicak', tur), ...ek });
  return {
    cephe: 'siva', cati: 'duz', havuz: true, agac: true,
    odalar: [o(1, 'salon', 0), o(2, 'mutfak', 0, { duvar: 'beyaz', kumas: 'murdum' }), o(3, 'yatak', 1, { duvar: 'pudra', kumas: 'murdum' }), o(4, 'cocuk', 1, { duvar: 'gok', kumas: 'hardal', ahsap: 'mese', zemin: 'mese' }), o(5, 'banyo', 1, { duvar: 'beyaz', kumas: 'krem' })],
  };
};

/** Kayıttan ya da bağlantıdan gelen veriyi denetler; tanımadığı değer yerine geçerli olanı koyar. */
export function duzelt(v: unknown): Tasarim | null {
  const t = v as Tasarim; if (!t || !Array.isArray(t.odalar)) return null;
  const sec = <A extends string>(d: unknown, l: readonly A[], y: A) => (l.includes(d as A) ? (d as A) : y), say: Partial<Record<Tur, number>> = {}, odalar: OdaSecim[] = [];
  for (const o of t.odalar.slice(0, ENCOK)) {
    if (!o || !turler.includes(o.tur) || (say[o.tur] ?? 0) >= sinir[o.tur][1]) continue;
    say[o.tur] = (say[o.tur] ?? 0) + 1;
    odalar.push({ id: odalar.length + 1, tur: o.tur, sira: o.sira ? 1 : 0, boy: o.boy === 0 || o.boy === 2 ? o.boy : 1, yok: esyalar[o.tur].filter((e) => Array.isArray(o.yok) && o.yok.includes(e)),
      duvar: sec(o.duvar, Object.keys(duvarlar), 'krem'), zemin: sec(o.zemin, zeminler, 'parke'), kumas: sec(o.kumas, Object.keys(kumaslar), 'krem'), ahsap: sec(o.ahsap, Object.keys(ahsaplar) as Ahsap[], 'ceviz') });
  }
  if (turler.some((a) => (say[a] ?? 0) < sinir[a][0])) return null;
  return { odalar, cephe: sec(t.cephe, cepheler, 'siva'), cati: t.cati === 'besik' ? 'besik' : 'duz', havuz: t.havuz !== false, agac: t.agac !== false };
}
