# Nova Home

Işık, ısı, priz ve kapı kilidini tek uygulamada toplayan kurgusal bir akıllı ev markasının web sitesi. Grafik Animasyon 1 dersinde Photoshop ile hazırlanan `web.psd` ve `mobil.psd` tasarımları, çalışan, responsive, Türkçe ve İngilizce bir siteye dönüştürüldü.

**Canlı site:** https://beyzz23.github.io/nova-home/

Türkan Beyza Çifçi, 20261129040

## Sayfalar

| Sayfa | Türkçe | İngilizce | Tasarım kaynağı |
| --- | --- | --- | --- |
| Ana sayfa | `/` | `/en/` | web_anasayfa, mobil_anasayfa, mobil_menu, mobil villa ekranı |
| Ürünler | `/urunler/` | `/en/products/` | Stil rehberindeki ürün kartı |
| Nova Sarkıt | `/urunler/nova-sarkit/` | `/en/products/nova-pendant/` | web_urun_detay, mobil_cihaz_detay |
| Evinizi tasarlayın | `/evinizi-tasarlayin/` | `/en/design-your-home/` | web.psd ve mobil.psd tasarla ekranları |
| Evin içinde tur | `/ev-turu/` | `/en/house-tour/` | Grafik Animasyon 1 animasyonlu prototipi |
| Enerji | `/enerji/` | `/en/energy/` | mobil_enerji |
| Evde kim var? | `/evde-kim-var/` | `/en/whos-home/` | mobil_evdekiler |
| İletişim | `/iletisim/` | `/en/contact/` | web_iletisim |
| Hakkında | `/hakkinda/` | `/en/about/` | Stil rehberi |
| 404 | `/404.html` | `/en/404/` | web.psd ev_gece durumu |

Adresin sonuna `?grid` eklenince 12 kolonlu ızgara görünür: [örnek](https://beyzz23.github.io/nova-home/?grid)

## Hareketler

- Ana sayfa ilk açıldığında ev kat kat kurulur. Sabah, Akşam ve Gece seçilince ışıklar oda oda değişir, oynat düğmesi günü sırayla gösterir.
- Evin içinde tur sayfasında kaydırma kamerayı odalar arasında gezdirir. Lambalara, prize ve termostata dokunulabilir.
- Evde kim var sayfasında saat kaydırıldıkça kişiler ev ile dışarısı arasında yer değiştirir.
- Ana görselde gökyüzü, ev ve etiketler fareyle farklı hızda kayar. Gece seçilince kar yağar.
- Kaydırdıkça fotoğraflar karanlıktan çıkıp aydınlanır, set kartları fareye doğru eğilir. 404 sayfasında fare el feneri olur.
- Ana sayfanın sonundaki Evde kim var bölümü ekrana girince günü bir kez oynatır.
- Ana sayfadaki üç boyutlu villanın çevresinde dönülür, bahçesinde yürünür, kapısından girilip odaları gezilir.
- `prefers-reduced-motion` açıksa animasyonlar kapanır, tur düğmelerle gezilen tek ekrana dönüşür.

## Kişiselleştirme

- **Koyu mod:** Üst menüdeki düğmeyle açılır, telefonda menünün içindedir. Tasarım açık renkli olduğu için site açık modda başlar, seçim tarayıcıda saklanır. Renkler `degiskenler.css` içindeki rollerden gelir.
- **Kişi adları:** Evde kim var sayfasında ada tıklanınca değiştirilir. Yeni ad selamlamada, bildirimlerde ve menüde de görünür. Adlar yalnızca o tarayıcıda durur.

## Kullanılan teknolojiler

- [Astro](https://astro.build) 7, statik HTML üretir
- three.js ile 3D sahneler, modeller Blender'da hazırlandı
- TypeScript, arayüz kütüphanesi kullanmadan
- CSS değişkenleri, Grid ve View Transitions
- Lucide ikonları, Bricolage Grotesque ve Instrument Sans fontları
- Puppeteer ve axe-core ile otomatik kontrol
- GitHub Actions ve GitHub Pages ile yayın

## Kurulum

Node.js 22 veya üstü gerekir.

```bash
git clone https://github.com/beyzz23/nova-home.git
cd nova-home
npm install
npm run dev       # http://localhost:4321
```

```bash
npm run build     # dist/ klasörüne derler
npm test          # taşma, dokunma alanı, erişilebilirlik, link ve akış kontrolleri
```

Testler Google Chrome kullanır. Farklı bir konumdaysa `CHROME_PATH` ile yolu verin.

## Klasör yapısı

```
src/
  styles/degiskenler.css   Stil rehberi: renk, yazı, boşluk, köşe değerleri
  components/              Bir kez yazılıp tekrar kullanılan parçalar
  views/                   Sayfaların içeriği
  layouts/Sablon.astro     head, SEO etiketleri, üst ve alt bölüm
  i18n/                    Türkçe ve İngilizce metinler, sayfa adresleri
  scripts/                 Etkileşimler
  pages/                   Adres üretimi, sitemap, robots, llms.txt
testler/kontrol.mjs        Otomatik kontroller
```

## Kaynaklar

Fotoğraflar Open Images veri setinden, CC BY 2.0 lisansıyla alındı. Yazar ve bağlantı listesi sitenin [Hakkında](https://beyzz23.github.io/nova-home/hakkinda/#kaynaklar) sayfasında ve `src/veri/fotograflar.json` dosyasındadır. Fontlar SIL Open Font License 1.1, ikonlar ISC lisanslıdır. 3D sahnelerdeki hazır mobilya, bitki, doku ve gökyüzü dosyaları Poly Haven ve ambientCG arşivlerinden, CC0 lisansıyla alındı.

Kod, Claude (Anthropic) yardımıyla yazıldı. Tasarım kontrollerinde impeccable ve frontend-design skill'leri kullanıldı.
