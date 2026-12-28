/* Plandan duvar, zemin, çatı ve bahçe üretir. Aynı malzemedeki bütün yüzeyler tek parçada toplanır. */
import { BufferAttribute, BufferGeometry, Group, Mesh, type Material } from 'three';
import { H, HOL, KOR, ODA_D, T, kapi, type Plan, type PlanOda, type Tasarim, type Tur } from './plan';
import { pencere } from './esya';

/** Doku karesinin metre karşılığı */
const KARO: Record<string, number> = { siva: 2.5, sedir: 1.6, tas: 2.4, beton: 3, murdum: 2.5, 'zemin:mese': 2.4, 'zemin:parke': 2.4, 'zemin:koyu': 2.4, 'zemin:karo': 1.2, 'zemin:terra': 0.9, 'zemin:mermer': 2.2, 'zemin:beton': 3, 'zemin:hali': 0.8, cim: 2.6, deck: 2, havuz: 1, sofit: 1.6 };
type N3 = [number, number, number];

export class Yapi {
  private liste = new Map<string, { p: number[]; n: number[]; u: number[]; i: number[] }>();
  /** Köşeler dışarıdan bakınca saat yönünün tersinedir */
  dort(a: N3, b: N3, c: N3, d: N3, m: string) {
    let g = this.liste.get(m); if (!g) this.liste.set(m, (g = { p: [], n: [], u: [], i: [] }));
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], l = Math.hypot(...n) || 1;
    const k = KARO[m] ?? 1, ek = Math.abs(n[2]) >= Math.max(Math.abs(n[0]), Math.abs(n[1])) ? [0, 1] : Math.abs(n[0]) > Math.abs(n[1]) ? [1, 2] : [0, 2], s = g.p.length / 3;
    for (const v of [a, b, c, d]) { g.p.push(v[0], v[2], -v[1]); g.n.push(n[0] / l, n[2] / l, -n[1] / l); g.u.push(v[ek[0]] / k, v[ek[1]] / k); }
    g.i.push(s, s + 1, s + 2, s, s + 2, s + 3);
  }
  kutu(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: string, ek: Partial<Record<'x-' | 'x+' | 'y-' | 'y+' | 'z+' | 'z-', string | null>> = {}) {
    const y = (k: keyof typeof ek, ...v: [N3, N3, N3, N3]) => { const a = ek[k]; if (a !== null) this.dort(...v, a ?? m); };
    y('x-', [x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1]); y('x+', [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]);
    y('y-', [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]); y('y+', [x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1]);
    y('z+', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); y('z-', [x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0]);
  }
  bitir(malz: (ad: string) => Material): Group {
    const g = new Group();
    for (const [ad, v] of this.liste) {
      const b = new BufferGeometry(); b.setAttribute('position', new BufferAttribute(new Float32Array(v.p), 3)); b.setAttribute('normal', new BufferAttribute(new Float32Array(v.n), 3)); b.setAttribute('uv', new BufferAttribute(new Float32Array(v.u), 2)); b.setIndex(v.i);
      const m = new Mesh(b, malz(ad)); m.name = ad; m.castShadow = !['cam', 'su', 'cim'].includes(ad); m.receiveShadow = true; if (ad === 'cam') m.renderOrder = 3; if (ad === 'su') m.renderOrder = 2; g.add(m);
    }
    return g;
  }
}

type Acik = [a0: number, a1: number, z0: number, z1: number];
/** eks 'x': duvar x boyunca uzanır, c = y konumu; m0 küçük taraftaki, m1 büyük taraftaki yüz */
function duvar(Y: Yapi, eks: 'x' | 'y', c: number, a0: number, a1: number, acik: Acik[], m0: string, m1: string, sove: string) {
  const parca = (p: number, q: number, z0: number, z1: number) => {
    if (q - p < 0.001 || z1 - z0 < 0.001) return; const ust = z1 >= H ? 'kesit' : sove;
    if (eks === 'x') Y.kutu(p, q, c - T / 2, c + T / 2, z0, z1, sove, { 'y-': m0, 'y+': m1, 'z+': ust }); else Y.kutu(c - T / 2, c + T / 2, p, q, z0, z1, sove, { 'x-': m0, 'x+': m1, 'z+': ust });
  };
  let k = a0;
  for (const [p, q, z0, z1] of [...acik].sort((x, y) => x[0] - y[0])) { parca(k, p, 0, H); parca(p, q, 0, z0); parca(p, q, z1, H); k = q; }
  parca(k, a1, 0, H);
}
/** Pencere ya da camlı kapı: ince siyah çerçeve ve cam */
function pencereKoy(Y: Yapi, eks: 'x' | 'y', c: number, [p, q, z0, z1]: Acik, bolme = Math.max(1, Math.round((q - p) / 1.1))) {
  const g = 0.05, k = (a: number, b: number, s: number, u: number) => (eks === 'x' ? Y.kutu(a, b, c - 0.04, c + 0.04, s, u, 'cerceve') : Y.kutu(c - 0.04, c + 0.04, a, b, s, u, 'cerceve'));
  k(p, q, z0, z0 + g); k(p, q, z1 - g, z1); for (let i = 0; i <= bolme; i++) { const x = p + ((q - p - g) * i) / bolme; k(x, x + g, z0 + g, z1 - g); }
  if (eks === 'x') Y.dort([p, c, z0], [q, c, z0], [q, c, z1], [p, c, z1], 'cam'); else Y.dort([c, p, z0], [c, q, z0], [c, q, z1], [c, p, z1], 'cam');
}

export interface Kapi { ad: 'ickapi' | 'diskapi'; x: number; y: number; don: number }
export interface Bina { yapi: Group; cati: Group; bahce: Group; kapilar: Kapi[]; havuz: [number, number, number, number] | null; gecit: [number, number, number, number][] }

export function insaEt(p: Plan, t: Tasarim, malz: (ad: string) => Material): Bina {
  const Y = new Yapi(), C = new Yapi(), B = new Yapi(), kapilar: Kapi[] = [], gecit: Bina['gecit'] = [];
  const X0 = -p.en / 2, X1 = p.en / 2, Y0 = -p.boy / 2, Y1 = p.boy / 2, yk0 = Y0 + ODA_D, yk1 = yk0 + KOR, cephe = t.cephe;
  const ic = (o: PlanOda | null) => (o ? `duvar:${o.secim?.duvar ?? 'beyaz'}` : cephe);
  // zeminler
  for (const o of p.odalar) { const [a, b, c, d] = o.kutu, z = 0.001; Y.dort([a, c, z], [b, c, z], [b, d, z], [a, d, z], `zemin:${o.secim?.zemin ?? t.odalar[0]?.zemin ?? 'parke'}`); }
  Y.kutu(X0 - T / 2, X1 + T / 2, Y0 - T / 2, Y1 + T / 2, -0.32, -0.002, 'beton', { 'z-': null });
  // yatay duvarlar
  const cizgi: [number, (0 | 1 | -1), (0 | 1 | -1)][] = [[Y0, -1, 0], [yk0, 0, 0], [yk1, 0, 1], [Y1, 1, -1]];
  const kor = p.odalar.find((o) => o.tur === 'koridor')!, sirada = (s: 0 | 1, x: number) => p.odalar.find((o) => o.tur !== 'koridor' && o.sira === s && x > o.kutu[0] && x < o.kutu[1]) ?? null;
  cizgi.forEach(([y], n) => {
    const s: 0 | 1 = n < 2 ? 0 : 1, sinirlar = [...new Set([X0, X1, ...p.odalar.filter((o) => o.tur !== 'koridor' && o.sira === s).flatMap((o) => [o.kutu[0], o.kutu[1]])])].sort((a, b) => a - b);
    for (let i = 1; i < sinirlar.length; i++) {
      const a = sinirlar[i - 1], b = sinirlar[i]; if (b - a < 0.02) continue; const oda = sirada(s, (a + b) / 2), koridorda = n === 1 || n === 2;
      if (!oda && !koridorda) continue; if (koridorda && oda?.tur === 'hol') { duvar(Y, 'x', y, a, b, [[a + T / 2, b - T / 2, 0, 2.45]], ic(null === oda ? null : oda), ic(kor), 'kesit2'); gecit.push([a + T / 2, b - T / 2, y - 0.2, y + 0.2]); continue; }
      const acik: Acik[] = [];
      if (koridorda) {
        if (oda) {
          const [q0, q1, z] = kapi(oda); acik.push([q0, q1, 0, z]); gecit.push([q0, q1, y - 0.2, y + 0.2]);
          if (q1 - q0 < 1) kapilar.push(oda.sira ? { ad: 'ickapi', x: q1 - 0.03, y, don: 97 } : { ad: 'ickapi', x: q0 + 0.03, y, don: -83 });
        } else if (b - a > 1.6) acik.push([a + 0.5, b - 0.5, 0, 2.35]);
      } else if (oda!.tur === 'hol') acik.push([a + 0.3, a + 1.4, 0, 2.35], [a + 1.4, a + 1.8, 0, 2.35]);
      else { const [g, z0, z1] = pencere(oda!.tur as Tur, b - a - T), m = (a + b) / 2; if (g > 0.5) acik.push([m - g / 2, m + g / 2, z0, z1]); }
      const alt = n === 0 ? null : n === 1 ? oda : n === 2 ? kor : oda, ust = n === 0 ? oda : n === 1 ? kor : n === 2 ? oda : null;
      duvar(Y, 'x', y, i === 1 ? a - T / 2 : a, i === sinirlar.length - 1 ? b + T / 2 : b, acik, ic(alt), ic(ust), 'sove');
      if (!koridorda || !oda) acik.forEach((v, j) => { if (oda?.tur === 'hol' && !j) { kapilar.push({ ad: 'diskapi', x: v[0] + 0.02, y: y + 0.03, don: 0 }); gecit.push([v[0], v[1], y - 0.2, y + 0.2]); } else pencereKoy(Y, 'x', y, v); });
    }
  });
  // dikey duvarlar
  for (const s of [0, 1] as const) {
    const y0 = s ? yk1 : Y0, k = [...new Set([X0, X1, ...p.odalar.filter((o) => o.tur !== 'koridor' && o.sira === s).flatMap((o) => [o.kutu[0], o.kutu[1]])])];
    for (const x of k) {
      const a = sirada(s, x - 0.05), b = sirada(s, x + 0.05); if (!a && !b) continue; const acik: Acik[] = [], bos = s ? a : b; // u=0 duvarı dışa bakıyorsa yan pencere
      if (!(s ? b : a) && bos && ['salon', 'yemek', 'mutfak', 'calisma'].includes(bos.tur)) { const m = s ? y0 + ODA_D - T / 2 - 1.75 : y0 + T / 2 + 1.75; acik.push([m - 0.65, m + 0.65, 0.7, 2.3]); }
      duvar(Y, 'y', x, y0 + T / 2, y0 + ODA_D - T / 2, acik, ic(a), ic(b), 'sove'); acik.forEach((v) => pencereKoy(Y, 'y', x, v));
    }
  }
  for (const [x, sol] of [[X0, true], [X1, false]] as const) { const v: Acik = [yk0 + 0.4, yk1 - 0.4, 0, 2.35]; duvar(Y, 'y', x, yk0 + T / 2, yk1 - T / 2, [v], sol ? ic(null) : ic(kor), sol ? ic(kor) : ic(null), 'sove'); pencereKoy(Y, 'y', x, v, 1); }
  // teras
  if (p.teras) { const [a, b, c, d] = p.teras; Y.dort([a, c, 0], [b, c, 0], [b, d, 0], [a, d, 0], 'deck'); const y = c === Y0 ? c : d; for (const x of b - a > 4 ? [(a + b) / 2, b - 0.07] : [b - 0.07]) C.kutu(x - 0.07, x + 0.07, y - 0.07, y + 0.07, 0, H, 'cerceve'); }

  // çatı
  const o = 0.55; C.dort([X0, Y1, H - 0.002], [X1, Y1, H - 0.002], [X1, Y0, H - 0.002], [X0, Y0, H - 0.002], 'tavan');
  if (t.cati === 'duz') { C.kutu(X0 - o, X1 + o, Y0 - 1, Y1 + o, H + 0.002, H + 0.3, 'cerceve', { 'z-': 'sofit', 'z+': 'catiust' }); C.kutu(X0 - o + 0.12, X1 + o - 0.12, Y0 - 0.88, Y1 + o - 0.12, H + 0.3, H + 0.302, 'catiust', { 'z-': null }); }
  else {
    const h = (p.boy / 2 + o) * 0.42, z = H - o * 0.42 + 0.1, k = 0.16, a = X0 - o, b = X1 + o, y0 = Y0 - o, y1 = Y1 + o, tepe = z + h + o * 0.42 * 0;
    C.dort([a, y0, z + k], [b, y0, z + k], [b, 0, tepe + k], [a, 0, tepe + k], 'kiremitcati'); C.dort([b, y1, z + k], [a, y1, z + k], [a, 0, tepe + k], [b, 0, tepe + k], 'kiremitcati');
    C.dort([a, 0, tepe], [b, 0, tepe], [b, y0, z], [a, y0, z], 'sofit'); C.dort([b, 0, tepe], [a, 0, tepe], [a, y1, z], [b, y1, z], 'sofit');
    C.dort([a, y0, z], [b, y0, z], [b, y0, z + k], [a, y0, z + k], 'cerceve'); C.dort([b, y1, z], [a, y1, z], [a, y1, z + k], [b, y1, z + k], 'cerceve');
    for (const [x, s] of [[a, 1], [b, -1]] as const) for (const [q, w] of [[y0, 1], [y1, -1]] as const) { const v: [N3, N3, N3, N3] = [[x, 0, tepe], [x, q, z], [x, q, z + k], [x, 0, tepe + k]]; if (s * w < 0) v.reverse(); C.dort(...v, 'cerceve'); }
    const e = (y: number) => z + ((p.boy / 2 + o - Math.abs(y)) / (p.boy / 2 + o)) * h; // çatının altı
    for (const [x, sol] of [[X0 - T / 2, true], [X1 + T / 2, false]] as const) { const v: [N3, N3, N3, N3][] = [[[x, 0, H], [x, Y0 - T / 2, H], [x, Y0 - T / 2, e(Y0)], [x, 0, e(0)]], [[x, Y1 + T / 2, H], [x, 0, H], [x, 0, e(0)], [x, Y1 + T / 2, e(Y1)]]]; v.forEach((q) => { if (!sol) q.reverse(); C.dort(...q, cephe); }); }
  }

  // bahçe: çim, yürüyüş yolu, havuz
  const G = 70, z = -0.3, yolX = p.hol[0] + HOL / 2, hx = Math.max(X1 - Math.min(8, p.en * 0.42), yolX + 1.5); // havuz giriş yoluna binmez
  const hv = t.havuz ? ([hx, Math.max(X1 - 0.4, hx + 5), Y0 - 7.6, Y0 - 4.4] as [number, number, number, number]) : null;
  const cim = (a: number, b: number, c: number, d: number) => B.dort([a, c, z], [b, c, z], [b, d, z], [a, d, z], 'cim');
  if (hv) {
    const [a, b, c, d] = hv; cim(-G, G, d, G); cim(-G, G, -G, c); cim(-G, a, c, d); cim(b, G, c, d);
    const zu = z + 0.05, zd = z - 1.3, i = 0.35; for (const [q, w, e, r] of [[a - i, b + i, c - i, c], [a - i, b + i, d, d + i], [a - i, a, c, d], [b, b + i, c, d]]) B.kutu(q, w, e, r, z - 0.2, zu, 'zemin:mermer', { 'z-': null });
    B.dort([a, c, zd], [b, c, zd], [b, d, zd], [a, d, zd], 'havuz'); B.dort([a, d, zd], [b, d, zd], [b, d, z], [a, d, z], 'havuz'); B.dort([b, c, zd], [a, c, zd], [a, c, z], [b, c, z], 'havuz'); B.dort([a, c, zd], [a, d, zd], [a, d, z], [a, c, z], 'havuz'); B.dort([b, d, zd], [b, c, zd], [b, c, z], [b, d, z], 'havuz');
    B.dort([a, c, z - 0.1], [b, c, z - 0.1], [b, d, z - 0.1], [a, d, z - 0.1], 'su');
  } else cim(-G, G, -G, G);
  B.kutu(X0 - 0.3, X1 + 0.3, Y0 - 3.2, Y0 - T / 2, z, -0.03, 'deck', { 'z-': null });
  const kx = yolX; for (let i = 0; i < 7; i++) B.kutu(kx - 0.75, kx + 0.75, Y0 - 4.35 - i * 1.15, Y0 - 3.4 - i * 1.15, z, z + 0.05, 'beton', { 'z-': null });
  return { yapi: Y.bitir(malz), cati: C.bitir(malz), bahce: B.bitir(malz), kapilar, havuz: hv, gecit };
}
