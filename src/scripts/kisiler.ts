import { t, sec, hepsi, bilgi, doldur, pencere } from './ortak';
import { adla, adlariYaz, kisiKaydi as kayit, kisiYaz, type KisiId } from './adlar';

const k = t.kisiler;
const liste = sec('[data-kisiler]')!;
const kalip = sec<HTMLTemplateElement>('#kisi-kalip')!;
const satirEkle = (ad: string) => {
  const li = kalip.content.firstElementChild!.cloneNode(true) as HTMLElement;
  sec('b', li)!.textContent = ad;
  liste.append(li);
};
kayit.eklenen.forEach(satirEkle);

// Aynı pencere hem yeni kişi ekler hem var olan adı değiştirir
const pen = pencere(sec<HTMLDialogElement>('#kisi-ekle')!);
const alan = sec<HTMLInputElement>('#kisi-ad', pen)!;
const hata = sec('#kisi-ad-hata', pen)!;
const cikar = sec('[data-kisi-cikar]', pen)!;
let duzenlenen: HTMLElement | null = null;
const eklenenSira = (li: HTMLElement) => hepsi('[data-ad-degistir=eklenen]', liste).findIndex((d) => li.contains(d));
const temizle = () => { hata.textContent = ''; alan.removeAttribute('aria-invalid'); };
const ac = (li: HTMLElement | null) => {
  duzenlenen = li;
  sec('#kisi-baslik', pen)!.textContent = li ? k.degistirBaslik : k.ekleBaslik;
  sec('[data-kaydet]', pen)!.textContent = li ? k.degistirKaydet : k.ekleKaydet;
  cikar.hidden = !li || eklenenSira(li) < 0;
  alan.value = li ? sec('b', li)!.textContent! : '';
  temizle();
  pen.showModal();
  alan.focus();
  alan.select();
};
sec('[data-kisi-ac]')!.addEventListener('click', () => ac(null));
liste.addEventListener('click', (e) => { const d = (e.target as Element).closest('[data-ad-degistir]'); if (d) ac(d.closest('li')); });
hepsi('[data-kapat]', pen).forEach((d) => d.addEventListener('click', () => pen.close()));
alan.addEventListener('input', temizle);

const haber = sec('[data-haber]')!;
const haberGoster = () => { haber.textContent = adla(kayit.haber ? k.haberVar : k.haber); haber.classList.toggle('ikincil', kayit.haber); haber.classList.toggle('birincil', !kayit.haber); };

sec('form', pen)!.addEventListener('submit', (e) => {
  e.preventDefault();
  const ad = alan.value.trim().slice(0, 24);
  if (!ad) { hata.textContent = k.ekleHata; alan.setAttribute('aria-invalid', 'true'); alan.focus(); return; }
  if (duzenlenen) {
    const sira = eklenenSira(duzenlenen);
    if (sira >= 0) { kayit.eklenen[sira] = ad; sec('b', duzenlenen)!.textContent = ad; }
    else { kayit.adlar[sec('[data-ad-degistir]', duzenlenen)!.dataset.adDegistir as KisiId] = ad; adlariYaz(); haberGoster(); }
  } else {
    kayit.eklenen.push(ad);
    satirEkle(ad);
  }
  kisiYaz();
  pen.close();
  bilgi(doldur(duzenlenen ? k.degisti : k.eklendi, { ad }));
});
cikar.addEventListener('click', () => {
  const li = duzenlenen!, sira = eklenenSira(li), ad = kayit.eklenen[sira];
  kayit.eklenen = kayit.eklenen.filter((_, i) => i !== sira);
  li.remove();
  kisiYaz();
  pen.close();
  bilgi(doldur(k.cikarildi, { ad }));
});

haber.addEventListener('click', () => { kayit.haber = !kayit.haber; kisiYaz(); haberGoster(); bilgi(adla(kayit.haber ? k.haberTamam : k.haberKalkti)); });
haberGoster();
