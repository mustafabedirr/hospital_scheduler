# Kurumsal Vardiya Planlama Ürünü — Ürün Tasarımı

**Tarih:** 2026-08-09  
**Durum:** Kullanıcı tarafından onaylanan tasarım

## 1. Amaç ve ürün sınırı

Ürün, çok birimli kurumların vardiya planlamasını güvenilir, açıklanabilir ve denetlenebilir biçimde yönetmesine yardımcı olan, kurumlara satılabilir bir SaaS uygulamasıdır. İlk hedef, 50–500 personelli ve birden çok birimi olan kurumlardır.

İlk sürümün farklılaştırıcı özelliği şablondan takvim üretmek değil, personel uygunluğu, iş gücü ihtiyacı ve çalışma kurallarını dikkate alan otomatik vardiya üretimidir. Birim yöneticisi planı üretir, nedenlerini ve açıklarını görür, düzenler ve yayınlar. Personel yalnızca kendisiyle ilgili uygunluk bilgilerini verir ve yayınlanan planı görür.

Kapsam dışı: ilk sürümde bordro, tam HR/ERP senkronizasyonu, mobil uygulama, personel arası otomatik vardiya pazarı ve gelişmiş optimizasyon çözücüsü yoktur. Bu alanlar, çekirdek tasarım bunları destekleyecek şekilde sonraki aşamalara ayrılmıştır.

## 2. Kullanıcılar ve yetki modeli

Her iş kaydı bir `organization_id` taşır; birime bağlı kayıtlar ayrıca `unit_id` taşır. Bir kullanıcı, farklı birimlerde farklı rollere sahip olabilir.

| Rol | Temel yetki |
| --- | --- |
| Platform yöneticisi | Kurum sağlama, destek ve sistem sağlığı; varsayılan olarak kurum plan verisine erişmez. |
| Kurum yöneticisi | Birim oluşturma, birim yöneticisi atama, kurum kuralları ve yayınlanan planları izleme. |
| Birim yöneticisi | Personel içe aktarma, kuralları tanımlama, plan üretme, inceleme, düzenleme ve yayınlama. |
| Personel | Uygunluk/izin bildirimi, kendi yayınlanmış planını görme ve ileride vardiya değişimi talebi başlatma. |

Personel kaydı; kurum içi kimlik, `external_id`, kaynak sistem, içe aktarma partisi ve eşleme durumunu içerir. Böylece CSV başlangıcı ile gelecekteki HR entegrasyonu aynı workforce arayüzünü kullanır.

## 3. Planın yaşam döngüsü

Plan sürümü şu durumlardan geçer: `draft → generated → reviewed → published → archived`.

Her üretim, kullanılan kural kümesini, engine sürümünü, rastgelelik tohumunu, ihlalleri, kapsama sonuçlarını ve adalet metriklerini saklar. Bir plan yeniden üretilirse mevcut yayın planını ezmek yerine yeni bir sürüm oluşturulur.

```mermaid
flowchart LR
    A["Personel içe aktarma"] --> B["Kurallar ve uygunluk"]
    B --> C["Arka planda plan üretimi"]
    C --> D["Önizleme, ihlal ve açıklamalar"]
    D --> E["Yönetici inceleme/düzenleme"]
    E --> F["Yayınlama"]
    F --> G["Personelin planı görmesi"]
    G --> H["Yeni sürüm olarak yeniden üretim"]
```

## 4. Mimari

Yaklaşım, cloud-first ve self-hosting’e hazır, modüler monolittir. Mikroservis karmaşıklığı MVP’ye taşınmaz; sınırlar Django uygulamaları ve açık domain arayüzleriyle korunur.

```text
Next.js web uygulaması → Django/DRF API → PostgreSQL
                                      ↘ Redis iş kuyruğu → Scheduling worker
                                      ↘ S3-uyumlu dosya depolama
```

Backend modülleri: `organizations`, `identity`, `workforce`, `scheduling`, `availability`, `imports`, `notifications`, `audit` ve `integrations`.

Kurum izolasyonu uygulama katmanında yetkilendirme, PostgreSQL’de satır düzeyi koruma (RLS) ve bütün servis sorgularında kurum kapsamı ile sağlanır. Kritik işlemler denetim günlüğüne yazılır.

### Scheduling domain sınırı

Mevcut otomatik vardiya algoritması, MVP’de `scheduling engine v1` olarak korunur ve kuyrukta çalışır. Mevcut yetenekleri; haftalık ihtiyaçları, uygunluk/izinleri, haftalık çalışma saati sınırlarını, gece vardiyası kurallarını ve adalet skorlarını kullanarak çoklu aday plan üretmektir.

Engine, plan üretim isteği ve sonuçları için kararlı bir domain arayüzünün arkasında kalır. Sonraki aşamada OR-Tools veya eşdeğeri bir çözücü bu arayüzü koruyarak eklenebilir. API veya kullanıcı akışı çözücüye doğrudan bağımlı olmaz.

## 5. Teknoloji seti

| Katman | Seçim |
| --- | --- |
| Web | Next.js, React, TypeScript, Tailwind CSS, shadcn/ui |
| Form/veri istemcisi | React Hook Form, Zod, TanStack Query |
| API | Python, Django, Django REST Framework |
| Veri | PostgreSQL ve kurum izolasyonu için RLS |
| Arka plan işleri | Redis ve Celery |
| Dosya depolama | S3-uyumlu object storage |
| Test | Pytest, Vitest + React Testing Library, Playwright |
| Gözlemlenebilirlik | Yapısal loglar, Sentry, OpenTelemetry |
| Dağıtım | Docker Compose ile self-hosting; bulutta yönetilen PostgreSQL, Redis ve object storage |
| CI/CD | GitHub Actions: migration, test, build ve güvenlik kontrolleri |

Sürümler, uygulama başlangıcında güncel desteklenen kararlı sürümlerden seçilecek; teknoloji seçimi belirli bir kütüphane sürümüne kilitlenmez.

## 6. MVP dilimleri

### Dilim 0 — Platform temeli

- Kurum, birim, kullanıcı ve rol modeli.
- Oturum, yetkilendirme, kurum izolasyonu ve audit log.
- Docker tabanlı yerel geliştirme ve ilk bulut dağıtım temeli.

### Dilim 1 — Birim kurulumu ve onboarding

- Birim yöneticisi kurulumu.
- CSV ile personel yükleme, kolon eşleme ve hata raporu.
- Vardiya türleri, personel nitelikleri ve haftalık ihtiyaç tanımı.
- HR kaynaklarına hazır personel kimliği ve import geçmişi.

### Dilim 2 — Otomatik plan üretimi

- Planlama dönemi, uygunluk ve izin girdileri.
- Engine v1 ile asenkron önizleme üretimi.
- Kapsama açığı, ihlal, adalet metriği ve neden açıklamaları.
- Birden fazla öneri arasında seçim; sonuç varsayılan olarak taslaktır.

### Dilim 3 — İnceleme ve yayınlama

- Taslak üzerinde güvenli manuel düzenleme.
- Sürüm ve değişiklik geçmişi.
- İnceleme/yayınlama akışı ve personele yayınlanan plan görünümü.

### Dilim 4 — Operasyonel MVP kapısı

- Personelin uygunluk/izin bildirimi.
- Değişen koşullarda yeni plan sürümü üretimi.
- CSV dışa aktarma, temel birim özeti ve denetim kaydı.
- Yedekleme, hata izleme ve kurum bazlı erişim kontrolleri.

MVP tamamlandığında birim yöneticisi; personeli içe aktarabilmeli, ihtiyaçları tanımlayabilmeli, açıklanabilir otomatik plan üretebilmeli, planı düzenleyip yayınlayabilmeli ve personel yayınlanmış planını görebilmelidir.

## 7. MVP sonrası yön

Öncelik sırasıyla gelişmiş çözücü/optimizasyon, HR/ERP bağlayıcıları, vardiya değişim iş akışı, bordro entegrasyonu, ileri analiz, mobil uygulama, çoklu dil ve desteklenmiş on-premise kurulum ele alınır.

## 8. Kalite ve kabul ölçütleri

- Bir kurum, diğer kurumun verisini API veya arayüz üzerinden göremez.
- Plan üretimi kullanıcı isteğini bloklamaz; durum ve sonuç izlenebilir.
- Her yayınlanmış planın sürümü, üretim girdileri ve yönetici değişiklikleri denetlenebilir.
- Eksik kapsama veya kural ihlali sessizce gizlenmez; yöneticiye açıklanır.
- Her MVP dilimi birim, entegrasyon ve kritik kullanıcı akışı testleri ile doğrulanır.
