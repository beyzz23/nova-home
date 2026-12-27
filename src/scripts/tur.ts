/* Evin içinde tur. Kaydırma miktarı 0 – 6 arası bir konuma (p) çevrilir; kamera, saat, gökyüzü ve ışıklar p'den hesaplanır. */
import { t, sec, hepsi, doldur } from './ortak';
import type { OdaAdi } from '../veri/odalar';

type Kutu = [x: number, y: number, en: number, boy: number];
const DIS: Kutu = [-14, 20, 650, 520];
const duraklar: { oda: OdaAdi | null; kutu: Kutu; saat: number }[] = [
  { oda: null, kutu: DIS, saat: 18.25 },
  { oda: 'salon', kutu: [92, 358, 262, 144], saat: 18.5 },
  { oda: 'mutfak', kutu: [362, 358, 186, 144], saat: 19.4 },
  { oda: 'cocuk', kutu: [322, 206, 226, 144], saat: 20.75 },
  { oda: 'cati', kutu: [140, 72, 360, 122], saat: 21.7 },
  { oda: 'yatak', kutu: [92, 206, 222, 144], saat: 22.6 },
  { oda: null, kutu: DIS, saat: 23.5 },
];
const SON = duraklar.length - 1;

const tur = sec('[data-tur]')!;
const sahne = sec('[data-sahne]', tur)!;
const svg = sec<SVGSVGElement>('[data-ev-svg]', tur)!;
const al = <E extends Element = SVGElement>(ad: string) => sec<E>(`[data-${ad}]`, tur)!;
const uzak = al('uzak'), yildizlar = al('yildizlar'), uyuyan = al('uyuyan'), kar = al('kar'), buhar = al('buhar'), derece = al('derece');
const ay = al<SVGElement>('ay'), gok = al<HTMLElement>('gok'), saatYazi = al<HTMLElement>('saat'), isiYazi = al<HTMLElement>('isi');
const tuval = al<HTMLCanvasElement>('tuval'), cizer = tuval.getContext('2d')!;
const isiklar = hepsi<SVGGElement>('[data-isik]', tur), isaretler = hepsi<SVGGElement>('[data-isaret]', tur);
const makaleler = hepsi('[data-durak]', tur), gitler = hepsi<HTMLButtonElement>('[data-git]', tur), dugmeler = hepsi('[data-oda-ac]', tur);
const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
const dar = matchMedia('(max-width: 1023.98px)');

const kis = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** p, a ile b arasındayken 0'dan 1'e yumuşak geçiş */
const gecis = (p: number, a: number, b: number) => { const k = kis((p - a) / (b - a)); return k * k * (3 - 2 * k); };

// Odaların kendiliğinden yanıp sönmesi
const otomatik: Record<OdaAdi, (p: number) => number> = {
  salon: (p) => gecis(p, 0.3, 0.75) * (1 - gecis(p, 5.35, 5.5)),
  mutfak: (p) => gecis(p, 1.2, 1.65) * (1 - gecis(p, 5.45, 5.6)),
  cocuk: (p) => gecis(p, 2.2, 2.6) * (1 - 0.86 * gecis(p, 2.75, 2.98)) * (1 - gecis(p, 3.3, 3.6)),
  cati: (p) => gecis(p, 0.1, 0.4) * (1 - gecis(p, 4.25, 4.5)),
  yatak: (p) => gecis(p, 4.25, 4.7) * (1 - 0.45 * gecis(p, 4.8, 4.98)) * (1 - gecis(p, 5.6, 5.78)),
};
// Ziyaretçinin elle açıp kapattığı oda; odadan çıkınca otomatiğe döner
let elle: { oda: OdaAdi; acik: boolean } | null = null;
let elleIsi: number | null = null;
const parlaklik = {} as Record<OdaAdi, number>;

const gokler: [number, [number, number, number]][] = [[18, [168, 90, 83]], [19, [90, 42, 62]], [22, [62, 28, 44]], [24, [42, 22, 34]]];
const gokRengi = (saat: number) => {
  const i = Math.max(0, gokler.findLastIndex(([s], n) => s <= saat && n < gokler.length - 1));
  const [a, x] = gokler[i], [b, y] = gokler[i + 1], k = kis((saat - a) / (b - a));
  return `rgb(${x.map((v, j) => Math.round(v + (y[j] - v) * k)).join(' ')})`;
};
const saatMetni = (s: number) => { const d = Math.round(s * 60); return String((d / 60) | 0).padStart(2, '0') + (t.dil === 'tr' ? '.' : ':') + String(d % 60).padStart(2, '0'); };

let en = 1, boy = 1, p = -1, hedef = 0, kare = 0, sonZaman = 0, secili = -1, duruyor = false;
let taneler: { x: number; y: number; d: number; v: number; f: number }[] = [];

/** Kutuyu, metin kartının dışında kalan alana sığdıran kamera: merkez x, merkez y, görünen yükseklik */
const kamera = ([x, y, g, b]: Kutu, dis: boolean) => {
  const oran = en / boy;
  const [sol, ust, sag, alt] = dar.matches ? (dis ? [0.02, 0.06, 0.98, 0.5] : [0.03, 0.04, 0.97, 0.5]) : (dis ? [0.4, 0.05, 1, 0.95] : [0.42, 0.07, 0.985, 0.93]);
  const h = Math.max(g / ((sag - sol) * oran), b / (alt - ust));
  return [x + g / 2 - ((sol + sag) / 2 - 0.5) * h * oran, y + b / 2 - ((ust + alt) / 2 - 0.5) * h, h];
};

function karYagdir(x: number, y: number, h: number, guc: number, dt: number, simdi: number) {
  cizer.clearRect(0, 0, en, boy);
  if (guc <= 0) return;
  const o = boy / h;
  cizer.save();
  cizer.beginPath();
  cizer.rect(0, 0, en, (512 - y) * o + boy / 2);
  // Kar evin içine düşmez
  [[80, 512], [80, 206], [50, 206], [320, 34], [590, 206], [560, 206], [560, 512]].forEach(([a, b], i) => cizer[i ? 'lineTo' : 'moveTo']((a - x) * o + en / 2, (b - y) * o + boy / 2));
  cizer.closePath();
  cizer.clip('evenodd');
  cizer.fillStyle = '#fff';
  for (const n of taneler) {
    n.y += n.v * dt; n.x += Math.sin(simdi / 1400 + n.f) * 0.012 * dt * n.d;
    cizer.globalAlpha = guc * (0.35 + n.d * 0.5);
    cizer.beginPath();
    cizer.arc((((n.x - x * o * n.d * 0.6) % en) + en) % en, (((n.y - y * o * n.d * 0.4) % boy) + boy) % boy, n.d * 3.2, 0, 7);
    cizer.fill();
  }
  cizer.restore();
}

/** Bir kareyi çizer; ışıklar hâlâ değişiyorsa true döner. */
function ciz(dt: number, simdi: number) {
  const i = Math.min(SON - 1, Math.floor(p)), a = duraklar[i], b = duraklar[i + 1];
  const k = gecis(p - i, 0.16, 0.84), ic = a.oda !== null && b.oda !== null;
  const A = kamera(a.kutu, !a.oda), B = kamera(b.kutu, !b.oda);
  const h = Math.exp(Math.log(A[2]) + (Math.log(B[2]) - Math.log(A[2])) * k) * (1 + (ic ? 0.32 * Math.sin(Math.PI * k) : 0));
  const q = ic || Math.abs(A[2] - B[2]) < 1 ? k : (h - A[2]) / (B[2] - A[2]);
  const x = A[0] + (B[0] - A[0]) * q, y = A[1] + (B[1] - A[1]) * q, w = (h * en) / boy;
  svg.setAttribute('viewBox', `${(x - w / 2).toFixed(2)} ${(y - h / 2).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`);
  uzak.setAttribute('transform', `translate(${((x - 320) * 0.55).toFixed(1)} 0)`);

  const yer = Math.round(p), oda = duraklar[yer].oda, yakin = Math.abs(p - yer);
  if (yakin > 0.3 || (elle && elle.oda !== oda)) elle = null;
  if (yakin > 0.3 || oda !== 'yatak') elleIsi = null;
  let degisiyor = false;
  for (const g of isiklar) {
    const ad = g.dataset.isik as OdaAdi, istenen = elle?.oda === ad ? Number(elle.acik) : otomatik[ad](p), fark = istenen - (parlaklik[ad] ?? istenen);
    parlaklik[ad] = azHareket.matches || Math.abs(fark) < 0.01 ? istenen : parlaklik[ad] + fark * 0.2;
    if (parlaklik[ad] !== istenen) degisiyor = true;
    g.setAttribute('opacity', parlaklik[ad].toFixed(3));
  }

  const saat = a.saat + (b.saat - a.saat) * k;
  const isi = elleIsi ?? (saat < 18.35 ? 19 : p < 4.7 ? 21 : 18);
  sahne.style.background = gokRengi(saat);
  saatYazi.textContent = saatMetni(saat);
  isiYazi.textContent = doldur(t.tur.evIsi, { n: isi });
  derece.textContent = `${isi}°`;
  gok.style.opacity = String(gecis(p, 5.3, 5.9));
  ay.style.opacity = String(gecis(p, 5.35, 5.8));
  ay.style.transform = `translate(${en * (dar.matches ? 0.1 : 0.4)}px, ${boy * 0.07 + (1 - gecis(p, 5.3, 6)) * 160}px)`;
  buhar.setAttribute('opacity', parlaklik.mutfak.toFixed(2));
  yildizlar.setAttribute('opacity', (gecis(p, 2.75, 2.98) * (1 - gecis(p, 3.35, 3.7)) * (elle?.oda === 'cocuk' ? 1 - parlaklik.cocuk : 1)).toFixed(2));
  uyuyan.setAttribute('opacity', gecis(p, 4.2, 4.6).toFixed(2));
  kar.setAttribute('opacity', gecis(p, 5.05, 5.7).toFixed(2));

  if (yer !== secili) {
    secili = yer;
    makaleler.forEach((m, n) => m.classList.toggle('secili', n === yer));
    gitler.forEach((d, n) => { if (n === yer) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
  }
  gitler.forEach((d, n) => d.style.setProperty('--dolu', String(kis(p - n + 1))));
  isaretler.forEach((g) => g.classList.toggle('secili', g.dataset.isaret === oda && yakin < 0.2));
  dugmeler.forEach((d) => { if (d.dataset.odaAc !== 'yatak' && d.dataset.odaAc === oda) d.setAttribute('aria-pressed', String(elle ? elle.acik : otomatik[oda!](p) > 0.5)); });

  const guc = azHareket.matches ? 0 : 1 - gecis(p, 0.2, 0.7) + gecis(p, 5.3, 5.8);
  karYagdir(x, y, h, guc, duruyor ? 0 : dt, simdi);
  return degisiyor || (guc > 0 && !duruyor);
}

const kaydirmaYeri = () => { const r = tur.getBoundingClientRect(); return kis((innerHeight - boy - r.top) / (tur.offsetHeight - boy)) * SON; };
function dongu(simdi: number) {
  kare = 0;
  const r = tur.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  if (!azHareket.matches) hedef = kaydirmaYeri();
  if (p < 0 || azHareket.matches || Math.abs(hedef - p) > 2.5) p = hedef;
  p += (hedef - p) * 0.14;
  if (Math.abs(hedef - p) < 0.001) p = hedef;
  const suruyor = ciz(Math.min(50, simdi - sonZaman), simdi);
  sonZaman = simdi;
  if (suruyor || p !== hedef) baslat();
}
const baslat = () => { kare ||= requestAnimationFrame(dongu); };

const git = (n: number) => {
  if (azHareket.matches) { hedef = n; return baslat(); }
  scrollTo({ top: scrollY + tur.getBoundingClientRect().top - (innerHeight - boy) + (n / SON) * (tur.offsetHeight - boy) });
};
gitler.forEach((d, n) => d.addEventListener('click', () => git(n)));
sec('[data-basla]', tur)!.addEventListener('click', () => git(1));

const dokun = (oda: OdaAdi) => {
  if (oda === 'yatak') elleIsi = (elleIsi ?? 18) === 18 ? 21 : 18;
  else elle = { oda, acik: !(elle ? elle.acik : otomatik[oda](p) > 0.5) };
  baslat();
};
dugmeler.forEach((d) => d.addEventListener('click', () => dokun(d.dataset.odaAc as OdaAdi)));
isaretler.forEach((g) => g.addEventListener('click', () => dokun(g.dataset.isaret as OdaAdi)));

const hareket = sec('[data-hareket]', tur)!;
hareket.addEventListener('click', () => {
  duruyor = !duruyor;
  tur.classList.toggle('duruyor', duruyor);
  hareket.setAttribute('aria-label', duruyor ? t.tur.oynat : t.tur.durdur);
  baslat();
});

new ResizeObserver(() => {
  en = sahne.clientWidth || 1; boy = sahne.clientHeight || 1;
  const yogunluk = Math.min(1.5, devicePixelRatio);
  tuval.width = en * yogunluk; tuval.height = boy * yogunluk;
  cizer.setTransform(yogunluk, 0, 0, yogunluk, 0, 0);
  taneler = Array.from({ length: Math.min(140, Math.round((en * boy) / 8000)) }, (_, i) => ({ x: (i * 137.5) % en, y: (i * 97.3) % boy, d: 0.25 + (i % 7) / 8, v: 0.02 + (i % 5) * 0.011, f: i }));
  baslat();
}).observe(sahne);
addEventListener('scroll', baslat, { passive: true });
azHareket.addEventListener('change', baslat);
