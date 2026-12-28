/* Odaların döşenmesi. Yerel eksen: u duvar boyunca, v pencereden (0) koridora (d). Modellerin sırtı +v'ye bakar.
   aci: 0 koridor duvarı, 180 pencere duvarı, -90 u=w duvarı, 90 u=0 duvarı. */
import { esyalar, type PlanOda, type Tur, T, H, ODA_D } from './plan';
export interface Yerlesim { ad: string; u: number; v: number; z?: number; aci?: number; olcek?: [number, number, number]; engel?: [en: number, boy: number] }
type Yer = (w: number, d: number, icDuvar: boolean, pencere: number) => Yerlesim[];
const tv = 2.0; // salonda televizyon, sehpa ve kanepenin ortak ekseni
const perde: Yer = (w, _d, _i, p) => [-1, 1].map((s) => ({ ad: 'perde', u: w / 2 + s * (p / 2 + 0.12), v: 0, aci: 180 }));
const lamba = (u: number, v: number, ad = 'sarkit'): Yerlesim => ({ ad, u, v, z: H });
const tablo = (v: number, ad = 'tablo1'): Yer => (_w, _d, ic) => (ic ? [{ ad, u: 0.015, v, z: 1.6, aci: 90 }] : []);

const dose: Record<Tur, Record<string, Yer>> = {
  salon: {
    kanepe: (w) => [{ ad: w > 6.4 ? 'koseli' : 'kanepe', u: w - 3.15, v: tv, aci: 90, engel: [2.4, 1] }], sehpa: (w) => [{ ad: 'sehpa', u: w - 1.85, v: tv, engel: [0.9, 0.9] }],
    tv: (w) => [{ ad: 'tv', u: w, v: tv, aci: -90, engel: [2, 0.45] }], kitaplik: (w, d) => [{ ad: 'kitaplik', u: w - 0.95, v: d, engel: [1.6, 0.36] }],
    berjer: (w) => [{ ad: 'berjer', u: w - 1.55, v: 0.62, aci: 160, engel: [0.8, 0.8] }], lambader: (w) => [{ ad: 'lambader', u: w - 3.1, v: 0.5, engel: [0.3, 0.3] }],
    hali: (w) => [{ ad: 'hali', u: w - 1.95, v: tv, aci: 90 }], tablo: tablo(1.9), perde, bitki: (w) => [{ ad: 'saksi1', u: w - 0.45, v: 0.5, engel: [0.4, 0.4] }],
    _: (w) => [lamba(w - 1.95, tv)],
  },
  mutfak: {
    _: (w) => [{ ad: 'tezgah', u: w, v: 1.3, aci: -90, engel: [2.4, 0.62] }, { ad: 'buzdolabi', u: w, v: 3.22, aci: -90, engel: [1.4, 0.7] }],
    ada: (w) => [{ ad: 'ada', u: w - 1.85, v: 1.55, aci: -90, engel: [1.8, 1.3] }], sarkit: (w) => [lamba(w - 1.82, 1.1, 'sarkitk'), lamba(w - 1.82, 2.0, 'sarkitk')],
    tablo: tablo(1.6, 'tablo2'), bitki: () => [{ ad: 'saksi2', u: 0.45, v: 0.45, engel: [0.4, 0.4] }],
  },
  yemek: {
    masa: (w) => [{ ad: 'masa', u: w / 2 - 0.1, v: 1.85, aci: 90, engel: [1.9, 1.7] }], konsol: (w) => [{ ad: 'sifonyer', u: w, v: 1.85, aci: -90, engel: [1.1, 0.45] }], sarkit: (w) => [lamba(w / 2 - 0.1, 1.45, 'sarkitp'), lamba(w / 2 - 0.1, 2.25, 'sarkitp')],
    hali: (w) => [{ ad: 'hali', u: w / 2 - 0.1, v: 1.85, aci: 90 }], tablo: tablo(1.85, 'tablo2'), perde, bitki: (w) => [{ ad: 'saksi1', u: w - 0.45, v: 0.5, engel: [0.4, 0.4] }],
  },
  yatak: {
    yatak: (w) => [{ ad: 'yatak', u: w, v: 2, aci: -90, engel: [1.9, 2.2] }], komodin: (w) => [0.68, 3.32].map((v) => ({ ad: 'komodin', u: w, v, aci: -90, engel: [0.5, 0.45] as [number, number] })),
    gardirop: (w, d) => [{ ad: 'gardirop', u: w - 0.92, v: d, engel: [1.6, 0.6] }], ayna: () => [{ ad: 'sifonyer', u: 0, v: 1.6, aci: 90, engel: [1.1, 0.45] }], hali: (w) => [{ ad: 'hali', u: w - 1.75, v: 2, aci: 90 }],
    tablo: (w) => [{ ad: 'tablo2', u: w - 0.015, v: 2, z: 1.72, aci: -90 }], perde, bitki: () => [{ ad: 'saksi2', u: 0.45, v: 0.45, engel: [0.4, 0.4] }], _: (w) => [lamba(w / 2, 1.9)],
  },
  cocuk: {
    yatak: (w, d) => [{ ad: 'tekyatak', u: w - 0.62, v: d, engel: [1.1, 2.15] }], cadir: (w) => [{ ad: 'cadir', u: w - 0.88, v: 1.0, aci: 10, engel: [1.2, 1.2] }], raf: () => [{ ad: 'alcakraf', u: 0, v: 1.35, aci: 90, engel: [1.5, 0.36] }],
    oyuncak: (w) => [{ ad: 'oyuncak', u: w * 0.42, v: 1.5 }], hali: (w) => [{ ad: 'yuvarlakhali', u: w * 0.42, v: 1.6 }], tablo: tablo(1.35), perde, _: (w) => [lamba(w / 2, 2, 'sarkitp')],
  },
  calisma: {
    masa: (w) => [{ ad: 'calismamasa', u: w, v: 1.55, aci: -90, engel: [1.6, 1.15] }], kitaplik: (w, d) => [{ ad: 'kitaplik', u: w - 0.88, v: d, engel: [1.6, 0.36] }], berjer: () => [{ ad: 'berjer', u: 0.65, v: 0.75, aci: 130, engel: [0.8, 0.8] }],
    hali: (w) => [{ ad: 'hali', u: w / 2 - 0.1, v: 1.6, aci: 90, olcek: [0.8, 0.8, 1] }], tablo: tablo(2.0, 'tablo2'), perde, bitki: (w) => [{ ad: 'saksi2', u: w - 0.42, v: 0.4, engel: [0.4, 0.4] }], _: (w) => [lamba(w / 2, 1.8)],
  },
  banyo: {
    kuvet: (w) => [{ ad: 'kuvet', u: w / 2 - 0.08, v: 0.03, aci: 180, engel: [1.8, 0.95] }], dus: (w, d) => [{ ad: 'dus', u: w - 0.51, v: d, olcek: [-1, 1, 1], engel: [1, 1] }], lavabo: (w) => [{ ad: 'lavabo', u: w, v: 2.4, aci: -90, engel: [1.2, 0.52] }],
    klozet: () => [{ ad: 'klozet', u: 0, v: 2.0, aci: 90, engel: [0.6, 0.78] }], hali: (w) => [{ ad: 'banyohali', u: w / 2 - 0.05, v: 1.4 }], havlu: () => [{ ad: 'havlu', u: 0, v: 1.25, aci: 90 }], _: (w) => [lamba(w / 2, 2.2, 'sarkitk')],
  },
};

/** Oda için pencere genişliği ve yüksekliği [en, alt, üst] */
export const pencere = (tur: Tur, w: number): [number, number, number] => (tur === 'salon' ? [Math.min(3.4, w - 1.8), 0, 2.35] : tur === 'banyo' ? [1.1, 1.45, 2.2] : tur === 'mutfak' ? [1.8, 1.0, 2.25] : [Math.min(2, w - 1.7), 0.7, 2.3]);

/** Yerel ölçüleri ev planına çevirir; arka sıradaki odalar 180 derece dönüktür. */
export function dosenmis(o: PlanOda, icDuvar: boolean): (Yerlesim & { x: number; y: number; don: number; anahtar: string })[] {
  if (!o.secim) return [];
  const [x0, x1, y0, y1] = o.kutu, w = x1 - x0 - T, d = ODA_D - T, tur = o.secim.tur, p = pencere(tur, w)[0];
  return ['_', ...esyalar[tur].filter((a) => !o.secim!.yok.includes(a))].flatMap((a) => (dose[tur][a]?.(w, d, icDuvar, p) ?? []).map((e) => ({
    ...e, anahtar: `${o.id}-${a}`, x: o.sira ? x1 - T / 2 - e.u : x0 + T / 2 + e.u, y: o.sira ? y1 - T / 2 - e.v : y0 + T / 2 + e.v, don: (e.aci ?? 0) + (o.sira ? 180 : 0),
  })));
}
