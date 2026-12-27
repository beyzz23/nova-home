import { t, sec, hepsi, doldur } from './ortak';

const kok = sec('[data-gun]')!;
const g = t.kisiler.gun, liste = t.kisiler.liste;
const cubuk = sec<HTMLInputElement>('[data-gun-cubuk]', kok)!, oynat = sec('[data-gun-oynat]', kok)!;
const durum = sec('[data-gun-durum]', kok)!, saatYazi = sec('[data-gun-saat]', kok)!;
const ic = sec('[data-yer=ic]', kok)!, dis = sec('[data-yer=dis]', kok)!;
const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
const metin = (s: number) => { const d = Math.round(s * 60); return String((d / 60) | 0).padStart(2, '0') + (t.dil === 'tr' ? '.' : ':') + String(d % 60).padStart(2, '0'); };

function goster(saat: number) {
  const kisiler = hepsi('[data-kisi]', kok);
  const once = new Map(kisiler.map((e) => [e, e.getBoundingClientRect()]));
  let tasindi = false;
  for (const k of liste) {
    const e = kisiler.find((x) => x.dataset.kisi === k.id)!;
    const yer = saat >= k.cikis && (k.donus === null || saat < k.donus) ? dis : ic;
    if (e.parentElement !== yer) { yer.append(e); tasindi = true; }
  }
  // Eski yerinden yeni yerine yürür
  if (tasindi && !azHareket.matches) once.forEach((r, e) => {
    const y = e.getBoundingClientRect(), dx = r.left - y.left, dy = r.top - y.top;
    if (dx || dy) e.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${dx / 2}px, ${dy / 2 - 14}px)` }, { transform: 'none' }], { duration: 600, easing: 'ease-in-out' });
  });
  const n = ic.children.length;
  kok.toggleAttribute('data-bos', n === 0);
  const yeni = n ? doldur(g.dolu, { n }) : g.bos;
  if (durum.textContent !== yeni) durum.textContent = yeni;
  saatYazi.textContent = metin(saat);
  cubuk.setAttribute('aria-valuetext', metin(saat));
}

let kare = 0;
const dur = () => { cancelAnimationFrame(kare); kare = 0; delete oynat.dataset.caliyor; oynat.setAttribute('aria-label', g.oynat); };
oynat.addEventListener('click', () => {
  if (kare) return dur();
  oynat.dataset.caliyor = '';
  oynat.setAttribute('aria-label', g.durdur);
  const son = Number(cubuk.max), bas = Number(cubuk.value) > son - 0.1 ? Number(cubuk.min) : Number(cubuk.value);
  let ilk = 0;
  const f = (z: number) => {
    ilk ||= z;
    const saat = Math.min(son, bas + (z - ilk) / 700);
    cubuk.value = String(saat);
    goster(saat);
    if (saat < son) kare = requestAnimationFrame(f); else dur();
  };
  kare = requestAnimationFrame(f);
});
cubuk.addEventListener('input', () => { dur(); goster(Number(cubuk.value)); });
goster(Number(cubuk.value));

// Ana sayfada bölüm ekrana girince gün bir kez kendiliğinden oynar; oynat düğmesi durdurur
if ('kendiliginden' in kok.dataset && !azHareket.matches) {
  const goz = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    goz.disconnect();
    if (!kare && Number(cubuk.value) === Number(cubuk.max)) oynat.click();
  }, { threshold: 0.6 });
  goz.observe(kok);
}
