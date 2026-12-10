# SauceDemo Uçtan Uca (E2E) Arayüz Test Otomasyonu (Playwright + TypeScript)

[![Playwright E2E Tests](https://github.com/omercansn/saucedemo-e2e-playwright/actions/workflows/playwright.yml/badge.svg)](https://github.com/omercansn/saucedemo-e2e-playwright/actions/workflows/playwright.yml)

[SauceDemo](https://www.saucedemo.com/) e-ticaret uygulamasının temel kimlik doğrulama, katalog sıralama, sepet yönetimi ve ödeme (checkout) satın alma akışlarını doğrulamak üzere sıfırdan **Playwright** ve **TypeScript** ile geliştirilmiş uçtan uca (E2E) arayüz test otomasyonu projesi.

---

## 1. Test Hedefi ve Kapsam

- **Test Edilen Uygulama (AUT):** `https://www.saucedemo.com/` (geliştirme öncesinde HTTP sağlık kontrolü ve canlı headless Chromium incelemesi ile erişilebilirliği doğrulanmıştır).
- **Test Paketi Büyüklüğü:** İstenen 6 zorunlu satın alma akışının tamamını ortak durum (shared state) veya koşum sırası bağımlılığı olmadan kapsayan **senaryo bazlı 8 bağımsız test dosyası** (`TC-01` – `TC-08`).

| ID | Senaryo Dosyası | Kapsanan Akış | Temel Doğrulamalar |
| :--- | :--- | :--- | :--- |
| `TC-01` | `tests/tc01-valid-login.spec.ts` | Başarılı kullanıcı girişi | `/inventory.html` adresine yönlendirir, `Products` başlığını ve boş olmayan ürün listesini görüntüler |
| `TC-02` | `tests/tc02-invalid-password-login.spec.ts` | Hatalı giriş (yanlış şifre) | Kimlik doğrulama hata mesajını gösterir ve ürün kataloğunu gizli tutar |
| `TC-03` | `tests/tc03-locked-out-user-login.spec.ts` | Hatalı giriş (kilitli hesap) | Kilitli hesap hata durumunu görüntüler ve ürün kataloğuna erişimi engeller |
| `TC-04` | `tests/tc04-sort-products-by-ascending-price.spec.ts` | Artan fiyata göre sıralama (`lohi`) | Ekrandaki tüm ürün fiyatlarını okur ve sayısal olarak küçükten büyüğe sıralandığını doğrular |
| `TC-05` | `tests/tc05-add-and-remove-cart-item.spec.ts` | Sepete ekleme, doğrulama ve silme | Sepet rozetini, ürün adını ve katalog-sepet fiyat eşleşmesini doğrular; silme sonrası sepetin boşaldığını teyit eder |
| `TC-06` | `tests/tc06-complete-checkout-valid-customer.spec.ts` | Geçerli bilgilerle ödeme tamamlama | Sipariş özeti ürün bilgilerini, `Subtotal + Tax == Total` matematiksel tutarlılığını, sipariş onay mesajını ve sepet sıfırlanmasını doğrular |
| `TC-07` | `tests/tc07-checkout-empty-first-name.spec.ts` | Zorunlu alanı boş bırakma (`First Name`) | 1. adımdan ileri geçişi engeller ve `"Error: First Name is required"` hata mesajını gösterir |
| `TC-08` | `tests/tc08-checkout-empty-postal-code.spec.ts` | Zorunlu alanı boş bırakma (`Postal Code`) | 1. adımdan ileri geçişi engeller ve `"Error: Postal Code is required"` hata mesajını gösterir |

---

## 2. Dil Seçimi ve Proje Yapısı

### Neden TypeScript + `@playwright/test`?
- **Birinci sınıf Playwright ekosistemi:** `@playwright/test`; harici bir test koşucu veya ek entegrasyon katmanına ihtiyaç duymadan paralel worker izolasyonunu, otomatik yeniden deneyen (auto-retrying) web-first doğrulamaları, özel fixture yapısını, HTML/JSON raporlayıcıları ve hata anı trace kaydını yerleşik olarak sunar.
- **Derleme zamanı güvenliği:** `tsconfig.json` içindeki `strict: true` ayarı; seçici (selector) API hatalarını, yanlış yazılmış test verisi alanlarını ve eksik ortam yapılandırmalarını daha tarayıcı koşumu başlamadan yakalar.

### Dizin Yapısı

```text
saucedemo-e2e-playwright/
├── .github/workflows/
│   └── playwright.yml                                    # Rapor ve hata kanıtlarını saklayan GitHub Actions CI iş akışı
├── reports/
│   └── sample-run/                                       # Repoya eklenmiş gerçek test koşum raporu (HTML + JSON + özet)
├── src/
│   ├── config/
│   │   └── env.ts                                        # Erken hata veren (fail-fast) ortam değişkeni yükleyici (dotenv)
│   ├── data/
│   │   └── testData.ts                                   # Hassas olmayan test verileri ve beklenen mesaj sabitleri
│   ├── fixtures/
│   │   └── test.fixture.ts                               # Özel Playwright fixture'ları ve izole oturum hazırlığı
│   └── pages/                                            # Page Object Model (yalnızca UI seçicileri ve kullanıcı aksiyonları)
│       ├── LoginPage.ts
│       ├── InventoryPage.ts
│       ├── CartPage.ts
│       └── CheckoutPage.ts
├── tests/                                                # 1 senaryo = 1 bağımsız spec dosyası (tüm expect kararları burada)
│   ├── tc01-valid-login.spec.ts
│   ├── tc02-invalid-password-login.spec.ts
│   ├── tc03-locked-out-user-login.spec.ts
│   ├── tc04-sort-products-by-ascending-price.spec.ts
│   ├── tc05-add-and-remove-cart-item.spec.ts
│   ├── tc06-complete-checkout-valid-customer.spec.ts
│   ├── tc07-checkout-empty-first-name.spec.ts
│   └── tc08-checkout-empty-postal-code.spec.ts
├── .env.example                                          # Güvenli yapılandırma şablonu (gerçek kimlik bilgisi içermez)
├── playwright.config.ts                                  # Koşucu, seçici, kanıt toplama, paralellik ve retry ayarları
├── package.json
└── tsconfig.json
```

### Mimari İlkeler
1. **Dosya Başına Tek Senaryo Düzeni (`1 Test Senaryosu = 1 Spec Dosyası`):**
   - Her senaryo kendi bağımsız `.spec.ts` dosyasında yaşar; bu yapı dosya düzeyinde yanlışlıkla ortak değişken paylaşılmasını tamamen önler, tekil senaryo koşumunu (`npx playwright test tc06`) kolaylaştırır ve Playwright worker paralelliğini doğal dosya sınırında tutar.
2. **Sorumlulukların Ayrılığı ve Yapılandırılmış Raporlama (`test.step`):**
   - `src/config/env.ts`, ortam URL'sini ve hesap kimlik bilgilerini test mantığından ayırır.
   - `src/pages/*`, içerisine gizli `expect()` doğrulamaları gömmeden yalnızca eleman seçicilerini ve sayfa etkileşimlerini kapsüller.
   - `tests/tc*.spec.ts`, iş akışlarını ifade eder, tüm doğrulamalara açıkça sahip olur ve çok aşamalı akışları `test.step(...)` bloklarıyla sararak HTML raporlarda ve trace kayıtlarında okunabilir iş adımları üretir.
3. **Dayanıklı Seçiciler (Locators) ve Durum Tabanlı Bekleme (State-Based Waiting):**
   - SauceDemo arayüzü DOM genelinde anlamsal `data-test="..."` nitelikleri sunar. `playwright.config.ts` içinde `testIdAttribute: 'data-test'` tanımlanarak CSS sınıfı veya metin değişikliklerinden etkilenmeyen temiz `page.getByTestId(...)` sorguları kullanılmıştır.
   - **Sıfır sabit bekleme (`waitForTimeout` yok):** Tüm senkronizasyon yalnızca Playwright'ın yerleşik etkileşime hazırlık (actionability) kontrollerine ve durum tabanlı web-first doğrulamalarına (`toBeVisible()`, `toBeHidden()`, `toHaveURL()`, `toHaveText()`) dayanır.
4. **Oturum ve Test Verisi İzolasyonu (Koşum Sırası veya Ortak Sepet Bağımlılığı Yok):**
   - SauceDemo kimlik doğrulamasını tarayıcı çerezinde (`session-username`), sepet içeriğini ise `window.localStorage` (`cart-contents`) üzerinde tutar.
   - `fullyParallel: true` ayarıyla her `test()` bloğu boş çerezlere ve boş `localStorage` alanına sahip yepyeni bir Playwright `BrowserContext` içinde çalışır.
   - Özel `authenticatedInventoryPage` fixture'ı (`src/fixtures/test.fixture.ts`), bu izole bağlam içinde giriş yapar ve kontrolü teste devretmeden hemen önce `expect(inventoryPage.cartBadge).toBeHidden()` ön koşulunu doğrulayarak koşum sırasından veya paralel worker sayısından bağımsız sıfır ortak sepet sızıntısı garanti eder.
5. **Yeniden Deneme (Retry) Politikası:**
   - **Lokal (`retries: 0`):** Geliştirme sırasında gerçek hataları veya seçici kırılmalarını gizlememek için ilk hatada anında başarısız olur.
   - **CI (`retries: 1`):** Herkese açık `saucedemo.com` sunucusuna karşı koşarken yaşanabilecek tek seferlik anlık ağ/CDN dalgalanmalarını tolere eder. Playwright ilk denemede kalıp ikinci denemede geçen testi sessizce gizlemek yerine açıkça **Flaky** olarak işaretler ve kök neden analizi için ilk hatanın trace kaydını saklar.

---

## 3. Başlangıç ve Kurulum

### Ön Koşullar
- **Node.js** `>= 20.x` (lokalde Node `v26` ile test edilmiş, CI iş akışında Node `v22` LTS olarak yapılandırılmıştır)
- **npm** `>= 10.x`

### Kurulum

```bash
# 1. Proje bağımlılıklarını yükleyin
npm ci

# 2. Playwright Chromium tarayıcısını yükleyin
npx playwright install chromium
```

### Yapılandırma (`.env`)

Git deposuna hiçbir gerçek kimlik bilgisi eklenmemiştir. `.env.example` şablonundan yerel bir `.env` dosyası oluşturun ve `https://www.saucedemo.com/` giriş ekranında listelenen herkese açık demo hesap bilgilerini tanımlayın:

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Örnek `.env` yapısı (bkz. `.env.example`):

```dotenv
BASE_URL=https://www.saucedemo.com
SAUCEDEMO_STANDARD_USER=<standard_demo_kullanici_adi>
SAUCEDEMO_LOCKED_USER=<locked_out_demo_kullanici_adi>
SAUCEDEMO_PASSWORD=<demo_sifresi>
```

> `.env` dosyası (veya gerekli CI ortam değişkenleri) eksik bırakılırsa `src/config/env.ts` başlangıç anında açık ve yönlendirici bir hata mesajıyla çalışmayı durdurur (fail-fast).

### Testleri Çalıştırma (Tek Komut)

```bash
npm test
```

Yardımcı ek komutlar:

| Komut | Açıklama |
| :--- | :--- |
| `npm test` | Tüm 8 E2E testi paralel ve arayüzsüz (headless) modda çalıştırır |
| `npm run test:headed` | Testleri görünür tarayıcı penceresinde çalıştırır |
| `npm run test:ui` | Playwright etkileşimli UI modunu başlatır |
| `npm run typecheck` | TypeScript katı tip kontrolünü çalıştırır (`tsc --noEmit`) |
| `npm run report` | En son üretilen yerel HTML raporunu açar |
| `npm run report:sample` | Repoda kayıtlı örnek gerçek koşum raporunu açar (`reports/sample-run/`) |

---

## 4. Test Raporları, Hata Kanıtları ve CI İş Akışı

### Raporlara ve Hata Kanıtlarına Erişim
- **Güncel Yerel Rapor:** `npm test` çalıştırıldıktan sonra `playwright-report/index.html` altında etkileşimli HTML raporu (`npm run report` ile görüntülenebilir) ve `test-results/results.json` altında yapılandırılmış JSON sonuçları üretilir.
- **Repoya Dahil Edilen Gerçek Test Koşum Raporu:** Gerçek bir koşum çıktısı [`reports/sample-run/`](./reports/sample-run/RUN_SUMMARY.md) dizininde (`index.html` + `results.json`) tutulmaktadır. 4 paralel worker üzerinde **8/8 testin tamamı ~3,7–4,3 saniyede**, **0 hata** ve **0 retry** ile geçmiştir. Testleri çalıştırmadan doğrudan incelemek için `npm run report:sample` komutu kullanılabilir.
- **Hata Anı Ekran Görüntüleri ve Trace Kayıtları:** `playwright.config.ts` içinde `screenshot: 'only-on-failure'` ve `trace: 'retain-on-failure'` olarak yapılandırılmıştır. Herhangi bir test başarısız olduğunda Playwright otomatik olarak `test-results/` altına `test-failed-1.png` ekran görüntüsünü ve tüm DOM anlık görüntülerini, konsol loglarını ve ağ trafiğini içeren `trace.zip` dosyasını kaydeder.

### GitHub Actions CI (`.github/workflows/playwright.yml`)
- `main` dalına yapılan her `push` ve `pull_request` işleminde otomatik çalışır (ayrıca manuel `workflow_dispatch` tetiklemesini destekler).
- `npm ci` ve `npm run typecheck` adımlarını çalıştırır, işletim sistemi bağımlılıklarıyla birlikte Chromium'u kurar ve **GitHub Repository Secrets** (`SAUCEDEMO_STANDARD_USER`, `SAUCEDEMO_LOCKED_USER`, `SAUCEDEMO_PASSWORD`) üzerinden enjekte edilen kimlik bilgileriyle `npm test` koşumunu gerçekleştirir.
- Test adımı başarısız olsa dahi hem `playwright-html-report` hem de `playwright-failure-evidence` çıktılarını **14 gün** boyunca saklamak için `actions/upload-artifact@v4` üzerinde `if: ${{ !cancelled() }}` koşulunu kullanır.

### Bilinen Kısıtlar ve CI Koşum Sınırlamaları
1. **Harici Açık Test Hedefi:** CI koşumları, izole bir dahili test konteyneri yerine doğrudan üçüncü taraf canlı `https://www.saucedemo.com` sunucusuna çıkar; SauceDemo üzerindeki erişilebilirlik kesintileri, CDN gecikmeleri veya arayüz değişiklikleri depo kontrolü dışındadır.
2. **Geçici Runner Kurulum Süresi:** GitHub Actions üzerinde 8 Playwright testinin kendisi **~7 saniyede** tamamlansa da sıfır `ubuntu-latest` makinelere `npx playwright install --with-deps chromium` ile Linux sistem/grafik paketlerinin kurulması (`apt-get`) **~6–7 dakika** sürmektedir.
3. **Fork Pull Request Secret Kısıtı:** GitHub güvenlik mimarisi gereği dış fork'lardan açılan PR iş akışlarına varsayılan olarak depo `secrets.*` değerleri aktarılmaz.
4. **Tek Tarayıcılı Varsayılan Matris:** Koşum süresini yalın tutmak adına varsayılan CI tetiklemeleri Masaüstü Chromium hedefler; Firefox, WebKit ve mobil görünüm boyutları varsayılan push matrisinin dışında tutulmuştur.

---

## 5. Kapsanan Riskler, Kapsam Dışı Bırakılanlar, Kararsızlık (Flakiness) ve Sonraki Adımlar

### Kapsanan Riskler
- **Kimlik Doğrulama ve Erişim Kontrolü:** Geçerli kullanıcıların ürün kataloğuna ulaşmasını sağlarken yanlış şifre ve kilitli hesapların katalog arayüzü sızdırılmadan engellendiğini doğrular.
- **Katalog Fiyat Sıralama Bütünlüğü:** Ekranda listelenen tüm ürünlerin fiyatlarını sayısal olarak karşılaştırarak istemci taraflı metin/sayı sıralama hatalarını önler.
- **Sepet Durumu ve Fiyat Tutarlılığı:** Katalog fiyatlarının sepet fiyatlarıyla birebir eşleştiğini ve ürün silindiğinde hem sepet satırlarının hem üst bar rozetinin temizlendiğini doğrular.
- **Ödeme Gelir Akışı ve Form Doğrulaması:** Zorunlu müşteri alanlarını, `Subtotal + Tax == Total` aritmetik doğruluğunu ve nihai sipariş onay ekranını denetleyerek ana satın alma hunisini korur.

### Kapsam Dışı Bırakılanlar (Bilinçli Kapsam Sınırları)
- Varsayılan koşumlarda çapraz tarayıcı / mobil cihaz matrisi (`firefox`, `webkit`, mobil ekran boyutları).
- Fonksiyonel olmayan testler (görsel regresyon ekran karşılaştırması, `@axe-core/playwright` ile WCAG erişilebilirlik denetimi, yük/performans profilleme).
- SauceDemo'nun bilerek hatalı tasarlanmış kaos hesapları (`problem_user`, `performance_glitch_user`, `error_user`, `visual_user`).
- İndirim kuponu işlevselliği (vaka çalışmasında açıkça Question 1 kapsamında ayrı bir alıştırma olarak tanımlanmıştır).

### Olası Kararsız (Flaky) Test Kaynakları ve Uygulanan Önlemler
- **Paralel testler arasında ortak durum paylaşımı:** Dosya başına tek senaryo izolasyonu, test başına temiz Playwright `BrowserContext` kullanımı ve boş sepet rozeti ön koşul doğrulamasıyla giderilmiştir.
- **Sabit kodlanmış katalog fiyatı varsayımları:** Fiyatların çalışma zamanında dinamik okunup bağıl sıralama ve matematiksel toplamlarla (`Subtotal + Tax == Total`) doğrulanması sayesinde giderilmiştir.
- **Üçüncü taraf ağ gecikmesi dalgalanmaları:** Durum tabanlı web-first doğrulamalar (`10 sn` expect zaman aşımı, `20 sn` gezinme zaman aşımı) ve CI ortamında trace kaydı tutan `retries: 1` politikasıyla yönetilmiştir.
- **Arayüz metin veya CSS tasarım değişiklikleri:** Etkileşimlerin kırılgan XPath veya CSS sınıf zincirleri yerine kararlı `data-test` niteliklerine bağlanmasıyla önlenmiştir.

### Somut Sonraki Adımlar
1. **Konteyner Tabanlı CI Optimizasyonu (`mcr.microsoft.com/playwright`):** ~6–7 dakikalık `apt-get --with-deps` kurulum adımını ortadan kaldırmak ve toplam CI süresini 1 dakikanın altına indirmek için CI işini Microsoft'un resmi hazır Playwright Docker imajı üzerinde koşturmak.
2. **Çoklu Persona ve Çapraz Tarayıcı Matrisi:** Gece (nightly) CI takvimine Firefox, WebKit, mobil görünümler (`Pixel 7`, `iPhone 14`) ve `error_user` odaklı negatif test paketleri eklemek.
3. **Erişilebilirlik ve Görsel Regresyon Kontrolleri:** Kritik ödeme adımlarına `@axe-core/playwright` erişilebilirlik taraması ve Playwright görsel anlık görüntü kontrolleri entegre etmek.

---

## 6. Yapay Zekâ (AI) Araçlarının Kullanımı, Doğrulama ve Referanslar

### AI Araçları Nasıl Kullanıldı ve Doğrulandı?
- **Kullanım Alanı:** TypeScript proje iskeletinin kurulması, Page Object şablon yapısı ve README dokümantasyon düzeninin hızlandırılması aşamalarında yardımcı eş-programlama (pair-programming) aracı olarak yapay zekâ kodlama asistanından yararlanılmıştır.
- **Doğrulama Süreci:**
  1. **Canlı DOM İncelemesi:** Page Object sınıfları kesinleştirilmeden önce varsayımsal seçicilere güvenmek yerine canlı `https://www.saucedemo.com/` üzerindeki tüm 6 ekranın gerçek `data-test` nitelikleri, sıralama `<option>` değerleri ve fiyat metin formatları headless Chromium ile doğrudan sorgulanarak doğrulanmıştır.
  2. **Statik Tip Doğrulaması:** TypeScript 7 (`strict: true`) altında `npm run typecheck` (`tsc --noEmit`) çalıştırılmış; kullanımdan kaldırılan `moduleResolution: "node"` derleyici seçeneğinin ürettiği `TS5108` hatası yakalanarak düzeltilmiştir.
  3. **Paralel Koşum ve Rapor Hijyeni:** Tüm 8 senaryo dosyası hem lokalde 4 paralel worker ile hem de GitHub Actions CI ortamında (`npm test`) gerçek koşumlarla doğrulanmış; üretilen HTML/JSON raporları taranarak hiçbir kimlik bilgisi sızıntısı olmadığı teyit edilmiştir.

### Referanslar
- [Playwright Test Resmi Dokümantasyonu](https://playwright.dev/docs/intro) (Fixtures, Page Object Models, Web-First Assertions, Trace Viewer, GitHub Actions CI)
- [SauceDemo Örnek Uygulaması](https://www.saucedemo.com/) — Sauce Labs
