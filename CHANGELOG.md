# Değişiklik günlüğü

Biçim: [Keep a Changelog](https://keepachangelog.com/tr/1.1.0/). Sürüm numarası `package.json` ile birlikte artar.
Başlıklar: Eklendi · Değişti · Düzeltildi · Güvenlik · Kaldırıldı.

## [3.10.16] — 2026-12-27 (dal `tasarim/odeme-sade`)
### Değişti
- Ödeme yöntemleri (Nakit · Kart · Yemek kartı · Ürün seç) büyük yuvarlak kutular yerine alt çizgili sekme; etkin sekme vurgu renginde.
- "Ürün seç" sekmesinde üstteki büyük tutar seçilenlerin toplamını gösterir ("Seçilen 1 ürün · masa ₺455" + ₺115); seçim yoksa "Ürün seçilmedi" ve ₺0. Diğer sekmelerde masa toplamı.

## [3.10.15] — 2026-12-27 (dal `tasarim/odeme-sade`)
### Eklendi
- 3.10.14'teki yemek kartı marka dağılımı (Analiz) bu deneme dalına da alındı.

## [3.10.13] — 2026-12-27 (dal `tasarim/odeme-sade`, deneme; yedek: `yedek/3.10.12`)
### Değişti
- Ödeme penceresi sadeleşti: tek sırada dört ana yol (Nakit · Kart · Yemek kartı · Ürün seç); ayrı "Ürün seçerek öde" düğmesi, "Böl" ve "Diğer" kalktı. Seyrek işler (Eşit böl · Kişiye göre · Tutar gir · Cariye yaz · İkram) altta tek satır bağlantı; yazdırma tercihi küçük onay kutusu.
- Pencerelerde kaydırma çubuğu gizli; ürün listesi ekran yüksekliğine göre sığar, yalnızca kendi alanında kayar.

## [3.10.12] — 2026-12-27 (dal `release/canli-3.10.2`)
### Eklendi
- Açık / koyu tema: Yönetim → Görünüm (Koyu · Açık · Sistem) ya da sağ üst menü → "Görünüm". Cihaza özel; ilk çizimden önce uygulanır. Yalnızca renk token'ları değişir (`src/design/theme.js`, `ui-extra.css` açık tema bloğu).
- Yönetim → yeni "Ödeme" bölümü: yemek kartı listesi (ekle/kaldır) artık burada; Kimlik altında gözden kaçıyordu.
### Değişti
- Ürün seçme (ödeme ekranında ve adisyondaki "Seç" modunda) adetleri birleştirmiyor: 3 çay = 3 ayrı satır, biri seçilip tek adet ödenebilir. Adet artır/azalt kalktı.
- Yönetim'de "Hareket" bölümü "Görünüm" oldu (tema + kutlamalar).

## [3.10.11] — 2026-12-10 (dal `release/canli-3.10.2`)
### Eklendi
- Yemek kartı seçimi: ödemede yemek kartı seçilince hangi kartla alındığı seçilir (Multinet, Pluxee (Sodexo), Edenred (Ticket), Setcard, Metropol, Paye varsayılan). Tüm ödeme yollarında: Diğer → yemek kartıyla kapat, ürün seçerek öde, kişi ödemesi, eşit bölme, kişiye göre, tutar girerek kısmi ödeme.
- Yönetim → Kimlik → "Yemek kartları": listeye özel kart ekle/kaldır (işletme ayarında, cihazlar arası senkron; arka uç değişikliği gerekmedi).
- Satışa marka yazılır (`sale.mealCard`); raporlarda yöntem yine "Yemek Kartı". Analiz → Adisyonlar'da "Yemek Kartı · Multinet", Z raporu ödeme türünde markaya göre ayrı satır.

## [3.10.10] — 2026-12-10 (dal `release/canli-3.10.2`)
### Eklendi
- Adisyonda (masa ekranının sağındaki panel) "Seç": açıkken satıra dokunmak ürünü seçer (kişiye yazılı olsa bile), başlıkta "Ürün seçilmedi" / "n ürün seçildi · ₺X", altta "Ödeme" yerine "Seçilenleri ödeme al". Ödeme penceresi seçimle açılır; yalnızca seçilenler masa hesabından düşer, tamamı seçilirse masa kapanır.

## [3.10.9] — 2026-12-10 (dal `release/canli-3.10.2`)
### Düzeltildi
- Bildirimler tema rengini kullanmıyordu: genel bildirim (toast) gri, stok uyarısı ve Stok rozeti sabit turuncuydu → hepsi seçilen vurgu rengiyle (uyarıda bayrak ikonu).

## [3.10.8] — 2026-12-10 (dal `release/canli-3.10.2`)
### Düzeltildi (kullanıcı isteğine göre)
- Ürün seçerek ödeme "Böl"ün altına gömülüydü → ödeme ekranında ayrı hızlı düğme "Ürün seçerek öde": ürünler fiyatlarıyla seçilir, "Seçilenleri al" yalnızca seçilenleri masa hesabından düşer; tamamı seçilirse masa kapanır.
- Kişi ödemesi ortak ürünlerden pay alıyordu (kendi ürünü olmayan kişi masanın yarısını ödüyordu) → kişi şeridindeki "Öde" yalnızca o kişinin aldığı ürünleri gösterir ve öder; ürünler ödendi işaretlenir.

## [3.10.7] — 2026-12-10 (dal `release/canli-3.10.2`)
Canlı sunucuyla birebir taban: 10 Aralık kopyası = 3.10.2 (`9a1c42a`). 3.10.3 (`.env` putenv düzeltmesi; canlıda `.env` zaten okunuyor, gerekçe geçersiz) ve sunucu teşhisi BU SÜRÜMDE YOK.
### Eklendi
- Ürün seçerek öde (Böl → "Ürün seç"): satırlar kişiye yazılı olsa bile seçilir, adet ayarlanır; hızlı seçim Tümü/kişi/Ortak/Temizle; yalnızca seçilenler hesaptan düşer; kalanın tamamı seçilirse masa kapanır.
- Kişi şeridinden ödeme: kişi seçilince "Öde · ₺X", tek düğmeyle o kişinin hesabı; kalanı kapatırsa masa kapanır.
- Satırda "n adedi ödendi"; ödenmiş adet azaltılamaz. Veri: `paidQty`, `itemPaidAmount` (senkron delta).
### Değişti
- PWA ikonları canlıdaki tasarımla.

## [3.10.2] — 2026-12-04
### Eklendi
- **Kişi fişi:** kişiye göre bölmede "Ödeme sonrası adisyon yazdır" açıksa her kişinin fişinde yalnızca kendi ürünleri ve (varsa) ortak ürünlerden payı yazar; masayı kapatan son ödemede de öyle.
- **Kuver kişi şeridinden:** kişi eklemek kuveri kişi sayısına çıkarır (elle girilen büyükse dokunmaz, kişi silmek düşürmez).
- **Yönetici PIN'i kurtarma (FTP):** `data/YONETICI_PIN.txt` içine `1234` (ya da satır satır `İŞLETME-KODU:1234`) yazıp yükleyin; ilk istekte uygulanır, dosya silinir, `audit.log`'a yazılır. SSH'siz barındırmada unutulan PIN için.

## [3.10.1] — 2026-12-04
Saha geri bildirimi. Plan: `docs/plans/3.10.1.md`.
### Eklendi
- **Kişiye göre hesap:** adisyonda kişi şeridi (Ortak · kişiler · + Kişi). Seçili kişiye yazılan ürünler onun hesabına gider; satırlar kişiye göre gruplu, satırda "Kime" ile (çok adetlide birer birer) taşınır. Ödeme → Böl → "Kişiye göre": herkes kendi ürünlerini öder, ortak ürünler isteğe göre eşit paylaşılır ya da ayrı alınır, indirim orantılı dağılır, kuruş farkı son ödeyene eklenir. Kalanı kapatan ödeme masayı kapatır. "Eşit" bölme aynen duruyor.
- **Verileri temizle:** Yönetim → Güvenlik ve yedek. Kapsam seçimli (açık adisyonlar, satış geçmişi, yalnızca ürün çeşitleri, menü, malzeme/reçete, cari); "TEMİZLE" yazıp basılı tutarak onay; önce tam yedek otomatik iner. Masa düzeni, personel, ayarlar korunur. "Demo verilerine sıfırla" ayrı düğme olarak duruyor.
- **Kontrol paneli POS sunucusunda gizli yolda (isteğe bağlı):** `.env` → `PROPOS_CONTROL_PATH` (≥ 24 karakter) ve isteğe bağlı `PROPOS_CONTROL_IPS`. Tanımsızken kapalı. Panel API'si aynı önekten çalışır.
### Düzeltildi
- **Paylaşımlı barındırmada (InfinityFree) PWA:** manifest çerezle istenir (`crossorigin="use-credentials"`), aksi halde barındırmanın bot koruma sayfası manifest yerine dönüyordu. Service worker yalnızca `X-ProPos-App: 1` başlıklı yanıtı önbelleğe alır; koruma sayfası uygulama kabuğunun yerine yazılamaz.
- `.htaccess`: nokta dosyası kuralı genel yönlendirmeden sonra kaldığı için etkisizdi; öne alındı (`.production` da kapalı). HTTPS yönlendirmesi yorum satırı olarak hazır.
- Masa birleştirmede farklı kişilerin aynı ürünü tek satıra karışmıyor; kişiler de taşınıyor.
### Güvenlik
- `.production/` (üretimden alınan kopya: `.env`, veri, kurucu anahtarı) `.gitignore`'da.

## [3.10.0] — 2026-11-28
Satış masası tamamlandı. Plan: `docs/plans/3.10.0.md` · adım ve düşünce kaydı: `docs/logs/3.10.0-is-gunlugu.md`.
### Eklendi
- **Satışta ürün içeriği:** çeşit grupları + reçete içeriği (dokununca çıkar) + hazır/serbest not + adet. Ürün kartındaki ikon artık düğme; adisyon satırında "İçerik" (satırın bir kısmı da değiştirilebilir). Çıkarılan malzeme stoktan düşmez; adisyon, fiş ve caride "… yok" yazar. Ürün ayarı "Satışta içeriği sor".
- **Malzeme paneli:** Stok sayfasından malzeme ekle/düzenle/sil (birim, stok, kritik sınır, birim maliyet, alıştan maliyet hesabı). Silme reçetelerden de çıkarır (geri al).
- **Reçete düzenleyici:** miktar yerinde düzenlenir, çift satır olmaz, "satışta çıkarılabilir", maliyet ve brüt kâr, ürün penceresinden yeni malzeme.
- **Gönder (n)** ve **fiş yazdırma:** yalnızca yeni adetler istasyona gider; kategori → Bar/Mutfak; 58/80 mm adisyon ve mutfak fişi; iptal ve tekrar fişi. Yönetim → Yazdırma.
- **İptal kaydı:** gönderilmiş üründe neden seçimi; Analiz → İptaller; Z raporunda iptal toplamı; üst çubukta hatasız sipariş serisi.
- **Patron görünümü** (`/patron`): KPI, 15 dk yoğunluk ve tahmin, önden haber, menü mühendisliği, en çok kazandıranlar, günün hikâyesi, hedef serisi, ekip, basılı tutarak gün kapanışı.
- **Kampanya / happy hour:** Yönetim → Kampanyalar; Analiz → İndirimler.
- Prototip ayrıntıları: masa kapanış onayı, geri al metninde para üstü, kutlama önizlemesi, liderlik tablosu anahtarı, arama ikonu.
### Değişti
- Eski pencereler prototip diline taşındı: tutarlı kısmi ödeme ve cariye yaz ödeme penceresinde adım; masa taşı/birleştir (geri al), stok, tahsilat, fiş inceleme, sıfırlama (yazarak + basılı tut), senkron, geri bildirim, yönetici PIN'i; çeşit düzenleyici.
- Adisyon altı: İşlemler (ikon) · Gönder (n) · Ödeme.
- `skin.css` yalnızca kontrol paneli paketinde; Tailwind renkleri `ui.css` tokenlarına bağlı.
- Geniş ekranda rapor sayfaları ortalı ve sınırlı.
### Düzeltildi
- Kısmi ödeme / cari aktarım / tahsilat satırları ürün raporunda Latte ve Çay adedini şişiriyordu.
- Kısmi ödemeden sonra cariye yazınca Z raporunda brüt iki kez sayılıyordu.
- Notlu eklenen ürün notsuz satıra karışıp notunu kaybedebiliyordu.
- "Yoğun saat" çipi ileri saatli kayıtlar yüzünden sürekli yanıyordu; demo satışları artık geleceğe yazılmıyor.
- Adisyon kaydı silme artık iz bırakıyor ve geri alınabiliyor.
### Güvenlik
- POS API'sinden bayi/kurucu uçları kaldırıldı (404). `apply-update` (diske HTML yazan uç) ve `prepare-github` tamamen silindi. Paket üretici müşteri kurulumuna girmiyor.
- İstemcideki lisans etkinleştirme katmanı kaldırıldı; lisans yalnızca sunucuda zorlanıyor.
### Kaldırıldı
- Uygulama içi bayi stüdyosu, kurucu girişi (Ctrl+Shift+K ve PIN alanı), GitHub güncelleme denetimi, `PosModals`, `OptionPicker`, eski ikon dosyası.

## [3.9.1] — 2026-11-28
### Eklendi
- `php backend/users.php` (yalnızca komut satırı): `list`, `add <kullanici> <parola> [--tenant] [--role] [--name] [--allow-short]`, `passwd`, `disable`, `enable`, `delete`. `--allow-short` 4-7 karakterlik parolaya kurucunun bilinçli tercihiyle izin verir; panel/API en az 8 ister; 4'ün altı hiçbir yoldan geçmez.
- Yerel veride iki kullanıcı: `pickys`, `emir` (DEFAULT işletme, sahip rolü).
- `docs/plans/3.10.0.md`: sonraki sürümün ayrıntılı planı (3.9.0'ın halefi): eski pencerelerin `Sheet`'e taşınması, yazdırma P1-a, iptal kaydı + rapor, kampanya/happy hour motoru, yerel QR, Tailwind'in tokenlara bağlanması; 3.11-4.0 yol haritası.
- CLAUDE.md "Çalışma yöntemi" (bağlayıcı): okuma sırası, plan dosyası, doğrulama (responsive dahil), kayıt, bitiş, soru/tehlike ölçütü, token kuralları.
- Testler: parola alt sınırı (8 / `--allow-short` 4 / 4 altı ret), `users.php` yalnızca CLI.
### Değişti
- `TenantService::saveUser($input, $minPassword = 8)`.
- TODO, NOTES, IDEAS (İ-25…İ-40), README güncellendi.

## [3.9.0] — 2026-11-28
Temeli oturt: kullanıcı tabanlı giriş, Vercel + Linux dağıtımı, tarayıcı taramasında bulunan kırık/eksik özellikler, responsive geçişi. İş kaydı: `docs/plans/3.9.0.md`.
### Eklendi
- Kullanıcı adı + parola ile giriş (`POST /api/auth/login`). Kullanıcıları kurucu kontrol panelinden ekler/kapatır/parolasını değiştirir/siler (`/api/users/save|delete`); kayıt defterinde işletmenin altında `users[]`, parola `password_hash`. Kullanıcı adı tüm işletmelerde tekil. Oturum 30 gün; parola değişince ya da kullanıcı kapatılınca o kullanıcının tüm oturumları (yönetici kilidi dahil) anında düşer. Yanlış parola ile olmayan kullanıcı aynı yanıtı alır (kullanıcı adı sızmaz).
- Yeni giriş ekranı (prototip dili) ve sistem menüsünde kullanıcı adı + "Çıkış yap".
- Dağıtım: `PROPOS_API_URL` derleme değişkeni (ön yüz başka kökende), `vercel.json`, `docs/DEPLOY.md` (Apache/nginx, CORS, kontrol paneli erişimi, kontrol listesi).
- Adisyon satırına serbest not ("+ Not yaz"; özel notlar çip olarak görünür, dokununca kalkar).
- Masalar araç çubuğunda "açık masalardaki tutar" ve "bugün kasa" özetleri.
- Dar ekranda (≤ 700 px) tüm `.dt` tabloları kart listesine döner; hücreler sütun başlığını etiket olarak taşır (`useTableLabels`).
- Testler: kullanıcı girişi 9 PHP testi (yanlış/olmayan kullanıcı, çapraz işletme, hash sızıntısı, tekillik, zayıf parola, parola değişimi/kapatma/silme ile oturum düşmesi, lisans, uç yetkisi, toplu kayıtla hash enjeksiyonu), giriş ekranı/kapısı ve panel kullanıcıları React testleri.
### Değişti
- Cihaz eşleştirme (işletme kodu + bağlantı anahtarı) arayüzden kalktı; panelde anahtar gösterimi/yenileme yerine Kullanıcılar. Arka uçta eski anahtar girişi yalnızca geçiş için duruyor (4.0'da kalkar).
- Mobil alt gezinme ≤ 600 px'te 4 sekme + "Diğer" menüsü (8 öğe 390 px'e sığmıyordu).
- Mobil adisyon: üstte geri + arama, altında kayan kategori şeridi; adisyon ızgarası artık yatay taşmıyor.
- Senkron penceresindeki QR/adres: yerelde LAN adresi, yayında mevcut köken; işletme kodu adreste yok.
- Açık kalma süresi her yerde aynı biçimde (45 dk · 2 sa 5 dk · 3 gün); adisyon başlığı "13965 dk" yazmıyor.
- Karar: Tailwind kalır; tek tasarım kaynağı `ui.css` tokenları (P12-7 güncellendi, gerekçe NOTES).
### Düzeltildi
- Adisyon satır araçları dar panelde taşıyordu (yatay kaydırma, "Az buzlu" kırılıyor, sil düğmesi görünmüyordu).
- Bölüm segmentleri dar ekranda sayfayı yatay kaydırıyordu.
### Kaldırıldı
- `PairingScreen` (yerine `LoginScreen`).

## [3.8.0] — 2026-11-25
Yönetim (Ayarlar) prototip diline taşındı; böylece ana sekmelerin hepsi yeni tasarım sisteminde. Eski sekme sarmalayıcısı (`Legacy`) kalktı.
### Eklendi
- `src/ui/SettingsView.jsx` + `src/ui/settings/{Identity,Venue,People,Security}.jsx`: yedi bölüm segmentle (Kimlik · Masalar · Menü · Çalışanlar · Esnaf · Güvenlik ve yedek · Hareket). Ekleme/düzenleme formları sayfa içinde değil pencerede (`?s=masa|urun|calisan|cari`), geri tuşu kapatır; her "yeni" düğmesi önceki düzenleme durumunu sıfırlar.
- Ortak parçalar `page.jsx`: `SwitchRow` (prototipin ayar satırı + anahtar), `Chips`, `ItemRow`, `Field`. `ui-extra.css`: `.item-row`, `.swatch(es)`, `.col-stack`, mobilde KPI kartları 2'li (kahraman tam genişlik).
- Testler: Yönetim için +4 (`views.test.jsx`).
### Değişti
- Tema: yeni tasarımda tek vurgu rengi var. "Kendi renk paletin" (ikincil/arka plan/panel) kaldırıldı; hazır renkler + özel renk seçici vurgu rengini değiştirir. Eski ayar alanları (`customSecondary/Bg/Panel`) veride korunur, yalnızca kullanılmaz.
- "Pratik Tek-Tık Favoriler" → "Favoriler kategorisinde göster" (3.6.0'daki Favoriler kategorisiyle aynı şey).
### Kaldırıldı
- Eski Tailwind `SettingsView`; `Shell` içindeki `Legacy` sarmalayıcı ve dönem çubuğu kopyası.
### Bilinen eksikler
- Hâlâ eski görünümde: giriş/eşleştirme/lisans ekranları, stok/tahsilat/fiş/sıfırlama/bayi pencereleri, `OptionPicker` (yalnızca testlerde), ürün penceresindeki `ProductOptionsEditor`. Bunlar bitmeden `skin.css`/Tailwind kaldırılamaz (P12-7).
- Dar ekranda tablolar yatay kayar; kart listesine çevrilecek.

## [3.7.1] — 2026-11-25
### Eklendi
- Analiz (`src/ui/AnalyticsView.jsx`) prototip diliyle: Özet (KPI, ciro/gider çubuk grafiği prototipin `.heat` bileşeniyle, ödeme dağılımı, en çok satan 8 ürün) / Ürünler / Adisyonlar / Giderler bölümleri; filtreler üstte tek satır, tablolar `.dt`. Fişi incele ve kaydı sil mevcut akışlara bağlı.
- Testler: Analiz için +3 (`tests/react/views.test.jsx`).
### Kaldırıldı
- Eski Tailwind `AnalyticsView` ve SVG eğri grafiği (yerine çubuk grafik; tooltip `title` ile).
### Bilinen eksikler
- Yönetim (Ayarlar) ve giriş/eşleştirme/lisans ekranları hâlâ eski görünümde.

## [3.7.0] — 2026-11-25
P12-6 ilk dilim: Stok, Personel, Finans (+ Z raporu), Esnaf prototip diline taşındı. Analiz ve Yönetim hâlâ eski görünümde.
### Eklendi
- Ortak sayfa kalıbı `src/ui/page.jsx`: prototipin patron sayfasındaki `.boss` 12 sütun ızgarası + `.card` + `.kpi` + `.seg` + `.tag` + `.bar`. Prototipte olmayan ekranlar yalnızca bu parçalardan kurulur (yeni görsel dil yok); `PeriodBar` rapor sayfalarının dönem seçicisi.
- Stok (`StockView`): Malzemeler / Reçeteler / Atık ve sayım bölümleri (segment); kritik malzeme başa alınır ve uyarı kartı çıkar; reçete tablosu maliyet ve brüt kârı gösterir.
- Personel (`StaffView`): 4 kanal KPI'sı (nakit, kart, yemek kartı, cariye yazılan), çalışan tablosu, yığılmış kanal çubukları. İkram/iptal ve Excel üstte.
- Finans (`FinanceView`): net kâr kahraman KPI'sı (negatifse tehlike rengi), gider tablosu, "Yeni gider/Düzenle" penceresi (`?s=gider`, geri tuşu kapatır), gün sonu (Z) raporu aynı sayfada.
- Esnaf (`EsnafView`): cari listesi tek sütun, satıra dokununca ekstre penceresi (`?s=ekstre`), yeni cari penceresi (`?s=yeni`); tahsilat ve hızlı sipariş mevcut akışlara bağlı.
- Testler: `tests/react/views.test.jsx` (+9): bu dört ekranın bağlam kancaları ve görünür davranışı.
### Değişti
- Z raporu kartı (`ZReportCard`) yeni `Card`/`sum-row` işaretlemesiyle yeniden çizildi; hesaplar ve yazdırma şablonu aynı.
### Kaldırıldı
- Eski Tailwind `InventoryView`, `StaffView`, `FinanceView`, `EsnafView`.
### Bilinen eksikler
- Analiz ve Yönetim (Ayarlar) ve giriş/eşleştirme/lisans ekranları eski görünümde; patron görünümü (P12-5) ve Analiz aynı ekran olacak.

## [3.6.0] — 2026-11-25
Arayüz yeniden yazımı (P12) başladı: "giydirme" terk edildi, ekranlar `design-prototype/` düzeniyle yeniden yazılıyor. Yönlendirme (P13) tamam.
### Eklendi
- Tasarım sistemi birebir: `src/design/ui.css` = prototipin `tokens.css` + `ui.css` (tek fark `.table`→`.pp-table`, `.ring`→`.pp-ring`); uygulamaya özgü eklemeler `ui-extra.css`. Derleme `ui.css + ui-extra.css + skin.css` (skin yalnızca henüz taşınmamış eski ekranlar için).
- Yeni kabuk (`src/ui/Shell.jsx`): sol ray (ikon + etiket, kilit/rozet), üst çubuk (işletme, günlük hedef çubuğu, yoğun saat, senkron durumu, saat, sistem menüsü), dar ekranda alt gezinme.
- Yeni ekranlar: Masalar (`TablesView`, bölüm segmentleri, zaman halkası, 60 dk+ uyarısı), Adisyon (`OrderView`: kategori rayı / ürün ızgarası / adisyon), Çeşit seçimi, Ödeme (Nakit · Kart · Böl · Diğer; para üstü, eşit bölme), Masa işlemleri (garson, kişi sayısı, indirim, masa taşı). Hareketler prototipin `PPMotion`'ından: ürün adisyona uçar, sayaç sıçrar, rozet belirir, pencere giriş/çıkışı, 5 sn geri al.
- `react-router-dom` 6.28: gerçek rotalar `/masalar`, `/masalar/:id`, `/stok`, `/esnaf`, `/analiz`, `/personel`, `/finans`, `/yonetim`. Sekme ve açık masa URL'den türetilir; geri tuşu pencereyi (`?s=odeme|cesit|islem`) kapatır, masadan masalara döner; ödeme sonrası geçmiş temizlenir (geri tuşu kapanmış masaya dönmez); yenileme/derin bağlantı açık adisyonu korur; korumalı sayfaya doğrudan adresle girilirse masalara dönüp PIN ister.
- Testler: yönlendirme sözleşmesi, ödeme/kupür/toplam yardımcıları (+5).
### Değişti
- Kategori "Favoriler" artık ilk kategori (eski "Hızlı tek tık ekle" şeridi yerine; ürünler sabit konumda kalır).
- Ödeme yöntemleri 5 düğme yerine 4 kutu: Yemek kartı, esnaf cariye yazma, tutarlı kısmi ödeme ve ikram/iptal "Diğer" altında (kademeli gösterim). `handlePartialPayment(method, amount)` tutar parametresi alır.
- Dönem filtresi (Bugün/Dün/7 Gün…) yalnızca rapor sayfalarında, `.seg` olarak sayfa içinde.
### Kaldırıldı
- Eski `Header`, `Sidebar`, `PosView` bileşenleri (yeni kabuk ve ekranlar yerine).
### Bilinen eksikler (P12 devam)
- Esnaf, Stok, Analiz, Personel, Finans, Yönetim ve giriş/eşleştirme/lisans ekranları hâlâ eski (Tailwind) görünümde; yeni kabuğun içinde çalışır ama prototip diline taşınmadı (P12-6).
- Patron görünümü (P12-5), kutlama sayfası, "Gönder" (mutfak/bar) düğmesi (P1), hatasız sipariş serisi göstergesi yok.
- Çevrimdışı PIN ve lisans kirası (P14) yapılmadı.

## [3.5.1] — 2026-11-25
### Düzeltildi
- CORS: `PROPOS_CORS_ORIGIN` ile ayrı alan adından erişimde ön kontrol (OPTIONS) `Cache-Control`/`Pragma` başlıklarına izin vermiyordu; `fetch({cache:"no-store"})` bu başlıkları eklediği için tarayıcı istekleri engelliyordu. Başlık izin listesi genişletildi, `Retry-After` açığa çıkarıldı, `Access-Control-Max-Age` eklendi.
- `/api/keepalive` ön kontrolü de `Content-Type`/`Cache-Control`/`Pragma` başlıklarına izin verir.
### Değişti
- `PROPOS_CORS_ORIGIN` tek köken, virgülle ayrılmış liste ya da `*` kabul eder; liste verilirse yalnızca istek kökeni listedeyse yansıtılır (`Vary: Origin`).
### Dokümantasyon
- `docs/IDEAS.md` (fikir havuzu, 24 madde), `docs/API.md` (uç sözleşmesi), README ve CLAUDE.md kodla hizalandı (Supabase, çevrimdışı, PWA, ortam değişkenleri).
### Testler
- CORS ön kontrol testi: liste, başlık izni, yabancı köken, keepalive. Toplam 358.

## [3.5.0] — 2026-11-25
### Eklendi
- Çevrimdışı çalışma: internet kopunca satış sürer; değişiklikler IndexedDB'de kalıcıdır, bağlantı gelince otomatik gönderilir. Üst çubukta "Çevrimdışı · bekleyen var". Tarayıcıda doğrulandı: sunucu kapatıldı → satış → sayfa yeniden açıldı (veri yerinde) → sunucu açıldı → sunucuya ulaştı.
- Üç yönlü birleştirme (`services/merge.js`): çevrimdışı cihaz başkasının değişikliğini ezmez. Satış/gider/stok kaydı kimliğe göre birleşir (çift satış yok); stok ve adet sayaçları delta ile birleşir (iki cihaz da düştüyse ikisi de uygulanır); aynı alanda gerçek çakışmada yerel kazanır ve bildirilir.
- Eşitleme motoru (`services/syncEngine.js`): debounce'lu gönderim, üstel geri çekilme (3→60 sn), 429/yetki/çevrimdışı ayrımı, ilk başarılı çekmeden önce gönderim yok, açılışta kirli durum + taban ile devam.
- Sunucu iyimser eşzamanlılık: `POST /api/sync?baseRev=` uyuşmuyorsa `409 CONFLICT` + güncel veri (yazılmaz); geçersiz baseRev 400; işletme başına süreç kilidi. `baseRev` yoksa eski davranış.
- `503 STORAGE_DOWN`: depo (Supabase) erişilemezse "kayıt yok" sanılmaz, yazma durur (sessiz veri kaybı yok); genel hata yakalayıcı sır sızdırmaz.
- IndexedDB yerel depo (`services/localDb.js`): localStorage ~5 MB tavanı kalktı; eski veri bir kez taşınır; IndexedDB yoksa localStorage/belleğe düşer; açılış ön yüklemesi (3 sn zaman aşımı); `navigator.storage.persist()` ve kota göstergesi.
- PWA: `manifest.webmanifest`, 4 ikon (`tools/make_icons.py`), service worker (kabuk önbelleği, ağ-öncelikli gezinme + 3 sn zaman aşımı, `/api/*` asla önbelleğe alınmaz, yeni sürüm kullanıcı onayıyla), Sistem menüsünde "Uygulamayı yükle" ve "Yeni sürümü uygula". Müşteri paketine PWA dosyaları eklendi.
### Değişti
- Eski "service worker'ı sil" betiği derlemeden kaldırıldı.
- Bağlantı durumu ağ sonuçlarından türetilir (`navigator.onLine` yalnızca ipucu); ağ yokken oturum alınamaması anahtarı GEÇERSİZ saymaz ve eşleştirme ekranı açmaz.
### Testler
- 76 yeni test: birleştirme (24), eşitleme motoru (18), yerel depo (12), service worker (13), PHP eşzamanlılık/PWA/depo kesintisi. Toplam 357.
### Bilinen sınırlar
- Service worker yalnızca HTTPS/localhost'ta çalışır: düz `http://LAN-IP` üzerinde "çevrimdışıyken sayfayı yeniden aç" ve "uygulamayı yükle" yok (çevrimdışı çalışma ve IndexedDB yine var). Üretimde HTTPS şart.
- Aynı masada iki cihazın çevrimdışı kapama/ödemesi çift satış üretebilir (uyarı verilir, otomatik çözülmez).
- Gönderim hâlâ tam durum (delta değil): büyük işletmede P2-b gerekli.

## [3.4.0] — 2026-11-25
### Eklendi
- Çeşit seçeneğine stok reçetesi: "Ekstra shot → +18 g kahve" gibi seçenek başına ek tüketim; satışta ürün reçetesi + seçilen çeşitlerin reçeteleri adetle çarpılarak düşülür (düzenleyicide seçenek satırında "+ stok").
- Atık & sayım kaydı: zayi (sebep listesiyle) ve sayım farkı (eksik/fazla) maliyetiyle `stockLog` olarak kaydedilir ve senkronlanır; Stok ekranında son 30 gün özeti (maliyetler yalnızca yönetici açıkken) ve son 50 kayıt. Zayi stoktan fazlasını düşemez.
- Kuver: adisyonda kişi sayısı (−/+), satışa `guests` yazılır, masa taşıma/birleştirmede toplanır; Z raporunda toplam kişi ve kişi başı ciro.
- Barkod: ürüne barkod alanı (tekil; çakışma engellenir); POS arama kutusuna okutup Enter ile ürün eklenir (çeşitli üründe seçim penceresi açılır).
- Kasa kapanışı: Z raporunda "Sayılan nakit" girişi; fark (tutuyor/eksik/fazla) anında gösterilir, gün başına cihazda saklanır.
- Geri bildirim: Sistem menüsünden tek dokunuşla (kafa karıştırıcı/yavaş/hata/öneri) + kısa not; `POST /api/feedback` doğrulanır, hız sınırlıdır, denetim günlüğüne tek satır yazılır (satır sonu enjeksiyonu engelli).
### Düzeltildi
- Stok modalı sayım için 0 ve ondalık değere izin vermiyordu (`min=1`).
- `ApiController` `audit` fonksiyonunu içe aktarmıyordu (yeni uç testle yakalandı).
- Kişi sayısı art arda hızlı dokunuşta kayboluyordu (göreli güncelleme).
### Testler
- 39 yeni test (stok/atık/sayım, barkod, kuver, kasa farkı, çeşit reçetesi, geri bildirim bileşeni ve ucu). Toplam 281.

## [3.3.0] — 2026-11-25
### Eklendi
- Depolama katmanı: `Storage` arayüzü, `FileStorage` (varsayılan) ve `SupabaseStorage` (PostgREST/curl; secret anahtar yalnızca sunucuda). `PROPOS_STORAGE=file|supabase`; yanlış yapılandırma sessizce dosyaya düşmez, açık hata verir. `.env` yükleyici (`backend/env.php`; gerçek ortam değişkeni `.env`'yi ezer).
- Şema: `supabase/migrations/001_propos_init.sql` (RLS açık, politika yok; anon rol hiçbir şeye erişemez; `propos_keepalive()` yalnızca service_role).
- Realtime sinyali: kayıt sonrası sunucu `{rev, by}` yayınlar (veri taşımaz); kanal adı tahmin edilemez (HMAC); istemci bağımlılıksız Phoenix istemcisiyle dinler, bağlıyken yoklama 3 sn → 60 sn (gizli sekmede 120 sn), kopunca üstel geri çekilmeyle yeniden dener. `GET /api/realtime`.
- Keepalive: `GET /api/keepalive` (içeriksiz `{ok:true}`, yalnızca bu uçta CORS `*`, sıkı hız sınırı) ve `backend/cron/keepalive.php` (CLI); `.github/workflows/keepalive.yml`; `docs/CRON` içeriği `docs/SUPABASE.md` içinde.
- `CachedStorage`: yazma-geçişli yerel önbellek (Supabase'e her istek ≈0,45 sn; senkron GET 1,2 sn → 36 ms, kayıt 2 sn → 1 sn). Yazma önce uzağa, başarısızsa yerel kopya değişmez; `PROPOS_CACHE=0` kapatır, `PROPOS_CACHE_TTL` (varsayılan 900 sn). Uzak depoya tek curl bağlantısı yeniden kullanılır.
- `tools/migrate_to_supabase.php` (dosya → Supabase kopyalama, `--dry-run`, `--force`).
- Testler: keepalive (CORS, hız sınırı), realtime ucu, Supabase sözleşme/RLS suite'i (`--only supabase`, gerçek projede ZZTEST kayıtları açıp siler), Realtime istemcisi (10 test), paket içeriği (sır yok). Toplam 251 test (önbellek 7 + Supabase 8 gerçek proje testi ayrı).
### Değişti
- Testler gerçek `.env`'den yalıtıldı (`PROPOS_NO_DOTENV=1`, `PROPOS_STORAGE=file`).
- Müşteri paketine yeni sunucu dosyaları eklendi (Storage, env, Realtime); `.env` hiçbir koşulda girmez.
- `.htaccess`: `.env`, `.git`, `supabase/`, `docs/` dışarıya kapalı.

## [3.2.0] — 2026-11-25
### Eklendi
- Yeni tasarım sistemi uygulamaya giydirildi (`src/design/`: tokenlar, bileşen CSS'i, `skin.css`, tek ikon seti, hareket/konfeti modülü). Mevcut Tailwind ekranları `skin.css` ile yeni tokenlara eşlenir; işletme tema rengi (`--brand-primary`) çalışmaya devam eder.
- Masa kartı: büyük tutar + zaman halkası (90 dk = tam tur, 60 dk+ uyarı rengi), 60 dk üstü "1 sa 20 dk" biçimi.
- Onay penceresi yerine 5 sn "Geri al": masa kapatma (satış, stok ve masa geri yüklenir) ve adisyondan ürün çıkarma.
- Kutlamalar: günün ilk satışı, günlük hedef, rekor (≥7 gün geçmişle), en büyük adisyon, 25'in katları seri, Z raporu kapanış ekranı. Geri alınan satış kutlanmaz; yoğun saatte (10 dk'da 8+ ödeme) sadeleşir; azaltılmış hareket desteği; ses varsayılan kapalı.
- Yönetim → "Kutlamalar & Hareket": açık/kapalı, yoğun saat sadeleştirme, ses, hareket, günlük ciro hedefi (cihaza özel). Üst çubukta hedef ilerlemesi.
- Üst çubuk sadeleşti: işletme kodu, cihaz bağlama, güncelleme kontrolü, bayi paneli, ana işletmeye dönüş "Sistem" menüsüne taşındı (hiçbiri kaldırılmadı); dönem filtresi yalnızca rapor ekranlarında.
- 15 kutlama testi; kaynak taramasına `motion.js` kaçış kuralı.
### Değişti
- Arka plandaki bulanık ışık katmanları ve `backdrop-filter` kaldırıldı (zayıf tabletlerde pahalıydı).
- Birincil renk düz (gradyan yok), min. yazı 11 px, dokunmatikte düğmeler ≥ 40 px.
### Düzeltildi
- Üst üste gelen bildirimler eskisinin zamanlayıcısıyla erken kapanıyordu.
- `detectLanIp()` her yanıtta DNS sorgusu yapıyordu (istek başına önbellek).
- Güvenlik testi, derlenmiş paket metnindeki "Warning:" yazısını PHP hatası sanıyordu.
### Altyapı
- `git init`, `.gitignore` (`.env`, `data/`, `dist/`, `_data_backup/`, `.chat-backup.md`), `.env.example`, `.gitattributes`.

## [3.1.1] — 2026-11-24
### Düzeltildi
- "React tarafı API'yi patlatıyor": her state değişikliği (tuş vuruşu dahil) tam durumu anında POST ediyordu → gönderim kuyruğu (600 ms debounce, en geç 3 sn, sayfa kapanırken/gizlenirken hemen gönderim).
- Geçersiz kayıtlı anahtar (veri sıfırlama / anahtar yenileme sonrası) her 2 sn'de `/api/login` deniyor ve IP'yi 10 dk kilitliyordu → reddedilen anahtar bir daha denenmez ve silinir; giriş 429'u yoklamayı da durdurur.
- Gizli sekmede de 2 sn'de bir yoklama → görünürde 3 sn, gizlide 30 sn, görünür olunca hemen.
- POS cihazlarının hatalı girişleri kurucuyu kontrol panelinden kilitliyordu → POS ve panel girişleri ayrı sayaçta.
- Veri sıfırlanınca PIN olmadığı için yönetim ekranlarına girilemiyordu → PIN penceresinde ilk PIN'i iki kez yazarak belirleme.
- Masa taşıma/birleştirme aynı ürünün farklı çeşitlerini tek satırda birleştiriyordu (yanlış fiyat) ve mevcut satırı yerinde değiştiriyordu (state mutasyonu).
- Kısmi ödeme alınan masada Z raporu "Brüt" tutarı kısmi ödeme kadar şişiyordu.
- İndirim ara toplamı aşabiliyordu.
- Cari aktarımda çeşit bilgisi kayboluyordu (artık "Caffè Latte (Büyük · Yulaf sütü)").
### Eklendi
- `npm start` (`tools/dev.py start`): gerekirse install + build + ilk kurulum, anahtarları yazar, POS (8586) + panel (8590) birlikte; günlükler `data/logs/`.
- `npm run reset`: `data/` → `_yedek/data-<zaman>/` (silmez), temiz kurulum, `--pin`, `--yes`.
- `npm run keys`: kurucu anahtarı (dosya duruyorsa) + işletme bağlantı anahtarları.
- Kayıt dosyaları: `TODO.md` (planlar), `CHANGELOG.md`, `docs/NOTES.md` (kararlar, teşhisler, fikir değerlendirmeleri).
- 9 gerileme testi (giriş fırtınası, debounce, ilk PIN); toplam 204 test.
### Değişti
- Registry dosyası istek içinde önbelleğe alınır (bir yoklamada 3-4 okuma → 1).

## [3.1.0] — 2026-11-24
### Eklendi
- Test altyapısı: `python tests/run.py` → lint + PHP (unit, api, control, security, abuse) + React (vitest + Testing Library) + derleme kontrolleri. Normal ve saldırgan testler; mutasyonla doğrulandı.
- Ayrı kontrol paneli: `backend/control.php` + `dist-admin/`; işletme ekle/düzenle, lisans uzat/askıya al, anahtar göster/kopyala/yenile, kurulum paketi, denetim kaydı. POS paketine ve müşteri ZIP'ine girmez.
- Giriş modeli: cihaz eşleştirme ekranı, sunucuda hash'li yönetici PIN'i (`/api/pin/*`, 6 hatada 5 dk kilit), lisansın sunucuda kontrolü (403 `LICENSE`), anahtar yenilenince eski oturumların anında düşmesi.
- Hız sınırı: token bucket (yoklama / eylem / IP kovaları), `429` + `Retry-After`, istemcide "30 sn bekleyin" ve son durumu yeniden gönderme.
- İçecek çeşitleri: ürün başına seçenek grupları, hazır gruplar, POS'ta seçim penceresi, adisyonda çeşit özeti.
### Değişti
- Ürün adı her yerde ProPos; işletme adı veriden dinamik; "PICKY'S/PICKYS-MASTER" sabitleri kaldırıldı.
### Güvenlik
- Dizi `tenantId` ile "ARRAY" işletmesi oluşturulabiliyordu; `?tenantId[]=` 500 üretiyordu; hata çıktısı istemciye gidiyordu (artık `PROPOS_DEBUG` yoksa kapalı).
- Derlemede `</script>` kaçışı çalışmıyordu.
- Kilitli müşteri paketinde `?tenant=` ile başka işletmeye geçilebiliyordu.
- Yönetici PIN'i düz metin olarak senkronla her cihaza gidiyordu.

## [3.0.0] — 2026-11-21
### Eklendi
- HMAC oturum belirteci, kurucu anahtarı sunucuda hash; tenant izolasyonu; CORS kapalı; Z raporu; yoklamada `since`.
### Değişti
- Tailwind CDN → derlenmiş CSS; tek dosya derleme (`dist/index.html`).
### Kaldırıldı
- Gömülü `PICKYS9999` / `9999` anahtarları; ana işletme verisinin her derlemeye gömülmesi.
