# Örnek Gerçek Test Koşum Raporu

Bu dizin, tüm test paketinin canlı `https://www.saucedemo.com` hedef uygulamasına karşı çalıştırılmasıyla elde edilmiş gerçek bir test koşum raporunu içerir.

## Koşum Özeti

| Özellik | Değer |
| :--- | :--- |
| **Hedef URL** | `https://www.saucedemo.com` |
| **Tarayıcı Projesi** | Desktop Chrome (Playwright Chromium) |
| **Koşum Modu** | Headless, `fullyParallel: true` (4 paralel worker) |
| **Toplam Test Sayısı** | 8 (`TC-01` – `TC-08`) |
| **Geçen / Kalan / Kararsız (Flaky)** | **8 Geçti (Passed)** / 0 Kaldı / 0 Flaky |
| **Toplam Koşum Süresi** | ~4,3 saniye |

## Dizindeki Rapor Çıktıları

- `index.html` — Her bir test senaryosunu, worker dağılımını, adım adım seçici (locator) aksiyon sürelerini ve yapılandırma meta verilerini gösteren bağımsız etkileşimli Playwright HTML raporu.
- `results.json` — Spec bazlı koşum sürelerini ve doğrulama sonuçlarını içeren makinece okunabilir Playwright JSON çıktısı.

## Örnek Raporu Yerelde Görüntüleme

Depo kök dizininden aşağıdaki komutu çalıştırın:

```bash
npm run report:sample
```

Veya `reports/sample-run/index.html` dosyasını doğrudan tarayıcıda açın.

## Hata Kanıtları Hakkında Not

Bu örnek koşumda 8 testin tamamı deterministik olarak geçtiği (`0` hata) için başarısızlık ekran görüntüsü veya hata trace dosyası oluşmamıştır. Lokal ortamda veya CI üzerinde herhangi bir test başarısız olduğunda Playwright aşağıdaki yapılandırmayla kanıt üretir:

- `screenshot: 'only-on-failure'` — Hata anındaki arayüz durumunun tam PNG ekran görüntüsünü `test-results/<test-adi>/test-failed-1.png` altına kaydeder.
- `trace: 'retain-on-failure'` — Tam DOM anlık görüntüsünü, ağ trafiğini ve konsol zaman çizelgesini `test-results/<test-adi>/trace.zip` arşivine kaydeder (`npx playwright show-trace <trace-dosya-yolu>` komutuyla incelenebilir).
