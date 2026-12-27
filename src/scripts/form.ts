import { t, sec, hepsi, doldur } from './ortak';

const f = t.iletisim.form;
const form = sec<HTMLFormElement>('[data-form]')!;
const tamam = sec('[data-tamam]')!;
type Giris = HTMLInputElement | HTMLTextAreaElement;
const deger = (ad: string) => (form.elements.namedItem(ad) as Giris).value.trim();

/** Her alanın kuralı. Boş metin dönerse alan geçerlidir. */
const kurallar: Record<string, () => string> = {
  ad: () => (deger('ad').length < 3 ? f.hata.ad : ''),
  telefon: () => { const n = deger('telefon').replace(/[\s()-]/g, ''); return !n || /^(\+90|0)?5\d{9}$/.test(n) ? '' : f.hata.telefon; },
  eposta: () => (!deger('eposta') ? f.hata.epostaBos : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(deger('eposta')) ? '' : f.hata.eposta),
  mesaj: () => (deger('mesaj').length < 10 ? f.hata.mesaj : ''),
  onay: () => ((form.elements.namedItem('onay') as HTMLInputElement).checked ? '' : f.hata.onay),
};
const denetle = (ad: string) => {
  const hata = kurallar[ad]();
  const alan = form.elements.namedItem(ad) as Giris;
  sec(`#${ad}-hata`)!.textContent = hata;
  if (hata) alan.setAttribute('aria-invalid', 'true'); else alan.removeAttribute('aria-invalid');
  return !hata;
};
Object.keys(kurallar).forEach((ad) => {
  const alan = form.elements.namedItem(ad) as Giris;
  // Yazarken rahatsız etme: ilk denetim alandan çıkınca, sonra her değişiklikte
  alan.addEventListener('blur', () => { if (alan.value && ad !== 'onay') denetle(ad); });
  alan.addEventListener('input', () => { if (alan.hasAttribute('aria-invalid')) denetle(ad); });
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const hatali = Object.keys(kurallar).filter((ad) => !denetle(ad));
  if (hatali.length) { (form.elements.namedItem(hatali[0]) as Giris).focus(); return; }
  const dugme = sec<HTMLButtonElement>('[type="submit"]', form)!;
  dugme.disabled = true;
  dugme.textContent = f.gonderiliyor;
  // Ödev kapsamında sunucu yok: gönderim kısa bir beklemeyle canlandırılır
  setTimeout(() => {
    sec('[data-tamam-metin]')!.textContent = doldur(f.tamamMetin, { ad: deger('ad').split(' ')[0], eposta: deger('eposta') });
    form.reset(); form.hidden = true; tamam.hidden = false; tamam.focus();
    dugme.disabled = false; dugme.textContent = f.gonder;
  }, 900);
});
hepsi('[data-yeni]').forEach((d) => d.addEventListener('click', () => { tamam.hidden = true; form.hidden = false; (form.elements.namedItem('ad') as Giris).focus(); }));
