import { t, sec, hepsi, oku, yaz, bilgi, doldur, pencere } from './ortak';

const k = t.kisiler;
const kayit = oku('nova-kisiler', { eklenen: [] as string[], haber: false });
const liste = sec('[data-kisiler]')!;
const kalip = sec<HTMLTemplateElement>('#kisi-kalip')!;
const satirEkle = (ad: string) => {
  const li = kalip.content.firstElementChild!.cloneNode(true) as HTMLElement;
  sec('b', li)!.textContent = ad;
  liste.append(li);
};
kayit.eklenen.forEach(satirEkle);

const pen = pencere(sec<HTMLDialogElement>('#kisi-ekle')!);
const alan = sec<HTMLInputElement>('#kisi-ad', pen)!;
const hata = sec('#kisi-ad-hata', pen)!;
const temizle = () => { hata.textContent = ''; alan.removeAttribute('aria-invalid'); };
sec('[data-kisi-ac]')!.addEventListener('click', () => { alan.value = ''; temizle(); pen.showModal(); alan.focus(); });
hepsi('[data-kapat]', pen).forEach((d) => d.addEventListener('click', () => pen.close()));
alan.addEventListener('input', temizle);
sec('form', pen)!.addEventListener('submit', (e) => {
  e.preventDefault();
  const ad = alan.value.trim().slice(0, 24);
  if (!ad) { hata.textContent = k.ekleHata; alan.setAttribute('aria-invalid', 'true'); alan.focus(); return; }
  kayit.eklenen.push(ad);
  yaz('nova-kisiler', kayit);
  satirEkle(ad);
  pen.close();
  bilgi(doldur(k.eklendi, { ad }));
});

const haber = sec('[data-haber]')!;
const haberGoster = () => { haber.textContent = kayit.haber ? k.haberVar : k.haber; haber.classList.toggle('ikincil', kayit.haber); haber.classList.toggle('birincil', !kayit.haber); };
haber.addEventListener('click', () => { kayit.haber = !kayit.haber; yaz('nova-kisiler', kayit); haberGoster(); bilgi(kayit.haber ? k.haberTamam : k.haberKalkti); });
haberGoster();
