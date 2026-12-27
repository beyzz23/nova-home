import { t, sec, hepsi, sayi } from './ortak';

const e = t.enerji;
const grafik = sec('[data-grafik]')!;

function goster(ad: keyof typeof e.donemler) {
  const d = e.donemler[ad];
  const tepe = Math.max(...d.cubuk.map((c) => Number(c[1])));
  hepsi('[data-donem]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.donem === ad)));
  sec('[data-toplam]')!.textContent = `${sayi(d.toplam)} kWh`;
  sec('[data-not]')!.textContent = d.not;
  grafik.innerHTML = d.cubuk.map(([gun, deger]) => `<li class="${deger === tepe ? 'tepe' : ''}"><span class="deger">${sayi(Number(deger))}</span><i style="--oran:${(Number(deger) / tepe).toFixed(3)}"></i><span class="ad">${gun}</span></li>`).join('');
  hepsi('.odalar li').forEach((li, i) => {
    sec('[data-oda-deger]', li)!.textContent = `${sayi(d.oda[i])} kWh`;
    sec('i', li)!.style.setProperty('--pay', String(d.oda[i] / d.toplam));
  });
}
hepsi('[data-donem]').forEach((b) => b.addEventListener('click', () => goster(b.dataset.donem as keyof typeof e.donemler)));

// Öneri: televizyon prizini gece kapatma
const dugme = sec('[data-oneri-dugme]')!;
let zamanli = false;
dugme.addEventListener('click', () => {
  zamanli = !zamanli;
  sec('[data-oneri-baslik]')!.textContent = zamanli ? e.oneriTamam : e.oneri;
  sec('[data-oneri-metin]')!.textContent = zamanli ? e.oneriTamamMetin : e.oneriMetin;
  dugme.textContent = zamanli ? e.oneriGeri : e.oneriDugme;
  dugme.classList.toggle('birincil', !zamanli);
  dugme.classList.toggle('ikincil', zamanli);
});
