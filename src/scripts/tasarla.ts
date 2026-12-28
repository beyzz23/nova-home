/* Ev tasarlama sayfası: seçimler, kat planı, kayıt ve paylaşma. Üç boyutlu sahne ayrı dosyada, sonradan yüklenir. */
import { bilgi, doldur, hepsi, sayi, sec, t, yaz } from './ortak';
import { ekle } from './sepet';
import { duvarlar, duzelt, ENCOK, esyalar, planla, sinir, tarzUygula, varsayilan, type OdaSecim, type Tarz, type Tasarim, type Tur } from './tasarla/plan';
import type { Durum, Ev3D, Gorunum } from './tasarla/sahne';

const m = t.tasarla, alan = sec('[data-tasarla]')!, sahne = sec('[data-sahne]')!, tuval = sec<HTMLCanvasElement>('[data-tuval]')!, sakin = matchMedia('(prefers-reduced-motion: reduce)');
const sifrele = (v: Tasarim) => btoa(JSON.stringify({ ...v, odalar: v.odalar.map(({ id: _, ...o }) => o) })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const coz = (s: string) => { try { return duzelt(JSON.parse(atob(s.replace(/-/g, '+').replace(/_/g, '/')))); } catch { return null; } };
const kayitli = () => { try { return duzelt(JSON.parse(localStorage.getItem('nova-ev') ?? 'null')); } catch { return null; } };
const gelenEv = () => { const s = new URLSearchParams(location.hash.slice(1)).get('ev'); return s ? coz(s) : null; };
const gelen = gelenEv();
let ev: Tasarim = gelen || kayitli() || varsayilan(), secili = ev.odalar[0].id, uc: Ev3D | null = null; const gecmis: string[] = [];
const oda = () => ev.odalar.find((o) => o.id === secili) ?? ev.odalar[0];
/** Aynı türden birden çok oda varsa numara verilir: Yatak odası 2 */
const adi = (o: OdaSecim) => { const l = ev.odalar.filter((x) => x.tur === o.tur); return m.tur[o.tur] + (l.length > 1 ? ` ${l.indexOf(o) + 1}` : ''); };
const metin = (e: Element, s: string) => { if (e.textContent !== s) e.textContent = s; };
const acikRenk = (h: string) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.6 + (n & 255) * 0.1) > 128; };

function goster() {
  const p = planla(ev), secim = oda();
  metin(sec('[data-toplam]')!, doldur(m.toplam, { n: ev.odalar.length, m: sayi(Math.round(p.alan)) }));
  const dolu = ev.odalar.length >= ENCOK; sec('[data-dolu]')!.hidden = !dolu;
  hepsi('[data-tur]').forEach((li) => { const tur = li.dataset.tur as Tur, n = ev.odalar.filter((o) => o.tur === tur).length; metin(sec('output', li)!, String(n)); sec<HTMLButtonElement>('[data-fark="-1"]', li)!.disabled = n <= sinir[tur][0]; sec<HTMLButtonElement>('[data-fark="1"]', li)!.disabled = n >= sinir[tur][1] || dolu; });
  // kat planı: arka sıra üstte
  const kok = sec('[data-plan]')!, odakta = kok.contains(document.activeElement); kok.style.aspectRatio = `${p.en} / ${p.boy}`;
  const kutu = (e: HTMLElement, [a, b, c, d]: number[]) => { e.style.cssText += `;left:${((a / p.en) + 0.5) * 100}%;width:${((b - a) / p.en) * 100}%;top:${(0.5 - d / p.boy) * 100}%;height:${((d - c) / p.boy) * 100}%`; return e; };
  kok.replaceChildren(...p.odalar.map((o) => {
    const e = document.createElement(o.secim ? 'button' : 'div'); if (!o.secim) { e.className = 'koridor'; if (o.tur === 'hol') e.textContent = m.hol; return kutu(e, o.kutu); }
    const r = duvarlar[o.secim.duvar as keyof typeof duvarlar]; (e as HTMLButtonElement).type = 'button'; e.dataset.oda = String(o.id); e.lang = t.dil; e.textContent = adi(o.secim); e.style.background = r; e.style.color = acikRenk(r) ? '#2b1a21' : '#fff'; e.setAttribute('aria-pressed', String(o.id === secim.id)); return kutu(e, o.kutu);
  }), ...(p.teras ? [kutu(Object.assign(document.createElement('div'), { className: 'teras', textContent: m.teras }), p.teras)] : []));
  if (odakta) sec(`[data-oda="${secim.id}"]`, kok)?.focus();
  // dekorasyon
  const cip = sec('[data-odalar]')!, cipte = cip.contains(document.activeElement);
  cip.replaceChildren(...ev.odalar.map((o) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.oda = String(o.id); b.textContent = adi(o); b.setAttribute('aria-pressed', String(o.id === secim.id)); return b; })); if (cipte) sec(`[data-oda="${secim.id}"]`, cip)?.focus();
  for (const k of ['duvar', 'zemin', 'kumas', 'ahsap', 'boy'] as const) { const f = sec(`[data-secenek=${k}]`)!; hepsi<HTMLInputElement>('input', f).forEach((i) => { i.checked = i.value === String(secim[k]); }); if (k !== 'boy') metin(sec('[data-secili]', f)!, k === 'zemin' ? m.zeminler[secim.zemin] : m.renk[secim[k] as keyof typeof m.renk]); }
  const esya = sec('[data-esyalar]')!, onay = sec<HTMLTemplateElement>('[data-ikon-onay]')!; const eski = (document.activeElement as HTMLElement | null)?.dataset?.esya;
  esya.replaceChildren(...esyalar[secim.tur].map((k) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.esya = k; b.setAttribute('aria-pressed', String(!secim.yok.includes(k))); b.append(onay.content.cloneNode(true), m.esyalar[k as keyof typeof m.esyalar]); return b; })); if (eski) sec(`[data-esya=${eski}]`)?.focus();
  const sira = ev.odalar.filter((o) => o.sira === secim.sira), n = sira.indexOf(secim); sec<HTMLButtonElement>('[data-tasi=sol]')!.disabled = n === 0; sec<HTMLButtonElement>('[data-tasi=sag]')!.disabled = n === sira.length - 1;
  // dış görünüş
  hepsi<HTMLInputElement>('#panel-dis input').forEach((i) => { i.checked = i.value === ev[i.name as 'cephe' | 'cati']; }); hepsi('[data-bahce]').forEach((b) => b.setAttribute('aria-pressed', String(ev[b.dataset.bahce as 'havuz' | 'agac'])));
  sec<HTMLButtonElement>('[data-geri-al]')!.disabled = !gecmis.length;
  // gereken ürünler
  const say = (...l: Tur[]) => ev.odalar.filter((o) => l.includes(o.tur)).length, adet: Record<string, number> = { sarkit: say('salon', 'yemek'), ampul: ev.odalar.length - say('salon', 'yemek') + 1, priz: say('salon', 'mutfak', 'calisma'), termostat: 1, kilit: 1 }; let toplam = 0;
  hepsi('[data-urun]').forEach((li) => { const a = adet[li.dataset.urun!], f = a * Number(li.dataset.fiyat); toplam += f; li.dataset.n = String(a); metin(sec('[data-adet]', li)!, String(a)); metin(sec('[data-tutar]', li)!, `${sayi(f)} TL`); }); metin(sec('[data-hesap]')!, `${sayi(toplam)} TL`);
}
/** Her değişiklik buradan geçer: geri alma kaydı, saklama, çizim */
function degistir(f: (y: Tasarim) => void, sakla = true) {
  if (sakla) { gecmis.push(JSON.stringify(ev)); if (gecmis.length > 40) gecmis.shift(); }
  if (location.hash.startsWith('#ev=')) history.replaceState(null, '', location.pathname + location.search); // değişince adres eski evi göstermesin
  const y = structuredClone(ev); f(y); ev = y; if (!ev.odalar.some((o) => o.id === secili)) secili = ev.odalar[0].id;
  yaz('nova-ev', ev); goster(); uc?.uygula(ev); uc?.sec(secili);
}
const odaSec = (id: number, git = true) => { secili = id; goster(); uc?.sec(id); if (git && uc && sahne.dataset.gorunum === 'ic') uc.odayaGit(id); };
const sekmeAc = (a: string, odak = false) => { hepsi('[data-sekme]').forEach((b) => { const s = b.dataset.sekme === a; b.setAttribute('aria-selected', String(s)); b.tabIndex = s ? 0 : -1; if (s && odak) b.focus(); sec(`#panel-${b.dataset.sekme}`)!.hidden = !s; }); };

// ---- seçimler
alan.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.fark) {
    const tur = b.closest<HTMLElement>('[data-tur]')!.dataset.tur as Tur;
    if (d.fark === '1') { let id = 0; degistir((y) => { id = Math.max(...y.odalar.map((o) => o.id)) + 1; const p = [0, 1].map((s) => planla({ ...y, odalar: y.odalar.map((o) => ({ ...o, sira: s as 0 | 1 })).filter((_, i) => y.odalar[i].sira === s) }).en), ornek = y.odalar.find((o) => o.tur === tur) ?? y.odalar[0]; y.odalar.push({ id, tur, sira: p[0] <= p[1] ? 0 : 1, boy: 1, yok: [], duvar: ornek.duvar, kumas: ornek.kumas, ahsap: ornek.ahsap, zemin: ornek.tur === tur ? ornek.zemin : tarzUygula('sicak', tur).zemin === 'terra' ? 'karo' : ornek.zemin }); }); odaSec(id); }
    else degistir((y) => { const l = y.odalar.filter((o) => o.tur === tur); y.odalar = y.odalar.filter((o) => o !== l[l.length - 1]); });
  } else if (d.oda) { if (b.closest('[data-plan]')) sekmeAc('dekor'); odaSec(+d.oda); }
  else if (d.sekme) { sekmeAc(d.sekme); if (d.sekme === 'dis' && sahne.dataset.gorunum === 'plan') uc?.gorunumSec('dis'); else if (d.sekme !== 'dis' && sahne.dataset.gorunum === 'dis') uc?.gorunumSec('plan'); }
  else if (d.tarz) degistir((y) => y.odalar.forEach((o) => Object.assign(o, tarzUygula(d.tarz as Tarz, o.tur))));
  else if (d.esya) degistir((y) => { const o = y.odalar.find((x) => x.id === secili)!; o.yok = o.yok.includes(d.esya!) ? o.yok.filter((k) => k !== d.esya) : [...o.yok, d.esya!]; });
  else if (d.tasi) degistir((y) => { const i = y.odalar.findIndex((o) => o.id === secili), o = y.odalar[i]; if (d.tasi === 'karsi') { o.sira = o.sira ? 0 : 1; return; } const l = y.odalar.map((x, k) => ({ x, k })).filter(({ x }) => x.sira === o.sira), n = l.findIndex(({ k }) => k === i) + (d.tasi === 'sol' ? -1 : 1), h = l[n]; if (h) { y.odalar[i] = h.x; y.odalar[h.k] = o; } });
  else if (d.bahce) degistir((y) => { const k = d.bahce as 'havuz' | 'agac'; y[k] = !y[k]; });
  else if ('geriAl' in d) { const s = gecmis.pop(); if (s) degistir((y) => Object.assign(y, JSON.parse(s)), false); }
  else if ('sifirla' in d) { degistir((y) => Object.assign(y, varsayilan())); bilgi(m.sifirlandi); }
  else if ('paylas' in d) { const u = `${location.origin}${location.pathname}#ev=${sifrele(ev)}`; navigator.clipboard.writeText(u).then(() => bilgi(m.kopyalandi), () => { history.replaceState(null, '', u); bilgi(m.kopyalanamadi); }); }
  else if ('indir' in d && uc) { const a = document.createElement('a'); a.href = uc.resim(); a.download = `${m.dosyaAdi}.jpg`; a.click(); }
  else if ('hepsi' in d) hepsi('[data-urun]').forEach((li) => { if (Number(li.dataset.n)) ekle(li.dataset.urun!, Number(li.dataset.n)); });
  else if ('odayaGir' in d) { uc?.odayaGit(secili); tuval.focus({ preventScroll: true }); sahne.scrollIntoView({ block: 'nearest', behavior: sakin.matches ? 'auto' : 'smooth' }); }
  else if (d.gorunumSec) uc?.gorunumSec(d.gorunumSec as Gorunum, d.gorunumSec === 'ic' ? secili : undefined);
  else if (d.yaklas) uc?.yaklas(+d.yaklas);
  else if ('zaman' in d) { const a = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(a)); uc?.zamanSec(a ? 'aksam' : 'sabah'); }
});
alan.addEventListener('change', (e) => { const i = e.target as HTMLInputElement; if (i.type !== 'radio') return; degistir((y) => { if (i.name === 'cephe' || i.name === 'cati') Object.assign(y, { [i.name]: i.value }); else Object.assign(y.odalar.find((o) => o.id === secili)!, { [i.name]: i.name === 'boy' ? +i.value : i.value }); }); });
sec('[role=tablist]')!.addEventListener('keydown', (e) => { const l = hepsi('[data-sekme]'), n = l.indexOf(document.activeElement as HTMLElement), y = { ArrowRight: n + 1, ArrowLeft: n - 1, Home: 0, End: l.length - 1 }[e.key]; if (y === undefined) return; e.preventDefault(); sekmeAc(l[(y + l.length) % l.length].dataset.sekme!, true); });
hepsi('[data-yon]').forEach((b) => { const k = b.dataset.yon!, birak = () => uc?.bas(k, false); b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); uc?.bas(k, true); }); for (const o of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) b.addEventListener(o, birak); b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') uc?.bas(k, true); }); b.addEventListener('keyup', birak); b.addEventListener('contextmenu', (e) => e.preventDefault()); });
tuval.addEventListener('pointerdown', () => tuval.focus({ preventScroll: true }));
tuval.addEventListener('wheel', (e) => { if (!e.ctrlKey && document.activeElement !== tuval) return; e.preventDefault(); uc?.yaklas(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.0022)); }, { passive: false });
sahne.addEventListener('pointerleave', () => { if (document.activeElement === tuval && matchMedia('(hover: hover)').matches) tuval.blur(); });
addEventListener('hashchange', () => { const g = gelenEv(); if (g) { degistir((y) => Object.assign(y, g)); } });
goster();

// ---- üç boyutlu ev
const durum = (d: Durum) => {
  sahne.dataset.gorunum = d.gorunum; hepsi('[data-gorunum-sec]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.gorunumSec === d.gorunum))); hepsi('[data-ipucu]').forEach((n) => { n.hidden = n.dataset.ipucu !== d.gorunum; });
  const o = ev.odalar.find((x) => x.id === d.oda), y = sec('[data-yer-adi]')!; y.hidden = d.gorunum !== 'ic'; if (d.gorunum === 'ic') metin(y, o ? adi(o) : m.hol);
  if (o && !d.geziyor && o.id !== secili) { secili = o.id; goster(); } // yürüyerek girilen oda seçilir
};
const deneme = new URLSearchParams(location.search).has('deneme');
async function baslat() {
  const oran = sec('[data-oran]')!, cubuk = sec('[data-cubuk]')!;
  try {
    const { kur } = await import('./tasarla/sahne'); tuval.hidden = false;
    uc = await kur({ tuval, kok: alan.dataset.kok!, villaKok: alan.dataset.villaKok!, kucuk: innerWidth < 900, sabit: deneme, azHareket: () => sakin.matches, durum, odaSecildi: (id) => { odaSec(id); sekmeAc('dekor'); },
      ilerleme: (o) => { const n = Math.round(o * 100); oran.textContent = t.dil === 'tr' ? `%${n}` : `${n}%`; cubuk.style.transform = `scaleX(${o})`; } }, ev);
    uc.uygula(ev); uc.sec(secili); new IntersectionObserver(([g]) => uc!.gorunur(g.isIntersecting)).observe(sahne); document.addEventListener('visibilitychange', () => uc!.gorunur(!document.hidden));
    hepsi<HTMLButtonElement>('.sahne button, [data-odaya-gir], [data-indir]').forEach((b) => { b.disabled = false; }); sahne.classList.add('acik'); sec('[data-afis]')!.setAttribute('aria-hidden', 'true');
    if (deneme) (window as unknown as { novaEv: Ev3D }).novaEv = uc;
  } catch (h) { console.warn('3D ev açılamadı', h); tuval.hidden = true; sec('[data-uyari]')!.hidden = false; }
  sec('[data-yukleme]')!.hidden = true;
}
// Ağır dosyalar ziyaretçi sayfayla ilgilenince indirilir, o ana kadar aynı evin resmi durur. Kayıtlı ya da paylaşılan ev resimden farklıdır, o hemen açılır.
const ILGI = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown', 'focusin', 'hashchange'] as const;
const basla = () => { ILGI.forEach((o) => removeEventListener(o, basla)); sec('[data-yukleme]')!.hidden = false; void baslat(); };
if (deneme || gelen || kayitli()) { if ('requestIdleCallback' in window) requestIdleCallback(basla, { timeout: 1200 }); else setTimeout(basla, 300); }
else ILGI.forEach((o) => addEventListener(o, basla, { passive: true }));
