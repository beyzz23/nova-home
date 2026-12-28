/* Derlenmiş siteyi (dist) Chrome'da açar: taşma, dokunma alanı, erişilebilirlik ve etkileşim kontrolleri.
   Çalıştırma: npm run build && npm test   (CHROME_PATH ile tarayıcı yolu verilebilir)
   Tek akış: npm test villa */
import http from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import puppeteer from 'puppeteer-core';

const DIST = join(import.meta.dirname, '../dist');
const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.json': 'application/json', '.glb': 'model/gltf-binary' };
const KOK = (process.env.BASE_PATH ?? '/').replace(/\/*$/, '/');
const sunucu = http.createServer((q, r) => {
  const yol = decodeURIComponent(q.url.split('?')[0]);
  let f = join(DIST, yol.startsWith(KOK) ? yol.slice(KOK.length) : '404.html');
  if (yol.endsWith('/')) f = join(f, 'index.html');
  const var_ = existsSync(f) && statSync(f).isFile();
  r.writeHead(var_ ? 200 : 404, { 'content-type': TIP[extname(var_ ? f : '404.html')] ?? 'text/plain' });
  r.end(readFileSync(var_ ? f : join(DIST, '404.html')));
}).listen(0);
const ADRES = `http://localhost:${sunucu.address().port}${KOK}`;

let gecen = 0;
const kalan = [];
const bak = (ad, kosul, ek = '') => { if (kosul) gecen++; else kalan.push(`${ad} ${ek}`); };
const tarayici = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ac = async (yol, en = 1440, boy = 900, t = tarayici) => {
  const s = await (await t.createBrowserContext()).newPage();
  s.on('pageerror', (e) => kalan.push(`JS hatası ${yol}: ${e.message}`));
  await s.setViewport({ width: en, height: boy, hasTouch: en < 1024 });
  await s.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await s.goto(ADRES + yol, { waitUntil: 'networkidle0' });
  return s;
};
const boyut = async (s, en, boy = 900) => { await s.setViewport({ width: en, height: boy }); await s.waitForFunction((g) => innerWidth === g && matchMedia(`(width: ${g}px)`).matches, {}, en); await s.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120))))); };
const TR = ['', 'urunler/', 'urunler/nova-sarkit/', 'ev-turu/', 'evinizi-tasarlayin/', 'enerji/', 'evde-kim-var/', 'iletisim/', 'hakkinda/', '404.html'];
const EN = ['en/', 'en/products/', 'en/products/nova-pendant/', 'en/house-tour/', 'en/design-your-home/', 'en/energy/', 'en/whos-home/', 'en/contact/', 'en/about/', 'en/404/'];
const axe = readFileSync(join(import.meta.dirname, '../node_modules/axe-core/axe.min.js'), 'utf8');

async function sayfaKontrol(yol) {
  const s = await ac(yol, 390, 844);
  for (const en of [320, 390, 768, 1023, 1024, 1280, 1440, 1920]) {
    await boyut(s, en);
    const g = await s.evaluate(() => document.documentElement.scrollWidth);
    bak(`${yol} ${en}px yatay taşma`, g <= en, `(${g})`);
  }
  await boyut(s, 390, 844);
  // Paragraf içindeki linkler hariç her etkin öğe en az 44 px (::after ile genişleyenler dahil)
  const kucuk = await s.evaluate(() => [...document.querySelectorAll('a[href], button, input, select, textarea, summary')].filter((e) => e.checkVisibility() && !e.closest('p, label') && !e.classList.contains('atla')).map((e) => {
    const r = e.getBoundingClientRect(), a = getComputedStyle(e, '::after');
    const h = a.position === 'absolute' && a.content !== 'none' ? Math.max(r.height, parseFloat(a.height) || 0) : r.height;
    return [e.textContent.trim().slice(0, 20) || e.getAttribute('aria-label') || e.id, Math.round(r.width), Math.round(h)];
  }).filter(([, w, h]) => h < 44 || w < 44));
  bak(`${yol} dokunma alanı`, kucuk.length === 0, JSON.stringify(kucuk));
  const yapi = await s.evaluate(() => ({ h1: [...document.querySelectorAll('h1')].length, sira: [...document.querySelectorAll('main :is(h1,h2,h3,h4)')].filter((e) => !e.closest('dialog')).map((e) => +e.tagName[1]), altsiz: [...document.images].filter((i) => !i.hasAttribute('alt')).length, dil: document.documentElement.lang, baslik: document.title, aciklama: document.querySelector('meta[name=description]')?.content }));
  bak(`${yol} tek h1`, yapi.h1 === 1); bak(`${yol} alt metni`, yapi.altsiz === 0);
  bak(`${yol} title ve description`, yapi.baslik && yapi.aciklama);
  bak(`${yol} dil`, yapi.dil === (yol.startsWith('en/') ? 'en' : 'tr'));
  await s.evaluate(axe);
  for (const en of [390, 1440]) {
    await boyut(s, en);
    const v = await s.evaluate(async () => (await axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map((x) => `${x.id}: ${x.nodes.slice(0, 3).map((n) => n.target).join(' | ')}`));
    bak(`${yol} axe ${en}px`, v.length === 0, v.join('\n     '));
  }
  await s.evaluate(() => { document.documentElement.dataset.tema = 'koyu'; });
  for (const en of [390, 1440]) {
    await boyut(s, en); await new Promise((r) => setTimeout(r, 700));
    const v = await s.evaluate(async () => (await axe.run({ runOnly: ['wcag2aa', 'wcag21aa'] })).violations.map((x) => `${x.id}: ${x.nodes.slice(0, 4).map((n) => n.target + ' ' + (n.any[0]?.data?.contrastRatio ?? '')).join(' | ')}`));
    bak(`${yol} koyu mod axe ${en}px`, v.length === 0, v.join('\n     '));
  }
  // Site içi bütün linkler ve #bölümler var mı?
  const linkler = await s.evaluate(() => [...new Set([...document.querySelectorAll('a[href]')].filter((a) => a.origin === location.origin).map((a) => a.href))]);
  await s.browserContext().close();
  return linkler;
}

const akislar = {
  // Yazılımla çizim yavaş olduğu için döngü durdurulur, zaman elle ilerletilir
  async villa() {
    // Ekran kartı olmayan makinede WebGL yazılımla çizilir; bu ayar diğer sayfaları yavaşlatmasın diye ayrı tarayıcıda
    const cizen = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], protocolTimeout: 300000 });
    const s = await ac('?deneme', 1440, 900, cizen);
    bak('Villa ilgi gelmeden indirilmez', await s.evaluate(() => !performance.getEntriesByType('resource').some((r) => r.name.endsWith('.glb'))));
    await s.$eval('#villa', (e) => e.scrollIntoView({ behavior: 'instant' }));
    await s.waitForFunction(() => window.novaVilla, { timeout: 120000 });
    const git = (sn) => s.evaluate((n) => { for (let i = 0; i < n * 20; i++) novaVilla.elle(0.05, true); return novaVilla.bak(); }, sn);
    const gorunur = (q) => s.$eval(q, (e) => e.checkVisibility());
    await s.evaluate(async () => { novaVilla.elle(0.01); await novaVilla.ic; });
    bak('Uzaktayken giriş düğmesi yok', !(await gorunur('[data-villa-gir]')));
    const ilk = await git(0.1);
    await s.focus('[data-villa-tuval]'); await s.keyboard.down('ArrowRight'); const don = await git(6); await s.keyboard.up('ArrowRight');
    bak('Ok tuşu villanın çevresinde döndürür', Math.hypot(don.yer[0] - ilk.yer[0], don.yer[1] - ilk.yer[1]) > 5);
    for (let i = 0; i < 4; i++) await s.click('[data-villa-yaklas="0.82"]');
    await git(2); bak('Eve yaklaşınca giriş düğmesi belirir', await gorunur('[data-villa-gir]'));
    await s.click('[data-villa-kip=yuru]'); const y = await git(9); bak('Bahçede yürünür', y.kip === 'yuru' && y.bos && !y.geziyor, JSON.stringify(y));
    await s.waitForSelector('[data-villa-gir]', { visible: true, timeout: 2000 }).catch(() => 0);
    await s.evaluate(() => novaVilla.gir()); const h = await git(14); bak('Kamera kapıdan hole girer', h.kip === 'ic' && h.oda === 'hol' && !h.geziyor, JSON.stringify(h));
    for (const oda of ['salon', 'mutfak', 'calisma', 'yatak', 'cocuk', 'banyo']) {
      await s.click(`[data-villa-oda=${oda}]`); const d = await git(12);
      bak(`Villa: ${oda}`, d.oda === oda && !d.geziyor && d.bos && await gorunur(`[data-not=${oda}]`) && (await s.$eval(`[data-villa-oda=${oda}]`, (e) => e.ariaPressed)) === 'true', JSON.stringify(d));
    }
    await s.click('[data-villa-cik]'); const c = await git(14); bak('Villadan dışarı çıkılır', c.kip === 'dondur' && !c.geziyor);
    await s.evaluate(axe);
    const v = await s.evaluate(async () => (await axe.run('#villa', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id}: ${x.nodes.map((n) => n.target).join(' | ')}`)); bak('Açık villa axe', !v.length, v.join('\n'));
    await cizen.close();
  },
  async tasarla() {
    const cizen = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], protocolTimeout: 300000 });
    const s = await ac('evinizi-tasarlayin/?deneme', 1440, 900, cizen);
    await s.waitForFunction(() => window.novaEv, { timeout: 120000 });
    const tikla = (q) => s.$eval(q, (e) => e.click()), git = (sn) => s.evaluate((n) => { for (let i = 0; i < n * 20; i++) novaEv.elle(0.05, true); return novaEv.bak(); }, sn);
    const metin = (q) => s.$eval(q, (e) => e.textContent), bas = (q) => s.$eval(q, (e) => e.ariaPressed);
    await git(0.1); bak('Tasarım 5 odayla başlar', (await metin('[data-toplam]')).startsWith('5 oda'));
    await tikla('[data-tur=yatak] [data-fark="1"]'); bak('Oda eklenir ve plana girer', (await s.$$('[data-plan] button')).length === 6 && (await metin('[data-toplam]')).startsWith('6 oda'));
    bak('İki yatak odası numaralanır', (await metin('[data-plan]')).includes('Yatak odası 2')); bak('Salon silinemez', await s.$eval('[data-tur=salon] [data-fark="-1"]', (e) => e.disabled));
    await tikla('[data-plan] [data-oda="1"]'); bak('Plandaki oda dekorasyonu açar', await s.$eval('#panel-dekor', (e) => e.checkVisibility()));
    await tikla('[name=duvar][value=gece]'); await tikla('[name=zemin][value=mermer]'); bak('Duvar ve zemin seçilir', await s.evaluate(() => { const o = JSON.parse(localStorage.getItem('nova-ev')).odalar[0]; return o.duvar === 'gece' && o.zemin === 'mermer'; }));
    await tikla('[data-esya=kanepe]'); bak('Kanepe kaldırılır', (await bas('[data-esya=kanepe]')) === 'false'); await tikla('[data-geri-al]'); bak('Geri al kanepeyi getirir', (await bas('[data-esya=kanepe]')) === 'true');
    await tikla('[data-sekme=dis]'); await tikla('[name=cati][value=besik]'); await tikla('[data-bahce=havuz]'); const d = await git(1); bak('Dış görünüşte ev dışarıdan görünür', d.gorunum === 'dis' && (await bas('[data-bahce=havuz]')) === 'false');
    // En kalabalık evde her oda çiftinin yolu açık olmalı
    for (const t of ['yatak', 'yatak', 'cocuk', 'calisma']) await tikla(`[data-tur=${t}] [data-fark="1"]`); bak('En çok 10 oda', await s.$$eval('[data-fark="1"]', (l) => l.every((b) => b.disabled)));
    await tikla('[data-gorunum-sec=ic]'); let y = await git(20); bak('Kapıdan eve girilir', y.gorunum === 'ic' && !y.geziyor && y.bos, JSON.stringify(y));
    const kimlik = await s.$$eval('[data-odalar] button', (l) => l.map((b) => +b.dataset.oda)); for (const k of kimlik) { await tikla(`[data-odalar] [data-oda="${k}"]`); y = await git(12); bak(`Tasarlanan evde oda ${k} gezilir`, y.oda === k && !y.geziyor && y.bos, JSON.stringify(y)); }
    await s.reload({ waitUntil: 'networkidle0' }); bak('Tasarım yenilemede korunur', (await metin('[data-toplam]')).startsWith('10 oda'));
    await tikla('[data-sifirla]'); bak('Baştan başlanır', (await metin('[data-toplam]')).startsWith('5 oda'));
    await tikla('[data-hepsi]'); bak('Gereken ürünler sepete girer', (await metin('[data-sepet-toplam] output')) === (await metin('[data-hesap]'))); await s.keyboard.press('Escape');
    await s.goto(ADRES + 'evinizi-tasarlayin/#ev=' + Buffer.from(JSON.stringify({ odalar: [{ tur: 'salon', sira: 0, boy: 2, duvar: '<b>', yok: ['tv'] }, { tur: 'mutfak', sira: 1 }, { tur: 'banyo', sira: 1 }], cati: 'besik' })).toString('base64url'));
    bak('Paylaşılan bağlantı evi açar, bozuk değer düzelir', (await metin('[data-toplam]')).startsWith('3 oda') && (await s.$eval('[name=duvar]:checked', (e) => e.value)) === 'krem', await metin('[data-toplam]'));
    await s.waitForSelector('[data-sahne].acik', { timeout: 120000 }); await s.evaluate(axe); for (const k of ['odalar', 'dekor', 'dis']) { await tikla(`[data-sekme=${k}]`); const v = await s.evaluate(async () => (await axe.run('[data-tasarla]', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id}: ${x.nodes.map((n) => n.target).join(' | ')}`)); bak(`Tasarla ${k} axe`, !v.length, v.join('\n')); }
    // Ziyaretçi bir şey yapmadan 3D dosyası inmez, evin resmi görünür
    const kapali = await cizen.createBrowserContext(), n = await kapali.newPage(); await n.setViewport({ width: 390, height: 844 }); let glb = 0; n.on('request', (r) => { if (r.url().includes('mobilya.glb')) glb++; });
    await n.goto(ADRES + 'evinizi-tasarlayin/', { waitUntil: 'networkidle0' }); await new Promise((r) => setTimeout(r, 1500)); bak('3D dosyası ilgilenmeden inmez', glb === 0 && await n.$eval('[data-afis]', (e) => e.checkVisibility()));
    await n.mouse.move(100, 400); await n.waitForSelector('[data-sahne].acik', { timeout: 120000 }); bak('İlk harekette 3D ev açılır', glb === 1);
    await cizen.close();
  },
  async mobilMenu() {
    const s = await ac('', 390, 844);
    await s.click('[data-menu-ac]'); bak('Hamburger menü açılır', await s.$eval('#mobil-menu', (d) => d.open));
    await s.keyboard.press('Escape'); bak('Esc menüyü kapatır', !(await s.$eval('#mobil-menu', (d) => d.open)));
    bak('Odak menü düğmesine döner', await s.evaluate(() => document.activeElement.hasAttribute('data-menu-ac')));
    await s.click('[data-menu-ac]'); await s.waitForSelector('[data-menu-kapat]', { visible: true }); await s.$eval('#mobil-menu', (m) => Promise.all(m.getAnimations().map((x) => x.finished))); await s.click('[data-menu-kapat]'); bak('Kapat düğmesi çalışır', !(await s.$eval('#mobil-menu', (d) => d.open)));
    await s.click('[data-senaryo=gece]'); bak('Gece senaryosu ışıkları söndürür', (await s.$$('.oda.acik')).length === 0);
    bak('Durum metni değişir', (await s.$eval('[data-ev-durum]', (e) => e.textContent)) === 'Işıklar kapalı, kapı kilitli', await s.$eval('[data-ev-durum]', (e) => e.textContent));
    await s.click('[data-cihaz=sarkit]'); bak('Sarkıt anahtarı salonu yakar', (await s.$$('.oda.acik[data-oda=salon]')).length === 1);
    await s.goto(ADRES + 'urunler/nova-sarkit/', { waitUntil: 'networkidle0' }); bak('Durum ürün sayfasına taşınır', (await s.$eval('[data-sarkit]', (e) => e.ariaChecked)) === 'true');
    await s.focus('#parlaklik'); await s.keyboard.press('Home'); bak('Parlaklık klavyeyle değişir', (await s.$eval('[data-parlaklik]', (e) => e.textContent)) === '%10');
    await s.browserContext().close();
  },
  async urunMenusu() {
    const s = await ac('');
    await s.focus('[data-mega]'); await s.keyboard.press('Enter'); bak('Ürün menüsü Enter ile açılır', !(await s.$eval('#mega-menu', (e) => e.hidden)));
    await s.keyboard.press('Tab'); bak('Tab ilk karta gider', await s.evaluate(() => !!document.activeElement.closest('#mega-menu')));
    await s.keyboard.press('Escape'); bak('Esc ürün menüsünü kapatır', await s.$eval('#mega-menu', (e) => e.hidden));
    await s.click('[data-nokta="1"]'); bak('İkinci slayt görünür', await s.$eval('[data-gorsel="1"]', (e) => e.checkVisibility()) && await s.$eval('[data-slayt="0"]', (e) => !e.checkVisibility()));
    await s.browserContext().close();
  },
  async sepet() {
    const s = await ac('urunler/nova-sarkit/');
    await s.click('[data-adet] [data-fark="1"]'); await s.click('[data-adetli]');
    bak('Sepet 2 sarkıt tutar', (await s.$eval('[data-sepet-toplam] output', (e) => e.textContent)) === '3.780 TL');
    await s.keyboard.press('Escape'); await s.goto(ADRES + 'en/', { waitUntil: 'networkidle0' });
    bak('Sepet dil değişince korunur', (await s.$eval('[data-sepet-sayi]', (e) => e.textContent)) === '2');
    await s.browserContext().close();
  },
  async form() {
    const s = await ac('iletisim/');
    await s.click('[type=submit]'); bak('Boş form 4 hata gösterir', (await s.$$eval('.form-kutu .hata', (h) => h.filter((x) => x.textContent).length)) === 4);
    bak('Odak ilk hatalı alana gider', await s.evaluate(() => document.activeElement.id === 'ad'));
    await s.type('#ad', 'Elif Yılmaz'); await s.type('#telefon', '123'); await s.type('#eposta', 'elif@'); await s.type('#mesaj', 'Termostat kombiyi bulmuyor.');
    bak('Hatalı telefon ve e-posta uyarılır', (await s.$eval('#telefon-hata', (e) => e.textContent)) && (await s.$eval('#eposta-hata', (e) => e.textContent)));
    await s.type('#eposta', 'ornek.com'); await s.$eval('#telefon', (e) => { e.value = ''; }); await s.click('.onay i'); await s.click('[type=submit]');
    bak('Gönderirken düğme pasif', await s.$eval('[type=submit]', (e) => e.disabled));
    await s.waitForSelector('[data-tamam]:not([hidden])', { timeout: 4000 }).catch(() => 0);
    bak('Başarı mesajı görünür', (await s.$eval('[data-tamam-metin]', (e) => e.textContent)).includes('Elif'));
    await s.browserContext().close();
  },
  async dil() {
    const s = await ac('iletisim/');
    await Promise.all([s.waitForNavigation(), s.click('.sag [data-dil]')]); bak('Dil aynı sayfada değişir', s.url().endsWith('/en/contact/'), s.url());
    await Promise.all([s.waitForNavigation(), s.click('.sag [data-dil]')]); bak('Türkçeye geri döner', s.url().endsWith('/iletisim/'));
    await s.goto(ADRES + 'en/olmayan/'); for (let i = 0; i < 40 && !s.url().endsWith('/en/404/'); i++) await new Promise((r) => setTimeout(r, 100)); bak('İngilizce adreste İngilizce 404', s.url().endsWith('/en/404/'), s.url());
    await s.browserContext().close();
  },
  async koyuMod() {
    const s = await ac('');
    await s.click('.ust-tema'); await s.waitForFunction(() => document.documentElement.dataset.tema === 'koyu');
    bak('Koyu mod düğmesi seçili', (await s.$eval('.ust-tema', (e) => e.ariaPressed)) === 'true');
    bak('Koyu modda örnek ev uyur', await s.$eval('[data-ev-panel]', (e) => e.dataset.zaman === 'gece'));
    await s.goto(ADRES + 'en/contact/', { waitUntil: 'networkidle0' }); bak('Koyu mod sayfalar arasında korunur', await s.evaluate(() => getComputedStyle(document.body).backgroundColor === 'rgb(29, 17, 24)'));
    await boyut(s, 390, 844); await (await s.waitForSelector('[data-menu-ac]', { visible: true })).click(); await s.$eval('#mobil-menu', (m) => Promise.all(m.getAnimations().map((x) => x.finished))); await s.click('.menu-tema'); await s.waitForFunction(() => !document.documentElement.dataset.tema, { timeout: 3000 }).catch(() => 0);
    bak('Telefon menüsünden açık moda dönülür', await s.evaluate(() => !document.documentElement.dataset.tema));
    await s.browserContext().close();
  },
  async animasyonlar() {
    const s = await ac('');
    await s.click('[data-gun-oynat]'); bak('Günü oynat sabahla başlar', await s.$eval('[data-ev-panel]', (e) => e.dataset.zaman === 'sabah'));
    await s.waitForSelector('[data-zaman=gece]', { timeout: 8000 }).catch(() => 0); bak('Gün geceyle biter', await s.$eval('[data-ev-panel]', (e) => e.dataset.zaman === 'gece'));
    await s.emulateMediaFeatures([]); await s.goto(ADRES, { waitUntil: 'networkidle0' });
    await s.$eval('#evde', (e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await s.waitForSelector('#evde [data-caliyor]', { timeout: 3000 }).catch(() => 0); bak('Ana sayfada evde kim var kendiliğinden oynar', !!(await s.$('#evde [data-caliyor]')));
    await s.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await s.goto(ADRES + 'evde-kim-var/', { waitUntil: 'networkidle0' });
    await s.focus('[data-gun-cubuk]'); await s.keyboard.press('Home'); bak('06.00: herkes evde', (await s.$$('[data-yer=ic] li')).length === 3);
    await s.$eval('[data-gun-cubuk]', (e) => { e.value = 12; e.dispatchEvent(new Event('input')); }); bak('12.00: ev boş', (await s.$$('[data-yer=dis] li')).length === 3);
    for (const az of ['no-preference', 'reduce']) {
      await s.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: az }]);
      await s.goto(ADRES + 'ev-turu/', { waitUntil: 'networkidle0' });
      await s.click('[data-git="1"]');
      const geldi = await s.waitForFunction(() => document.querySelector('[data-durak="1"]').classList.contains('secili') && Number(document.querySelector('[data-isik=salon]').getAttribute('opacity')) > 0.95, { timeout: 6000 }).then(() => true, () => false);
      bak(`Tur salona gider ve ışık yanar (${az})`, geldi);
      await new Promise((r) => setTimeout(r, 700)); await s.click('[data-oda-ac=salon]');
      bak(`Salon ışığı elle söner (${az})`, await s.waitForFunction(() => Number(document.querySelector('[data-isik=salon]').getAttribute('opacity')) < 0.05, { timeout: 4000 }).then(() => true, () => false));
    }
    bak('Hareketi azaltta tur tek ekrandır', await s.$eval('[data-tur]', (e) => e.offsetHeight <= innerHeight));
    await s.browserContext().close();
  },
  async digerleri() {
    const s = await ac('enerji/', 390, 844);
    await s.click('[data-donem=ay]'); bak('Enerji dönemi değişir', (await s.$eval('[data-toplam]', (e) => e.textContent)) === '178 kWh');
    await s.goto(ADRES + 'evde-kim-var/', { waitUntil: 'networkidle0' });
    await s.click('[data-kisi-ac]'); await s.type('#kisi-ad', '<b>Can'); await s.keyboard.press('Enter');
    bak('Kişi eklenir, HTML çalışmaz', (await s.$eval('[data-kisiler] li:last-child b', (e) => e.textContent)) === '<b>Can');
    await s.click('[data-ad-degistir=eklenen]'); await s.click('[data-kisi-cikar]'); bak('Eklenen kişi çıkarılır', (await s.$$('[data-kisiler] li')).length === 3);
    await s.click('[data-ad-degistir=elif]'); bak('Pencerede eski ad yazar', (await s.$eval('#kisi-ad', (e) => e.value)) === 'Elif');
    await s.type('#kisi-ad', 'Deniz'); await s.keyboard.press('Enter');
    await s.click('[data-ad-degistir=deniz]'); await s.type('#kisi-ad', 'Mert'); await s.keyboard.press('Enter');
    bak('Yeni adlar karışmaz', (await s.$$eval('[data-kisiler] b', (b) => b.map((x) => x.textContent).join())) === 'Deniz,Ada,Mert');
    bak('Yeni ad özet ve düğmede geçer', await s.evaluate(() => document.querySelector('.dis').textContent.startsWith('Mert') && document.querySelector('[data-haber]').textContent.startsWith('Mert')));
    await s.goto(ADRES + 'en/', { waitUntil: 'networkidle0' }); bak('Yeni ad ana sayfada selamlanır', (await s.$eval('[data-selam]', (e) => e.textContent)) === 'Good evening, Deniz');
    await s.goto(ADRES, { waitUntil: 'networkidle0' });
    await s.click('[data-pencere=set-kiraci]'); await s.click('#set-kiraci [data-sepete]'); bak('Set sepete eklenir', (await s.$eval('[data-sepet-toplam] output', (e) => e.textContent)) === '5.890 TL');
    await s.browserContext().close();
  },
};

// Aynı anda en çok 6 sayfa: fazlası yavaş bilgisayarda ölçümleri şaşırtıyor
const tek = process.argv.slice(2);
const isler = tek.length ? tek.map((a) => akislar[a]) : [...[...TR, ...EN].map((y) => () => sayfaKontrol(y)), ...Object.values(akislar)], sonuclar = [];
if (!tek.length) for (const a of [akislar.villa, akislar.tasarla]) isler.splice(isler.indexOf(a), 1); // üç boyutlu akışlar işlemciyi doldurur, tek başına ve en son çalışır
await Promise.all(Array.from({ length: 6 }, async () => { while (isler.length) sonuclar.push(await isler.shift()()); }));
if (!tek.length) { await akislar.villa(); await akislar.tasarla(); }
const linkler = new Set(sonuclar.flat().filter(Boolean));
const onbellek = {};
for (const l of linkler) {
  const u = new URL(l), id = decodeURIComponent(u.hash.slice(1)); u.hash = '';
  onbellek[u.href] ??= await fetch(u).then(async (r) => ({ ok: r.ok, metin: await r.text() }));
  bak(`Link ${l}`, (onbellek[u.href].ok || u.pathname.endsWith('/404/')) && (!id || onbellek[u.href].metin.includes(`id="${id}"`)));
}
await tarayici.close(); sunucu.close();
console.log(`${gecen} kontrol geçti, ${kalan.length} kaldı`);
kalan.forEach((k) => console.log(' - ' + k));
process.exit(kalan.length ? 1 : 0);
