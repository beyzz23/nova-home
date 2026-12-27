import { hepsi, sec } from './ortak';

// Ana görselin iki slaytı (web.psd "slider_2"). Kendiliğinden ilerlemez, kullanıcı değiştirir.
const slider = sec('[data-slider]')!;
const noktalar = hepsi('[data-nokta]', slider);
const goster = (n: number) => {
  noktalar.forEach((d, i) => d.setAttribute('aria-pressed', String(i === n)));
  hepsi('[data-slayt]', slider).forEach((s) => { s.hidden = Number(s.dataset.slayt) !== n; });
  // Ev, fotoğrafın altında kalırken klavyeyle gezilmesin
  hepsi('[data-gorsel]', slider).forEach((g) => { const secili = Number(g.dataset.gorsel) === n; if (g.dataset.gorsel === '1') g.hidden = !secili; else g.inert = !secili; });
};
noktalar.forEach((d, i) => {
  d.addEventListener('click', () => goster(i));
  d.addEventListener('keydown', (e) => {
    const yon = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (yon) { const n = (i + yon + noktalar.length) % noktalar.length; goster(n); noktalar[n].focus(); }
  });
});
// Telefon genişliğine küçülünce ilk slayta dön, ikinci slayt orada yoktur
matchMedia('(max-width: 1023.98px)').addEventListener('change', (e) => e.matches && goster(0));
