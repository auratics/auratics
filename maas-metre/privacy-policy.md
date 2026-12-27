---
layout: maas-metre
title: Gizlilik Politikası
---

# Maaş Metre Gizlilik Politikası ve Aydınlatma Metni

Son güncelleme: 27 Aralık 2026

Bu metin **Maaş Metre** uygulaması ve auratics.app/maas-metre altındaki web
araçları için geçerlidir. Uygulama, mağazalarda
**auratics** geliştirici adıyla yayımlanır.

**Veri sorumlusu:** Feyza Can\
**İletişim:** support@auratics.app

Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında
aydınlatma metni olarak da hazırlanmıştır.

---

## 1. Hangi verileri topluyoruz?

**Hesap bilgileri**
- Hesap açmadan (misafir olarak) kullanıyorsan e-posta tutulmaz; yalnızca
  anonim bir kimlik oluşturulur ve kayıtların bu kimlikle saklanır.
- Hesap açarsan e-posta adresin — giriş yapman, doğrulama kodu ve şifre
  sıfırlama için.
- Şifren — yalnızca geri döndürülemez biçimde (hash) saklanır; biz de göremeyiz.
- **Apple ile giriş** yaparsan Apple'ın verdiği hesap kimliği ve e-posta
  adresin (Apple'ın e-postanı gizle seçeneğini kullandıysan Apple'ın ürettiği
  adres); Apple ilk girişte paylaşırsa adın.
- **Google ile giriş** yaparsan Google'ın verdiği hesap kimliği, e-posta
  adresin, adın ve profil fotoğrafının bağlantısı. Google şifreni hiçbir zaman
  görmeyiz. Adın ve fotoğrafın uygulamada gösterilmez ve başka bir amaçla
  kullanılmaz; giriş sağlayıcısı gönderdiği için hesap kaydında saklanır.
- Giriş yaptığında IP adresin ve cihaz bilgisi, güvenlik amacıyla giriş
  kayıtlarında tutulur.

**Maaş kayıtların**
- Maaş tutarın (TL), geçerli olduğu ay, bittiyse bittiği ay ve isteğe bağlı
  notun.
- Kaydı girdiğin günün dolar ve euro kuru ile gram altın fiyatı — maaşının o
  günkü karşılığını gösterebilmek için.

**Ek gelirlerin**
- Prim, ikramiye ya da ek iş gibi eklediğin gelirlerin tutarı (TL), ayı ve
  isteğe bağlı açıklaman.

**Profil bilgilerin** (yalnızca hesap açtıysan)
- Hesap açtıktan sonra sorulan üç soru: cinsiyetin, çalıştığın sektör ve
  mesleğin; listede olmayan bir seçenek yazdıysan yazdığın metin.
- Her soruda "Belirtmek istemiyorum" seçilebilir; bu da bir cevap olarak
  kaydedilir. Cevaplarını **Ayarlar → Profil bilgileri**'nden değiştirebilirsin.
- Bu bilgiler yalnızca toplu istatistikler için (örneğin sektörlere göre
  ortalama zam oranı) kullanılır; seni tanımlayacak biçimde kimseyle
  paylaşılmaz ve kimseye gösterilmez.

**Yalnızca telefonunda kalanlar** (sunucuya gönderilmez)
- TCMB'den alınan aylık ortalama kurlar — uygulama hızlı açılsın ve zayıf
  bağlantıda da çalışsın diye.
- Oturum bilgin, hatırlatma ve güncelleme tercihlerin.

**Bildirimler**
- Aylık hatırlatmalar (her ayın 1'inde kurlar, birkaç gün sonra enflasyon)
  telefonunda planlanır. Bunun için bize ya da başka bir sunucuya hiçbir bilgi
  gönderilmez.

**Paylaşım kartları**
- Bir karşılaştırmayı ya da gereken zammı kart olarak paylaştığında görsel
  telefonunda oluşturulur. Kartta maaş tutarın yer almaz; yalnızca yüzdeler
  ve tarihler vardır. Neyi, nereye paylaşacağına sen karar verirsin; bize bir
  şey gönderilmez.

**Web araçları** (auratics.app/maas-metre)
- **Maaş ve zam hesaplama:** yazdığın maaş, oran ve tarihler tarayıcında
  hesaplanır; bize ya da başka bir sunucuya gönderilmez.
- **Zam Endeksi:** eklersen yalnızca zam oranın, sektörün ve ekleme günü
  saklanır. Adın, e-postan, maaşın ya da uygulamadaki hesabın istenmez ve
  kayda bağlanmaz; bu yüzden kayıt kime ait olduğu bilinmeden, anonim olarak
  tutulur ve sonradan bulunup silinemez. Endekste yalnızca sektörlerin
  ortancası ve kayıt sayısı gösterilir.
- Endeksin otomatik kayıtlarla doldurulmasını önlemek için IP adresin kayıt
  anında 65.536 gruptan birine çevrilir ve o grubun günlük kayıt sayısı
  tutulur. IP adresin bu sayaca yazılmaz; sayaç zam kaydına bağlanmaz ve
  ertesi günün ilk kaydıyla silinir.
- Kaydını bir kez eklediğin, yalnızca kendi tarayıcında not edilir.
- Sayfa ziyaretleri Cloudflare Web Analytics ile, çerez kullanılmadan toplu
  olarak sayılır.

**Kullanım istatistikleri**
- Uygulamayı geliştirmek için hangi ekranların açıldığını ve bazı işlemlerin
  yapılıp yapılmadığını sayarız: ilk maaşın kaydedilmesi, karşılaştırma ya da
  grafik aralığının seçilmesi, bir kartın paylaşılması, hatırlatmanın açılması
  gibi. Bunun için PostHog kullanılır.
- Bu kayıtlar hesap kimliğinle (misafirsen de rastgele bir kimlikle)
  ilişkilendirilir; cihaz modeli, işletim sistemi ve uygulama sürümü eklenir.
  Maaşın, kurlar, e-postan ve notların gönderilmez; IP adresin saklanmaz ve
  konumun çıkarılmaz.
- **Ayarlar → Gizlilik → Kullanım istatistikleri**'nden istediğin zaman
  kapatabilirsin.

**Reklam yok**
- Maaş Metre 1.1.0 ve sonraki sürümler reklam göstermez ve reklam kimliğini
  kullanmaz.
- 1.1.0'dan önceki sürümler Google AdMob reklamları gösterir. Bu sürümlerde
  AdMob, reklam için cihaz bilgisini, IP adresini ve Android'de reklam
  kimliğini kullanabilir; Google bu verileri kendi gizlilik politikasına göre
  işler: [policies.google.com/privacy](https://policies.google.com/privacy).
  Uygulamayı güncellediğinde bu sona erer.

**Toplamadıklarımız:** konumun, rehberin, telefonundaki fotoğrafların, banka ya
da kart bilgilerin. Verilerin satılmaz.

## 2. Bilgilerini kim görür?

Maaş kayıtların yalnızca sana görünür. Maaş Metre'de profil ya da başka
kullanıcılarla etkileşim yoktur; paylaşım kartlarını yalnızca sen, kendi
seçtiğin yere gönderirsin. Veritabanında her kayıt satır düzeyinde
erişim kurallarıyla korunur: hiçbir kullanıcı başkasının kaydını okuyamaz ya
da değiştiremez.

Kayıtlarına biz de yalnızca senin talebinle ya da teknik bir sorunu gidermek
için bakarız.

## 3. Neden işliyoruz? (Hukuki sebepler)

- **Hizmeti sunmak** — hesabını açmak, Apple ya da Google ile girişini
  sağlamak, maaş ve ek gelir kayıtlarını saklamak, karşılıklarını hesaplamak,
  hatırlatmayı planlamak. KVKK md. 5/2-c (sözleşmenin kurulması ve ifası).
- **Toplu istatistikler** — profil bilgilerin (cinsiyet, sektör, meslek).
  Bunları vermek isteğe bağlıdır; her soruda "Belirtmek istemiyorum"
  seçilebilir. KVKK md. 5/1 (açık rıza): cevap vermen bu amaca rızan
  anlamına gelir ve cevabını istediğin zaman "Belirtmek istemiyorum" olarak
  değiştirerek geri alabilirsin.
- **Güvenlik** — giriş kayıtları, kötüye kullanımın önlenmesi (Zam
  Endeksi'nin günlük sayacı dahil). KVKK md. 5/2-f
  (meşru menfaat).
- **Uygulamayı geliştirmek** — kullanım istatistikleri; Ayarlar'dan
  kapatılabilir. KVKK md. 5/2-f (meşru menfaat).
- **Yasal yükümlülükler** — resmi makamların talepleri. KVKK md. 5/2-ç.

## 4. Kurlar ve enflasyon nereden geliyor?

Döviz kurları, altın fiyatı ve TÜİK'in tüketici fiyat endeksi (enflasyon)
Türkiye Cumhuriyet Merkez Bankası'ndan (EVDS ve günlük kur bülteni) alınır. Bu
isteklerde maaşın ya da hesap bilgin gönderilmez; her internet isteğinde
olduğu gibi yalnızca IP adresin TCMB sunucularına ulaşır.

## 5. Hizmet sağlayıcılar ve yurt dışına aktarım

| Sağlayıcı | Ne için | Nerede |
|---|---|---|
| Supabase, Inc. | Veritabanı ve giriş; Zam Endeksi kayıtları | Almanya (Frankfurt) |
| Apple Inc. | Apple ile giriş (seçersen) | ABD |
| Google LLC | Google ile giriş (seçersen) | ABD |
| Expo (650 Industries, Inc.) | Uygulama güncellemelerinin indirilmesi | ABD |
| GitHub, Inc. | Web sayfalarının yayımlanması | ABD |
| Cloudflare, Inc. | Web sayfalarının ziyaret sayımı | ABD |
| PostHog, Inc. | Kullanım istatistikleri | Almanya (Frankfurt) |
| Google (AdMob) | Reklamlar, yalnızca 1.1.0'dan önceki sürümlerde | ABD |

Bu sağlayıcıların sunucuları Türkiye dışında olduğundan, Maaş Metre'yi
kullandığında verilerin KVKK md. 9 kapsamında yurt dışına aktarılır.

Aktarımları yalnızca gereken veriyle sınırlı tutuyoruz:

- Supabase'e hesap bilgilerin, maaş ve ek gelir kayıtların ve profil
  bilgilerin gider.
- Apple ya da Google ile girişte bu şirketler yalnızca girişi doğrular; maaş
  bilgilerin onlara gönderilmez.
- Expo'ya yalnızca güncelleme denetimi için gerekenler gider: cihaz türü,
  uygulama sürümü ve rastgele bir kurulum kimliği.
- PostHog'a yalnızca ekran ve işlem adları, hesap kimliğin, cihaz modeli,
  işletim sistemi ve uygulama sürümü gider.
- Maaşın ve e-postan Expo'ya ya da PostHog'a gönderilmez.
- **Veritabanın Avrupa Birliği'ndedir** (Almanya); AB veri koruma kurallarına
  tabi bir veri merkezinde tutulur.

## 6. Ne kadar saklıyoruz?

- Hesabın, maaş ve ek gelir kayıtların, profil bilgilerin: hesabını silene
  kadar. Tek bir kaydı istediğin zaman silebilirsin.
- Misafir kayıtları: sen silene kadar. Uygulamayı telefonundan silmek
  sunucudaki kayıtları silmez (7. bölüm).
- Giriş kayıtları: güvenlik için sınırlı bir süre.
- Kullanım istatistikleri: en fazla bir yıl.
- Zam Endeksi kayıtları: anonim oldukları için süresiz.
- Telefonundaki bilgiler: uygulamayı silince telefonundan da silinir.

## 7. Verilerini silmek

- **Hesabın varsa:** Ayarlar → **Hesabı sil**. Hesabın, bütün maaş ve ek
  gelir kayıtların ve profil bilgilerin kalıcı olarak silinir; bu işlem geri
  alınamaz. Apple ile giriş yaptıysan uygulamanın Apple hesabına erişimi de
  iptal edilir.
- **Misafir olarak kullanıyorsan:** Maaşlarım ekranında bir maaşı ya da ek
  geliri açıp **Bu kaydı sil**'e dokunarak kayıtlarını tek tek silebilirsin.
  Bunu uygulamayı silmeden önce yap: misafir kimliği telefona bağlıdır ve
  uygulama silindikten sonra o kayıtlara bir daha ulaşılamaz.
- **Uygulamaya erişemiyorsan:** hesabının e-posta adresinden
  support@auratics.app adresine yaz; hesabın ve kayıtların silinir.

Adım adım anlatım: [Hesabını ve verilerini silme](delete-account)

## 8. Hakların

KVKK md. 11 uyarınca; verilerinin işlenip işlenmediğini öğrenme, bilgi
isteme, düzeltilmesini ya da silinmesini isteme, aktarıldığı kişileri öğrenme,
itiraz etme ve zararının giderilmesini talep etme hakların vardır.
Taleplerin için **support@auratics.app** adresine yaz; en geç 30 gün
içinde cevap veririz.

## 9. Güvenlik

Bağlantılar şifrelidir (TLS). Veritabanında her kayıt satır düzeyinde erişim
kurallarıyla korunur: başkasının verisini okuyamaz, değiştiremezsin.

## 10. Çocuklar

Maaş Metre 13 yaşından küçükler için tasarlanmamıştır. 18 yaşından küçüksen
uygulamayı velinin bilgisi ve onayıyla kullan.

## 11. Değişiklikler

Bu metni güncelleyebiliriz. Güncel hali her zaman bu sayfadadır; en üstteki
tarih değişir.

## 12. İletişim

support@auratics.app
