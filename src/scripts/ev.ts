/* Örnek evin tek durumu. Ana sayfadaki kart, cihazlar ve ürün detayı aynı kaydı okur. */
import { adla } from './adlar';
import { t, sec, hepsi, oku, yaz, doldur } from './ortak';

type Oda = keyof typeof t.ev.odalar;
type Senaryo = 'sabah' | 'aksam' | 'gece';
type Cihaz = keyof typeof t.ev.cihaz;
const senaryolar: Record<Senaryo, { odalar: Oda[]; isi: number }> = {
  sabah: { odalar: ['yatak', 'cocuk', 'mutfak'], isi: 21 },
  aksam: { odalar: ['cati', 'cocuk', 'salon', 'mutfak'], isi: 21 },
  gece: { odalar: [], isi: 18 },
};
export const varsayilan = {
  senaryo: 'aksam' as Senaryo, odalar: senaryolar.aksam.odalar, isi: 21,
  cihaz: { priz: false, termostat: true, kilit: true } as Record<Exclude<Cihaz, 'sarkit'>, boolean>,
  parlaklik: 70, renk: 'sicak' as 'sicak' | 'dogal' | 'soguk', gunBatimi: true, senaryoda: false,
};
export const durum = oku('nova-ev', varsayilan);
const dinleyenler: (() => void)[] = [];
export const degisince = (f: () => void) => { dinleyenler.push(f); f(); };
export const kaydet = () => { yaz('nova-ev', durum); dinleyenler.forEach((f) => f()); };

/** Nova Sarkıt salonda durur: lamba açıksa salon aydınlıktır. */
export const sarkitAcik = () => durum.odalar.includes('salon');
export const odaDegistir = (oda: Oda, acik = !durum.odalar.includes(oda)) => {
  durum.odalar = durum.odalar.filter((o) => o !== oda);
  if (acik) durum.odalar.push(oda);
  kaydet();
};

const panel = sec('[data-ev-panel]');
if (panel) {
  hepsi('[data-oda-dugme]', panel).forEach((d) => d.addEventListener('click', () => odaDegistir(d.dataset.odaDugme as Oda)));
  let sirali = 0;
  const senaryoSec = (ad: Senaryo) => {
    panel.dataset.sirali = '';
    clearTimeout(sirali);
    sirali = window.setTimeout(() => delete panel.dataset.sirali, 1200);
    Object.assign(durum, { senaryo: ad, odalar: [...senaryolar[ad].odalar], isi: senaryolar[ad].isi });
    if (ad === 'gece') durum.cihaz = { ...durum.cihaz, kilit: true, priz: false };
    kaydet();
  };

  // Koyu mod açılınca ev de uyur, kapanınca akşama döner
  addEventListener('nova-tema', (e) => senaryoSec((e as CustomEvent<boolean>).detail ? 'gece' : 'aksam'));

  // Günü oynat: sabah, akşam ve gece art arda gelir
  const oynat = sec('[data-gun-oynat]');
  let sayac = 0;
  const dur = () => { clearTimeout(sayac); sayac = 0; if (oynat) { delete oynat.dataset.caliyor; oynat.setAttribute('aria-label', oynat.dataset.oynat!); } };
  const sirayla = ([ad, ...kalan]: Senaryo[]) => { senaryoSec(ad); if (kalan.length) sayac = window.setTimeout(() => sirayla(kalan), 2400); else dur(); };
  oynat?.addEventListener('click', () => {
    if (sayac) return dur();
    oynat.dataset.caliyor = '';
    oynat.setAttribute('aria-label', oynat.dataset.durdur!);
    sirayla(['sabah', 'aksam', 'gece']);
  });
  hepsi('[data-senaryo]').forEach((d) => d.addEventListener('click', () => { dur(); senaryoSec(d.dataset.senaryo as Senaryo); }));
  hepsi('[data-cihaz]').forEach((d) => d.addEventListener('click', () => {
    const ad = d.dataset.cihaz as Cihaz;
    if (ad === 'sarkit') return odaDegistir('salon');
    durum.cihaz = { ...durum.cihaz, [ad]: !durum.cihaz[ad] };
    kaydet();
  }));

  degisince(() => {
    const { odalar, cihaz, isi, senaryo } = durum;
    panel.dataset.zaman = senaryo;
    hepsi('.oda', panel).forEach((g) => g.classList.toggle('acik', odalar.includes(g.dataset.oda as Oda)));
    hepsi('[data-oda-dugme]', panel).forEach((d) => d.setAttribute('aria-pressed', String(odalar.includes(d.dataset.odaDugme as Oda))));
    hepsi('[data-senaryo]').forEach((d) => d.setAttribute('aria-pressed', String(d.dataset.senaryo === senaryo)));
    const yaziDegis = (s: string, m: string) => hepsi(s).forEach((e) => { if (e.textContent !== m) e.textContent = m; });
    yaziDegis('[data-selam]', adla(t.ev.selam[senaryo]));
    yaziDegis('[data-ev-durum]', `${odalar.length ? doldur(t.ev.isikAcik, { n: odalar.length }) : t.ev.isikYok}, ${cihaz.kilit ? t.ev.kapiKilitli : t.ev.kapiAcik}`.replace(/^./, (h) => h.toLocaleUpperCase(t.dil)));
    yaziDegis('[data-ev-isi]', doldur(t.ev.isi, { n: isi }));
    yaziDegis('[data-salon]', doldur(sarkitAcik() ? t.ev.salonDurum.acik : t.ev.salonDurum.kapali, { n: isi }));
    yaziDegis('[data-kapi]', cihaz.kilit ? t.ev.kilitli : t.ev.acik);
    hepsi('[data-cihaz]').forEach((d) => {
      const ad = d.dataset.cihaz as Cihaz;
      const acik = ad === 'sarkit' ? sarkitAcik() : cihaz[ad];
      d.setAttribute('aria-checked', String(acik));
      const kart = d.closest('[data-kart]')!;
      kart.classList.toggle('acik', acik);
      sec('[data-cihaz-durum]', kart)!.textContent = doldur(acik ? t.ev.cihaz[ad].acik : t.ev.cihaz[ad].kapali, { n: ad === 'sarkit' ? durum.parlaklik : isi });
    });
  });
}
