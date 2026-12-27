import { sec, hepsi, pencere } from './ortak';
import './adlar';

// Mobil menü
const menu = pencere(sec<HTMLDialogElement>('#mobil-menu')!);
hepsi('[data-menu-ac]').forEach((d) => d.addEventListener('click', () => menu.showModal()));
sec('[data-menu-kapat]', menu)!.addEventListener('click', () => menu.close());
hepsi('a', menu).forEach((a) => a.addEventListener('click', () => menu.close()));
matchMedia('(min-width: 1024px)').addEventListener('change', (e) => e.matches && menu.close());

// Masaüstü ürün menüsü: tıklama, üzerine gelme ve klavye ile açılır
const dugme = sec<HTMLButtonElement>('[data-mega]')!;
const mega = sec('#mega-menu')!;
const golge = sec('.golge')!;
const baslik = dugme.closest('header')!;
const ac = (acik: boolean) => { dugme.setAttribute('aria-expanded', String(acik)); mega.hidden = golge.hidden = !acik; };
const acikMi = () => !mega.hidden;

let bekle = 0, fareyleAcildi = 0;
dugme.addEventListener('click', () => {
  // Fare üzerine gelince açılan menüyü aynı hareketin tıklaması kapatmasın
  if (acikMi() && performance.now() - fareyleAcildi < 500) return;
  ac(!acikMi());
});
if (matchMedia('(hover: hover)').matches) {
  dugme.addEventListener('pointerenter', () => { clearTimeout(bekle); bekle = window.setTimeout(() => { if (!acikMi()) { ac(true); fareyleAcildi = performance.now(); } }, 120); });
  dugme.addEventListener('pointerleave', () => clearTimeout(bekle));
  baslik.addEventListener('pointerleave', () => { clearTimeout(bekle); bekle = window.setTimeout(() => ac(false), 200); });
  mega.addEventListener('pointerenter', () => clearTimeout(bekle));
}
golge.addEventListener('click', () => ac(false));
hepsi('a', mega).forEach((a) => a.addEventListener('click', () => ac(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && acikMi()) { ac(false); dugme.focus(); } });
// Panel düğmeden hemen sonra gezilsin: aşağı ok ya da Tab ilk karta götürür
dugme.addEventListener('keydown', (e) => { if (acikMi() && (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey))) { e.preventDefault(); sec('a', mega)!.focus(); } });
baslik.addEventListener('focusout', (e) => { const hedef = e.relatedTarget as Node | null; if (acikMi() && hedef && hedef !== dugme && !mega.contains(hedef)) ac(false); });

// Geri düğmesi: site içinden gelindiyse önceki sayfaya döner
sec('[data-geri]')?.addEventListener('click', (e) => {
  if (document.referrer.startsWith(location.origin) && history.length > 1 && new URL(document.referrer).pathname !== location.pathname) { e.preventDefault(); history.back(); }
});
