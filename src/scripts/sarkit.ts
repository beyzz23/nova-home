import { t, sec, hepsi, bilgi, doldur } from './ortak';
import { durum, degisince, kaydet, odaDegistir, sarkitAcik } from './ev';

const s = t.sarkit;
const lamba = sec('[data-lamba]')!;
const ayar = sec<HTMLInputElement>('#parlaklik')!;
const senaryoDugmesi = sec('[data-senaryo-ekle]')!;
const tonlar = { sicak: 'transparent', dogal: 'rgb(255 238 210)', soguk: 'rgb(178 206 236)' };

// Lamba kumandası: açma kapama, parlaklık, ışık rengi, zamanlama
sec('[data-sarkit]')!.addEventListener('click', () => odaDegistir('salon'));
ayar.addEventListener('input', () => {
  durum.parlaklik = Number(ayar.value);
  if (!sarkitAcik()) durum.odalar.push('salon');
  kaydet();
});
hepsi<HTMLInputElement>('[name="renk"]').forEach((r) => r.addEventListener('change', () => { durum.renk = r.value as typeof durum.renk; kaydet(); }));
sec('[data-gun-batimi]')!.addEventListener('click', () => { durum.gunBatimi = !durum.gunBatimi; kaydet(); });
senaryoDugmesi.addEventListener('click', () => { durum.senaryoda = !durum.senaryoda; kaydet(); bilgi(durum.senaryoda ? s.senaryoEklendi : s.senaryoCikti); });

degisince(() => {
  const acik = sarkitAcik();
  // %70 tasarımdaki fotoğrafın kendisidir
  lamba.style.setProperty('--isik', acik ? String(0.3 + durum.parlaklik / 100) : '0.3');
  lamba.style.setProperty('--ton', tonlar[durum.renk]);
  sec('[data-sarkit]')!.setAttribute('aria-checked', String(acik));
  sec('[data-gun-batimi]')!.setAttribute('aria-checked', String(durum.gunBatimi));
  sec('[data-durum]')!.textContent = acik ? s.durum.acik : s.durum.kapali;
  ayar.value = String(durum.parlaklik);
  ayar.style.setProperty('--oran', ((durum.parlaklik - 10) / 90) * 92 + 8 + '%');
  ayar.setAttribute('aria-valuetext', (sec('[data-parlaklik]')!.textContent = doldur(s.yuzde, { n: durum.parlaklik })));
  hepsi<HTMLInputElement>('[name="renk"]').forEach((r) => { r.checked = r.value === durum.renk; });
  senaryoDugmesi.textContent = durum.senaryoda ? s.senaryoVar : s.senaryoEkle;
  senaryoDugmesi.classList.toggle('ikincil', durum.senaryoda);
  senaryoDugmesi.classList.toggle('birincil', !durum.senaryoda);
});

// Galeri: seçili küçük fotoğrafa yeniden basınca lamba fotoğrafı geri gelir
const kucukler = hepsi('[data-foto-sec]');
kucukler.forEach((d) => d.addEventListener('click', () => {
  const secilecek = d.getAttribute('aria-pressed') === 'true' ? '0' : d.dataset.fotoSec!;
  kucukler.forEach((k) => k.setAttribute('aria-pressed', String(k.dataset.fotoSec === secilecek)));
  hepsi('[data-foto]', lamba).forEach((f) => { f.hidden = f.dataset.foto !== secilecek; });
  if (lamba.getBoundingClientRect().bottom < 120) lamba.scrollIntoView({ block: 'start' });
}));

// Adet: en az 1, en çok 9
const kutu = sec('[data-adet]')!;
const cikti = sec('output', kutu)!;
kutu.addEventListener('click', (e) => {
  const d = (e.target as Element).closest<HTMLButtonElement>('[data-fark]');
  if (!d) return;
  const n = Math.min(9, Math.max(1, Number(cikti.textContent) + Number(d.dataset.fark)));
  cikti.textContent = String(n);
  sec<HTMLButtonElement>('[data-fark="-1"]', kutu)!.disabled = n === 1;
  sec<HTMLButtonElement>('[data-fark="1"]', kutu)!.disabled = n === 9;
});
