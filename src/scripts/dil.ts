import { hepsi } from './ortak';

// Dil değişince kullanıcı sayfada bulunduğu yerde kalır.
const ANAHTAR = 'nova-dil-konum';
hepsi<HTMLAnchorElement>('[data-dil]').forEach((a) => a.addEventListener('click', () => {
  a.hash = location.hash;
  try { sessionStorage.setItem(ANAHTAR, JSON.stringify({ hedef: a.pathname, oran: scrollY / document.documentElement.scrollHeight })); } catch { /* konum saklanamadı */ }
}));
try {
  const kayit = JSON.parse(sessionStorage.getItem(ANAHTAR) ?? 'null');
  sessionStorage.removeItem(ANAHTAR);
  if (kayit?.hedef === location.pathname) scrollTo({ top: kayit.oran * document.documentElement.scrollHeight, behavior: 'instant' });
} catch { /* konum okunamadı */ }
