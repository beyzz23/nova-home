/* Koyu mod. Yeni tema, düğmeden yayılan bir daireyle açılır. */
import { hepsi, sec } from './ortak';

const kok = document.documentElement;
const dugmeler = hepsi('[data-tema-dugme]');
const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
const isaretle = () => {
  const koyu = kok.dataset.tema === 'koyu';
  dugmeler.forEach((d) => d.setAttribute('aria-pressed', String(koyu)));
  sec<HTMLMetaElement>('meta[name=theme-color]')!.content = koyu ? '#1d1118' : '#5a2a3e';
};
const degistir = () => {
  const koyu = kok.dataset.tema !== 'koyu';
  if (koyu) kok.dataset.tema = 'koyu'; else delete kok.dataset.tema;
  try { localStorage.setItem('nova-tema', koyu ? 'koyu' : 'acik'); } catch { /* tercih saklanamadı */ }
  isaretle();
  // Ana sayfadaki örnek ev de siteyle birlikte uyur ya da uyanır (ev.ts dinler)
  dispatchEvent(new CustomEvent('nova-tema', { detail: koyu }));
};
dugmeler.forEach((d) => d.addEventListener('click', () => {
  if (!document.startViewTransition || azHareket.matches) return degistir();
  const r = d.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  kok.style.setProperty('--tema-x', `${x}px`);
  kok.style.setProperty('--tema-y', `${y}px`);
  kok.style.setProperty('--tema-r', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
  kok.classList.add('tema-gecis');
  document.startViewTransition(degistir).finished.finally(() => kok.classList.remove('tema-gecis'));
}));
isaretle();

// Koyu modda imleci izleyen lamba ışığı
const isik = sec('[data-imlec-isigi]');
if (isik && matchMedia('(hover: hover) and (pointer: fine)').matches && !azHareket.matches) {
  let kare = 0, x = 0, y = 0;
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    kare ||= requestAnimationFrame(() => { kare = 0; isik.style.transform = `translate(${x}px, ${y}px)`; isik.dataset.gorundu = ''; });
  }, { passive: true });
}
