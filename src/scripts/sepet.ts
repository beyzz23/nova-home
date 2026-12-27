import { t, sec, hepsi, oku, yaz, doldur, sayi, pencere } from './ortak';
import { fiyat, setler, type SetId, type UrunId } from '../veri/urunler';

type Sepet = Record<string, number>;
let sepet = oku<Sepet>('nova-sepet', {});
const pen = pencere(sec<HTMLDialogElement>('#sepet')!);
const liste = sec('[data-sepet-liste]')!;
const ad = (id: string) => (id in t.urun ? t.urun[id as UrunId].ad : t.set[id as SetId].sepetAdi);
const tutar = (id: string) => fiyat[id as UrunId] ?? setler.find((s) => s.id === id)?.fiyat ?? 0;
const cizgi = (artir: boolean) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14${artir ? 'M12 5v14' : ''}"/></svg>`;

function goster() {
  const kalemler = Object.entries(sepet).filter(([id, n]) => n > 0 && (id in t.urun || id in t.set));
  const adet = kalemler.reduce((a, [, n]) => a + n, 0);
  liste.innerHTML = kalemler.map(([id, n]) => `<li><b>${ad(id)}</b><span>${sayi(tutar(id) * n)} TL</span><div class="adet-kutu"><button type="button" data-id="${id}" data-fark="-1" aria-label="${doldur(t.sepet.azalt, { ad: ad(id) })}">${cizgi(false)}</button><output>${n}</output><button type="button" data-id="${id}" data-fark="1" aria-label="${doldur(t.sepet.artir, { ad: ad(id) })}">${cizgi(true)}</button></div></li>`).join('');
  sec('[data-sepet-bos]')!.hidden = adet > 0;
  sec('[data-sepet-toplam]')!.hidden = adet === 0;
  sec('[data-sepet-toplam] output')!.textContent = sayi(kalemler.reduce((a, [id, n]) => a + tutar(id) * n, 0)) + ' TL';
  hepsi('[data-sepet-sayi]').forEach((e) => { e.textContent = String(adet); e.hidden = adet === 0; });
}
export function ekle(id: string, n = 1) {
  sepet[id] = (sepet[id] ?? 0) + n;
  yaz('nova-sepet', sepet);
  goster();
  if (!pen.open) pen.showModal();
}
liste.addEventListener('click', (e) => {
  const d = (e.target as Element).closest<HTMLButtonElement>('button[data-id]');
  if (!d) return;
  const { id, fark } = d.dataset as { id: string; fark: string };
  sepet[id] += Number(fark);
  if (sepet[id] <= 0) delete sepet[id];
  yaz('nova-sepet', sepet);
  goster();
  (sec(`button[data-id="${id}"][data-fark="${fark}"]`, liste) ?? sec('[data-sepet-kapat]')!).focus();
});
hepsi('[data-sepet-ac]').forEach((d) => d.addEventListener('click', () => pen.showModal()));
sec('[data-sepet-kapat]')!.addEventListener('click', () => pen.close());
document.addEventListener('click', (e) => {
  const d = (e.target as Element).closest<HTMLElement>('[data-sepete]');
  if (!d) return;
  d.closest('dialog')?.close();
  // Ürün detayında seçilen adet kadar, kartlarda birer tane eklenir
  ekle(d.dataset.sepete!, d.hasAttribute('data-adetli') ? Number(sec('[data-adet] output')!.textContent) : 1);
});
goster();
