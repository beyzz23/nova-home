/* 3D villa bölümü: ağır olan her şey (three.js, model, ışık haritaları) yalnızca gerektiğinde indirilir. */
import { hepsi, sec } from './ortak';
import type { Durum, OdaAdi, Villa, Zaman } from './villa/sahne';

const alan = sec('[data-villa]')!, kap = alan.parentElement!, tuval = sec<HTMLCanvasElement>('[data-villa-tuval]')!;
const goster = (s: string, g: boolean) => { sec(s)!.hidden = !g; };
const sakin = matchMedia('(prefers-reduced-motion: reduce)');
let villa: Villa | null = null, basladi = false, zaman: Zaman = 'aksam', gorunur = false;

const durum = (d: Durum) => {
  alan.dataset.kip = d.kip;
  goster('[data-villa-giris]', d.yakin && !(d.geziyor && d.kip === 'ic'));
  goster('[data-villa-kipler]', d.kip !== 'ic');
  goster('[data-villa-odalar]', d.kip === 'ic');
  hepsi('[data-villa-kip]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.villaKip === d.kip)));
  hepsi('[data-villa-oda]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.villaOda === d.oda)));
  hepsi('[data-not]').forEach((n) => { n.hidden = d.kip !== 'ic' || n.dataset.not !== d.oda || (d.geziyor && d.oda === 'hol'); });
  hepsi('[data-ipucu]').forEach((n) => { n.hidden = n.dataset.ipucu !== d.kip; });
};

// Testler ve ekran kaydı için: ?deneme sahneyi window.novaVilla olarak açar, çizim kalitesini sabit tutar
const deneme = new URLSearchParams(location.search).has('deneme');

async function baslat() {
  if (basladi) return;
  basladi = true;
  goster('[data-villa-baslat]', false); goster('[data-villa-yukleme]', true);
  const oran = sec('[data-villa-oran]')!, cubuk = sec('[data-villa-cubuk]')!;
  try {
    const { kur } = await import('./villa/sahne');
    tuval.hidden = false;
    villa = await kur({
      tuval, sabit: deneme, kok: alan.dataset.kok!, kucuk: innerWidth < 900 || (navigator as { deviceMemory?: number }).deviceMemory! <= 4, azHareket: () => sakin.matches, durum,
      ilerleme: (o) => { const n = Math.min(100, Math.round(o * 100)); oran.textContent = `%${n}`; if (document.documentElement.lang !== 'tr') oran.textContent = `${n}%`; cubuk.style.transform = `scaleX(${n / 100})`; },
    }, zaman);
    await Promise.race([villa.ic, new Promise((r) => setTimeout(r, 5000))]); // camlardan boş oda görünmesin
    alan.classList.add('acik');
    goster('[data-villa-yukleme]', false); goster('[data-villa-denetim]', true);
    villa.gorunur(gorunur); villa.acilis();
    if (deneme) (window as unknown as { novaVilla: Villa }).novaVilla = villa;
    sec('[data-villa-afis]')!.setAttribute('aria-hidden', 'true');
  } catch (h) {
    console.warn('Villa açılamadı', h);
    tuval.hidden = true; goster('[data-villa-yukleme]', false); goster('[data-villa-uyari]', true);
    hepsi<HTMLButtonElement>('[data-villa-zaman]').forEach((b) => { b.disabled = true; });
  }
}

// Bölüm ekrana girince ve ziyaretçi sayfaya dokunduysa yükle; veri tasarrufu açıksa düğmeyi bekle
const tasarruf = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
let ilgi = false;
const dene = () => { if (gorunur && ilgi && !tasarruf) baslat(); };
new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; villa?.gorunur(gorunur && !document.hidden); dene(); }, { rootMargin: '120px' }).observe(alan);
for (const ad of ['scroll', 'pointerdown', 'keydown', 'pointermove'] as const) addEventListener(ad, () => { if (!ilgi) { ilgi = true; dene(); } }, { once: true, passive: true });
if (tasarruf) goster('[data-villa-baslat]', true);
sec('[data-villa-baslat] button')!.addEventListener('click', baslat);
document.addEventListener('visibilitychange', () => villa?.gorunur(gorunur && !document.hidden));

hepsi('[data-villa-zaman]').forEach((b) => b.addEventListener('click', () => {
  zaman = b.dataset.villaZaman as Zaman; villa?.zaman(zaman);
  hepsi('[data-villa-zaman]').forEach((d) => d.setAttribute('aria-pressed', String(d === b)));
}));
hepsi('[data-villa-kip]').forEach((b) => b.addEventListener('click', () => villa?.kipSec(b.dataset.villaKip as 'dondur' | 'yuru')));
hepsi('[data-villa-yaklas]').forEach((b) => b.addEventListener('click', () => villa?.yaklas(+b.dataset.villaYaklas!)));
sec('[data-villa-gir]')!.addEventListener('click', () => { villa?.gir(); tuval.focus({ preventScroll: true }); });
sec('[data-villa-cik]')!.addEventListener('click', () => { villa?.cik(); tuval.focus({ preventScroll: true }); });
hepsi('[data-villa-oda]').forEach((b) => b.addEventListener('click', () => {
  villa?.odayaGit(b.dataset.villaOda as OdaAdi);
  b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: sakin.matches ? 'auto' : 'smooth' });
}));
hepsi('[data-villa-yon]').forEach((b) => {
  const ad = b.dataset.villaYon!, birak = () => villa?.bas(ad, false);
  b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); villa?.bas(ad, true); });
  for (const o of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) b.addEventListener(o, birak);
  b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') villa?.bas(ad, true); });
  b.addEventListener('keyup', birak); b.addEventListener('contextmenu', (e) => e.preventDefault());
});

// Tekerlek sayfayı kaydırır; villa tıklanmışsa, Ctrl basılıysa ya da tam ekrandaysa yaklaştırır
tuval.addEventListener('wheel', (e) => {
  if (!e.ctrlKey && document.activeElement !== tuval && !document.fullscreenElement) return;
  e.preventDefault(); villa?.yaklas(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.0022));
}, { passive: false });
tuval.addEventListener('pointerdown', () => tuval.focus({ preventScroll: true }));
alan.addEventListener('pointerleave', () => { if (!document.fullscreenElement && document.activeElement === tuval && matchMedia('(hover: hover)').matches) tuval.blur(); });

const ekran = sec('[data-villa-ekran]')!;
if (!document.fullscreenEnabled) ekran.hidden = true;
ekran.addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : kap.requestFullscreen()).catch(() => {}));
document.addEventListener('fullscreenchange', () => {
  const a = document.fullscreenElement === kap;
  ekran.setAttribute('aria-pressed', String(a)); ekran.setAttribute('aria-label', a ? ekran.dataset.kapat! : ekran.dataset.ac!);
});
