/* Fareyi izleyen küçük hareketler: ana görselde derinlik, set kartlarında eğim ve ışık, 404'te el feneri.
   Yalnızca fare varken ve hareket azaltma kapalıyken çalışır. Konum CSS değişkenlerine yazılır, çizim CSS'tedir. */
import { hepsi } from './ortak';

if (matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
  hepsi('[data-derinlik]').forEach((kutu) => {
    let kare = 0, x = 0, y = 0;
    const yaz = () => {
      kare = 0;
      const r = kutu.getBoundingClientRect();
      const px = (x - r.left) / r.width, py = (y - r.top) / r.height;
      kutu.style.setProperty('--fx', `${(px * 100).toFixed(1)}%`);
      kutu.style.setProperty('--fy', `${(py * 100).toFixed(1)}%`);
      // Ortada 0, kenarlarda -1 ve 1
      kutu.style.setProperty('--dx', (px * 2 - 1).toFixed(3));
      kutu.style.setProperty('--dy', (py * 2 - 1).toFixed(3));
    };
    kutu.addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; kutu.dataset.fare = ''; kare ||= requestAnimationFrame(yaz); }, { passive: true });
    kutu.addEventListener('pointerleave', () => {
      cancelAnimationFrame(kare); kare = 0;
      delete kutu.dataset.fare;
      ['--dx', '--dy'].forEach((a) => kutu.style.setProperty(a, '0'));
    });
  });
}
