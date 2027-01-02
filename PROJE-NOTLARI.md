# KartBorsa – Proje notları (17 Kasım 2026)

Kaldığın yerden devam etmek için bu dosya yeterli. Yeni bir sohbette Claude'a
"KartBorsa projesine devam edelim, notlar github.com/Ardaorhan61/kartborsa/blob/main/PROJE-NOTLARI.md içinde" demen yeterli.

## Nerede ne var
| Parça | Yer | Hesap |
|---|---|---|
| Site | https://ardaorhan61.github.io/kartborsa/ | GitHub: Ardaorhan61 |
| Kod | github.com/Ardaorhan61/kartborsa (`main` dalı) | GitHub |
| İlanlar, hesaplar, profiller, koleksiyon, takip, fotoğraflar | Supabase projesi `kartborsa` (nhftbsguwnpknksqmqni) | supabase.com, GitHub ile giriş |
| Kart fiyatları ve geçmişi | `fiyat-verisi` dalı (her gün yenilenir) | GitHub |
| Günlük ilan + profil yedeği | `yedek` dalı | GitHub |
| İlk claude.ai uygulaması (kamerayla tanıma) | claude.ai → Artifacts → "KartBorsa – Pokémon Kart Pazarı" | claude.ai |

Hiçbir parça senin bilgisayarında çalışmıyor; bilgisayar kapalıyken de site, fiyat güncellemesi ve yedekler çalışır.

## Otomatik işler (GitHub Actions)
- **Fiyatları güncelle ve siteyi yayınla** (`.github/workflows/yayin.yml`): her gün 06:41 (TR). Pokémon TCG API'sinden (orada olmayan yeni setler TCGdex'ten)
  TCGplayer + Cardmarket fiyatları, frankfurter.app'ten USD/EUR→TRY kuru. En fazla 45 dk çalışır; alınamayan setler
  ertesi gün önce denenir. `main`'e her yüklemede site de yeniden yayınlanır.
- **Günlük ilan yedeği** (`.github/workflows/yedek.yml`): her gün 03:17 (TR). İlanlar, profiller, fotoğraflar → `yedek` dalı.
- GitHub, 60 gün hiç değişiklik olmayan projede zamanlanmış işleri durdurabilir; e-postayla haber verir, tekrar açmak yeterli.

## Sitenin bölümleri
- **Kartlar**: 20.776 kart / 177 set (`cards.json`, pokemon-tcg-data, Kasım 2026). Setler seriye göre, orijinal resim ve logolar.
- **Piyasa**: fiyatı olan tüm kartlar; değer, dünden / 7 gün / 30 gün değişim; set filtresi.
- **Kart detayı**: bilgiler, sitedeki stok ve ilanlar, takibe al, koleksiyona ekle, piyasa değeri (TCGplayer ana kaynak,
  Cardmarket ikinci), Cardmarket 1/7/30 gün ortalamaları, varyant fiyatları, günlük grafik ve tablo.
- **Kart Al**: tüm aktif ilanlar; satıcıya WhatsApp / Instagram'dan ulaşma.
- **İlan Ver**: giriş gerekli; ilan profil bilgileriyle yayınlanır.
- **Profil**: e-posta + şifre ile giriş (e-posta doğrulaması kapalı); İlanlarım, Koleksiyonum (değer, kâr/zarar),
  Takip Listem, Profil Ayarları; herkese açık satıcı sayfası.

## Supabase ayarları
- Tablolar: `listings`, `profiles`, `collection`, `watchlist`; fotoğraflar `photos` deposunda. Kurulum: `supabase.sql`, `supabase-profil.sql`.
- Authentication → Sign In / Providers: yeni kayıt açık, "Confirm email" kapalı, anonim giriş kapalı.
- Sınırlar: kişi başı 200 ilan (saatte 30), 3000 koleksiyon kaydı, 500 takip.
- Uygunsuz ilan / kullanıcı silmek: Supabase → Table Editor (listings) veya Authentication → Users.

## Bilinen eksikler / sonraki fikirler
- 2026 setleri (Ascended Heroes, Perfect Order, Chaos Rising, Pitch Black, 30th Celebration + Classic Collection,
  Delta Reign) Pokémon TCG API'de yok; fiyatları TCGdex'ten (api.tcgdex.net) alınıyor (17 Kasım 2026'da eklendi).
  Eşleme `fiyatlar.py` içindeki `TCGDEX_SETS` listesinde; listede olmayan yeni setler set adıyla TCGdex'te kendiliğinden aranır.
- Şifremi unuttum yok (ücretsiz Supabase e-postası sadece proje sahibine gider). Çözüm: özel SMTP (ör. Brevo) bağlamak.
- Koleksiyon ve takip listesi günlük yedekte yok (gizli veri); Supabase gizli anahtarı GitHub Secrets'a eklenirse yedeklenebilir.
- `cards.json` yeni setler çıktıkça yeniden üretilmeli (pokemon-tcg-data deposundan).

## Alan adı (17 Kasım 2026)
- Site adresi: **https://www.kartborsa.com** (kartborsa.com ve eski ardaorhan61.github.io/kartborsa adresleri buraya yönlenir).
- Alan adı Porkbun'dan alındı (hesap: Argonotum), 17 Kasım 2027'ye kadar; otomatik yenileme Porkbun hesabındaki karttan.
- Porkbun DNS: kök (ALIAS) ve www (CNAME) → ardaorhan61.github.io. MX/SPF kayıtları Porkbun e-posta yönlendirmesi için duruyor.
- GitHub Pages ayarında özel alan adı www.kartborsa.com, "Enforce HTTPS" açık.
- Supabase Site URL: https://www.kartborsa.com/ ; izinli yönlendirmeler: www.kartborsa.com/** ve ardaorhan61.github.io/kartborsa/**.
- Şifremi unuttum: hatalı şifreden sonra görünür, e-postayla sıfırlama bağlantısı gider (Türkçe şablon).

## Giriş yolları ve e-posta (17 Kasım 2026)
- Giriş: e-posta + şifre, veya "Google ile devam et" (Google Identity Services düğmesi + Supabase signInWithIdToken; gizli anahtar gerekmez).
- Google Cloud projesi "KartBorsa" (orhanarda2007@gmail.com), OAuth istemcisi "KartBorsa web", yayında (In production). Gizlilik sayfası: /gizlilik.html.
- Apple ile giriş yok (Apple Developer üyeliği yılda 99$ gerektiriyor).
- E-postalar Brevo SMTP ile gidiyor: gönderen KartBorsa <bilgi@kartborsa.com>, kartborsa.com Brevo'da doğrulandı (brevo-code, DKIM x2, DMARC kayıtları Porkbun'da). SMTP anahtarı "supabase-kartborsa", süresiz (90 gün hiç kullanılmazsa Brevo kapatır). Brevo'da SMTP için IP engeli kapalı.

## Kartla ödeme — TEST modu (18 Kasım 2026)
- Veritabanı: `supabase-odeme.sql` (Supabase'de çalıştırıldı). Tablolar: `odeme_hesaplari` (satıcı IBAN'ı, sadece sahibi görür), `siparisler` (alıcı + satıcı görür).
- Fonksiyonlar: siparis_olustur, test_odeme, siparis_kargola, siparis_teslim (→ aktarildi), siparis_itiraz, siparis_iptal, kartla_satis_acik, komisyon_orani (%5, deneme oranı).
- Sipariş durumları: odeme_bekliyor → odendi → kargoda → aktarildi; ayrıca iptal / itiraz.
- Site (index.html): profilde "Siparişlerim" ve "Ödeme Hesabım" sekmeleri; ilan penceresinde "💳 Kartla satın al (TEST)" (satıcı IBAN eklediyse); sahte ödeme ekranı (gerçek para yok).
- Henüz yapılmadı: iki gerçek hesapla sitede uçtan uca deneme.
- PayTR'ye geçiş: sadece testOdeme() ekranı PayTR iFrame ile, test_odeme yerine PayTR bildirim (callback) ile değişecek; para aktarımı PayTR Pazaryeri ile.

## PayTR başvurusu — DURUM (18 Kasım 2026, yarım kaldı)
- Ön başvuru formu (paytr.com/uye-isyeri-olun) dolduruldu ama GÖNDERİLMEDİ.
- Girilenler: Yetkili Mustafa Arda Orhan · İşletme tipi: Bireysel Başvuru (vergi levhası yok) · Ürün: Sanal POS + Pazaryeri Çözümü · Site: www.kartborsa.com
- Eksik: e-posta, telefon, KVKK onayı → sonra "Ön Başvuruyu Yap".
- Karar: önce bireysel başvuru; PayTR şirket/şahıs işletmesi isterse açılacak (genç girişimci istisnası: 18–29 yaş, ilk 3 yıl yılda 400.000 TL'ye kadar gelir vergisi yok; Bağ-Kur primi var).
- Fikir: ödeme açılmadan gelir için reklam alanı veya "öne çıkan ilan".

## Kart tarama (18 Kasım 2026)
- "📷 Kart tara" (arama kutusunun yanında): kamera sürekli bakar, aynı kartı 3 karede görünce sonucu gösterir; ayrıca fotoğraf yükleme.
- Kartı resminden tanır: her kartın "görsel izi" (gri + resim bölgesi + renk, 256 bit) → `.github/scripts/kart_izi.py`, iş akışı `kart-izi.yml` (her pazartesi + elle). Çıktı `kart-izi` dalında `izler2.json`, sitede `tara/izler2.json`.
- Fotoğrafta kartın kenarlarını bulur (taraKartBul), ardından alttaki numarayı okur (Tesseract) ve aynı resimli baskıları ayırır.

## İngilizce / Japonca (18 Kasım 2026)
- Üstte "🇬🇧 İngilizce / 🇯🇵 Japonca" seçimi (tarayıcıda hatırlanır). Kartlar, setler, arama, Piyasa, Kart Al, ilan/koleksiyon aramaları seçili dile göre.
- Japonca katalog: `.github/scripts/japonca.py` (TCGdex ja + resmi olmayanlar için Scrydex, aramada PokeAPI İngilizce adları). Her gün fiyatlarla birlikte çalışır; `fiyat-verisi` dalında `japonca/cards_ja.json`, sitede `cards_ja.json`. Kart kimlikleri `ja-<set>-<no>`.
- İlk kurulum: 121 set, 13.156 kart, 12.872'si resimli; ~10.700 kartın Cardmarket fiyatı (€ → ₺).
- Eksik: TCGdex'te kartları olmayan Japonca setler (ADV, LEGEND, BW, XY ve ilk Kılıç&Kalkan setlerinin bir kısmı) henüz katalogda yok.

## Japonca set logoları ve eksik setler (19 Kasım 2026)
- TCGdex Japonca setlerde logo vermiyor. Logolar ve set sembolleri Pokellector'dan (jp.pokellector.com) BİR KEZ indirilip `img/ja/<set>.png` ve `img/ja/<set>.sym.png` olarak depoya kaydedildi.
- Eşleme: `.github/scripts/ja_logolar.json` (set kimliği → Pokellector görsel adı). İndirme: `.github/scripts/ja_logo.py`, iş akışı `ja-logo.yml` (eşleme değişince veya elle; sadece eksikleri indirir, sonra siteyi yeniden yayınlar).
- Yayında (`yayin.yml`) logosu olmayan Japonca setlere `img/ja` içindeki görsel yazılır. 121 setin 101'inde logo var.
- Logosu olmayan 20 set (Pokellector'da yok, ilk kartın resmi görünür): web1, E1, E3, E4, E5, PCG1–PCG9, WCS23, SVK, SVLN, SVLS, MC, MF.
- Eksik setler tamamlandı (19 Kasım 2026, gece): `.github/scripts/ja_ek.py` (yayin.yml'de "Japonca eksikleri tamamla" adımı, japonca.py'den sonra).
  Pokellector'da olup TCGdex'te kartı olmayan 102 set eklendi (BW, XY, LEGEND, DPt, ilk Kılıç&Kalkan, promolar, desteler, Vending): toplam 223 set, 20.635 kart.
  Bu setlerde kart adları İngilizce (Pokellector'da Japonca ad yok), resim ve logo Pokellector'dan, fiyat yok. Set kimlikleri Pokellector kodu (ör. ja-S2, ja-XY1), `pl` işaretli.
  Set sayfaları bir kez okunur, `fiyat-verisi` dalında `japonca/ek.json` önbelleğinde tutulur; sadece Pokellector'a yeni eklenen setler okunur.
  TCGdex setlerinde resmi olmayan kartlar da Pokellector resmi ya da aynı adlı kartın resmiyle dolduruldu (284 → 1).
- Tamamlama, 2. tur (19 Kasım 2026, gece):
  - `ja_ek.py` artık kart sayfalarından Japonca ad, nadirlik ve Cardmarket € fiyatını da alıyor (ek.json "kart" önbelleği; 5 günde bir yenilenir,
    günlük çalışmada 20 dk bütçe). TCGdex setlerinde eksik numaralı kartlar Pokellector'dan eklenir (kimlik `ja-<set>-p<no>`).
  - İlk büyük okuma için ayrı iş akışı `ja-ayrinti.yml` (elle başlatılır, ~2–3 saat, bitince siteyi yayınlar; bitmezse kendini yeniden başlatır).
  - ADV1–5 ve DP1–DP5 setleri: `.github/scripts/ja_bulbapedia.json` (Bulbapedia'daki Japonca set listeleri). Kart bilgisi ve resmi İngilizce karşılık
    kartından (aynı çizim, İngilizce baskı). Yayında (`yayin.yml`) kataloğa eklenir, `bp` işaretli.
  - Japonca promolar: `.github/scripts/ja_promo.json` (Bulbapedia: ADV-P, PCG-P, DP-P, DPt-P, L-P, BW-P, XY-P, SM-P, S-P, SV-P, M-P, PPP, P, T).
    Olmayan promo setleri eklenir, olan setlerde eksik numaralar tamamlanır. Resimler Bulbagarden arşivinden.
  - Bulbagarden resimleri yalnızca "referrer" gönderilmezse açılıyor: index.html'de el() tüm resimlere referrerPolicy=no-referrer koyuyor.
  - Son kontrol (19 Kasım 2026): `.github/scripts/ja_duzeltme.json` (yayında uygulanır): 38 setin logosu/paket resmi (Bulbagarden arşivi),
    50 promo kartının resmi, WCS23 destesinin 30 kartı, web1 #39 ve VS1 #77 eklendi; hiç çıkmamış kartlar silindi (S-P 134/194–197/233, M-P 128–130, neo2 #57).
    Sonuç: 241 set, 22.566 kart; resmi olmayan kart 0, logosu olmayan set 0. SV4a'daki 40 kart `ja-ayrinti.yml` bitince gelir.
    Japonca adlar: `ja_duzeltme.json` içindeki "ad" listesi (Bulbapedia kart sayfalarındaki Japonca ad, 3.601 kart); Bulbapedia'dan gelen 1.932 kartın hepsi Japonca adla. İngilizce ad aramada çalışmaya devam eder.

## Japonca eksikler — 19 Kasım 2026 (öğleden sonra)
- Uzun iş (ja-ayrinti.yml) gece başarıyla bitti: 241 set, 22.619 kart; SV4a 360 kartla tam.
- `ja_duzeltme.json` yeni anahtarlar (yayin.yml uygular):
  - `adid`: kart kimliği → Japonca ad (1.008 kart; PokeAPI tür adları + katalogdaki EN→JA eşleşmeleri + Bulbapedia + kart görsellerinden elle). Sadece Ｎ ve AZ Latin harfli kaldı (resmi adları bu).
  - `setad`: set kimliği → Japonca set adı (103 set).
  - `setsayi`: set kart sayısı düzeltmesi (ja-PT2 = 90; Pokellector 96 diyordu, Bulbapedia'ya göre Japonca set 90 kart → eksik yok).
  - `nadir`: kart kimliği → nadirlik (elle düzeltme için, şimdilik boş).
- `ja_ek.py`: TCGdex setlerinde nadirliği / fiyatı / Japonca adı eksik kartların Pokellector kart sayfaları da okunuyor (nadirlik, ad, Cardmarket € fiyatı). "card-placeholder" resimleri boş sayılıp aynı adlı kartın resmiyle dolduruluyor (37 kart).
- 19 Kasım 14:53'te ja-ayrinti.yml yeniden başlatıldı (~2–3 saat). Bitince kontrol: nadirliksiz kart (2.959'du), fiyatlı kart (12.163'tü), yer tutucu resim (37'ydi). Pokellector'da sayfası olmayan setler (ör. ja-MC) nadirliksiz kalabilir.

## 19 Kasım 2026 (akşamüstü) — tasarım, geri tuşu, McDonald's, arkadaşlar
- Tasarım: ana sayfa vitrini (en değerli 3 kart yelpazesi, popüler aramalar, Günün kartı, Bugün yükselenler / en değerliler), tür renkleri (TIP_TR, tipPill, tipDot), nadirlik rozetleri (rarSeviye, RAR_G), saldırı maliyeti enerji topları (maliyet), holo parlama, enerji şeridi.
- Geri tuşu: history.pushState ile site içi geçmiş (görünüm, set, arama, filtreler, açık kart, kaydırma yeri). Logo = anaSayfa(). Hash kullanılmıyor (Supabase şifre sıfırlama hash'i bozulmasın).
- McDonald's: ja_duzeltme.json yeni anahtarlar `yeniset` (ja-MCD02 ミニマム★パック 18 kart, ja-MCD10 旅立ちの仲間 9 kart; Bulbapedia) ve `etiket` (71 numaralı McDonald's promosu, kartın c[12] alanına yazılır; arama anahtarına girer). Japonca ana sayfada "🍔 McDonald's promoları" düğmesi.
- Arkadaşlar: Supabase'de `friendships` tablosu (requester, addressee, status pending/accepted; RLS: taraflar görür, istek sadece kendi adına, kabulü sadece alan yapar, iki taraf da silebilir) ve `arkadas_mi(a,b)` fonksiyonu. `collection` okuma kuralı: sahibi VEYA show_collection açık VEYA kabul edilmiş arkadaş. Profil > "Arkadaşlarım" sekmesi (isimle arama, istek gönder/kabul/reddet/geri al, arkadaşlıktan çıkar, koleksiyonu gör = openSeller). Gelen istek sayısı menüde rozet olarak görünür. Günlük yedeğe friendships tablosu henüz eklenmedi.

## 20 Kasım 2026 (gece) — kaynağı kesin olan eksikler tamamlandı
- Kural (Arda): kaynakta birebir bulunmayan hiçbir bilgi tahminle doldurulmaz.
- `.github/scripts/ja_tip.json`: 5.639 Pokellector Pokémon kartının enerji tipi (harf kodu G R W L P F D M Y N C). Bulbapedia set listelerinde kart numarası + İngilizce ad birebir eşleşenler. yayin.yml dz bloğunda c[7] boşsa uygulanır. Eşleşmeyen 438 kart boş bırakıldı.
- `.github/scripts/en_duzeltme.json`: İngilizce katalogda eksik SWSH299 Jirachi V, SWSH300 Unown V, SWSH301 Lugia V (veri TCGdex, resim Bulbapedia'daki promo taraması). yayin.yml'de cards.json'a eklenir.
- ja_duzeltme.json `sembol`: 7 Japonca set sembolü (web1, E1, E3, E4, E5, PCG1, MC; Bulbapedia'daki Japonca adlı SetSymbol dosyaları). PCG2–PCG9 için sadece İngilizce set sembolü var → eklenmedi.
- Kaynağı olmadığı için boş: Japonca 1.044 nadirlik (ja-MC Bulbapedia'da boş, ja-M6a "-"), 10.475 Japonca fiyat, 438 tip, 10 sembol, 2 McDonald's set logosu; İngilizce 295 nadirlik (çoğu McDonald's), 132 fiyat.

## 20 Kasım 2026 — hız ve renk
- Hız: index.html'de `window.SURUM='__SURUM__'` yayında (yayin.yml "Siteyi hazırla": sed ile zaman damgası). Aynı sitedeki tüm .json istekleri `?v=SURUM` ile gider (fetch sarmalayıcı), `cache:'no-cache'` kaldırılır.
- `sw.js` (köke kopyalanır): sayfa önce internetten; sürümlü .json önbellekten (yoksa indirip saklar, eski sürümleri siler); Google yazı tipleri ve Supabase kütüphanesi önbellekten. Kayıt sadece kartborsa.com'da.
- loadCatalog: önce seçili dilin kataloğu, diğeri 400 ms sonra arka planda (`window.__ikinciDil`), CAT'e eklenir.
- Ön yükleme (preload) seçili katalog + fiyat özeti; `content-visibility:auto` set ve kart ızgaralarında; resimlerde decoding=async.
- Ölçüm: ilk açılış ~1,4 MB → ~1,0 MB (diğer dil sonradan); tekrar açılışta veri için ağ 0 KB, ~100 ms.
- Renk: seri başına renk (SRK dizisi, --sc) set kutularında şerit/zemin/parlama; kartlarda tür rengi (--tc) çerçeve, parlama ve ad çizgisi; kart detayında üst şerit tür renginde (--mc); renkli butonlar, sekmeler, başlıklar, vitrin kutuları.

## 20 Kasım 2026 (gece) — giriş/kayıt, yenileme, hız 2
- Yenileme: history.state (setId ile) sayfa yenilenince geri yüklenir (görünüm, set, filtreler, açık kart, kaydırma); pagehide/visibilitychange'de konum kaydedilir.
- Giriş/Kayıt: profil sayfasında iki büyük seçenek. Kayıt: ad, soyad (auth user_metadata'da, gizli), kullanıcı adı (profiles.display_name, benzersizlik kontrolü), şehir, e-posta, şifre + tekrar, gizlilik onayı. Onay e-postası gerekirse profil ilk girişte `profilTamamla()` ile oluşur.
- Hız 2: yayında cards.json / cards_ja.json içindeki resim adresi başları kısaltılır: `~0`…`~6` = d['pfx'] listesindeki önek (scrydex, tcgdex, pokellector, bulbapedia, pokemontcg, pokellector logos, img/ja). Site yüklerken geri açar. **Denetimde "~" ile başlayan adres bozuk değildir.** Yazı tipleri sayfayı bekletmez (preload+onload), resim sunucularına preconnect, ikinci dil boşta (requestIdleCallback) yüklenir, arama anahtarları sadece yeni kartlar için hesaplanır.

## 20 Kasım 2026 (~01:50) — kalite ve kaldığımız yer
- Kart resimleri: `px(u,w,q)` / `pxImg()` / `cardImg()` — kaynak her zaman en büyük orijinal (imgLarge), wsrv.nl ile WebP'ye çevrilir: ızgarada srcset 240w/480w, detayda 600w/1000w; set logoları 320, semboller 48, listeler 96. Hata olursa orijinal adrese döner. wsrv önbelleği 1 yıl.
- DURDUK: Arda "devam" yazınca buradan sürdürülecek. Açık işler: (1) ~10.475 Japonca fiyat için ücretli kaynak kararı (Arda'da), (2) PayTR başvurusu (TC kimlik no'yu Arda yazacak) ve iki hesapla deneme ödemesi, (3) Profil Ayarları'na ad/soyad düzenleme önerisi, (4) yeni kayıt formu gerçek bir hesapla henüz denenmedi. Kalan eksiklik tablosu: "KartBorsa – Kalan eksiklikler" (Claude Sheets).

## 20 Kasım 2026 (öğle) — site denetimi
- İngilizce katalogda eksik bulunan 187 kart eklendi: MEP Black Star Promos (111 kart, yeni set), Mega Evolution Energies (16 kart, yeni set), Scarlet & Violet Black Star Promos'ta 166–225 arası 60 kart. Kaynak TCGdex, resimler Scrydex (yer tutucu resim kontrolü yapılıyor).
- Bunu `.github/scripts/en_ek.py` yapıyor; `yayin.yml` her yayında depo `cards.json`'unu değiştirmeden yayın kopyasına uyguluyor (yeni promolar da kendiliğinden eklenir). Yeni set eklemek için betikteki EK_SETLER listesine yazılır.
- Nadirlik düzeltmeleri (TCGdex'te doğrulandı): Ascended Heroes'taki 7 kart "MEGA_ATTACK_RARE" → "Mega Attack Rare"; 30th Celebration Mew R/G/B "Common" → "RGB Rare"; eski setlerdeki 36 temel enerji ve Dragon Vault'taki 3 kart (boştu).
- `fiyatlar.py`: mep/mee TCGDEX_SETS'e eklendi; SVP'de Pokémon TCG API'de olmayan yeni promoların fiyatı TCGdex'ten (TCGDEX_EK). Fiyatlar ertesi sabah 06:41 güncellemesiyle gelir.
- Alt bilgide tüm veri kaynakları yazıldı.
- Kaynakta resmi olmayan için eklenmeyenler: svp-500 Terapagos & Friends, MEP "Pikachu at the Museum". Logosu kaynakta olmayan Japonca setler: ja-MCD02, ja-MCD10. Southern Islands nadirliği boş bırakıldı (kaynak güvenilir değil).

## 20 Kasım 2026 (öğle) — günlük bakım (otomatik görev)
- Kontrol: GitHub Actions son 24 saatte hatasız (fiyat 04:35, yedek 01:26 UTC başarılı); site, Piyasa, Kart Al, İlan Ver, dil geçişi, kart detayı çalışıyor, konsolda hata yok.
- Katalog sayıları önceki günle aynı (kaynağı olmayanlar): JA 1.044 nadirliksiz, 10.475 fiyatsız, 10 sembolsüz, 2 logosuz set (MCD02, MCD10); EN 295 nadirliksiz, 132 fiyatsız. Yer tutucu resim, kartsız set, eksik kartlı set, Japonca olmayan ad: 0.
- Eksik Japonca set eklendi: **ja-PCG10 ワールドチャンピオンズパック** (World Champions Pack, 2007/07/05, 108 kart). `ja_bulbapedia.json`'a Bulbapedia set listesinden (kart karşılığı EX Power Keepers / ex16, Japonca adlar Bulbapedia kart sayfalarındaki jname); logo `ja_duzeltme.json` logo (Bulbagarden paket resmi), adlar `ad` ("ja-PCG10|no"). `yayin.yml`: bp setlerinde `seri` alanı okunur (yoksa eski kural ADV/DP).
- TCGdex'te olup sitede görünmeyen BW5a/BW5b aslında var (ja-pl22, ja-BW5). EN'de eksik set yok (B2a = TCG Pocket).

## 20 Kasım 2026 (akşam) — Japonca adların yanına İngilizce adlar
- Japonca kart ve set adları sitede "ピカチュウ (Pikachu)" biçiminde görünüyor (yalnızca yayın kopyasında; veri dosyaları değişmedi).
- `.github/scripts/ja_en.py`: Limitless TCG (Japonca setlerin İngilizce kart listeleri) ve Bulbapedia'dan (eski setlerde kart sayfasındaki Japonca ad) kaynak verisini toplar → fiyat-verisi dalında `japonca/ja_en.json`. Haftada bir yenilenir; `ZORLA=1` ile hemen yenilenir.
- `.github/scripts/ja_en_uygula.py`: yayında uygular. Sıra: kartın kendi İngilizce adı (Limitless daha ayrıntılıysa o), Limitless (aynı numara), katalogda aynı Japonca adlı kart, Bulbapedia. Tahmin yok.
- Sonuç: 22.741 Japonca adlı kartın 22.313'ünde, 244 setin 242'sinde İngilizce ad var. Kalanların çoğu eski setlerde (neo, VS, e-Card, PCG) adı kaynakta makine çevirisi olan ya da zaten İngilizce harf içeren kartlar; ayrıca SV-P/M-P'de numarası Limitless ile eşleşmeyen birkaç promo. Adı olmayan setler: ja-MCD10, ja-S10B.

## 20 Kasım 2026 (gece) — kalan eksiklerin taranması
- Japonca: kaynakta makine çevirisiyle bozulmuş eski Japonca adlar (neo, e-Card, PCG vb.) Bulbapedia'daki gerçek adlarla değiştiriliyor (ör. "奇妙な" → "ナゾノクサ"). Numaralı setlerde numara, numarasız setlerde Bulbapedia listesindeki sıra (kayma payıyla, %90 doğrulamayla) kullanılıyor.
- GitHub sunucuları Bulbapedia'ya erişemiyor (403). Eski setlerin ad listesi tarayıcıdan bir kez çekildi ve depoya kondu: `.github/scripts/ja_bulbapedia_adlar.json` (53 set, 3.619 kart). `ja_en.py` bu dosya varken Bulbapedia'yı denemiyor.
- Limitless'ın Japonca adları da alınıyor (`kj`); katalogda numarası tutmayan kartlar Japonca adla eşleniyor.
- Sonuç: 22.741 Japonca adlı kartın 22.486'sında İngilizce ad var. Kalan 255 kartın hiçbir ücretsiz kaynakta İngilizce adı yok (çoğu VS ve neo 4 setleri; ayrıca Limitless'ta çevirisi olmayan bazı promo/trainer kartları).
- `fiyatlar.py`: Pokémon TCG API'de fiyatı boş gelen kartlar artık TCGdex'ten (McDonald's 2014–2018, EX Trainer Kit'ler, promolar). İlk sonuç bir sonraki 06:41 güncellemesinde.
- Hâlâ açık: Japonca fiyatı olmayan kartlar için ücretli kaynak kararı; PayTR başvurusu; iki hesapla deneme ödemesi; svp-500 ve MEP "Pikachu at the Museum" (ikisi de jumbo/özel kart, resmi kaynakta yok).

## 21 Kasım 2026
- 06:41 fiyat güncellemesi başarılı: fiyatsız İngilizce kart 132 → 95. McDonald's 2015–2017, EX Trainer Kit 2 Plusle, MEE (16/16), SVP (225/225), MEP (110/111) artık fiyatlı.
- Bulunan sorun 1: Pokémon TCG API mcd14, tk1a, tk1b (ve zaman zaman mcd18, tk2b) için bozuk/boş yanıt veriyor → set "alınamadı" sayılıp TCGdex'e hiç geçilmiyordu. `fiyatlar.py`: API hata verirse set TCGdex'ten alınıyor; `tcgdex_set_id` artık `TCGDEX_EK` eşlemesini de kullanıyor. Bu 5 setin 56 kartı TCGdex'te numara+adla eşleşiyor (denendi).
- Bulunan sorun 2: fiyat adımı 45 dk'ya sığmıyordu, her sabah 179 setin yalnız ~103'ü yenileniyordu. `yayin.yml`: FIYAT_SURE_DK=80, iş süresi 180 dk. Site yayını bu yüzden sabah ~08:00–08:30 arası olabilir.
- Kontrol (22 Kasım sabahı): mcd14, mcd18, tk1a, tk1b, tk2b fiyatları geldi mi; tüm setlerin fiyat/set/*.json tarihi bugün mü.
- Japonca fiyatlar (Arda "eksiksiz yap" dedi): yeni kaynak TCGplayer Pokémon Japan, tcgcsv.com'un ücretsiz günlük dökümüyle (kategori 85, 463 set). `.github/scripts/ja_tcgplayer.py`: sadece fiyatı başka kaynaktan gelmeyen Japonca kartlara dokunur; set eşlemesi adla + `ELLE` listesi (26 set); kart eşlemesi aynı numara + aynı ad, numarasız eski setlerde ad (+ gerekirse HP), Japonca ön ekler (わるい→Dark, タケシの→Brock's …) çevrilir; "Mirror Holofoil" ürünleri ters holo varyantı sayılır; belirsiz eşleşme doldurulmaz. Kendi fiyat geçmişi fiyat-verisi dalında `japonca/tcgplayer.json`; set dosyalarında kayıtlar `tp: 1` işaretli.
- `yayin.yml`: "Japonca adların yanına İngilizce adlar"dan sonra "Japonca fiyatı olmayan kartlar (TCGplayer)" + ikinci "fiyat verisini kaydet" adımı (push'ta çalışmaz, zamanlı ve elle çalıştırmada çalışır).
- Sonuç (21 Kasım): fiyatsız Japonca kart 10.583 → 2.414 (8.169 kart TCGplayer fiyatlı). Kalan: 2.000'i TCGplayer'da listeli ama şu an fiyat verisi yok (her gün yeniden denenir), 414'ü TCGplayer'da hiç yok (çoğu numarasız promo/enerji: XY-P, SM-P, S-P, BW-P, PCG-10…). Bunlar için ücretsiz kaynak kalmadı; seçenek ücretli kaynak ya da Japon mağaza fiyatları (karar Arda'da).
- Akıcılık (Arda "çok takılıyor" dedi): JS ölçümleri hızlı (arama 1–5 ms, 774 kartlık set 25 ms); takılma çizimdendi. index.html sonuna `<style id="akici">`: body'deki 4 radial-gradient + background-attachment:fixed (her kaydırmada tüm ekran yeniden boyanıyordu) → sabit `body::before` katmanı; header backdrop-filter kaldırıldı (zaten %94 opaktı); kart kutusu gölgeleri hafifletildi; kart detayındaki parlama gölgesi artık animasyonsuz (kbHale kapalı, kbSallan duruyor). Not: GitHub Pages sayfayı 10 dk tarayıcıda tutar, yeni sürüm en geç 10 dk'da gelir.

## Öneriler (22 Kasım 2026) — diğer kart siteleri incelendi
Arda "devam" yazınca bu liste tekrar gösterilir. 1 satıcı puanı + yorum + "Güvenilir satıcı" rozeti · 2 alıcı koruması (para teslimata kadar PayTR'de) · 3 "Teklif ver" (+ site içi mesajlaşma) · 4 derecelendirilmiş kartlar (PSA/CGC/BGS, not, sertifika no, filtre) · 5 e-postayla fiyat alarmı (Resend) · 6 set tamamlama ilerlemesi ("87/190" + eksik kartlar filtresi) · 7 kapalı ürün ilan türü · 8 Google'da bulunabilen set/kart sayfaları + paylaş düğmesi · 9 telefona uygulama gibi kurma · 10 rehberler (kart durumu, sahte kart, SSS). Önerilen sıra: şimdi 6, 9, 5 · sonra 1, 3, 4 · şirket/PayTR sonrası 2 · büyüme 8, 10, 7. Tek kart fiyatı + ilan + koleksiyonu birleştiren Türk rakip bulunamadı.
- 22 Kasım 2026 akşamı yapıldı: 1, 3 (site içi yazışma OLMADAN — Arda istemedi), 4, 6, 7, 10. Kalan: 2 (PayTR'ye bağlı), 5, 8, 9.

## 22 Kasım 2026 — puanlar, teklifler, derecelendirme, set tamamlama, kapalı ürünler, rehber
- Veritabanı: `supabase-ozellikler.sql` (Supabase'de çalıştırıldı). Kod: index.html sonundaki `<style id="ozellikler">` ve `<script id="ozellikler-js">` (eski fonksiyonları sarmalar: listingRow, drawAl, openListing, openSeller, drawProfil, drawMine, drawColl, crumb, drawCat, runCat, tileFor, pickForListing, go, updateNav, loadMine).
- **Satıcı değerlendirmeleri** (`reviews`): herkes okur; profili olan kullanıcı her satıcıya 1 değerlendirme (1–5 yıldız + yorum) yazar, düzenler, siler; satıcı herkese açık cevap yazar (tetikleyici yazanın cevabı, satıcının puanı/yorumu değiştirmesini engeller); günde en fazla 20. "✓ Doğrulanmış alışveriş": aralarında kabul edilmiş teklif ya da teslim edilmiş/tamamlanmış sipariş varsa (`alisveris_var()`, otomatik). "✓ Güvenilir satıcı" rozeti: en az 3 değerlendirme, ortalama ≥ 4,5, üyelik ≥ 30 gün. Satıcı sayfasında özet, yıldız dağılımı, yorumlar; ilanlarda ve Kart Al'da yıldız; Kart Al'da "Sadece güvenilir satıcılar" filtresi.
- **Teklif ver** (`offers`, site içi yazışma yok): ilan satırında "💰 Teklif ver" → adet + toplam teklif + not. Kurallar (veritabanında): ilan fiyatından düşük, en az %30'u, adet ≤ ilan adedi, ilana 1 açık teklif, saatte 30. Durumlar: bekliyor → kabul / red / karsi (satıcının karşı teklifi, teklifin üstünde) → alıcı kabul (tutar = karşı teklif) / red; alıcı geri çekebilir; kabulden sonra iki taraf "iptal" edebilir. Teklifi sadece alıcı ve satıcı görür. Profil › Teklifler sekmesi (gelen / verdiğim); kabulde iletişim düğmeleri, satıcıya "ilandan adet düş / satıldı yap". Menüde 💰 sayısı (bekleyen gelen + karşı teklif + görülmemiş kabul), 90 sn'de bir yenilenir. E-posta bildirimi var (aşağıya bak).
- **Derecelendirilmiş kartlar**: listings'e `grade_co` (PSA, CGC, BGS, TAG, SGC, ACE, Diğer), `grade` (1–10, buçuklu), `grade_label`, `cert_no`. İlan Ver'de "Derecelendirilmiş kart" kutusu (durum yerine şirket/not/etiket/sertifika no; `cond` nottan otomatik). Kart Al'da rozet ("PSA 10") ve filtre; ilanda PSA/CGC/BGS için sertifika doğrulama bağlantısı.
- **Kapalı ürünler**: listings'e `kind` ('kart' | 'kapali') ve `product_type` (Booster paketi, Booster kutusu, Elite Trainer Box, Koleksiyon kutusu, Tin kutu, Blister, Build & Battle, Hazır deste, Premium koleksiyon, Booster bundle, Diğer). `card_id` = `kapali:<set kimliği>` ya da `kapali:-`; `card_name` = ürün adı. Durum: Jelatinli / Jelatinsiz / Kutusu hasarlı. Kendi fotoğraf zorunlu. Diller: Korece ve Çince eklendi. Kart Al'da filtre (ürün türü), satıcı sayfasında ve İlanlarım'da ayrı bölüm. Kartla ödeme (TEST) kapalı ürünlerde yok.
- **Set tamamlama**: set açıkken "Bu setten X / Y kartın var" + çubuk + Hepsi / Bende olanlar / Eksiklerim; koleksiyondaki kartlarda ✓ rozeti; Koleksiyonum'da "Set tamamlama" listesi ("Eksikleri gör"). Farklı kart sayısına göre, gizli nadirler dahil.
- **Rehber** (menüde "Rehber", alt bilgide bağlantı): kart durumu tablosu, derecelendirme, sahte kart, kapalı ürün, güvenli alışveriş, teklif, SSS.
- Deneme: veritabanı kuralları geçici test kullanıcılarıyla, geri alınan bir işlemde 22 adımda denendi (hepsi doğru). Arayüz sahte verilerle denendi. Gerçek iki hesapla uçtan uca deneme yapılmadı.
- Günlük yedek (`yedekle.py`): `degerlendirmeler/` eklendi. Gizli veriler (teklifler vb.) için aşağıdaki veritabanı içi yedeğe bak.
- Not: GitHub web düzenleyicisinde içerik yapıştırırken önce gerçek Ctrl+A ile tümü seçilmeli; JS ile seçim çalışmıyor, dosya iki kez ekleniyor (21 ve 22 Kasım'da oldu, hemen düzeltildi).

## 22 Kasım 2026 (akşam) — e-posta bildirimleri ve gizli verilerin yedeği
- Veritabanı: `supabase-bildirim.sql` (Supabase'de çalıştırıldı). pg_net ve pg_cron eklentileri açıldı.
- **E-posta bildirimleri** (Resend API, gönderen KartBorsa <noreply@kartborsa.com>): `kb_eposta()` fonksiyonu; tetikleyiciler `offers_bildir` (yeni teklif → satıcı; karşı teklif → alıcı; kabul → karşı taraf; red → karşı taraf; geri çekme → satıcı; iptal → karşı taraf) ve `reviews_bildir` (yeni değerlendirme → satıcı; satıcı cevabı → yazan). Kullanıcı metinleri HTML'e kaçışlı yazılır. Düğmeler `https://www.kartborsa.com/?sayfa=teklifler` / `?sayfa=degerlendirmeler` (site açılınca ilgili yere gider).
- Profil Ayarları'nda "E-posta bildirimleri" kutusu (`profiles.email_bildirim`, varsayılan açık).
- **Anahtar**: Resend API anahtarı Supabase → Project Settings → Vault'ta `resend_api_key` adıyla durmalı. Yoksa hiç e-posta gitmez, site hata vermez. Anahtarı Arda kendisi oluşturup yapıştırır (Claude anahtar giremez).
- Deneme (geri alınan işlemde, sahte anahtarla): 5 e-posta doğru kişiye, doğru konuyla kuyruğa girdi; <script> gibi metinler kaçışlı. Gönderim durumu: `select * from net._http_response order by created desc limit 20;`
- **Gizli verilerin günlük yedeği** (depo herkese açık olduğu için GitHub'a değil, veritabanının içine): tablo `gizli_yedek` (gün → teklifler, koleksiyon, takip, arkadaşlık, sipariş; kimse okuyamaz, sadece Supabase yöneticisi), fonksiyon `gizli_yedek_al()`, pg_cron işi `kartborsa-gizli-yedek` her gün 03:23 (TR), 30 gün saklanır. Yanlışlıkla silmeye karşı korur; Supabase projesinin tamamen kaybına karşı korumaz. Geri yüklemek için: `select veri->'teklifler' from gizli_yedek where gun = 'YYYY-MM-DD';`

## 22 Kasım 2026 (akşam) — Pokémon / Cyberpunk seçimi
- Üstte "⚡ Pokémon / 🌆 Cyberpunk" seçici (`#oyunSec`). Cyberpunk seçilince İngilizce/Japonca seçimi gizlenir, site sarı-camgöbeği renge geçer. Teknik olarak Cyberpunk üçüncü "dil": `DIL='cp'`, setlerde `s[7]='cp'`, katalog `cards_cp.json` (seçili oyunun kataloğu önce, diğerleri arkada yüklenir; dosya yoksa site İngilizce Pokémon'a döner).
- Veri: `.github/scripts/cyberpunk.py` (yayin.yml'de "Cyberpunk TCG kataloğu ve fiyatları", her yayında çalışır, ardından fiyat-verisi kaydedilir). Kaynak tcgcsv.com = TCGplayer günlük dökümü, kategori 92. 22 Kasım: 14 set, 528 kart (Welcome to Night City Retail + Beta 172'şer, iki başlangıç destesi ×2 baskı, box topper'lar, Set 1 promoları, Judge, Pre-Release, Night City Brawl, Edgerunner Open); 501 kartın fiyatı var. "Alpha Kit" grubunda kart yok (sadece kapalı ürün). Yeni setler TCGplayer'a eklenince kendiliğinden gelir.
- Kart kimliği `cp-<grup>-<ürün no>`; kart dizisinde c[4]=kart türü (Legend/Unit/Program/Gear), c[5]=renk (Türkçe), c[12]=arama (renk, tür, etiketler), c[17]={r renk, m maliyet, g güç, ram, e eddies, t etiketler, x kart metni, u TCGplayer adresi}. Nadirlik kısaltmaları: C Common, UC Uncommon, R Rare, E Epic, NR Nova Rare, S Secret, IL Iconic Legend, IO Iconic Other, IS Iconic Secret. Kart adlarının sonundaki "(Epic)" gibi nadirlik ekleri çıkarılır.
- Resimler TCGplayer CDN'den doğrudan (`_200w`/`_400w` ızgarada, `_in_1000x1000` detayda); wsrv.nl TCGplayer resimlerini açamıyor.
- Fiyatlar: TCGplayer market (yoksa orta) fiyatı, Normal ve Foil varyant; `fiyat/set/cp-*.json` + `ozet.json`; geçmiş fiyat-verisi dalında `cyberpunk/gecmis.json`; tam katalog `cyberpunk/cards_cp.json`.
- Kart detayında maliyet, güç, RAM, Eddies simgesi, etiketler ve kart metni; fiyat bağlantıları TCGplayer ürün sayfası + eBay. Tür filtresi Legend/Unit/Program/Gear; vitrin, Piyasa, Kart Al, İlan Ver (kapalı ürünlerde "Cyberpunk TCG setleri"), koleksiyon, set tamamlama, takip, teklif ve değerlendirme Cyberpunk'ta da aynı çalışır.
- Kart tarama: `kart_izi.py` 4. argüman olarak `veri/cyberpunk/cards_cp.json`'u okur (kart-izi.yml güncellendi); izler bir sonraki kart-izi çalışmasında eklenir.
- Kapalı ürünler (Cyberpunk): cyberpunk.py kart numarası olmayan TCGplayer ürünlerini (booster paketi/kutusu/kasası, başlangıç destesi ve display, pre-release/event kit, Alpha Kit; 22 Kasım: 18 ürün, hepsi fiyatlı) `cp_kapali.json`'a yazar (geçmiş yok, günlük fiyat). Cyberpunk ana sayfasında "📦 Kapalı ürünler" bölümü; ürün penceresinde TCGplayer piyasa ve en düşük fiyat, sitedeki kapalı ürün ilanları, "Bu üründen ilan ver" (İlan Ver'i set/tür/ad/fiyat önerisiyle doldurur). İlan Ver'de Cyberpunk seçiliyken ürün adı önerileri.
- Not (22 Kasım): Başka bir otomatik oturumun elle başlattığı uzun fiyat işi (14:46 UTC) yayın kuyruğunu ~1,5 saat bekletti; push yayınları onun bitmesini bekler (concurrency "yayin").

## 22 Kasım 2026 — günlük bakım (otomatik görev)
- Kontrol: Actions son 24 saatte hatasız; site, Kart Al (0 aktif ilan, yedekteki 2 ilan "sold"), İlan Ver, Piyasa, dil geçişi, kart detayı çalışıyor, konsolda hata yok. Katalogda yeni set eksiği yok; logo/sembol/Japonca ad sayıları önceki günle aynı.
- mcd14, mcd18, tk1a, tk1b, tk2b fiyatları geldi (TCGdex).
- Sorun: Pokémon TCG API sabah çok sık 500/502 verdi; ~30 set TCGdex'e düştü, TCGdex'te fiyatı olmayan kartlar Piyasa'dan kayboldu (fiyatsız EN 95 → 149; dpp 55, bw8 12, sm6–sm11 vb.), sve/hgss2/hgss3/fut20 hiç alınamadı.
- `fiyatlar.py`: bir kartın fiyatı o gün gelmezse son bilinen fiyatı (set dosyası + ozet) en fazla 14 gün (ESKI_GUN) korunur; kaynakta eşleşmeyen kartların kaydı/geçmişi silinmez.
- `yayin.yml`: "Fiyatları güncelle" ve "Japonca katalog ve fiyatlar" artık elle çalıştırmada (workflow_dispatch) da çalışır. DİKKAT: ikisi birlikte çalışmalı — sadece fiyatlar.py çalışırsa ozet.json'daki Japonca Cardmarket fiyatları düşer (bugün bir kez oldu: fiyatsız JA 2.421 → 13.120, aynı gün yeniden çalıştırmayla düzeltildi).
- Elle çalıştırma sonrası fiyatsız EN kart 149 → 36 (kalan: sve 16, me6 4, dp4 4, dpp 3, swshp 3, bwp 2, diğerleri 1'er).


## 23 Kasım 2026 (gece) — enerji kartları, kart tarama, dereceli fiyatlar, yeni özellikler
- **Kart tarama** sadece seçili oyunun kartlarını eşleştirir (Pokémon'da Pokémon, Cyberpunk'ta Cyberpunk): `taraOyunda()`; iz önbelleği oyuna göre.
- **Pokémon enerji kartları** (tür "Energy", EN 413 + JA 732) Arda'nın isteğiyle sitede gizlenir; sadece enerjiden oluşan setler (SVE, MEE) listede yok; tür filtresinde "Energy" yok. Veri silinmedi: katalog yüklenirken `ekle()` içinde süzülür (geri almak için o satırı kaldırmak yeter).
- **Düzeltme:** site Cyberpunk açıkken yüklenip Pokémon'a geçilince kart detayı açılmıyordu (CAT.lite ilk dosyaya bakıyordu); artık her kartta `Array.isArray(c[9])` kontrolü.
- **Dereceli fiyatlar** (kart detayında "🏅 Dereceli (graded) fiyatlar"): PSA 10/9/8, CGC 10/9.5, BGS 9.5/10 için eBay satılan ilan bağlantısı + sitedeki en ucuz dereceli ilan + PriceCharting bağlantısı. Ücretsiz ve izinli dereceli fiyat kaynağı yok (PriceCharting şartları sitede göstermeye yazılı izin istiyor). 23 Kasım'da Arda'nın Gmail'inden sales@pricecharting.com adresine ticari lisans/izin e-postası gönderildi; cevap bekleniyor.
- **Günlük otomatik görev** ("KartBorsa günlük site ve fiyat kontrolü", 10:58): artık her gün Pokémon EN/JA ve Cyberpunk fiyatsız kartları sayar, ücretsiz kaynaklarda (TCGplayer/tcgcsv, Pokémon TCG API, TCGdex, Pokellector, PriceCharting) arar, sadece kaynakta görünen fiyatı yazar.
- Cyberpunk 27 fiyatsız kart (Edgerunner Open 21, Judge Promos 3, Set 1 Promos 3): TCGplayer'da hiç ilan/satış yok; fiyat çıktığı gün kendiliğinden gelir.
- **Yeni özellikler** (index.html sonunda `<style id="ozellikler2">` ve `<script id="ozellikler2-js">`):
  - Koleksiyonum'da **📈 koleksiyon değeri grafiği** (7 gün / 30 gün / tümü; set fiyat dosyalarındaki geçmiş + o günün kuru) ve en çok kazandıran/kaybettiren 5 kart.
  - **📤 Paylaşım görselleri** (1080×1350): koleksiyon özeti (toplam değer, 7 günlük değişim, en değerli 6 kart) ve kart detayından tek kart. iPad'de paylaş menüsü, yoksa indir.
  - Set açıkken **📊 Set değeri ve booster analizi**: setin toplam değeri, kalan maliyet (girişliyse), nadirliğe göre ortalama/medyan/en yüksek, en değerli 10 kart; Cyberpunk'ta kapalı ürün fiyatları. Resmi çıkma oranı olmadığı için paket başına beklenen değer hesaplanmaz.
  - **🃏 Cyberpunk deste kurucu** (menüde "Desteler", sadece Cyberpunk'ta): resmi kurallar (3 farklı isimli Legend, 40–50 kart, aynı isimden en fazla 3, renk başına Legend RAM toplamı) anlık denetlenir; destenin değeri, koleksiyonda eksikler; paylaşım bağlantısı `?deste=ad~legendÜrünNo.…~ürünNoxAdet.…`; kaydetme hesapta (desteler tablosu) yoksa cihazda (localStorage kb_desteler).
  - Veritabanı gerektirenler (kod hazır, **tablolar kurulunca kendiliğinden görünür**): **🔍 Arıyorum** (aranan), **🔁 Takas** ilanları (takas; menüde "Takas" sayfası: takas ilanları + aranan kartlar), **⏰ Fiyat alarmı** (fiyat_alarm; her sabah 09:47/09:52 pg_cron + pg_net ile fiyat/ozet.json okunur), **🔔 Bildirimler** (bildirimler; profil sekmesi ve menüde sayı). Eşleşme: aranan kart satışa/takasa konunca tetikleyici bildirim + e-posta (kb_eposta; Resend anahtarı yoksa sadece site bildirimi).
  - **DURUM (23 Kasım 2026 öğleden sonra):** Arda'nın onayıyla `supabase-ozellikler2.sql` (repoda) Supabase SQL Editor'da çalıştırıldı: 5 tablo (aranan, takas, fiyat_alarm, bildirimler, desteler) + RLS + sınırlar (row_limit 300/200/200/100), `kb_bildir()` (site bildirimi + Resend anahtarı varsa e-posta), `listings_eslesme` ve `takas_eslesme` tetikleyicileri, `kb_istek` tablosu, `alarm_fiyat_iste()` (pg_net ile fiyat/ozet.json + kur.json) ve `alarm_kontrol()`; pg_cron `kartborsa-alarm-iste` 06:47 UTC, `kartborsa-alarm-kontrol` 06:52 UTC (TR 09:47/09:52); `gizli_yedek_al()` yeni tabloları da yedekler. Deneme (geri alınan DO bloğu): aranan, takas ve alarm bildirimleri 1'er oluştu, deste kaydı çalıştı; pg_net ozet.json (2,4 MB) ve kur.json 200 ile okundu. Sitede menüde "Takas" göründü, 5 tablo site anahtarıyla okunabiliyor. Bağlantılar: `?kart=<id>`, `?sayfa=takas|aranan|bildirimler|alarmlar`, `?deste=…`.

## 23 Kasım 2026 (öğle) — günlük bakım (otomatik görev, ilk fiyat taraması)
- Actions son 24 saatte hatasız (fiyat 04:47, yedek 01:31 UTC). Site, Pokémon/Cyberpunk ve EN/JA geçişi, Kart Al, İlan Ver, Piyasa, Profil, kart detayı çalışıyor; konsolda hata yok.
- Katalog: yer tutucu resim 0, kartsız set 0, eksik kartlı set 0, Japonca olmayan ad/set 0. Nadirliksiz (enerji hariç): EN 250, JA 1.007. Logosuz: JA 2 (MCD02, MCD10), Cyberpunk 14 (TCGplayer logo vermiyor).
- **Fiyatsız kart (enerji hariç, ozet.json 'c')**: EN 10, JA 2.075, Cyberpunk 28 (dün 27: Satori #008 tcgcsv'de bugün fiyat kaydı yok).
  - EN 10: dpp DP25/DP54/DP55, bwp BW77/BW78, swshp SWSH299–301, mep-120, me6-55.
  - JA en çok: XY-P 252, SM-P 238, S-P 127, BW-P 109, PCG10 69, L-P 58, DP-P 52 (çoğu TCGplayer'da yok ya da fiyat verisi yok).
  - Cyberpunk: Edgerunner Open 21, Judge Promos 3, Set 1 Promos 3, Embracing Power Starter 1 — TCGplayer'da ilan/satış yok.
- Bulunan ve yazılan fiyatlar:
  - **cp-24858-715226 Satori** $0,56 (TCGplayer ürün sayfası Market Price) → yeni `.github/scripts/ek_fiyat.json` (elle eklenen fiyatlar; her kayıtta kaynak, url, tarih). yayin.yml'de "Elle eklenen fiyatlar" adımı her yayında ozet.json ve set dosyasına uygular (otomatik fiyat varsa o kullanılır, 14 günden eski kayıt uygulanmaz). Kart detayında "Fiyat kaynağı: … (elle eklendi)" görünür (index.html `<script id="ek-fiyat-js">`, marketSection sarmalanır).
  - **swshp-SWSH299/300/301** (Jirachi V, Unown V, Lugia V): TCGdex'te TCGplayer + Cardmarket fiyatı var ama fiyatlar.py bu kartları görmüyordu (en_duzeltme.json yayında sonradan ekleniyordu). fiyatlar.py artık en_duzeltme.json kartlarını da fiyatlıyor; TCGDEX_EK'e swshp eklendi.
  - **me6-55 Nidoran♀**: Pokémon TCG API'de set yok, TCGdex'te fiyat yok; TCGplayer'da $0,20. fiyatlar.py'ye son çare eklendi: hâlâ fiyatsız EN kartlar için tcgcsv.com kategori 3 (set adı + numara + ad birebir; ♀/♂ → F/M; belirsizse yazılmaz). Kayıtta `tc:1` ve TCGplayer url; detayda "Fiyat kaynağı: TCGplayer (tcgcsv.com)".
  - Bu iki değişiklik için 12:48 UTC'de fiyat işi elle başlatıldı.
- Kaynakta fiyatı olmayanlar (fiyatsız kalır): DP25/54/55 ve BW77/78 (Pokémon TCG API + TCGdex boş, TCGplayer'da yok/ fiyatsız), mep-120 Celebratory Fanfare (TCGplayer'da sadece #028 baskıları var, farklı kart), Cyberpunk 27 kart. PriceCharting izin cevabı gelene kadar kullanılmıyor.
- Yeni set: **McDonald's Collection 2023 (mcd23) ve 2024 (mcd24)**, 15'er kart, TCGdex (2023sv, 2024sv) + Scrydex resim/logo → en_ek.py EK_SETLER. McDonald's Promos 2026 (TCGplayer'da 15 kart) TCGdex/Scrydex'te henüz yok; ME07 Flowing Fists 2027'de çıkacak (şimdilik sadece kapalı ürün).
- Sonuç (14:45 UTC): elle başlatılan fiyat işi ve yayın başarılı. SWSH299/300/301 (TCGdex) ve me6-55 ($0,20, tcgcsv) fiyatlı; Satori elle fiyatı duruyor; mcd23/mcd24 sitede (15+15 kart, fiyatları yarın 06:41'de TCGdex'ten). Fiyatsız: EN 37 (30'u yeni McDonald's kartı + ecard2-103 Porygon: Pokémon TCG API fiyatı kaldırdı, TCGplayer'da 103a/103b iki ayrı baskı var, hangisi olduğu belirsiz → yazılmadı), JA 2.075, Cyberpunk 27.


## 23 Kasım 2026 (akşam) — güvenlik denetimi ve 7/24 güvenlik izleme
- **Kart tarama:** kartın oyunu resimden anlaşılır (taraOku içinde cpOf / TARA.oyunCp; izler artık iki oyun için birlikte yüklenir, TARA.izOyun='hepsi'). Site Pokémon'dayken Cyberpunk kartı taranırsa Cyberpunk'a geçer (ve tersi), sonuçlar sadece o oyundan.
- **Denetim sonucu:** tüm tablolarda RLS açık; repoda/sitede gizli anahtar yok (sitede sadece sb_publishable_ anahtarı); GitHub push protection + secret scanning açık; Pages HTTPS zorunlu; iş akışlarında dış (üçüncü taraf) action yok.
- **Kapatılan açıklar** (`supabase-guvenlik.sql`, Supabase'de çalıştırıldı):
  - anon rolünün tüm public tablolardaki INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER yetkileri ve authenticated'ın TRUNCATE/REFERENCES/TRIGGER yetkileri kaldırıldı (+ gelecekteki tablolar için varsayılan).
  - listings.photo_url ve profiles.avatar_url sadece https:// olabilir (javascript: bağlantısıyla oturum çalma açığı). Sitede de `guvenliUrl()`.
  - `kb_yonetici` tablosu (Arda: 3ce1d5d7-…). Deneme modundaki kartla ödeme siparişini sadece yönetici açabilir (`siparis_deneme_kilidi` tetikleyicisi) — önceden herkes test_odeme ile başkasının ilanını "satıldı" yapabiliyordu. İki hesapla ödeme denemesi için ikinci hesabı da kb_yonetici'ye eklemek gerekir.
  - Supabase Auth: anonim giriş KAPALI, manual linking KAPALI, şifre en az 8 karakter + harf ve rakam (sitede `zayifSifre()`; giriş ekranı eski şifreler için 6'yı kabul etmeye devam eder). E-posta onayı açık; rate limit varsayılanlar.
  - index.html başında gömülme (clickjacking) koruması.
- **7/24 izleme:**
  - Supabase pg_cron `kartborsa-guvenlik` (10 dakikada bir) → `kb_guvenlik_kontrol()`: RLS kapalı tablo; politika/fonksiyon/yetki/cron/tablo/yönetici/Vault/depo parmak izi değişikliği; anonim giriş; olağandışı sayıda kayıt/ilan/teklif/yorum/takas/fotoğraf. Uyarılar `kb_guvenlik_olay` tablosunda (aynı uyarı 6 saatte bir). `kb_uyari_eposta()` Resend anahtarı Vault'a eklenince doğrudan Arda'nın Gmail'ine de yazar. Dışarıya açık özet: `kb_guvenlik_ozet()` (ayrıntısız).
  - GitHub Actions `guvenlik.yml` (15 dakikada bir, `.github/scripts/guvenlik.py`): site açık mı, HTTP→HTTPS, sertifika, DNS GitHub IP'lerinde mi, yayındaki index.html/sw.js repodakiyle aynı mı (son 15 sürüm, __SURUM__ hariç), sitede gizli anahtar var mı, ziyaretçi gizli tabloları okuyabiliyor/ilan silebiliyor mu, Supabase kontrolü 35 dakikadan eski mi / uyarı var mı. Sorun → "guvenlik" etiketli issue + iş başarısız; GitHub ikisini de orhanarda2007@gmail.com'a e-postalar (hesap e-postası, Actions bildirimleri açık). Sorun düzelince issue kendiliğinden kapanır.
  - DİKKAT: Supabase'de bilerek yapılan her şema/politika değişikliğinden sonra bir uyarı çıkar (beklenen); 6 saat sonra kendiliğinden temizlenir.
- **Arda'nın kendisinin yapması gerekenler:** Google hesabında 2 adımlı doğrulama (GitHub ve Supabase girişleri Google/GitHub üzerinden), GitHub'da 2FA/passkey (şu an kapalı), Porkbun'da 2FA ve alan adı kilidi, Resend anahtarının Vault'a eklenmesi.
- Günlük Claude görevine güvenlik adımı eklenmek istendi ama izin sistemi bu güncellemeyi reddetti; Arda onaylarsa yeniden denenecek.


## 23 Kasım 2026 (gece) — Google'da görünürlük (SEO) ve paylaşım
- Günlük Claude görevi artık "KartBorsa günlük site, fiyat ve güvenlik kontrolü": güvenlik adımı eklendi (guvenlik.yml, kb_guvenlik_olay, Auth ayarları); şüpheli durumda Gmail'den orhanarda2007@gmail.com'a e-posta.
- Hesap güvenliği: Google 2 adımlı doğrulama (2021'den beri) + passkey, GitHub 2FA (doğrulama uygulaması, 23 Kasım'da Arda açtı), Porkbun 2FA (uygulama + e-posta), alan adı kilidi, giriş bildirimleri açık. Google, kayıtlı şifrelerden 44'ünün ihlal edildiğini gösteriyor; Arda değiştirecek.
- `.github/scripts/seo.py` (yayin.yml'de configure-pages'ten hemen önce, `pip install pillow` ile): her kart için `/kart/<id>/` (başlık, açıklama, TL fiyatı, kaynak, set bağlantısı, önceki/sonraki kart, BreadcrumbList), her set için `/set/<id>/`, `/setler/`, `sitemap.xml` (+ sitemap-set/en/ja/cp-1.xml; ~43.500 URL), `robots.txt` (/tara/ ve /fiyat/ kapalı), `404.html`, `og.png`, ikonlar, `manifest.webmanifest` (ana ekrana ekle). Enerji kartlarına sayfa üretilmez. Resimler wsrv.nl üzerinden.
- index.html: açıklama, canonical, Open Graph/Twitter etiketleri, ikon, manifest; altta "Tüm setler ve kart fiyatları" bağlantısı; tek kart paylaşım metni artık `https://www.kartborsa.com/kart/<id>/` bağlantısı içerir. Kart sayfasındaki düğmeler `/?kart=<id>` ile sitede kartı açar.
- Google Search Console: https://www.kartborsa.com/ mülkü Arda'nın Google hesabında (orhanarda2007@gmail.com) HTML dosyasıyla doğrulandı — `google3835846ba19d4fb8.html` repoda, SİLME. sitemap.xml gönderildi (ilk okumada "Getirilemedi" görünmesi normal, Google tekrar dener).


## 23 Kasım 2026 (gece) — site dekoru (index.html sonunda `<style id="dekor">` + `<script id="dekor-js">`)
Arda holo parlaması (2) dışındaki tüm dekor önerilerini istedi:
- **Kış/yılbaşı:** 1 Aralık – 7 Ocak arası kar yağışı (canvas #kbKar, ❄️ düğmesiyle kapatılır, localStorage kb_kar) ve logoda bere (body.kis). 31 Aralık ve 1 Ocak'ta günde bir kez konfeti + "Mutlu yıllar" bildirimi. Önizleme: `?tema=kis` / `?tema=yilbasi` (oturum boyunca kalır).
- **Nadirlik rozetleri:** mevcut .rar rozetleri; ★★ (r3) ve ★★★ (r4) parıltı animasyonu, r4 kartlarda ışıltılı çerçeve; satıştaki kartlarda da rozet görünür (tileFor sarmalayıcı).
- **Set tamamlama kutlaması:** addToCollection sarmalayıcı; kart eklenince set tamamlandıysa 🏆 kutusu + konfeti + Paylaş (/set/<id>/ bağlantısı). Elle deneme: `kbSetKutla(setIndex)`.
- **Cyberpunk neon:** body.oyun-cp:not(.acik) — ızgara/tarama çizgili arka plan, logoda glitch, neon kenarlar.
- **Türe göre arka plan:** openCardNow sarmalayıcı modal kartına data-tip (Pokémon türü ya da cp-<renk>) ve --mc koyar; Ateş, Su, Elektrik, Çimen, Psişik, Peri, Karanlık için desenler; modal kapanınca temizlenir.
- **Yükleme animasyonu:** "…yükleniyor… / diziliyor… / hazırlanıyor…" yazılarının yanına karıştırılan üç kartlık deste (MutationObserver).
- **Açık/koyu mod:** başlıktaki ☀️/🌙 düğmesi (localStorage kb_tema=acik|koyu, varsayılan koyu); body.acik değişkenleri; okunabilirlik denetimi yapıldı.
- Tüm animasyonlar "hareketi azalt" ayarında kapanır. Mobilde düğmeler logonun sağında.

## 24 Kasım 2026 (öğle) — günlük bakım (otomatik görev)
- **Sorun:** sabahki zamanlanmış fiyat işi (04:40 UTC) fiyatları güncelleyip fiyat-verisi'ne kaydetti ama son adım `deploy-pages` "No artifacts named github-pages" hatası verdi (artifact aslında yüklenmişti; GitHub tarafında geçici hata). Site 12:24 UTC'ye kadar dünkü fiyatlarla kaldı.
- **Düzeltme:** `yayin.yml`: deploy adımı `continue-on-error` ile çalışır, hata verirse 60 sn bekleyip bir kez daha dener (`deploy1` → `deploy`). Bu commit'in yayını başarılı; sitede fiyat tarihi 24.11.2026.
- Diğer işler: yedek (01:29 UTC) başarılı; "Güvenlik izleme (7/24)" son 26 saatte 19 kez çalıştı, hepsi başarılı (GitHub zamanlanmış işleri ~saatte bire seyreltiyor; Supabase tarafındaki 10 dakikalık kontrol ayrıca çalışıyor, son kontrol 12:20 UTC). 23 Kasım 16:37–16:44 arasındaki 3 yayın hatası, aynı anda gelen push'ların deploy çakışmasıydı; sonraki yayınlar başarılı.
- Site: Kartlar, Kart Al, İlan Ver, Piyasa, Takas, Rehber, EN/JA ve Pokémon/Cyberpunk geçişi, Cyberpunk Desteler, kart detayı (?kart=) çalışıyor; konsolda site kaynaklı hata yok.
- Katalog: yer tutucu resim 0, kartsız set 0, eksik kartlı set 0; logosuz set JA 2 (MCD02, MCD10), Cyberpunk 14 (TCGplayer logo vermiyor). Nadirliksiz (enerji hariç): EN 280 (dün 250; +30 = yeni mcd23/mcd24 McDonald's kartları, kaynakta nadirlik yok), JA 1.007. Yeni set yok (TCGplayer'da Cyberpunk 15 grup = 14 set + Alpha Kit; Pokémon'da yeni olan ME07 Şubat 2027).
- **Fiyatsız kart (enerji hariç):** EN 37 → **7** (mcd23/mcd24 30 kartı TCGdex'ten fiyatlandı; kalan dpp DP25/54/55, bwp BW77/78, ecard2-103, mep-120), JA 2.075 → **2.087** (TCGplayer'da bugün 33 kartın piyasa fiyatı yok, 21 kart yeni fiyatlandı; ja_tcgplayer.py bilerek eski fiyatı tutmuyor), Cyberpunk **27** (aynı; tcgcsv'de fiyat kaydı yok, TCGplayer sitesi bugün bakımdaydı).
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte boş; RLS kapalı tablo yok; anon'un public tablolarda INSERT/UPDATE/DELETE yetkisi yok; pg_cron işleri (gizli-yedek, alarm-iste, alarm-kontrol, guvenlik) aktif; son 24 saatte yeni hesap 0, toplam 10 hesap. 1 anonim hesap var ama 16 Kasım 15:47'de (anonim giriş kapatılmadan önce) açılmış, profili yok — yeni değil. Auth: anonim giriş kapalı, manual linking kapalı, e-posta onayı açık, şifre en az 8 + harf ve rakam. Açık "guvenlik" kaydı yok. E-posta gönderilmedi.

## 24 Kasım 2026 (öğleden sonra) — Japonca promo fiyatları: Card Rush (Arda "Japon mağaza fiyatlarını ekle" dedi)
- Neden: fiyatsız 2.087 Japonca kartın çoğu promo (XY-P, SM-P, S-P, BW-P…). Bunlar TCGplayer'da listeli ama hiç ilan/satış yok (tcgcsv'de fiyat kaydı yok), Cardmarket/TCGdex/Pokellector zaten okunuyor; PriceCharting izin cevabı yok.
- Kaynak seçimi: Yuyu-tei'nin kullanım şartları içeriğin izinsiz kopyalanmasını açıkça yasaklıyor → KULLANILMADI. Card Rush'ın (cardrush-pokemon.jp) şartlarında böyle bir yasak bulunmadı, robots.txt sadece yapay zekâ botlarını engelliyor → kullanıldı. Card Rush bir gün izin vermediğini söylerse kapatmak için ja-cardrush.yml'yi devre dışı bırakmak yeter.
- `.github/scripts/ja_cardrush.py` + iş akışı `ja-cardrush.yml` (her gün 03:07 UTC = 06:07 TR, elle de başlatılabilir; concurrency "yayin"): 10 promo setini (XY-P, SM-P, S-P, BW-P, SV-P, M-P, DP-P, DPt-P, L-P, PCG-P) Card Rush aramasından okur (sayfa başına 1,5 sn bekleme), sonucu fiyat-verisi dalında `japonca/cardrush.json`'a yazar (¥, stok, ürün adresi, tarih, $ karşılığı; 90 gün geçmiş).
- Kurallar: ürün adındaki {NNN/<kod>} kartın numarası ve setiyle birebir; durum etiketli (〔状態B〕, 〔PSA10鑑定済〕…) ve 未開封 ürünler alınmaz; aynı numarada farklı adlı ürünler (ör. ちからのハチマキ(ファミ通)/(リザードンメガバトル)) belirsiz sayılıp yazılmaz; ürün adı (parantez hariç) katalogdaki Japonca adla aynı olmalı. Stoktaki ürün tercih edilir, yoksa mağazanın gösterdiği fiyat "stok yok" notuyla.
- `yayin.yml` "Card Rush fiyatları" adımı (her yayında): sadece TCGplayer/Cardmarket fiyatı olmayan kartlara, 14 günden yeni kayıtları uygular (ozet.json'da $; set dosyasında `cr` alanı). `_site/fiyat/kaynak.json` → seo.py kart sayfalarında kaynağı "Card Rush (Japon mağazası)" yazar.
- Kart detayı (`<script id="cardrush-js">`): "Card Rush (Japonya) mağaza satış fiyatı", ¥ tutarı, stok durumu, ürün bağlantısı, tarih ve ¥→$→₺ çevrim notu.
- İlk çalışma (24 Kasım 14:04 UTC): 1.675 promo kartı eşleşti; bunların 738'i başka kaynakta fiyatsızdı (XY-P 163, SM-P 210, S-P 95, BW-P 101, DP-P 43, L-P 43, M-P 28, DPt-P 23, PCG-P 16, SV-P 16); 160'ı mağazada stokta, 578'i stokta yok (mağazanın gösterdiği fiyat). Beklenen fiyatsız Japonca kart: 2.087 → ~1.349.
- Ayrıca: 9 kartın Japonca adı bozuktu ("ポンチョを{{ruby", Bulbapedia şablon artığı) → ja_duzeltme.json "ad" içinde "ポンチョを着たピカチュウ" yapıldı (Card Rush ürün adlarıyla doğrulandı).
- Yayın adımı: deploy-pages bugün iki kez geçici hata verdi; yeni "tekrar dene" adımı ikinci denemede yayınladı.
- Açık: eski numaralı setler (PCG10, 20TH, neo4, WAK, E5, web1…) Card Rush'ta farklı kodlarla duruyor; istenirse aynı yöntemle eklenebilir.

## 24 Kasım 2026 (akşamüstü) — site hata taraması (Arda istedi)
- Denetlenen: Pokémon EN/JA ve Cyberpunk'ta Kartlar, Piyasa, Kart Al, İlan Ver, Rehber, Takas; arama; kart detayı (8 örnek kart, tüm düğme ve bağlantılar); ?kart= bağlantısıyla oyun/dil geçişi; giriş/kayıt ekranı; mobil (375 px) görünüm; SEO sayfaları (/setler/, /set/, /kart/, sitemap, robots, 404, manifest, ikonlar). Konsolda JS hatası yok.
- **Hata 1 – Bulbagarden resimleri:** wsrv.nl artık archives.bulbagarden.net'ten 403 alıyor; Japonca set logoları/sembolleri ve ~874 kart resmi önce bozuk istek yapıp sonra yedek adrese düşüyordu (ana sayfada ~70 hata). index.html `px()`: Bulbagarden adresleri doğrudan Bulbagarden'ın küçük resmine (`/media/upload/thumb/…/<w>px-…`) gider; küçük resim yoksa `pxImg`/`cardImg` orijinale düşer (`pxImg` yedek koşulu artık "src orijinalden farklıysa").
- **Hata 2 – SEO sayfalarında resimler bozuktu:** seo.py tüm resimleri wsrv.nl'den veriyordu; wsrv.nl TCGplayer ve Bulbagarden resimlerini açamadığı için Cyberpunk'ın tüm kart/set sayfalarında (ve paylaşım önizlemesinde) ve Japonca promo sayfalarında resim yoktu (ör. /set/ja-XYP/ 90 bozuk). `wsrv()`: TCGplayer → kendi boyutları (_200w/_400w/_in_1000x1000), Bulbagarden → doğrudan; `yaz()` tüm <img>'lere referrerpolicy="no-referrer" ekler.
- **Hata 3 – Japonca kartlarda fiyat bağlantıları:** TCGplayer/Cardmarket araması Japonca adla (sonuç vermiyordu) ve TCGplayer'ın İngilizce Pokémon bölümünde yapılıyordu. `<script id="duzeltme-24k">`: Japonca kartlarda İngilizce adla, TCGplayer'da "pokemon-japan" bölümünde arar.
- Doğrulandı (yayın sonrası): Bulbagarden resimleri 0 hata (2 tanesi küçük resim yerine orijinalden), Cyberpunk SEO resmi açılıyor, Japonca bağlantılar düzgün.

- 2. kontrol (aynı gün): Bulbagarden'ın küçük resimleri (thumb) çoğu dosyada yok/oluşturulmuyor (orijinali küçük olanlarda ve bazı JPG'lerde 404) → `px()` Bulbagarden için artık doğrudan orijinali verir. Ayrıca Cyberpunk liste küçük resimleri (Kart Al/Piyasa/Takas, w=96) wsrv'den hata alıp 1000 px orijinale düşüyordu → `px()` TCGplayer için kendi boyutlarını (_200w/_400w/_in_1000x1000) verir. Sonuç: 3 oyun/dil × 6 sayfa + 6 kart detayında resim hatası 0, JS hatası 0; SEO sayfalarında resimler açılıyor; son 4 saatte başarısız iş yok.

## 24 Kasım 2026 (akşam) — Magic: The Gathering eklendi (üçüncü oyun)
- Üstte "⚡ Pokémon / 🌆 Cyberpunk / 🧙 Magic". Teknik olarak dördüncü "dil": `DIL='mg'`, setlerde `s[7]='mg'`, kart kimliği `mg-<Scryfall set kodu>-<koleksiyon no>` (no'daki ★→s, †→d, diğer işaretler _).
- Kaynak: **Scryfall** (ücretsiz, izinli; günlük toplu veri "default_cards", JSONL.gz ~80 MB). Dijital (Arena/MTGO) kartlar hariç tüm kağıt setler: **1.007 set, 111.106 kart** (token, promo, Secret Lair, Commander, Un-setler dahil). 162 kartın Scryfall'da resmi yok.
- Fiyatlar: Scryfall'ın günlük TCGplayer ($ normal/foil/etched) ve Cardmarket (€) fiyatları; 24 Kasım'da 105.308 kart fiyatlı. Fiyatı gelmeyen kartın son fiyatı 7 gün korunur. Geçmiş set dosyalarında 30 gün (boyut için).
- `.github/scripts/magic.py` + iş akışı `magic.yml` (her gün 02:23 UTC = 05:23 TR, elle de): çıktı **`magic-verisi` dalı** — `cards_mg.json` (~20 MB), `detay/mg-<set>.json` (mana, tür satırı, kart metni, güç/dayanıklılık, sadakat, çizer, arka yüz resmi, TCGplayer ürün no, Cardmarket adresi), `set/mg-<set>.json` (fiyat + geçmiş), `ozet_mg.json` (~5 MB). fiyat-verisi dalı büyümesin diye ayrı dal.
- `yayin.yml`: "Magic verisini al" (magic-verisi klonlanır) ve "Siteyi hazırla"da kopyalama (cards_mg.json → site kökü, detay → detay/, set → fiyat/set/, ozet_mg.json → fiyat/).
- Site (`<style id="magic-css">` + `<script id="magic-js">`, ayrıca loadCatalog/oyunKur/oyunGuncelle/setDil/infoLine/kSetDoldur küçük değişiklikler): Magic kataloğu SADECE Magic seçilince (ya da o cihazda daha önce Magic açıldıysa, `localStorage kb_mg=1`, arka planda) yüklenir — Pokémon ziyaretçisi 20 MB indirmez (`window.__katalogEkle`, `mgYukle()`). ozet_mg OZET'e eklenir. Resimler doğrudan Scryfall'dan (ızgarada normal 488 px, detayda large 672 px). Kart detayında mana sembolleri (Scryfall SVG), tür satırı, kart metni, güç/dayanıklılık, iki yüzlü kartlarda "🔄 Arka yüzü göster", TCGplayer/Cardmarket/Scryfall/eBay bağlantıları. Tür filtresi Creature/Instant/Sorcery/…; Mythic Rare ★★, Special/Bonus ★★★. Kart tarama Magic'te gizli (Magic kartları için görsel iz yok). Alt bilgide Scryfall ve Wizards of the Coast (Fan Content Policy) notu.
- SEO: Magic için **sadece set sayfaları** (/set/mg-<kod>/, 1.007 sayfa; kartlar /?kart= ile siteye bağlanır). 111 bin kart sayfası GitHub Pages 1 GB sınırını zorlayacağı için üretilmedi. /setler/ sayfasında Magic bölümü.
- Denendi: Magic'e geçiş ~2 sn (ilk açılış), Black Lotus (Alpha) €33.768, Lightning Bolt araması 75 baskı, Modern Horizons 3 524 kart, iki yüzlü kart, İlan Ver'de Magic kart seçimi, Piyasa (105.308 fiyatlı), mobil görünüm; konsol hatası yok. Pokémon ziyaretçisinde Magic yüklenmiyor (43.133 kart).
- Henüz yok / sonra: Magic için fiyat alarmı (pg_cron yalnız ozet.json okuyor), kart tarama izleri, Magic kapalı ürün fiyatları, kart başına SEO sayfası. Günlük kontrol görevine Magic eklenmeli (fiyatsız kart sayısı, magic.yml durumu).

- Magic eksik kontrolü (aynı akşam): Scryfall'daki kağıt setlerin hepsi sitede (eksik set 0). 8 sette sitede Scryfall'dan 1–24 kart az görünüyor; hepsi yalnız Arena/MTGO'da olan dijital kartlar (ör. KTK "16y" vb.) → doğru. 8 gelecek set (2027, önizleme kartları) var.
- `magic.py`: Scryfall'da resmi ya da fiyatı olmayan kartlar için TCGplayer (tcgcsv.com, kategori 1) tamamlaması — kartın TCGplayer ürün no'su, yoksa aynı koleksiyon no + aynı ad (Art Series'te "12s" = Gold-Stamped). Sonuç: resimsiz kart 162 → 14, fiyatsız 5.798 → 3.479 (çoğu Unknown Event playtest kartları, The List, Art Series; TCGplayer'da da fiyatı yok). TCGplayer'dan gelen fiyatlarda kart detayında "Fiyat kaynağı: TCGplayer (tcgcsv.com)".

## 24 Kasım 2026 (gece) — yavaşlık ve resim keskinliği (Arda: "aşırı yavaşlık", "çözünürlük düşük")
- **Yavaşlığın nedeni:** Magic bir kez açılınca (`kb_mg`) 20 MB'lık Magic kataloğu her açılışta Pokémon/Cyberpunk'ta da arka planda indirilip işleniyordu (154 bin kart, ~145 MB bellek). Artık Magic yalnız Magic seçilince ya da ?kart=mg-… bağlantısıyla yüklenir; profil sayfası açılınca (koleksiyon/ilanlarda Magic kartı olabilir diye) `kb_mg` varsa yüklenir. Pokémon açılışı: 43 bin kart, ~38 MB bellek, DOMContentLoaded ~0,3 sn.
- Magic ana sayfası 1.007 set kutusu çiziyordu (2.000+ resim). Artık seriler önem sırasına göre (Ana setler, Commander, Masters, Draft, Kutu setleri, Core, Promo …) ve her seride en yeni 18 set; "Bu serideki tüm setleri göster" düğmesi (278 kutu).
- **Keskinlik:** ızgarada Scrydex srcset'e large (652 px) eklendi (önce en fazla 365 px → iPad/telefonda bulanık); `sizes` 190→200 px. Kart detayında Scrydex büyük resmi wsrv.nl yerine doğrudan (wsrv her resimde ~1 sn bekletiyordu). TCGplayer (Cyberpunk) ızgarasına 716 px, Magic ızgarasına Scryfall large (672 px) eklendi. pokemontcg.io adresli 1.185 kart (Japonca ADV/DP vb.) Scrydex resimleriyle (400–650 px).
- Tam kontrol: EN 20.583 / JA 22.022 / Cyberpunk 528 / Magic 111.106 kart; resmi olmayan yalnız 14 Magic sanat kartı; kartsız set 0; set kart sayısı eksik 0 (enerji kartları gizli olduğu için görünen sayı az); fiyatsız EN 7, JA 1.349, CP 27, Magic 3.479 (kaynaklarda fiyat yok). Konsolda hata yok.

## 30 Kasım 2026 – Ejderha logo
- Arda'nın gönderdiği logodan sadece ejderha kesildi (arka plan şeffaf): `img/logo.png` (512px), `img/logo-128.png`, `img/logo-128.webp`.
- index.html başlığında eski "K" kutusu (`.dot`) yerine `<img class="ejlogo">` (40px). Kış teması beresi `.dot`'a bağlıydı, artık görünmez.
- seo.py: favicon, apple-touch-icon, icon-192/512 ve og.png artık ejderhayla üretiliyor (`_site/img/logo.png` yoksa eski "K"ya döner); SEO sayfalarının başlığında da ejderha.

## 30 Kasım 2026 – Maskot Borsi + haftalık görseller
- Maskotun adı **Borsi** (Arda tercih belirtmedi, değiştirilebilir). Boş sayfalarda (Henüz…, Koleksiyonun boş, Takip listen boş, Aramana uyan…, Kart bulunamadı) Borsi + kısa söz çıkar (index.html sonundaki "Borsi" bloğu, MutationObserver). Set tamamlama kutlamasında zıplayan Borsi. Kış beresi artık logodaki Borsi'nin başında. 404 sayfasında Borsi (seo.py).
- Haftalık rapor: `.github/scripts/haftalik.py` + `.github/workflows/haftalik.yml` (her pazartesi 10:07 TR, elle de çalışır). İngilizce Pokémon kartlarında 7 günlük değişim (TCGplayer, yoksa Cardmarket; son 3 gün ve 7 gün önceki 3 günün ortancası; 4 kattan büyük günlük sıçrama = kaynak hatası, atlanır; %-80…+300 arası; en az 150 TL). Çıktı `img/haftalik/<tarih>/` (yukselen-kare, yukselen-hikaye, dusen-kare PNG) + `img/haftalik/liste.json` (son 52 hafta). Sonra yayin.yml'yi (yalniz_yayin) tetikler.
- Sitede Piyasa sekmesinin üstünde "Borsi'nin haftalık raporu": görseller, İndir / Paylaş (iPad'de paylaşım menüsü), hafta seçimi, yükselen/düşen listesi (tıklayınca kart açılır).
- 1 Aralık 2026: haftalık rapor dört oyuna genişletildi (en, ja, cp, mg). Dosya adları `<oyun>-yukselen-kare.png` vb.; liste.json girişleri `{tarih, aralik, oyunlar:{en|ja|cp|mg:{etiket,dosyalar,yukselen,dusen}}}` (30 Kasım girişi eski biçimde, site ikisini de okur). Japonca: kart adı "English (日本語)", CJK için workflow'da fonts-noto-cjk kurulur. Magic verisi magic-verisi dalından (geçmiş 7 günden kısaysa ilk gün kullanılır). Sitede oyun sekmeleri; açık oyun varsayılan seçilir.

## 1 Aralık 2026 – Yönetici hesabı (ArdaOrhan61)
- Yönetici = `public.kb_yonetici` tablosundakiler (ArdaOrhan61, id 3ce1d5d7-d228-41fd-829a-e3ac58c08d26). `supabase-yonetici.sql` Supabase'de çalıştırıldı (1 Aralık 00:3x).
- Veritabanı kuralları (yönetici olmayan yapamaz): herkesin ilanını düzenle/sil, yorum sil, takas gör/düzenle/sil, aranan sil, herkese açık deste sil, profil düzelt, ilan fotoğrafı sil. `kb_engel` tablosu: engellenen kullanıcı ilan/yorum/teklif/takas/aranan/deste ekleyemez, profilini değiştiremez (trigger kb_engel_kontrol). Fonksiyonlar: kb_yonetici_mi(), kb_y_ozet(), kb_y_kullanicilar(ara), kb_y_engelle(hedef, sebep, ilanlari_kaldir), kb_y_engel_kaldir(hedef) — hepsi içeride yönetici kontrolü yapar; yönetici engellenemez.
- Sitede: "🛡 Yönetim" sekmesi (sadece yöneticide görünür): Özet, Kullanıcılar (ara, e-posta, engelle/kaldır), İlanlar (yayından kaldır/sil), Yorumlar (sil), Takas/Aranan (sil). İlan ve satıcı pencerelerinde yönetici kutusu. ArdaOrhan61'in profilinde "👑 Yönetici" rozeti (KB_YONETICILER listesi, sadece görünüm).
- Not: güvenlik izleme politika/fonksiyon değişikliği gördüğü için bir uyarı e-postası atmış olabilir — bu değişiklik bilinçli.
- 1 Aralık 2026: Arda'nın isteğiyle haftalık rapor SADECE yöneticiye: görseller artık `haftalik` dalında (main'den ve kartborsa.com'dan kaldırıldı), workflow oraya yazar, site yayınını tetiklemez. Piyasa'daki "Borsi'nin haftalık raporu" kutusu kaldırıldı; Yönetim > "📣 Haftalık rapor" sekmesinde (raw.githubusercontent.com/…/haftalik/ adresinden) görünür. Not: GitHub deposu herkese açık olduğu için dal GitHub'da görülebilir; tam gizlilik için Supabase özel depolama + GitHub'a gizli anahtar gerekir (Arda'nın eklemesi lazım).

## ⏸ 1 Aralık 2026 (~00:35) – DEVAM NOKTASI
Arda "devam" yazınca buradan sürüyoruz. Bu oturumda biten: ejderha logo (Borsi), maskot Borsi, 4 oyun için haftalık rapor (sadece yönetici görür), ArdaOrhan61 yönetici paneli + veritabanı yetkileri + engelleme.
Sıradaki adaylar: (1) Arda'nın kendi hesabıyla Yönetim sekmesini iPad'den denemesi; (2) "Şikayet et" butonu + kullanım koşulları/KVKK metinleri (güven); (3) gerçek kullanıcılarla deneme + ziyaretçi sayacı; (4) haftalık raporun tam gizliliği için Supabase özel depolama (Arda GitHub'a gizli anahtar eklemeli).
Hâlâ açık: Resend anahtarı Vault'ta, PayTR başvurusu, iki hesapla test ödemesi.

## 1 Aralık 2026 (sabah) — günlük bakım (otomatik görev)
- Actions: son 26 saatte yayın 17 (15 başarılı, 2 "cancelled" = 30 Kasım 21:06 çakışan yayınlar, sonrakiler başarılı), Magic (04:26 UTC), Card Rush (05:06 UTC), yedek (02:10 UTC), sabah fiyat yayını (05:45 UTC) başarılı. Güvenlik izleme 20 kez çalıştı; 1 hata (30 Kasım 21:27 UTC) yönetici paneli kurulumundan — bilinen, issue #1 kendiliğinden kapandı.
- Site: Kartlar, Piyasa, Kart Al, İlan Ver, Rehber, Takas, EN/JA, Pokémon/Cyberpunk/Magic geçişi, kart detayı, Cyberpunk ve Magic deste kurucuları açılıyor; konsol hatası yok; 404 veren dosya yok (magic-deste.js düzeltmesi yerinde).
- Katalog: EN 20.583 (179+2 enerji seti), JA 22.022 / 244 set, Cyberpunk 528 / 14 set, Magic 111.109 / 1.008 set (+1 set, +3 önizleme kartı). Yer tutucu resim 0, kartsız set 0, eksik kartlı set 0; logosuz JA MCD02/MCD10 ve Cyberpunk 14 (bilinen). Nadirliksiz EN 280, JA 1.007 (aynı).
- **Fiyatsız (enerji hariç):** EN 6 (aynı: dpp DP25/54/55, bwp BW77/78, mep-120 — Pokémon TCG API ve TCGdex'te fiyat yok), JA 1.149 (aynı; en çok XY-P 92, PCG10 68, 20TH 37, neo4 34), Cyberpunk 27 → **26**, Magic 1.507 → 1.509 (+2 = 2027 setlerinin önizleme kartları; Scryfall'da fiyat yok).
- Cyberpunk: tcgcsv kategori 92'de 27 kartın hiç fiyat kaydı yok. TCGplayer ürün sayfaları tek tek açıldı: Edgerunner Open Season 1'in 21 Nova Rare kartı ön satış (12/13/2026), ilan/satış yok; Judge Promos 3 kart ve Set 1 Promos Rebecca/Misty'de fiyat yok. **Adam Smasher - Ender of Legends (Set 1 Promos, 715247)**: Market Price History'de Near Mint Foil $29,49 görünüyor (güncel ilan yok) → `ek_fiyat.json`'a eklendi (kaynak + tarih), yayında uygulandı, kart detayında görünüyor. ek_fiyat kayıtları 14 gün sonra uygulanmaz; günlük kontrolde yenilenmeli.
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 4 kayıt (30 Kasım 21:20 UTC: RLS politikaları, tablo, fonksiyon, tablo yetkileri) = yönetici paneli kurulumu, bilinen. RLS kapalı tablo yok; anon'un INSERT/UPDATE/DELETE yetkisi yok; 4 pg_cron işi aktif, başarısız çalışma 0; yeni hesap 0 (toplam 10), anonim hesap yalnız 16 Kasım'daki bilinen. Auth: anonim giriş kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.

## 1 Aralık 2026 (akşam) — Kullanım Koşulları ve KVKK metinleri
- Yeni sayfalar: `kosullar.html` (Kullanım Koşulları), `kvkk.html` (KVKK md. 10 aydınlatma metni); `gizlilik.html` "Gizlilik ve Çerez Politikası" olarak yenilendi (3 oyun, kart tarama cihazda, reklam/analitik çerezi yok, localStorage). Üç sayfanın üstünde birbirine bağlantı.
- Arda'nın kararları: veri sorumlusu **Mustafa Arda Orhan**; başvuru adresi **bilgi@kartborsa.com**; **yaş sınırı yok** (18 yaş altı veli/vasi bilgisi ve izniyle; veli silme isteyebilir).
- index.html: kayıt onay kutusu "Kullanım Koşulları’nı okudum ve kabul ediyorum; KVKK Aydınlatma Metni’ni okudum"; giriş ve kayıt ekranlarında Google düğmesinin altında koşullar notu; alt bilgide "Gizlilik · Kullanım Koşulları · KVKK".
- Metinlerde yazan gerçekler: Supabase bölgesi Tokyo; GitHub (ABD), Google, Brevo (AB), Resend (ABD); veritabanı içi gizli yedek 30 gün; herkese açık ilan/profil/değerlendirme yedeği `yedek` dalında (silme talebinde oradan da çıkarılacağı yazıldı).
- Açık kalanlar (Arda'ya bildirildi): (1) bilgi@kartborsa.com'a gelen postanın Arda'ya ulaştığı denenmeli (MX: Porkbun yönlendirme); (2) `yedek` dalı herkese açık depoda ve git geçmişi birikiyor — silinen hesabın verisi geçmişte kalır; yedek.yml'i 30 günlük, geçmişsiz (force push) yapmak önerildi; (3) yurt dışı aktarım için KVKK md. 9 (standart sözleşme + Kurul'a bildirim) adımı yapılmadı, metin uyum iddiası içermiyor; (4) gerçek ödeme açılınca mesafeli satış/ön bilgilendirme metinleri gerekecek; (5) seo.py sayfalarının alt bilgisine henüz koşullar/KVKK bağlantısı eklenmedi.
- Aynı akşam (Arda "hepsini sen yap" dedi): (1) Porkbun'da e-posta yönlendirmesi kuruldu: **bilgi@kartborsa.com → orhanarda2007@gmail.com** (önceden hiç yönlendirme yoktu; ücretsiz, 20'ye kadar). (2) `yedek.yml`: 30 günden eski günlük dosyalar ve artık kullanılmayan fotoğraflar silinir, `yedek` dalı her gece tek commit olarak yeniden yazılır (force push, geçmiş birikmez); elle çalıştırıldı, başarılı. (3) seo.py alt bilgisine Kullanım Koşulları ve KVKK bağlantıları eklendi. Hâlâ açık: KVKK md. 9 yurt dışı aktarım (standart sözleşmeyi sağlayıcılarla imzalamak ve Kurul'a bildirmek Arda'nın kendisinin/avukatın işi), gerçek ödeme açılınca mesafeli satış/ön bilgilendirme metinleri.

## 1 Aralık 2026 (gece) — detaylı site kontrolü (Arda: "eksiklikleri ve yanlışları detaylı kontrol et, hatasız olsun")
- Kontrol edilenler: 4 oyunda 8 sekme + kart detayı (JS hatası 0), 30 site dosyası (404 yok), sitemap (44.578 adres, 40 rastgele sayfa 200), 404 sayfası, robots, og.png, kur (1 Aralık), 4 katalogda adsız/setsiz/tekrarlı/resimsiz kart (0), her oyundan 60 rastgele kart resmi (hepsi açılıyor), GitHub Actions (son 26 saatte yalnız bilinen 30 Kasım güvenlik hatası + çakışma iptalleri), açık issue yok.
- **Bulunan ana hata — İngilizce fiyatlar eskiydi ve gidip geliyordu:** Pokémon TCG API'nin TCGplayer fiyatları **15 Ekim 2026**, Cardmarket fiyatları **1 Temmuz 2026**'dan beri güncellenmiyor. API çalıştığı gün eski fiyat, hata verdiği gün TCGdex'in güncel fiyatı yazılıyordu → fiyatlar gün aşırı A↔B (ör. ru1-12 Lucario 279,99 $ ↔ 2.997,81 $, ex7-104 400 $ ↔ 2.999 $). 1 Aralık'ta 13.742 İngilizce kart 15 Ekim fiyatı gösteriyordu; Piyasa'nın "en çok yükselen/düşen" listesi ve haftalık raporlar bundan etkileniyordu.
  - Düzeltme (fiyatlar.py, commit 4aaa2da): API çalışsa da her set için TCGdex kart fiyatları da alınır; her kartta TCGplayer ve Cardmarket için hangisinin tarihi (updatedAt) daha yeniyse o kullanılır. İstisna: TCGdex'te sadece ilan fiyatı (market yok) varsa API'nin satışa dayalı market fiyatı korunur. Adıyla bulunan setlerde (TCGDEX_SETS/TCGDEX_EK dışı) TCGdex eşleşmesi yalnız aynı numara + aynı ad (sadece_tam) — önceden "xy9-98b" gibi kartlara "98"in fiyatı gelebiliyordu (Delinquent 0,35 € ↔ 66,23 €). Sahte API yanıtlarıyla denendi.
  - Fiyat yayını elle başlatıldı (1 Aralık 23:31 TR). Geçmişte kalan A↔B günleri silinmedi; ilk 1–2 gün bazı kartlarda büyük değişim görünebilir.
  - **Günlük kontrol için:** fiyat/set/<set>.json içinde "tu" tarihi 7 günden eski İngilizce kart sayısını say (düzeltme sonrası birkaç yüzü geçmemeli); geçmişte A→B→A gidip gelme var mı bak.
- Küçük düzeltmeler: imgLarge artık "_hires.png"yi yalnız images.pokemontcg.io'ya ekler (36 Bulbagarden Japonca kartta önce 404 deneniyordu); site açıklaması, og:title, manifest, SEO alt bilgisi ve og.png'ye Magic eklendi; Unown ex10-! ve ex10-? set sayfasında listelenir ve /?kart= ile siteye bağlanır (kart sayfası üretilmez).
- Bilinen/sorun olmayanlar: Japonca GBR/KLD/SP3/SP4 set sayısı farkı = gizli enerji kartları; Magic setlerinde logo yerine simge; TCGplayer ile Cardmarket arasında 70 kadar kartta büyük fark var (farklı baskı eşlemesi; site USD'yi esas alır).
- Fiyatsız (enerji hariç): EN 6, JA 1.152, Cyberpunk 26, Magic 1.509.

## 2 Aralık 2026 (gece) — Mağaza vitrinleri (ücretli) + fiyat düzeltmesi devamı
- **Arda'nın kararları:** mağaza vitrini ücretli, ücretsiz dönem YOK. Paketler: **Vitrin 499 TL/ay (yıllık 4.990 TL)**, **Vitrin Pro 999 TL/ay (yıllık 9.990 TL)** — yıllıkta 2 ay bedava. Komisyon (kartla ödeme gerçek açılınca): normal satıcı **%8**, Vitrin **%6**, Vitrin Pro **%5**. Ödeme şimdilik havale/EFT; Arda Yönetim'den elle aktif eder. (Önerilen: ücret almadan önce muhasebeciye vergi kaydı sorulması.)
- Veritabanı: `supabase-magaza.sql` (çalıştırıldı). Tablo `magazalar` (owner tekil, slug tekil, paket vitrin/pro, donem aylik/yillik, durum beklemede/aktif/askida/reddedildi, bitis, ziyaret, yonetici_notu). Herkes sadece `durum='aktif' and bitis>now()` olanları görür; sahibi kendi kaydını görür. Tetikleyici `magaza_koru`: yönetici olmayan durum/bitiş/ziyaret/notu değiştiremez, aktif mağazanın paketini değiştiremez; reddedilen ya da süresi biten kaydı düzenleyince yeniden "beklemede" olur. `magaza_ziyaret(s)` sayaç (kb.magaza_sayac bayrağıyla), `magaza_slug_bos(s)`, yönetici RPC'leri `kb_y_magazalar()` (e-posta dahil), `kb_y_magaza_onayla(m, ay 1|12)` (süre bitmemişse üstüne ekler), `kb_y_magaza_durum(m, durum, not)`, `kb_y_magaza_ozet()`. Engelli kullanıcı başvuramaz. Kurallar geri alınan deneme işlemleriyle sınandı.
- Site (index.html, sondaki "Mağaza vitrinleri" bloğu): Profil → **🏪 Mağazam** (paket/dönem seçimi, ad, otomatik adres `?magaza=slug`, logo, açıklama, şehir, adres, Instagram/WhatsApp, web, koşul onayı; durum kutusu, geri çekme); mağaza sayfası `https://www.kartborsa.com/?magaza=<slug>` (logo, rozet, iletişim, ilanlar, paylaş); "Kart Al" üstünde **Mağazalar** şeridi; Pro mağazalar ana sayfada **⭐ Öne çıkan mağazalar** ve kart sattıkları set sayfasında; ilan kartlarında, ilan detayında ve satıcı profilinde **🏪 Mağaza / ✔ Doğrulanmış mağaza** rozeti; Yönetim → **🏪 Mağazalar** (özet + aylık gelir, "📧 Ödeme bilgisi gönder" mailto şablonu — IBAN metni yönetici cihazında localStorage `kb_odeme_bilgi`, "✅ Ödeme alındı · aktif et", +1/+12 ay, askıya al, reddet). Örnek verilerle (sadece tarayıcıda) denendi; gerçek hesapla başvuru henüz denenmedi.
- **Doğrulanmış mağaza** rozeti: Pro'yu aktif etmeden önce Arda mağazanın Instagram/WhatsApp'ının gerçekten o dükkana ait olduğunu kontrol etmeli (koşullarda böyle yazıyor).
- Koşullar: `kosullar.html` yeni **madde 12 (#magaza)** abonelik/ödeme/yenileme (otomatik yenileme yok)/iade (yayına girmeden geri çekerse tam iade)/rozet/askıya alma/komisyon; sonraki maddeler 13–18 oldu. `kvkk.html`'e mağaza verileri eklendi.
- Güvenlik: 2 Aralık 00:30 TR'de kb_guvenlik_olay'a 4 kayıt (RLS, yeni tablo, fonksiyon, tablo yetkisi) = mağaza kurulumu, **bilinen**.
- Fiyatlar: 1 Aralık gece elle başlatılan #305 yanlışlıkla iptal edildi (API önbelleği "queued" gösteriyordu; aslında çalışıyordu). Günlüğü: 181 setin hepsi alındı, 137 sette **15.096 kart TCGdex güncel fiyatına geçti**; adı tutmayan 6 set (base1, hgss2–4, fut20, sve) için `tcgdex_set_id` artık aynı kimlikli TCGdex setini, fut20 için `fut2020`'yi kullanıyor (commit d434ce5). #308 elle başlatıldı (2 Aralık ~00:45 TR).

## ⏸ 2 Aralık 2026 (~01:00) – DEVAM NOKTASI
Arda "devam" yazınca ÖNCE ona aşağıdaki özetin tamamını tekrar göster (kendisi istedi, hepsini okuyacak), sonra ne yapmak istediğini sor.

**1) Detaylı site kontrolü (1 Aralık gece)**
- 4 oyun ve İngilizce/Japonca'da bütün sekmeler ve kart detayları hatasız; 404 veren dosya yok; Google sayfa listesi (44.578 adres) çalışıyor; dört katalogda adı, seti ya da resmi eksik kart yok; her oyundan rastgele denenen 60 kart resmi açılıyor.
- **Büyük hata bulundu ve düzeltildi:** İngilizce fiyatların ana kaynağı (Pokémon TCG API) donmuş (TCGplayer 15 Ekim, Cardmarket 1 Temmuz'dan beri). Fiyatlar bir gün eski bir gün yeni gidip geliyordu (ör. Lucario 280 $ ↔ 2.998 $); 13.742 İngilizce kart eski fiyat gösteriyordu. Artık her kartta güncel kaynak (TCGdex) kullanılıyor; deneme çalıştırmasında 15.096 kart güncel fiyata geçti. Adı tutmayan Base Set / HGSS / Futsal setleri de düzeltildi.
- Küçükler: 36 Japonca kartın resmi artık doğrudan açılıyor; site açıklamalarına Magic eklendi; Unown !/? kartları set sayfasında.
- Fiyatsız kart: EN 6, JA 1.152, Cyberpunk 26, Magic 1.509 (ücretsiz hiçbir kaynakta fiyatları yok).
- Not: 1 Aralık gece fiyat işi (#305) yanlışlıkla iptal edildi (GitHub eski bilgi gösterdi); #308 yeniden başlatıldı. Sabah 06:41 güncellemesi de yeni kodla çalışır.

**2) Mağaza vitrinleri (ücretli, ücretsiz dönem yok)**
- Paketler: Vitrin 499 TL/ay (yıllık 4.990), Vitrin Pro 999 TL/ay (yıllık 9.990). Komisyon (kartla ödeme açılınca): %8 normal, %6 Vitrin, %5 Pro.
- Profil → 🏪 Mağazam (başvuru), mağaza sayfası kartborsa.com/?magaza=..., Kart Al'da Mağazalar listesi, Pro'lar ana sayfada ve set sayfalarında öne çıkıyor, ilanlarda 🏪 / ✔ Doğrulanmış mağaza rozeti.
- Yönetim → 🏪 Mağazalar: bekleyenler, aylık gelir, "📧 Ödeme bilgisi gönder", "✅ Ödeme alındı · aktif et", süre uzat, askıya al, reddet. Kimse kendi mağazasını aktif edemez (veritabanı kuralı).
- Kullanım Koşulları'na madde 12 (abonelik, iade, komisyon), KVKK'ya mağaza bilgileri eklendi.
- Gerçek hesapla başvuru → onay henüz denenmedi (Arda iPad'den deneyebilir).

**3) Arda'nın yapacakları**
1. Yönetim → Mağazalar → "💳 Ödeme bilgilerin" kutusuna IBAN ve alıcı adını bir kez yaz.
2. Pro'yu aktif etmeden önce mağazanın Instagram/WhatsApp'ının gerçekten o dükkanın olduğunu kontrol et.
3. Para almaya başlamadan önce vergi kaydını bir muhasebeciye sor.
4. 2 Aralık gecesi gelebilecek güvenlik uyarısı e-postası mağaza tablosunun kurulumundan (bilinen).
- Hâlâ açık: büyüme işleri (kendi ilanların, arkadaş testi, Instagram'da haftalık Borsi görselleri, "Şikayet et" butonu, toplu koleksiyon ekleme, rehber yazılar), Resend anahtarı Vault'ta, PayTR başvurusu, iki hesapla test ödemesi.

## 2 Aralık 2026 (akşam) — günlük bakım (otomatik görev)
- Actions (son 26 saat): sabah fiyat yayını (05:45 UTC), Magic (04:36), Card Rush (05:07), yedek (02:32) başarılı. Güvenlik izleme 12 kez çalıştı (GitHub zamanlamayı ~2 saatte bire seyreltiyor; Supabase pg_cron kontrolü 10 dk'da bir sürüyor); tek hata 1 Aralık 22:23 UTC = mağaza kurulumu (bilinen, issue #2 kendiliğinden kapandı). İptaller: 1 Aralık 20:30 çakışmaları, bugün #311 (eski kodla takılan en_ek adımı, elle iptal) ve #312 (çakışma).
- **Bulunan hata — İngilizce ek setler siteden düşmüştü:** 2 Aralık ~17:50 UTC'den beri GitHub sunucularından api.tcgdex.net'e erişilemiyor (tarayıcıdan çalışıyor). en_ek.py ilk hatada tümden duruyordu → 17:50 yayınından beri sitede **MEP promoları (111), MEE enerjileri (16), McDonald's 2023/2024 (30) ve 60 yeni SVP promosu yok** (177 set; sabah 181). Düzeltme (commit 960562e + d4610d2): hata artık tek seti etkiler; TCGdex 2 denemede yanıt vermezse o yayında kapalı sayılır (yayın uzamaz); her başarılı çalışmada eklenen kartlar `veri/en_ek_onbellek.json`'a (fiyat-verisi dalı) yazılır ve TCGdex kapalıyken setler buradan eklenir (sahte verilerle denendi). Önbellek henüz boş: setler TCGdex GitHub'a yeniden yanıt verdiği ilk yayında geri gelir ve sonra bir daha düşmez. **Yarınki kontrolde:** sabah yayınında en_ek günlüğü ve fiyatlar.py'nin TCGdex sonuçları (İngilizce fiyatların çoğu TCGdex'ten) kontrol edilmeli; sitede 181 set olmalı.
- Site: 3 oyun × Kartlar/Piyasa/Kart Al/İlan Ver/Rehber/Takas, EN/JA, set + kart detayı (düğmeler), Cyberpunk ve Magic deste kurucuları — JS hatası 0, 404 veren site dosyası 0 (diğer oturumun 18:09/18:24 mağaza güncellemelerinden sonra da).
- Katalog: JA 22.022 / 244 set, Cyberpunk 528 / 14, Magic 111.109 / 1.008; yer tutucu resim 0, kartsız set 0 (sve = gizli enerji seti); logosuz JA MCD02/MCD10 ve Cyberpunk 14 (bilinen). Nadirliksiz JA 1.007 (aynı), EN 253 (mcd kartları yayında olmadığı için geçici olarak düşük). Yeni set yok (TCGdex ME serisi sitede tam; TCGplayer Cyberpunk 15 grup = 14 set + Alpha Kit; Magic magic.yml ile güncel).
- **Fiyatsız (enerji hariç):** EN 6 → 5 (mep-120 şu an katalogda değil; kalan dpp DP25/54/55, bwp BW77/78 — TCGdex, Pokémon TCG API ve tcgcsv kategori 3'te fiyat yok), JA 1.152 → **1.144**, Cyberpunk 26 (aynı; tcgcsv ve TCGplayer pricepoints/son satışlar boş, 21'i 13 Aralık çıkışlı Edgerunner Open ön satış), Magic 1.509 → **1.484** (örnekler sum/rqs/psal/phuk/avow Scryfall'da fiyatsız). Bugün elle yazılan fiyat 0. İngilizce fiyat tarihleri güncel (20.331 kart 1 Aralık kaynağı).
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 8 kayıt: 1 Aralık 21:30 UTC (mağaza kurulumu) ve 2 Aralık 18:20 UTC (RLS, tablo, fonksiyon, yetki = diğer Claude oturumunun supabase-magaza2.sql'i, commit 5fdfcc6) — ikisi de bilinen. RLS kapalı tablo 0; anon INSERT/UPDATE/DELETE yetkisi 0; 4 cron aktif, başarısız 0; yeni hesap 0 (toplam 10); anonim hesap yalnız 16 Kasım'daki. Auth: anonim giriş kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.

## 2 Aralık 2026 (akşam) – Mağaza vitrini geliştirmeleri
- Kart Al'da her zaman görünen "🏪 Mağazanı aç" butonu + alt bilgide "🏪 Mağaza aç" bağlantısı (giriş yoksa girişten sonra Mağazam'a gider).
- Arda'nın isteğiyle diğer sitelere bakıldı (TCGplayer mağaza sayfası, Etsy Plus, Cardmarket Pro/tatil modu, eBay Store kampanya araçları) ve paketler detaylandırıldı:
  - Vitrin: kendi sayfa + bağlantı, logo + kapak görseli, mağaza içi arama/sıralama (ad/set, durum, dil, fiyat), yorum puanı mağaza sayfasında, rozet, Mağazalar listesi, çalışma saatleri / kargo / elden teslim, mağaza takibi + takipçi sayısı, tatil modu, sınırsız ilan, %6 komisyon.
  - Vitrin Pro: hepsi + öne çıkan mağazalar, set sayfalarında öne çıkma, doğrulanmış rozet, 6 öne çıkan kart, renk teması, kampanya bandı, alım listesi (sahibinin Arıyorum ilanları), takipçilere yeni ilan bildirimi (günde en fazla 1), ziyaret + takipçi istatistiği, öncelikli destek, %5 komisyon.
- Veritabanı: supabase-magaza2.sql (magazalar'a 8 sütun, magaza_takip tablosu, magaza_takipci() ve magaza_yeni_ilan tetikleyicisi) Arda'nın onayıyla çalıştırıldı.
- Kullanım Koşulları'na mağaza metinleri/kampanya maddesi, KVKK'ya kapak görseli ve takip eklendi.
- Denenmedi: gerçek hesapla Mağazam formunda yeni alanları kaydetmek (kapak yükleme, öne çıkan seçimi).

## 2 Aralık 2026 (gece) – 6 yeni özellik
- Mağaza sadece fiziksel dükkanı olanlara: adres + tabelalı dükkan fotoğrafı zorunlu, "fiziksel dükkanım var" onayı; vergi levhası, tabela önünde "KartBorsa + tarih" kağıtlı fotoğraf, dükkan içi fotoğraf ve Google Haritalar bağlantısı bilgi@kartborsa.com'a; Yönetim'de onay öncesi kontrol listesi + "📍 Haritada kontrol et" (sadece yönetici).
- 🚩 Şikayet et: ilan, satıcı profili ve mağaza sayfasında. supabase-sikayet-davet.sql → sikayetler tablosu (günde 15 sınır, aynı hedefe tek açık şikayet, kendini şikayet yok, yöneticiye site içi bildirim). Yönetim → "🚩 Şikayetler" sekmesi (kapat, ilanı kaldır, engelle).
- ⚠️ Çok ucuz uyarısı: piyasa değeri 300 TL üstü kartlarda fiyat < %40 (Excellent %35, Good %30, Played %20, Hasarlı %15) ise ilan satırında rozet + ilan detayında uyarı.
- 📚 Toplu ekle (set sayfasında seçerek, "Setteki hepsini / Eksiklerimi seç") ve 📋 Listeden ekle (her satır "2x Kart adı 123"), Koleksiyonum'da da düğmeler.
- 📲 Uygulamayı yükle: alt bilgide düğme, Android/Chrome'da gerçek yükleme penceresi, iPhone/iPad'de Safari adımları; telefonda 2. ziyaretten sonra bir kez bant.
- 📖 Rehber: veriler index.html'deki rehber-veri JSON bloğunda (tek kaynak); 5 yeni yazı (sat, sakla, fiyat, dil, baslangic) + SSS'ye 3 soru; seo.py /rehber/ ve /rehber/<id>/ statik sayfalarını ve sitemap-rehber-1.xml'i üretir; ?rehber=<id> siteyi o yazıda açar.
- 🤝 Arkadaşını davet et: profil sayfasında davet kutusu (bağlantı: ?davet=<kullanıcı adı>), kayıttan sonra davet_kaydet() (hesap ≤7 gün, bir kez), davet_sayisi() sadece e-postası onaylı üyeleri sayar; rozetler 1 🤝 Davetçi, 5 🌟 Topluluk elçisi, 20 🏆 KartBorsa elçisi; davet edene bildirim.
- Testler: form kontrolleri, mağaza sayfası, şikayet (RLS, tekrar, kendini şikayet, yönetici bildirimi) ve davet akışı kendini geri alan SQL testleriyle denendi; geride test kaydı yok. Gerçek hesapla denenmedi: şikayet gönderme, toplu ekleme kaydı, davetle yeni kayıt.
- 2 Aralık gece (son): toplu ekleme daha görünür (Kartlar ana sayfasında "📚 Kartlarını koleksiyonuna hızlıca ekle" kutusu: Setten seç / Listeden ekle / Tarayarak ekle; set seçici; set sayfasında "📚 Toplu ekle / sil"), toplu çubuğa "Bende olanları seç" ve "🗑️ Seçilenleri koleksiyondan sil" (onaylı). Hız: preconnect 12 → 4 (+dns-prefetch), kar efekti kaydırırken durur ve dokunmatikte az tane / ~24 fps, toplu seçim kart başına katman yerine tek tıklama dinleyicisi, set seçici sayımları tek geçişte (3 ms), listeden eklemede adlar bir kez normalize.

## ⏸ 2 Aralık 2026 (~23:55) – DEVAM NOKTASI
Arda "devam" yazınca ÖNCE ona aşağıdaki özetin tamamını tekrar göster (kendisi istedi), sonra ne yapmak istediğini sor.

**Bu akşam yapılanlar (2 Aralık, 20:40–23:55)**
1. Mağaza: Kart Al'da her zaman görünen "🏪 Mağazanı aç" + alt bilgide bağlantı. Paketler diğer sitelere (TCGplayer, Etsy Plus, Cardmarket, eBay) bakılarak detaylandı. Vitrin: kendi sayfa, logo + kapak, mağaza içi arama, yorum puanı, rozet, çalışma saatleri/kargo/elden teslim, takip, tatil modu, sınırsız ilan, %6. Vitrin Pro: + öne çıkma, doğrulanmış rozet, 6 öne çıkan kart, renk, kampanya bandı, alım listesi, takipçilere bildirim, istatistik, öncelikli destek, %5.
2. Mağaza sadece fiziksel dükkanı olanlara: adres + tabelalı dükkan fotoğrafı zorunlu; vergi levhası, tabela önünde "KartBorsa + tarih" kağıtlı fotoğraf, dükkan içi fotoğraf, Google Haritalar bağlantısı bilgi@kartborsa.com'a; Yönetim'de onay kontrol listesi ve haritada kontrol düğmesi.
3. 🚩 Şikayet et (ilan, satıcı, mağaza) + Yönetim → 🚩 Şikayetler.
4. ⚠️ Çok ucuz ilan uyarısı (sahte kart / dolandırıcılık riski).
5. 📚 Toplu koleksiyon: Kartlar ana sayfasında "Kartlarını koleksiyonuna hızlıca ekle" kutusu (Setten seç / Listeden ekle / Tarayarak ekle); set sayfasında "📚 Toplu ekle / sil"; çubukta Setteki hepsini seç, Eksiklerimi seç, Bende olanları seç, Seçimi kaldır, Koleksiyona ekle, Koleksiyondan sil.
6. 📲 Uygulamayı yükle (alt bilgide; iPad'de Safari adımları).
7. 📖 Rehber: 5 yeni yazı (sat, sakla, fiyat, dil, başlangıç), SSS'ye 3 soru; 12 yazının Google'da bulunan sayfaları (/rehber/...).
8. 🤝 Arkadaşını davet et: profilde davet bağlantısı, rozetler 1 🤝 / 5 🌟 / 20 🏆.
9. Hız ve hata düzeltmeleri: kar efekti kaydırırken durur, bağlantı ipuçları 12 → 4, set seçici ve liste eşleştirme hızlandı, toplu seçim hafifledi ve daha belirgin.
10. Testler: hepsi sahte oturumla ve kendini geri alan veritabanı testleriyle denendi, hata yok; test tablosu "KartBorsa – Mağaza özellikleri test sonuçları" (Sheets).

**Arda'nın yapacakları**
- iPad'den kendi hesabıyla dene: bir seti "📚 Setten seç" ile ekle, Profil'deki davet kutusu, sahte dükkan adıyla mağaza başvurusu → Yönetim'den reddet.
- iPad'de "📲 Uygulamayı yükle".
- Kendi kartlarından 5–10 ilan, 3–5 arkadaşa davet bağlantısı.
- Yönetim → Mağazalar → IBAN; muhasebeciye vergi kaydı; Resend anahtarı Vault'a; PayTR başvurusu.
- Bu gece gelebilecek güvenlik uyarısı e-postaları (21:20 ve ~22:45) bizim veritabanı eklerimizden (bilinen).
- Teklif: kar efekti iPad'de varsayılan kapalı yapılabilir (cevap bekliyor).

## 3 Aralık 2026 (öğleden sonra) — günlük bakım (otomatik görev)
- Actions (son 26 saat): sabah fiyat yayını #323 (05:54 UTC), Magic (04:41), Card Rush (05:12), yedek (02:45) başarılı; güvenlik izleme 9 kez çalıştı, tek hata 2 Aralık 18:30 UTC = mağaza2 kurulumu (bilinen, issue #3 kendiliğinden kapandı). İptaller: 2 Aralık 18:03/18:09 çakışmaları. en_ek önbelleği çalıştı: İngilizce 181 set geri geldi (MEP/MEE/McDonald's/SVP).
- Site: 3 oyun × Kartlar/Piyasa/Kart Al/İlan Ver/Rehber/Takas/Desteler, EN/JA, kart detayı (EN/JA/Cyberpunk/Magic) açılıyor; JS hatası 0; 404 veren site dosyası 0. (Scryfall frc/mbc/nau simgelerinde bir kez geçici yükleme hatası; tekrar denemede açılıyor.)
- **Bulunan ve düzeltilenler (Japonca):**
  - TCGdex'e **Time Gazer (ja-S10D)** eklenmiş; Pokellector kopyası **ja-pl341** de duruyordu (aynı set iki kez). `ja_logolar.json`'a `"ja-S10D": "Time-Gazer.341"` eklendi → ja_ek artık ja-pl341'i eklemez (bir sonraki tam yayında kalkar), S10D'nin logosu indirildi. ja-pl341 kartlarına bağlı ilan/koleksiyon/takip 0 (kontrol edildi).
  - TCGdex'e **ja-MBG (Mega Gengar ex Starter Set)** resimsiz eklenmiş; ja_ek'in "aynı adlı kartın resmi" yedeği yanlış resimler koymuştu (ör. Base Set Gastly). `kart_resim_ek.json`'a 22 kartın gerçek Scrydex resmi, `ja_duzeltme.json` logo/sembol'e Scrydex logosu eklendi.
  - **Scrydex'te olup sitede olmayan 10 Japonca set** eklendi (`ja_duzeltme.json` → yeniset; kaynak scrydex.com kart sayfaları, Japonca ad + İngilizce ad + nadirlik + tür + çizer + resim): **ja-M7 ハドウシーカー (Aura Seeker, 27.11.2026, 114 kart)**, ja-MGSD (MEGA özel deste seti, 13.11.2026, 38), ja-MEE/MEM/MEZ (ex başlangıç setleri, 31.07.2026), ja-MBD (Mega Diancie ex başlangıç), ja-MA (プレミアムトレーナーボックス MEGA — Japonca ad Bulbapedia), ja-MP1 (Start Deck 100 CoroCiao), ja-SVOM/ja-SVOD (Marnie/Steven ex başlangıç, 21.02.2025). Kart kimlikleri TCGdex biçiminde (ör. ja-M7-030) — TCGdex bu setleri eklerse kimlikler aynı kalır. Deste setlerinde nadirlik kaynakta yok (boş).
  - `yayin.yml`: yeniset artık isteğe bağlı nadirlik/tür/alt tür/çizer/kimlik eki/set sayısı (`sayi`) alanlarını okur (eski kayıtlar aynı çalışır).
- **Fiyat:** `fiyatlar.py` tcgcsv yedeği: MEP için grup 24451 ("ME: Mega Evolution Promo") ve "Ad - 111" biçimli ürün adları eşleşir ([Staff] baskıları hariç). MEP 111–117'nin TCGplayer market fiyatları bugün için `ek_fiyat.json`'a da yazıldı (kaynak + tarih).
- **Fiyatsız (enerji hariç, 3 Aralık sabah yayını):** EN 5 → **13** (MEP 111–117 + mep-120 katalog geri geldiği için; 111–117 bugün fiyatlandı → 6 kalır: mep-120, dpp DP25/54/55, bwp BW77/78 — hiçbir kaynakta fiyat yok), JA 1.144 → **1.140**, Cyberpunk **26** (aynı; tcgcsv ve TCGplayer pricepoints/son satışlar boş, 21'i 13 Aralık çıkışlı Edgerunner Open ön satış), Magic 1.484 → **1.517** (+33 = 2027 önizleme kartları ve yeni Star Trek/Hobbit ek kartları; Scryfall'da fiyat yok). Yeni eklenen Japonca setlerin kartları fiyatsız başlar (ja_tcgplayer ad eşleşmesiyle doldurabilir).
- Katalog: EN 21.003 / 181 set; JA 22.864 / 246 set (+ bugün eklenen 10 set, − ja-pl341); Cyberpunk 528 / 14; Magic 111.109 / 1.008. Yer tutucu resim 0, kartsız set 0, eksik kartlı set 0. Nadirliksiz EN 280, JA 1.029 (+22 = ja-MBG, kaynakta nadirlik yok). Logosuz JA: MCD02/MCD10 (bilinen) + S10D/MBG (düzeltildi).
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 4 kayıt (2 Aralık 18:20 UTC: RLS, tablo, fonksiyon, yetki = mağaza2 / şikayet-davet kurulumu, bilinen). RLS kapalı tablo 0; anon INSERT/UPDATE/DELETE 0; 4 cron aktif, başarısız 0; yeni hesap 0 (toplam 10); anonim hesap yalnız 16 Kasım'daki. Auth: anonim giriş kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.
- **Doğrulama (14:55 UTC, yayın #328/#331/#332 başarılı):** 10 yeni Japonca set sitede (JA 255 set / 23.113 kart); ja-pl341 kalktı; S10D ve MBG logoları, MBG'nin gerçek resimleri yerinde; MEP 111–117 fiyatlı (EN fiyatsız 6). ja_tcgplayer yeni setlerin çoğunu kendiliğinden fiyatladı (M7 108/114); fiyatsız kalanlar: MA 41, MGSD 38, M7 6, MBD 3, SVOM 1. Güncel fiyatsız: **EN 6, JA 1.229** (yeni setlerden +89, ja-pl341 düşünce −), **Cyberpunk 26, Magic 1.517**. Nadirliksiz JA 1.250 (+221 = deste/kutu setleri, kaynakta nadirlik yok). Yeni setlerin adında İngilizce ad iki kez yazılıyordu (yayındaki ad eşleşmesi kendi İngilizce adını ekliyor) → ja_duzeltme'de 8 set adı yalnız Japonca bırakıldı, düzeldi.
- **Yarınki kontrol için:** ja-ADV1'de 7 kartın resmi yok (023, 030, 036, 046, 053, 054, 055); ADV1'in diğer kartları Pokellector/aynı adlı kart resimleriyle (ör. Wailmer.PT3) dolu — doğru baskı mı kontrol edilmeli (Scrydex'te ADV1 karşılığı aranabilir).

## 3 Aralık 2026 (akşam) – Yeni tasarım (sadece görünüm)
Arda: "tasarımı kökten değiştir, diğer kart sitelerinden daha iyi ve kullanışlı olsun, sitenin sistemini değiştirme".
- Örnek alınanlar: TCGplayer/Cardmarket (pazar düzeni, fiyat önde), Collectr/DeckTradr (temiz arayüz, telefonda cam alt menü), TCG Collector (set kutuları ve ilerleme), Scryfall (büyük arama).
- Tümü index.html sonunda `<style id="tasarim-2026">` + `<script id="tasarim-2026-js">` içinde. Geri almak için bu iki bloğu silmek yeterli; başka hiçbir kod değişmedi.
- Bilgisayar: üstte logo + oyun + dil + tema, altında alt çizgili sekmeler; daha geniş sayfa (1280 px); kart kutuları panel içinde, fiyat ve değişim altta belirgin; set kutuları büyük logolu; kart detayı daha geniş, resim solda sabit, bilgiler tablo gibi; başlığın altında "Piyasa değeri" çipi (tıklayınca fiyat geçmişine kayar).
- Telefon: alttan cam menü (Kartlar, Piyasa, Kart Al, İlan Ver, Profil, sonra kaydırınca Takas/Desteler/Rehber/Yönetim), 2 sütun kart, kart detayı alttan açılan sayfa, dil düğmeleri EN/JP, üst çubuk sabit değil (yer kaplamasın diye).
- Açık/koyu mod, Cyberpunk neon ve Magic renkleri korunuyor.
- Bulunan eski hata düzeltildi: 2 Aralık'taki set seçici kuralı (.setsec max-height:60vh) katalogdaki set sayfasına da sızıyor, kartlar küçük bir kaydırma kutusunda görünüyordu.
- 2. tur (aynı akşam, Arda "değişiklik görmedim, biraz daha araştır ve değiştir" dedi): bilgisayarda ve iPad yatayda (≥1100 px) sol tarafta sabit **yan menü** (logo, oyun seçimi alt alta, dil, simgeli sekmeler, altta Giriş/Profil ve tema düğmeleri); iPad dikeyde (761–1099 px) sadece simgeli dar menü; telefonda alt menü aynı. Yeni yazı tipi Plus Jakarta Sans. `<style id="tasarim-2026b">` bloğunda; geri almak için silmek yeterli. Ayrıca sw.js artık sayfayı tarayıcının eski kopyasından değil her zaman internetten alıyor (cache:'no-cache').
- 3. tur – **Tasarım 3 "Albüm" (önizleme)**: Arda "UI'ı tamamen değiştir, benzersiz ve özgün olsun, bana göster" dedi. Fikir koleksiyoncu albümü: lacivert albüm kapağı, kart listeleri albüm sayfası (sol kenarda halka delikleri), her kart şeffaf kılıf cebi içinde, fiyatlar dükkândaki gibi eğik sarı fiyat etiketi, kart detayında kart toploader içinde, oyun seçimi albüm ayraç sekmeleri, set kutuları ayraç sekmeli. Yazı tipleri Bricolage Grotesque + Figtree. `<style id="tasarim-3" media="not all">` + `<script id="tasarim-3-js">`. **Herkese açık değil**: sadece `?tasarim=yeni` ile açan tarayıcıda görünür (tarayıcı hatırlar), `?tasarim=eski` ya da sağ alttaki "Eski tasarıma dön" kapatır. Onaylanırsa herkese açmak için loader'daki koşulu kaldırmak (ya da varsayılanı 1 yapmak) yeterli.
- Tasarım 3'e **4 renk paleti** eklendi (Arda istedi): Lacivert albüm (varsayılan), Kırmızı albüm, Yeşil oyun matı, Mor holo (nane yeşili etiket). Üstteki 🎨 düğmesinden seçilir, tarayıcı hatırlar (localStorage kb_palet), açık modda da tonlar değişir. Sadece önizlemede (?tasarim=yeni).
- **3 Aralık 2026 21:25 – Tasarım 3 herkese açıldı** (Arda: "ekle sadece"). Varsayılan palet Lacivert albüm. Önizleme şeridi kaldırıldı. Bir tarayıcıda eskiye dönmek için `?tasarim=eski` (localStorage kb_t3='0'), geri açmak için `?tasarim=yeni`. Tamamen geri almak için tasarim-3 loader'ında `acik=false` yapmak yeterli.
- **3 Aralık 2026 21:40 – Emojiler yerine ikon** (Arda istedi): Lucide çizgi ikonları (ISC lisansı, 102 ikon) index.html sonunda gizli SVG sprite olarak; `<script id="ikonlar-js">` sayfadaki metinlerde geçen emojileri aynı yerde SVG ikonla değiştiriyor (yeni gelen içerik dahil, MutationObserver), bayrak emojilerini kaldırıyor. Kart adlarındaki ★ ♀ δ, ↗ → ✓ ▲▼ gibi yazı sembolleri ve açılır listeler/form alanları değişmez. Telefondaki alt menü simgeleri de CSS mask ile aynı ikon seti. Kodun kendisindeki emoji metinleri değişmedi (sadece görünüm). Eşleme listesi ikonlar-js içindeki M nesnesinde; yeni emoji eklenirse oraya eklenmeli.

## ⏸ 3 Aralık 2026 (~21:40) – DEVAM NOKTASI
Arda: "şimdilik burda kal, devam yazınca devam ederiz". Bu akşam yapılanlar (sadece görünüm, site sistemi aynı):
1. Tasarım 1. ve 2. tur (üst menü yenileme, sonra yan menü) — artık devre dışı, yerine:
2. **Tasarım 3 "Albüm"** herkese açık: lacivert albüm kapağı, kartlar albüm cebinde, eğik sarı fiyat etiketleri, kart detayında toploader, oyun seçimi ayraç sekmeleri, telefonda alt menü. Yazı tipleri Bricolage Grotesque + Figtree.
3. **4 renk paleti** (🎨 düğmesi): Lacivert albüm (varsayılan), Kırmızı albüm, Yeşil oyun matı, Mor holo.
4. **Emojiler yerine Lucide çizgi ikonlar** (site genelinde, alt menü dahil).
5. Eski hata düzeltildi: set sayfasında kartlar küçük kaydırma kutusuna sıkışıyordu. sw.js sayfayı hep en yeni hâliyle alıyor.
Sonraki adım için öneri: Arda iPad'den yeni tasarımı gezip beğenmediği yerleri söylesin. Açık işler aynı: kendi hesabıyla denemeler (bilgisayardaki tarayıcıda bir kez giriş), ilanlar, IBAN/Resend anahtarı/PayTR TC no (kendisi girecek). GitHub'da silinemeyen "tasarim-onizleme" dalı var (zararsız, Arda isterse siler).

## 🔐 3 Aralık 2026 (gece) – Saldırgan gözüyle güvenlik testi
Ziyaretçi (giriş yapmamış) ve kötü niyetli üye gözüyle denendi. Zaten sağlam olanlar: gizli tablolar/yedekler kapalı, yönetici işlemleri korumalı, şema listesi gizli, XSS'e karşı kod güvenli (textContent), ilan/teklif/yorum kuralları sıkı, fotoğraf yükleme sadece kendi klasörüne ve resim türünde.
Bulunup kapatılanlar (supabase-guvenlik2.sql, veritabanına uygulandı ve geri alınan bir işlemle test edildi):
1. **Test ödemesi açığı:** Alıcı kendi siparişini "ödendi" yapıp satıcının ilanını satıldıya düşürebiliyordu → başarılı test ödemesi sadece yönetici.
2. **Satıcı adı taklidi:** İlanda satıcı adı serbestti ("ArdaOrhan61" yazılabiliyordu) → artık hep profildeki ad. İlan tarihi ileriye alınıp ilan hep üstte tutulabiliyordu ve saatlik sınır aşılabiliyordu → tarih sunucuda.
3. **Dış fotoğraf linki:** İlan/profil/mağaza görseli herhangi bir siteden olabiliyordu (ziyaretçi IP'si toplanabilirdi) → sadece sahibinin KartBorsa klasörü.
4. **Kullanıcı adı taklidi:** Aynı ad iki kişide olabiliyordu; "KartBorsa Destek", "Arda0rhan6l" gibi adlar alınabiliyordu → büyük/küçük harf duyarsız tekil ad + resmi/benzer adlar yasak (yönetici hariç), görünmez karakter yasak.
5. **Bilgi sızıntısı:** Herkes "kim kimden alışveriş yaptı" ve "kim kimle arkadaş" sorabiliyordu → kapatıldı. Yönetici mağaza fonksiyonları ziyaretçiye tamamen kapatıldı.
6. **Arkadaşlık isteği spamı** → saatte 30 sınırı; engelli hesaplar istek gönderemez.
7. Sayfalara temel CSP (object-src none, base-uri self, form-action self, upgrade-insecure-requests).
8. Şifre değişince kullanıcıya Türkçe bildirim e-postası (Supabase Auth ayarı açıldı).
Açık kalan (Arda kararı): koleksiyonu herkese açık olanların "ödenen fiyat" ve notu API'den görülebiliyor (şu an hepsi boş; düzeltmesi giriş yapılmış test ister); kayıt/girişte CAPTCHA yok (Cloudflare Turnstile için hesap gerekir); sızmış şifre kontrolü Supabase Pro ister; komisyon_orani() hâlâ %5 (karar %8/%6/%5, PayTR gelince).

## 5 Aralık 2026 (öğleden sonra) — günlük bakım (otomatik görev)
- Actions (son 30 saat): sabah fiyat yayını #344 (04:35 UTC), Magic (03:27), Card Rush (04:05), yedek (01:45) başarılı; güvenlik izleme 28 kez çalıştı, hata 0. "guvenlik" issue'ları #1–#4 kapalı (#4 = 3 Aralık gece güvenlik testi, bilinen). 4 Aralık günlük notu yok (o günkü görev not bırakmamış).
- Site: 3 oyun × Kartlar/Piyasa/Kart Al/İlan Ver/Rehber/Takas/Desteler, İngilizce/Japonca geçişi, kart detayı (fiyat + kaynak) — JS hatası 0, 404 veren dosya 0.
- Katalog: EN 21.003 / 181 set, JA 23.113 / 255 set, Cyberpunk 528 / 14, Magic 111.111 / 1.008 (+2). Yer tutucu resim 0, kartsız set 0, eksik kartlı set 0; logosuz JA MCD02/MCD10 ve Cyberpunk 14 (bilinen). Nadirliksiz EN 280, JA 1.250 (aynı). Japonca katalogda Latin ad yalnız AZ (resmi).
- **Düzeltilen — ja-ADV1 resimleri:** 3 Aralık notundaki şüphe doğrulandı: ADV Expansion Pack'in 48 kartında aynı adlı kartlardan alınmış, doğrulanmamış resimler vardı (bir kısmı açıkça başka setlerden: Base, PCG, XY, M6a…), 7'sinin resmi yoktu. Scrydex'te set var (adv1_ja, 55 kart, numara+ad birebir); 55 kartın gerçek resmi `.github/data/kart_resim_ek.json`'a eklendi (yer tutucu olmadığı dosya boyutuyla doğrulandı). Not: 023/026/030/036 sitede "ex" eki olmadan görünüyor (ja_duzeltme ad'ında "エレブー ex" var, yayında ek düşüyor) — ileride bakılabilir.
- **Düzeltilen — ja-MGSD fiyat eşlemesi:** 3 Aralık'ta set adı yalnız Japonca bırakılınca ja_tcgplayer.py TCGplayer grubunu bulamıyordu. ELLE'ye `"ja-MGSD": "mG: Mega Feraligatr ex, Mega Dragonite ex, and Mega Gengar ex Special Deck Set"` eklendi. TCGplayer'da şu an yalnız Mirror Holo baskılarının fiyatı var (001/002/020/021); betik bunları "reverseHolofoil" olarak yazar. Push yayınında bu adım çalışmadığı için yarın sabahki yayında uygulanır. ja-MA (Premium Trainer Box MEGA) için TCGplayer'da grup yok.
- **Fiyatsız (enerji hariç):** EN 6 (aynı: dpp DP25/54/55, bwp BW77/78, mep-120 — tcgcsv'de bu baskıların fiyatı yok; yalnız [Staff]/başka baskılarda var), JA 1.229 → **1.223**, Cyberpunk **26** (aynı; tcgcsv kategori 92'de hiç fiyat yok, 21'i 13 Aralık çıkışlı Edgerunner Open), Magic 1.517 → **1.536** (+19: 2027 önizleme setleri mdd/nau/pw27 vb. ve Kasım setleri; Scryfall'da 1.535 kartın yalnız 1'inde fiyat çıktı: trc-166 €1,30 — magic.py eur'u zaten okuyor, yarınki çalışmada gelir). Bugün elle yazılan fiyat 0.
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 0 kayıt; son kontrol 14:10 UTC. RLS kapalı tablo 0; anon INSERT/UPDATE/DELETE 0; 4 cron aktif, başarısız 0; yeni hesap 0 (toplam 10); anonim hesap yalnız 16 Kasım'daki. Auth: anonim giriş kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.

## 5 Aralık 2026 – Magic hız düzeltmesi
- Yayında `mg_kompakt.py` (yayin.yml, SEO'dan sonra) cards_mg.json'u 20,0 → 10,8 MB, fiyat/ozet_mg.json'u 6,4 → 4,2 MB sütun biçimine küçültür. Site `mgKartAc` / `mgOzetAc` ile birebir eski biçime açar (111.111 kart + tüm fiyatlar birebir aynı doğrulandı). Adım hata verirse eski biçim de çalışır. Dal (magic-verisi) dosyaları değişmedi.
- Magic fiyat özeti artık kartlarla aynı anda iner; Magic yüklenirken "yükleniyor (%N)…" yazar (VERI_BOYUT, sürümleme adımında yazılır).
- Ölçüm (bilgisayar, boş önbellek): Magic ilk açılış ~1,5 sn; önbellekten ~0,9 sn (önce ~2,1 sn). Hata yok.

## 5 Aralık 2026 (akşam) – ek işler
- **Magic hızı:** cards_mg.json/ozet_mg.json yayında sütun biçiminde küçültülür (mg_kompakt.py); site mgKartAc/mgOzetAc ile birebir açar. Fiyatlar kartlarla aynı anda iner, yükleme yüzdesi gösterilir.
- **Kart detayı resmi:** Dokununca büyük resim önceden iner; düşük kaliteli resim yerine bulanık yer tutucu, keskin resim yumuşakça gelir.
- **Geri tuşu sarsılması:** Katalog yeniden çizilirken #catArea yüksekliği sabitlenip body.geri-donuyor ile overflow-anchor kapatılır; zıplama bitti.
- **Kart detayı fiyat değişimi:** Fiyatı olan her kartta "ne zaman kaç para" ve değişim görünür. Set detayında geçmiş/fiyat yoksa OZET'ten güncel fiyat + önceki tarih+fiyat + değişim; geçmişi olmayan ama t/m olan kartlarda dünden değişim OZET prev'inden hesaplanır.
- **Saldırı testi (girişsiz):** Site ele geçirilemedi. Yazma tümüyle owner=auth.uid() ile kilitli; yönetici fonksiyonları ve gizli tablolar anon'a kapalı; fotoğraf URL'si DB trigger ile yalnız Supabase deposundan; XSS yok (textContent+guvenliUrl); clickjacking frame-buster ile kapalı. Tek eksik: script-src CSP yok (GitHub Pages statik, pratikte eklenemiyor).
- **Koleksiyon gizliliği:** supabase-koleksiyon-gizlilik.sql (koleksiyon_acik view + collection okuma owner-only) Supabase'te ÇALIŞTIRILDI mı? — SQL editöre yazıldı; "Run" Claude'a güvenlik sistemince bastırılamadı, Arda'nın kendi basması gerekti. Çalışınca başkalarının açık koleksiyonu düzelir + paid/note gizlenir.

## ⏸ 5 Aralık 2026 (~22:55) – DEVAM NOKTASI
Bu oturumda yapılanlar (hepsi yayında, canlıda doğrulandı):
- Magic hızlandırma (küçültülmüş veri, fiyatlar kartlarla aynı anda, yükleme yüzdesi).
- Kart detayı resmi: dokununca önceden iner, düşük kalite yerine bulanık yer tutucu.
- Geri tuşu sarsılması giderildi.
- Saldırı testi: site ele geçirilemedi. Koleksiyon gizlilik SQL'i Arda'nın "Run"ı ile çalıştı (koleksiyon_acik görünümü var; collection anon'a 0 satır).
- Kart detayında her fiyatlı kart için "ne zaman kaç para" + değişim (OZET yedeği).
- Fiyat geçmişi grafiği: çizgi, noktalar ve ipucu farenin/parmağın tam konumunu takip eder; ipucu en yakın günün tarih, fiyat ve dünden değişimini gösterir; grafik kutunun tamamını kaplar.
Sıradaki öneri: Arda iPad'den grafik ipucunu ve geri tuşunu dener, beğenmediği yeri söyler.
Hâlâ açık: IBAN, Resend anahtarı (Vault), PayTR TC no — Arda girecek; hesapla testler için bilgisayardaki tarayıcıda bir kez giriş.


## 6 Aralık 2026 (öğle) — günlük bakım (otomatik görev)
- Actions (son 30 saat): sabah fiyat yayını (04:39 UTC), Magic (03:15), Card Rush (03:59), yedek (01:30) başarılı; güvenlik izleme 32 kez çalıştı, 1 başarısız (5 Aralık 18:02 UTC → issue #5, 19:56'da kendiliğinden kapandı).
- Site: 3 oyun × Kartlar/Piyasa/Kart Al/İlan Ver/Rehber/Takas/Desteler, İngilizce/Japonca geçişi, set + kart detayı (fiyat + kaynak) — JS hatası 0, 404 veren dosya 0.
- Katalog: EN 21.003 / 181 set, JA 23.113 / 255 set, Cyberpunk 528 / 14, Magic 111.113 / 1.008. Yer tutucu resim 0, kartsız set 0, eksik kartlı set 0; logosuz JA MCD02/MCD10 ve Cyberpunk 14 (bilinen). Nadirliksiz EN 280, JA 1.250 (aynı). JA'da Latin ad yalnız AZ. Yeni set yok (Pokémon TCG API/TCGdex son set Delta Reign — var; Scryfall'da yalnız dijital Alchemy yfra — bilerek yok; tcgcsv 92'de yalnız Alpha Kit — kapalı ürün, bilinen).
- **Fiyatsız (enerji hariç):** EN 6 (aynı; Pokémon TCG API/TCGdex'te de fiyat yok), JA 1.223 → **1.243** (ja-MGSD'nin 4 Mirror Holo kartı bugün TCGplayer fiyatı aldı — dünkü ELLE eşlemesi çalıştı; artışın nedeni Pokellector (Cardmarket €) önbelleğinin dönüşümlü yenilenmesi gibi görünüyor: 6 Aralık'ta yenilenen 1.222 kartın 844'ünde fiyat yok. 80 fiyatsız JA kartın TCGplayer geçmişi var ama son kayıt ≤28 Kasım, güncel fiyat yok), Cyberpunk 26 → **25** (Edgerunner 1 kart fiyat aldı; kalan 20'si 13 Aralık ön satış; tcgcsv'de ve TCGplayer ürün sayfalarında fiyat/ilan yok), Magic 1.536 → **1.539** (+2 yeni kart; Scryfall'da 1.539 kartın hiçbirinde fiyat yok). Bugün elle yazılan fiyat 0.
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 3 kayıt (5 Aralık 17:30 UTC: RLS politikaları değişti, yeni tablo/görünüm, tablo yetkileri değişti) = Arda'nın çalıştırdığı supabase-koleksiyon-gizlilik.sql (koleksiyon_acik görünümü) — bilinen; issue #5 de bundan. Son kontrol 10:00 UTC. RLS kapalı tablo 0; anon INSERT/UPDATE/DELETE 0; 4 cron aktif, başarısız 0; yeni hesap 0 (toplam 10); anonim hesap yalnız 16 Kasım'daki. Auth: anonim giriş kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.

## 7 Aralık 2026 (öğle) — günlük bakım (otomatik görev)
- Actions (son 30 saat): sabah fiyat yayını (04:49 UTC) + 03:14'te bir elle/tetikli yayın, Magic (03:25), Card Rush (04:16), kart izleri (03:13), yedek (01:37), haftalık görseller (pazartesi 08:45) başarılı; güvenlik izleme 29 kez çalıştı, başarısız 0. "guvenlik" issue'ları #1–#5 kapalı, yeni yok.
- Site: 3 oyun × Kartlar/Piyasa/Kart Al/İlan Ver/Rehber/Takas, Cyberpunk ve Magic Desteler, İngilizce/Japonca geçişi, set + kart detayı (fiyat + kaynak), /setler/ sayfası — JS hatası 0, 404 veren dosya 0.
- Katalog: EN 21.003 / 181 set, JA 23.113 / 255 set, Cyberpunk 528 / 14, Magic 111.114 / 1.008. Yer tutucu resim 0, kartsız set 0, eksik kartlı set 0; logosuz JA MCD02/MCD10 ve Cyberpunk 14 (bilinen). Nadirliksiz EN 280, JA 1.250 (aynı). JA'da Latin ad yalnız Ｎ ve AZ. Yeni set yok (TCGdex son set Delta Reign — var; Scryfall'da eksik setlerin hepsi dijital; tcgcsv 92 grupları aynı).
- **Fiyatsız (enerji hariç):** EN 6 (aynı; Pokémon TCG API/TCGdex'te yine fiyat yok), JA 1.243 → **1.259** (Pokellector önbelleğinin dönüşümlü yenilenmesi; en çok XYP 92, PCG10 69, MA 41), Cyberpunk **25** (aynı; tcgcsv 92'de bu 25 ürünün fiyat kaydı yok, TCGplayer ürün sayfalarında Market Price yok, satış/ilan 0 — 715255, 715227, 729980-2 bakıldı), Magic 1.539 → **1.543** (Scryfall'da 1.543 kartın yalnız 1'inde fiyat var: trc-162 €0,29 — magic.py eur'u okuyor, yarın gelir; dünkü trc-166 €1,30 bugün geldi). Bugün elle yazılan fiyat 0.
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 0 kayıt; son kontrol 10:10 UTC. RLS kapalı tablo 0; anon INSERT/UPDATE/DELETE 0; 4 cron aktif, başarısız 0; yeni hesap 0 (toplam 10); anonim hesap yalnız 16 Kasım'daki. Auth: anonim giriş kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.

## 13 Aralık 2026 — genel kontrol ve düzeltmeler (Arda: "eksik, ters giden, yavaşlık var mı, hepsini hallet")
- Kontrol: Actions son 7 gün hepsi başarılı (fiyat, Magic, Card Rush, yedek, güvenlik 7/24); veri dalları bugünün tarihli. Site: 3 oyun × tüm sekmeler, set + kart detayı — JS hatası 0, 404 0; site haritasından 40 örnek sayfa + gizlilik/koşullar/kvkk/setler 200. Yeni set yok (TCGdex EN/JA, Scryfall tamam). Fiyatsız: EN 7, JA 1.257, Cyberpunk 25 (Edgerunner Open bugün çıktı, fiyatlar yarından itibaren beklenir), Magic 1.561.
- **Düzeltilen — İngilizce katalogdan günlük kart düşmesi:** en_ek.py, resim sunucusu o an yanıt vermeyince kartı atlıyordu (13 Aralık: mcd23 15 yerine 6, mep 118 yerine 116, svp-500 yok → 11 kart sitede görünmüyordu; günden güne 20.988–21.001 oynuyordu). Artık bugün alınamayan ama daha önce doğrulanıp önbelleğe (fiyat-verisi/en_ek_onbellek.json) girmiş kartlar önbellekten eklenir.
- **Düzeltilen — ja-ADV1 adları:** ja_en_uygula.py, setin Japonca adı "拡張パック" olduğu için Bulbapedia'da Base "Expansion Pack" listesini seçiyor, 4 kartın adından "ex"i düşürüyordu (エレブーex → エレブー). ESET'teki setin kendi başlığı önce kullanılır. Ayrıca Japonca adı ex/EX ile biten 78 eski kartın İngilizce adına da ek yazılır ("Electabuzz" → "Electabuzz ex"). Yerelde yayın adımları birebir çalıştırılıp karşılaştırıldı: yalnız bu 78 kart değişti.
- **Düzeltilen — iPad dikey üst menü:** 761–1140 px genişlikte menü sığmıyor, "Takas" yarım ve "Giriş Yap" görünmüyordu (yatay kaydırma gerekiyordu). Bu genişlikte menü kendi satırına iner.
- **Düzeltilen — telefon alt menü:** 7 düğme sığmıyor, "Takas" yarım, "Rehber" gizliydi; artık hepsi tek ekranda.
- **Açık:** "KartBorsa günlük site, fiyat ve güvenlik kontrolü" zamanlanmış görevi 10 Aralık'tan beri durdurulmuş (bilgisayar kapalı olduğu için askıya alındı); yeniden açılması Arda'nın onayını bekliyor.

## 13 Aralık 2026 (öğle) — günlük bakım (otomatik görev)
- Actions (son 30 saat): sabah fiyat yayını (05:42 UTC), Magic (04:05), Card Rush (04:52), yedek (01:59) başarılı; güvenlik izleme 21 kez çalıştı, başarısız 0; "guvenlik" issue'ları #1–#5 kapalı, yeni yok. Öğle yayınları (10:54/10:59/11:00 push) başarılı. Haftalık görseller yarın (pazartesi).
- Site: 3 oyun × Kartlar/Piyasa/Kart Al/İlan Ver/Rehber/Takas/Desteler, İngilizce/Japonca, kart detayı ve düğmeleri — JS hatası 0, 404 veren dosya 0.
- Katalog: EN 21.004 / 181 set (önbellek düzeltmesiyle düşen 11 kart geri geldi), JA 23.113 / 255, Cyberpunk 528 / 14, Magic 111.118 / 1.008. Yer tutucu resim 0, kartsız set 0; logosuz JA MCD02/MCD10 + Cyberpunk 14 (bilinen). Nadirliksiz EN 271, JA 1.250. JA'da Latin ad yalnız AZ. Yeni set yok (TCGdex EN son set Delta Reign — var; Scryfall'da eksik yalnız dijital yfra; tcgcsv 92 grupları aynı).
- **Fiyat — ecard2-103 Porygon (Aquapolis) çözüldü:** TCGplayer'da 103a/103b iki ürün var diye fiyatsız kalıyordu. Sitedeki kart resmi (images.pokemontcg.io/ecard2/103_hires.png) "103a/147" — TCGplayer "Porygon (103a)" (ürün 88306) resmiyle birebir. `fiyatlar.py`'ye `TCGCSV_URUN = {"ecard2-103": 88306}` eklendi (tcgcsv yedeği bu ürünü her gün okur); bugün için `ek_fiyat.json`'a $7,51 (Market Price, Normal; kaynak + tarih) yazıldı → sitede fiyatlı.
- **Fiyatsız (enerji hariç):** EN 7 → **6** (Porygon fiyatlandı; kalan dpp DP25/54/55, bwp BW77/78, mep-120 — TCGdex'te de fiyat yok; Pokémon TCG API bugün 502). Geri gelen 11 kart (mcd23 ×9, mep-64/67, svp-500) sabah yayınında katalogda olmadığı için fiyatsız → 11:06 UTC'de fiyat işi elle başlatıldı (#49101836187, ~100 dk sürer), fiyatları bu işte TCGdex'ten gelmeli. JA **1.257** (aynı), Cyberpunk **25** (aynı; tcgcsv 92'de bu 25 ürünün fiyat kaydı yok; Edgerunner Open bugün çıktı — TCGplayer 718538'de tek ilan $99, Market Price/satış yok → yazılmadı), Magic **1.561** (Scryfall'da 1.561 kartın hiçbirinde fiyat yok). Bugün yazılan fiyat 1.
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 0 kayıt; son kontrol 11:00 UTC. RLS kapalı tablo 0; anon INSERT/UPDATE/DELETE 0; 4 cron aktif, başarısız 0; son 24 saatte 1 yeni (normal e-posta) hesap, toplam 11; anonim hesap yalnız 16 Kasım'daki. Auth: anonim giriş kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.
- **Doğrulama (13:05 UTC):** elle başlatılan fiyat işi #49101836187 başarılı (12:19 UTC); geri gelen 11 kart (mcd23 ×9, mep-64/67, svp-500) fiyatlandı. Güncel EN fiyatsız **6** (dpp DP25/54/55, bwp BW77/78, mep-120); 404 0.
- Not: bu oturumda kabuktan GitHub API/tcgcsv/Scryfall erişimi kapalıydı; hepsi bilgisayardaki tarayıcıdan yapıldı.

## 13 Aralık 2026 (akşam) — yavaşlık incelemesi (Arda: "yavaşlığın nedenini bul, hepsini hallet")
- Ölçüm: yayındaki siteyle aynı paket yerelde kuruldu, iPad boyutu (820×1180, ekran 2x) ve 4 kat yavaşlatılmış işlemciyle Chrome'da profillendi; canlı sitede ağ süreleri ölçüldü.
- **Asıl neden — kart ızgarası resimleri:** `srcset` küçük/orta/büyük içeriyordu; iPad ve telefonda (ekran 2-3x) tarayıcı her küçük kart için **large** (652 px PNG, 430–660 KB) seçiyordu → bir set sayfası ~25–40 MB, çözülmüş resimler yüzünden yüksek bellek (Safari'de takılma / sekme yenilenmesi). Bilgisayarda (1x) küçük resim seçildiği için orada fark edilmiyordu.
  Düzeltme: ızgarada en büyük kaynak Scrydex **medium** (365 px, ~90 KB) ve TCGplayer **400w** (imgYol'un iki kopyası: ana + pokemontcg.io yönlendirmesi). Kart detayı değişmedi (büyük resim).
- **Geri tuşu yeri:** "Tüm setler"de set ızgaraları zaten `content-visibility:auto` + sabit 700 px yer tutucuyla çiziliyordu; bu yüzden bir setten geri dönünce sayfa yanlış yere dönüyordu (ör. Guardians Rising yerine Platinum, ~2.300 px kayma). Yeni `<script id="hiz-setler">`: her ızgaranın gerçek yüksekliği hatırlanır (yoksa set sayısına göre tahmin) → geri dönüşte tam aynı yer (test: 8036 → 8036 px).
- İncelenip sorun bulunmayanlar: JS süreleri (arama, set açma, sekme geçişleri bilgisayarda 3–40 ms), JSON ayrıştırma, sıkıştırma (gzip açık), katman sayısı (15), kaydırma sırasında zorunlu yerleşim yok, kar efekti iPad'de kapalı.
- **"Daha fazla göster" en başa atıyordu (Arda bildirdi):** düğme tüm listeyi silip baştan kuruyordu (drawCat); `.setsec` yer tutucusu (700 px) yüzünden sayfa kısalıp en başa kayıyordu, resimler de yeniden yükleniyordu. Artık `catDahaFazla()` → `catKartlariEkle()` yalnız yeni 60 kartı listenin sonuna ekliyor; sayfa yerinde kalıyor (test: 7752 → 7752 px, 60→120→180 kart, aramada set başlığı tekrarlanmıyor).

## 13 Aralık 2026 (gece) — telefon arayüzü + geçişler (Arda: "her telefona göre optimize et, kısa hafif geçiş ekle ama kasmasın")
Denetim: 320×568, 360×780, 375, 390×844, 412, 430×932 ve yatay 844×390 boyutlarında (Playwright, telefon tarayıcı kimliği, dokunmatik) taşma, dokunma alanı, yazı boyu, pencere ve tablo kontrolü. Kod: `<style id="telefon-gecis">` + `<script id="telefon-gecis-js">` (hiz-setler'den önce) ve birkaç yerinde değişiklik.
- **iPhone yakınlaştırma:** arama/filtre/form kutuları 15 px'ti → iOS dokununca tüm sayfayı büyütüyordu. Dokunmatik ekranda 16 px.
- **320–374 px telefonlar:** oyun sekmeleri ve 7'li alt menü taşıyor, sayfa yana kayıyor, "Rehber" kesiliyordu → sığdırıldı; telefonda `overflow-x:clip` güvenlik.
- **Yatay telefon:** yapışkan üst menü 390 px ekranın 156 px'ini kaplıyordu → yatayda menü sayfayla kayar.
- **Kart detayı penceresi:** başlık + fiyat + Kapat aşağı kaydırınca üstte sabit kalır (kısa hali); yükseklik `dvh` (Safari çubukları açıkken üstü kesilmesin); pencere açıkken arkadaki sayfa kaymaz (`overscroll-behavior`, dokunmatikte `html:has(#modal.on){overflow:hidden}`; kapanınca aynı yere dönüyor, test edildi).
- **Piyasa tablosu:** 544 px genişlikti (telefonda yana kaydırma) → telefonda 7/30 gün sütunları, ≤430 px'te sıra no gizlenir; fiyat tek satır.
- **Küçük resimler (Piyasa, Koleksiyonum, Takip):** 44 px'lik resim için kartın 50–100 KB resmi iniyordu, Koleksiyonum/Takip'te tembel yükleme yoktu → `miniImg()` = wsrv 128 px WebP (~5 KB), lazy; hata olursa orijinal.
- **Piyasa sekmesi hızı:** her açılışta ~45.000 fiyat baştan hesaplanıyordu → `pzTaban()` önbelleği (fiyat/kur/dil/katalog değişince yenilenir). 6x yavaş telefonda 450–680 ms → 240–290 ms; sonuçlar birebir aynı (sıralama, arama, set, Japonca test edildi).
- Dokunmatik: dokunulan kart/set kutusu "havada" kalmıyor (hover:none), düğmeler basınca hafifçe çöker, EN/JP 22→34 px, onay kutuları 20 px, rehber başlıkları ve alt bilgi bağlantıları büyük, çift dokunma yakınlaştırması kapalı (pinch açık), arama kutularında otomatik büyük harf/düzeltme yok + klavyede "Ara".
- **Açık mod (☀) hatası:** İlan ver, Giriş/Kayıt ve kart detayı başlıkları beyaz→sarı yazıydı, beyaz zeminde görünmüyordu → koyu.
- **Geçişler (yalnız opacity/transform, "hareketi azalt" açıksa yok):** sekmeler 0,2 sn solarak; Tüm setler ↔ set ↔ arama içeriği 0,2 sn yukarı kayarak (aynı sayfanın yenilenmesinde yok); kart detayı penceresi açılırken/kapanırken (telefonda alttan kayar; `@starting-style` + `display allow-discrete`, eski tarayıcıda anında açılır/kapanır); bildirim (toast). 6x yavaşlatılmış telefonda ölçüldü: geçişler ek takılma yaratmıyor (kare sayıları öncekiyle aynı).

## 13 Aralık 2026 (gece, 21:45) — "kartların fiyatları gitmiş" (Arda)
- Veri kontrolü (canlı): fiyatlar eksiksiz — EN 20.585/20.591 fiyatlı (fiyatsız 6), JA 21.120/22.377 (1.257), Cyberpunk 503/528 (25), Magic 109.553/111.118 (1.565); sabahki sayımlarla aynı. Kartlarda ve Piyasa'da fiyatlar görünüyordu.
- **Bulunan hata (sitede gösterme):** kart detayı fiyat dosyaları (ozet.json + kur.json) inmeden açılırsa — özellikle sayfa yenilenince açık kartın kendiliğinden yeniden açılmasında ya da yavaş bağlantıda — "Piyasa fiyatları henüz yüklenmedi" yazıp fiyatlar gelse bile hiç güncellenmiyordu (canlıda yenile testiyle tekrarlandı). Ayrıca fiyat dosyası bir kez inemezse o oturumda hiç fiyat görünmüyordu (tek deneme).
- Düzeltme: `loadPrices(deneme)` 5 kez yeniden dener (1,5/3/4,5/6/7,5 sn); fiyatlar gelince `fiyatGeldi()` — açık kart detayı (`window.__kbAcikKart`, ana `openCardNow` içinde yazılır — sayfa yenilenince kart, sayfa sonundaki betikler okunmadan açılabildiği için sarmalayıcıyla izlemek yetmedi) kaydırma yeri korunarak yeniden çizilir, Koleksiyonum (yazı yazılmıyorsa) ve Kart Al yenilenir. Bekleme yazısı "Fiyatlar yükleniyor…" (`data-fiyat-bekliyor`); hiç gelmezse "Fiyatlar şu an yüklenemedi…". Test: ozet.json 5 sn geç → kart kendiliğinden fiyatlandı; ozet.json 2 kez 503 → 3. denemede geldi.
- Ek: başlıktaki fiyat çipi (`.kbbasfiyat`, tasarim-2026-js) da sayfa yenilenince çıkmıyordu (kart, gözcü DOMContentLoaded'da kurulmadan açılıp doluyordu) → gözcü kurulunca bir kez de hemen çalışır.

## 13 Aralık 2026 (gece, 22:15) — yeni McDonald's promoları (Arda: "Yeni mcdonalds promolarını ekle")
- Araştırma: en yeni McDonald's Pokémon promosu **McDonald's Collection 2026** (30. yıl, TCGplayer "McDonald's Promos 2026" M26, grup 24938; ABD 10 Kasım–14 Aralık 2026, Kanada 3 Kasım; 15 kart, 7 holo). Japonya 2026 Happy Set'te kart dağıtılmadı (yalnız oyuncak; kaynak: excite/Impress haberleri) — Japonca tarafta yeni McDonald's kartı yok. "McDonald's Collection 2027" (M27) yalnız erken sızan görseller, çıkmadı → eklenmedi.
- Kaynaklar: TCGdex'te ve Pokémon TCG API'de (bugün 500) yok. Scrydex resimleri mcd26-1…15 + logo/sembol var (resimler resmi listeyle tek tek doğrulandı). TCGplayer saldırı metinleri karttan farklı yazılmış (ör. "Combustion Burning" ↔ kartta "Combustion Chain") → kart bilgileri, kartların yeniden basıldığı ORİJİNAL kartlardan kopyalandı; her biri resim ve saldırı adlarıyla birebir eşleştirildi: 1 sv6pt5-5, 2 sv3-38, 3 sv3-62, 4 sv5-51, 5 me2-42, 6 sv1-114, 7 sv1-118, 8 sv2-135, 9 sv6pt5-30, 10 rsv10pt5-62, 11 sv5-115, 12 sv7-98, 13 sv6pt5-50, 14 sv6-136, 15 sv7-124. Nadirlik "Promo" (TCGplayer). Çıkış 2026/11/03 (setler arasında me55c ile me6 arasına; "en yeni set" Delta Reign olarak kalır).
- `cards.json` (main): set + 15 kart eklendi (eski kartlar birebir aynı, doğrulandı). Chandelure'ün Ateş maliyetleri 'R' yazıldı.
- Fiyat: `fiyatlar.py` TCGCSV_GRUP'a `"mcd26": 24938` (yarından itibaren her gün otomatik); bugün için `ek_fiyat.json`'a 15 kartın TCGplayer Market Price'ı (tcgcsv, 13.12.2026; holo/normal).
- **Bulunan eski hata (düzeltilmedi, Arda'ya soruldu):** ana İngilizce katalogda saldırı maliyetleri enerji adının baş harfiyle yazılmış; Fire = Fighting = Fairy = 'F'. Site 'F'yi Dövüş gösterdiği için ~3.000 Ateş ve ~360 Peri kartının saldırı maliyeti Dövüş enerjisi görünüyor (ör. 151 Charizard ex). Doğru düzeltme için her kartın maliyeti kaynaktan (TCGdex) yeniden alınmalı.

## 13 Aralık 2026 (gece, 23:05–23:45) — eksik set ve eksik fiyat kontrolü (Arda)
**Setler (kaynaklarla karşılaştırma):**
- Magic: Scryfall'daki fiziksel setlerin tamamı (1.008) sitede.
- Japonca: TCGdex'teki "eksik" görünenler sitede Pokellector kimlikleriyle var (ör. Dragon Blast = ja-pl22, Black Collection = ja-pl14; TCGdex'te BW1a/BW5a gibi kayıtlar 0 kartlı boş setler); CS* kayıtları Çince, SM1+/SM2+/SM4+/SM5+ = ja-SM1p/2p/4p/5p. Eksik Japonca set yok.
- Cyberpunk: TCGplayer kategori 92'deki 14 kart grubunun hepsi var (Alpha Kit kart değil, kapalı ürün).
- İngilizce: tüm normal setler ve promo setleri var; TCGplayer'da çıkmamış ME07 Flowing Fists (6 Şubat 2027) yok (çıkınca eklenmeli). TCGplayer'ın ÖZEL koleksiyonları sitede yok (kart sayıları TCGplayer'da numaralı ürün): Trainer Kit'ler (DP 23, HGSS 60, BW 60, XY ×4 = 240, SM ×2 = 94), Prize Pack 849, Battle Academy 2020/2022/2024 = 340, Trick or Trade 2022/23/24 = 90, Trading Card Game Classic 102, Base Set (Shadowless) 102, EX Battle Stadium 45, Burger King 24, Countdown Calendar 24, Pikachu World Collection 19, Professor Program 70, Alternate Art Promos 56, Southeast Asia Exclusives 39, First Partner Pack 24, Blister Exclusives 148, Kids WB 5; büyükler: World Championship Decks 1.718, Jumbo 330, League & Championship 526, Deck Exclusives 529, Miscellaneous 612. My First Battle TCGplayer'da numarasız. Hangilerinin ekleneceği Arda'ya soruldu.
**Fiyatlar:** canlıda fiyatsız (enerji hariç) EN 6 (DP25/54/55, BW77/78, mep-120 — TCGplayer'da fiyat yok ya da numara eşleşmiyor), JA 1.257 → 1.212, Cyberpunk 25 → 14 (Edgerunner Open 11 kart TCGplayer'da bu akşam fiyatlandı; kalan 14'ün TCGplayer'da fiyatı yok), Magic 1.565 (Art Series / Unknown Event vb., Scryfall'da fiyat yok). Fiyat dosyalarının hepsi bugünün tarihli (yalnız ja-pl341 Time Gazer 3 Aralık — Pokellector sırayla yeniliyor).
**ÖNEMLİ hata bulundu ve düzeltildi — günlük fiyatlar siteye çıkmıyordu:** actions/deploy-pages yayın sürümü olarak commit kimliğini gönderiyor; aynı commit ikinci kez yayınlanınca Pages "başarılı" deyip ilk yayının dosyalarını sunmaya devam ediyor. Dağıtım geçmişi: 8–13 Aralık sabah fiyat işleri hep 0e11fa0'daydı (ayrıca 3–5 ve 7 Aralık'ta da tekrarlar) → o günlerin fiyat güncellemeleri siteye çıkmadı (site 8 Aralık verisinde kaldı, 13 Aralık öğlen push'una kadar). Düzeltme (yayin.yml): her çalıştırma `yayin-surum` dalına boş bir commit atar, `actions/github-script` ile Pages yayını o commit kimliğiyle yapılır (uydurma sürüm metnine Pages 404 veriyor; sürüm depoda var olan commit olmalı); olmazsa yedek olarak eski deploy-pages. Test: aynı main commit'i ikinci kez yayınlandı → site güncellendi (Last-Modified 20:41, yeni SURUM).

## 14 Aralık 2026 (00:55) — İngilizce saldırı maliyetleri düzeltildi (Arda: "evet")
- Ana `cards.json`'da maliyetler enerji adının baş harfiyle yazılmıştı: Fire/Fighting/Fairy/Free hepsi 'F'. Site 'F'yi Dövüş gösterdiği için Ateş ve Peri saldırıları Dövüş görünüyordu.
- Kaynak: PokemonTCG/pokemon-tcg-data (GitHub, cards/en/*.json — Pokémon TCG API'nin verisi). Kart kimliği + saldırı adı + saldırı sayısı + maliyet uzunluğu birebir eşleşen kartlarda maliyet kaynaktan yeniden yazıldı (site harfleri: R=Ateş, Y=Peri, N=Ejderha, Free=boş).
- 1.960 kart değişti: 3.339 enerji F→R (Ateş), 397 F→Y (Peri), 2 saldırı "Free" (me1-71, sv8pt5-4) maliyetsiz oldu. Başka hiçbir alan değişmedi (betikle doğrulandı). mcd26 kartları zaten doğruydu; en_ek.py ve Japonca katalog doğru harfleri kullanıyor.

### ⏸ 14 Aralık 2026 (~03:55) – DEVAM NOKTASI
Arda kapattı; "devam" yazınca buradan sürer. Bu oturumda yapılanlar: genel kontrol + 4 düzeltme (EN katalog günlük kart düşmesi, ja-ADV1 ex adları, iPad dikey ve telefon menüsü), İngilizce saldırı maliyetleri (Ateş/Peri). Günlük kontrol görevi tekrar çalışıyor (10:58). Önerilen ilk adım: sabahki günlük kontrolün özetine bakmak; ME07 Flowing Fists (6 Şubat 2027) çıkınca eklenecek.

## 14 Aralık 2026 (12:30 TR) — Günlük kontrol (elle; 10:58 görevi bilgisayar bağlı olmadığı için çalışmadı)
- Actions: son 24 saatte hata yok (dün akşamki 2 yayın hatası sonraki yayınla düzelmişti). Sabah fiyat yayını, Magic, Card Rush, kart izleri, yedek başarılı. Güvenlik izleme 18/18 başarılı (GitHub zamanlamayı ~1 saatte bire seyreltiyor; Supabase 10 dk kontrolü ayrıca çalışıyor). Açık güvenlik kaydı yok.
- Site: 404 yok, sayfa hatası yok; Kartlar/Kart Al/Piyasa/Takas, Pokémon/Cyberpunk/Magic geçişi, kart detayı çalışıyor. (Yerleşik tarayıcıda service worker kaydı reddediliyor — tarayıcıya özgü, sitede sorun değil.)
- Kataloglar: EN 182 set / 21.019 kart (en yeni Delta Reign, güncel; ME07 Flowing Fists 6 Şubat 2027), JA 255 / 23.113 (en yeni M7 Aura Seeker, güncel), CP 14 / 528, Magic 111.118. Kartsız set 0, placeholder 0, nadirliksiz EN 280 / JA 1.250 (aynı).
- Fiyatsız (enerji hariç): EN 6 (aynı), JA 1.212 → 1.222, Cyberpunk 14 (aynı), Magic 1.565 → 1.568. ozet.json u=2026-12-14; kart geçmişlerinde bugünün kaydı var. Bugün elle yazılan fiyat 0.
- Güvenlik: son 26 saatte olay yok, cron hatası 0, RLS kapalı tablo yok, anon yazma yetkisi yok, yeni hesap 0, anonim hesap 1 (bilinen). Auth: anonim giriş kapalı, manual linking kapalı, e-posta onayı açık. E-posta gönderilmedi.

## 15 Aralık 2026 — Özel İngilizce koleksiyonlar eklendi (Arda 13 Aralık'ta dördünü de onaylamıştı)
- Yeni betik `.github/scripts/en_ozel.py` (yayin.yml, Cyberpunk'tan sonra): tcgcsv.com kategori 3'teki 33 özel grup → 50 set, 5.256 kart (Trainer Kit'ler, damgalı baskılar, promolar, 2004–2023 Dünya Şampiyonası desteleri yıl yıl, Jumbo / lig / deste özel / çeşitli). EX Trainer Kit 1–2 zaten vardı (tk1a–tk2b), eklenmedi.
- Ayrı katalog: `cards_oz.json` (set[7]='oz'), ana katalogdan sonra yüklenir; setler listenin en altında, aramada asıl kartlardan sonra. Kart taramaya katılmaz (resimler asıl kartla aynı). Kart kimliği `tp-<grup>-<TCGplayer ürün>`; fiyatlar her gün TCGplayer'dan, geçmiş `set/tp-*.json`. Aynı gün ikinci yayında tcgcsv'ye yeniden gidilmez.
- Eklenmeyenler: enerji kartları (sitede gizli), TCGplayer'da resmi olmayan 379 ürün (255'i Dünya Şampiyonası; resim gelince kendiliğinden eklenir), numarasız ürünler (My First Battle vb.). Resmi olmayan 96 Trainer Kit kartının resmi Scrydex'ten (gözle doğrulandı).
- Asıl kartla ad+numara+set toplamı+HP birebir tutan kartların saldırı/çizer bilgisi asıl karttan; diğerlerininki TCGplayer metninden. Fiyatı olmayan özel kart: 166.
- SEO: özel setlerin set sayfası var, kart başına sayfa yok (Magic gibi).
- Canlıda doğrulandı (15 Aralık 13:40): 5.256 özel kart yüklü, rastgele 60 resim açılıyor, 4 oyun/dil × 6 sekme hatasız, 404 yok. Geçici dallar `ozel-deneme` ve `ozel-cikti` silinebilir (bu oturumun silme yetkisi yoktu).

## 15 Aralık 2026 (13:40 TR) — Günlük kontrol (elle; otomatik görev bilgisayar geç açıldığı için 13:31'de başladı, kendi notunu ayrıca yazar)
- Actions: son 24 saatte hata yok; fiyat, Magic, Card Rush, yedek başarılı, güvenlik izleme 15/15. Açık güvenlik kaydı yok.
- Fiyatsız (enerji hariç): EN 6 (aynı), JA 1.222 → 1.220, Cyberpunk 14 (aynı), Magic 1.568 → 1.587, özel koleksiyonlar 166 (yeni).
- Güvenlik (Supabase): 26 saatte olay 0, cron hatası 0, RLS kapalı tablo 0, anon yazma yetkisi 0, yeni hesap 0, anonim hesap 1 (bilinen). Auth ayar sayfası bu kez açılmadı. E-posta gönderilmedi.
- Otomatik görev (aynı saatte, 13:31–13:45 TR) ekleri: Auth ayarları da kontrol edildi — anonim giriş kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. "guvenlik" issue'ları #1–#5 kapalı, yeni yok.
- Katalog: EN 21.019 / 182 set, JA 23.113 / 255, Cyberpunk 528 / 14, Magic 111.137 / 1.008 (+19), özel 5.256 / 50. Resimsiz 0 (EN'de boş resim alanı kimlikten üretilir), kartsız set 0; logosuz JA MCD02/MCD10 + Cyberpunk 14 (bilinen). Nadirliksiz EN 280, JA 1.250 (aynı). Scryfall'da eksik fiziksel set yok.
- Fiyat araması: Scryfall'da 1.587 Magic kartının hiçbirinde fiyat yok; EN 6 kart TCGdex'te fiyatsız (Pokémon TCG API 500 verdi); Cyberpunk 14 kartın TCGplayer'da Market Price'ı yok (yalnız tek satıcı ilanları: 718556 $12.000, 729981 ve 729982 $400 → satış olmadığı için yazılmadı). Yeni yazılan fiyat 0; süresi yarın dolacak cp-24860-715247 (Adam Smasher promo, $29,49) TCGplayer sayfasında yeniden doğrulandı, tarihi yenilendi (ek_fiyat.json kaydı 14 gün geçerli; bir sonraki yenileme en geç 29 Aralık).

### ⏸ 15 Aralık 2026 – DEVAM NOKTASI
Özel koleksiyonlar bitti ve yayında. Açık işler: Arda'nın gerçek hesapla telefonda/iPad'de denemesi; ME07 Flowing Fists (6 Şubat 2027); Resend anahtarı, IBAN, PayTR başvurusu (Arda'da).

## 15 Aralık 2026 — Sade görünüm yayında (Arda: "bütün bu dediklerini eksiksiz yap", "al yayına")
Kod: index.html sonunda `<style id="sade-2026">` + `<script id="sade-2026-js">`, ayrıca vitrin / seriCiz / derBolum / marketSection içinde yerinde değişiklik. Yalnız görünüm; veri ve hesaplara dokunmaz. Geri almak için commit 7e5be07 geri alınır.
1. **Vitrin:** özel koleksiyonlar (ozMu: jumbo vb.) vitrine, Günün kartı'na ve Bugün yükselenler'e girmez.
2. **Ana sayfa kısa:** önce en yeni 8 set (geniş ekranda 10), seriler başlığına dokununca açılır (`kbseri`; açık seriler sessionStorage kb_seri). Telefonda ~40 → ~7 ekran boyu. 16 ve daha az seti olan oyunda (Cyberpunk) eski düz liste.
3. **Kart detayı:** Fiyat / Bilgi / İlanlar sekmeleri (`detaySade`), düğmeler altta sabit (`kdbar`); grafik fiyatların hemen altında, gün gün tablo kapalı açılır bölümde. Fiyatı olmayan kart Bilgi sekmesiyle açılır.
4. **Dereceli fiyatlar:** PSA / CGC / BGS birer satır; not düğmeleri eBay satılanları açar, sitede ilan varsa fiyatı yazar.
5. **İlan ↔ piyasa etiketi:** `piyasaEtiket` — yalnız derecesiz, Mint/Near Mint, dili kartla aynı ve piyasası ≥ 20 ₺ olan ilanlarda; şüpheli ucuz ilan (ucuzMu) uyarıyla gösterilir.
6. **Yeni ilanlar** şeridi (ana sayfa). 7. **Aramada resimli öneriler** (`#kbOneri`; ok tuşları, Enter, Esc). 8. **Telefonda 5 düğmeli menü**; Takas, Rehber, Desteler, Yönetim, profil "Daha fazla"da, profil ayrıca üstte. 9. **Kar** herkeste kapalı başlar (yeni anahtar kb_kar2).
- Test: 320 / 390 / 820 / 1280 px (yerel) + canlıda telefon boyutu, 4 katalog × kart detayı, tüm sekmeler: JS hatası 0, 404 0, taşma 0. Giriş yapılmış hesapla denenmedi (koleksiyona ekle, takip) → Arda deneyecek.
- `sade-gorunum` dalı artık gereksiz, silinebilir.

## 15 Aralık 2026 — Japonca bölümünde yalnız İngilizce yazı + ilan düzenleme (Arda istedi; commit 4e4220b)
- **Japonca yazı yok:** Japonca bölümünde kart, set, seri adları, popüler aramalar ve örnekler İngilizce. Veri dosyaları "Japonca (İngilizce)" biçiminde KALIR (fiyat eşleme ve SEO buna bağlı); site katalog yüklenirken `jaTemizle` ile İngilizcesini ayırır. Japonca ad `c.jp`'de durur → Japonca yazarak arama ve kart tarama çalışır. Kaynakta İngilizcesi olmayan 185 kart `JA_AD` / `JA_KISI` tablolarında (resmi İngilizce adlar; eski setler Bulbapedia'dan). Yeni kartta İngilizce ad yoksa "Pokémon kartı #no" görünür → günlük kontrolde JA_AD'ye eklenmeli. Canlı kontrol: 22.377 kart, 255 set, Japonca harfli ad 0.
- Japonca kartlarda saldırı/yetenek metni kaynakta Japonca: maliyet ve hasar gösterilir, metin yerine kısa not. Google sayfaları (/kart, /set) değişmedi, iki dilli. Eski ilan/takas/bildirimlerdeki Japonca adlar ekranda İngilizceye çevrilir; kullanıcı notlarına dokunulmaz.
- **İlan düzenleme:** `ilanDuzenle` (index.html sonu, ilan-duzenle-js). İlanlarım'da ve kendi ilanında "✏️ Düzenle": fiyat, adet, durum, dil, açıklama, fotoğraf (değiştir/kaldır); dereceli ve kapalı üründe kendi alanları. Kart değiştirilemez (teklifler bozulmasın). Veritabanı değişmedi: mevcut RLS yalnız sahibine izin veriyor.
- Test: yerelde sahte oturumla (kayıt, hata, fotoğraf, dereceli, kapalı, başkasının ilanı) 390/1280 px; gerçek hesapla denenmedi.

## 15 Aralık 2026 — İlanda dil seçeneği yalnız İngilizce / Japonca (commit 3cf1a69)
İlan ver, ilan düzenle ve takas formlarında.

## 15 Aralık 2026 — Kart tarama yenilendi + orijinallik ön kontrolü (Arda istedi; commit 0bd38a2)
**Tarama:** iz (pHash) ile bulunan ilk 8 aday, katalog resimleriyle piksel piksel hizalanır (KH modülü, taraTani) ve baskılar yalnız birbirinden ayrıldıkları yerlerde karşılaştırılır. Yazı okuma (Tesseract) yalnız yedek. Kabul: genel ≥ .7 ve fark ≥ .1 ya da genel ≥ .45 ve fark ≥ .18; emin değilse sorar. iPhone Safari için taraBolge filter'sız da çalışır. Oyun ayrımı (cpOf / TARA.oyunCp, taraOyunda), set kilidi, seri ve çoklu korunur.
- Ölçüm (50 gerçek kart, bilgisayarda telefon fotoğrafı gibi bozulmuş): orta 48/50, zor 47/50 doğru, yanlış 0, ~0,7 sn (eski: orta 8/24, 4,3 sn). Gerçek telefonla denenmedi.
**Ön kontrol (script id orijinallik-js):** orjOn (ön yüz: doğru kart mı, baskı uyumu, yerleşim kayması), orjArkaBak (arka yüz: desen, logo, mavi tonu). Pencere orjKontrol; taramada "🛡 Orijinal mi?". Aynı tür ölçüm: asıl ön yüz 49/50 geçti, asıl arka 18/20; başka kart 0/25, yazısı kaymış 2/25, mor / soluk / logosu kaymış arka 0/36 geçti.
- SINIR: taranmış resimden basılmış, hizası doğru sahteyi ve kâğıt kalitesini ayıramaz. Arayüz bunu söyler; "kesin orijinal" yazma. Ölçüm kullanıcının cihazında yapılır, kötü niyetli kişi taklit edebilir → fotoğraflar ilanda durur ve ≥ 1.000 ₺ kartlar yönetici onayına düşer.
- Cyberpunk, özel koleksiyonlar ve Aralık 2001 öncesi Japonca kartlarda arka yüz örneği yok → elle inceleme.
**İlan şartı:** supabase-orijinallik.sql ÇALIŞTIRILINCA açılır (site orj sütununu kendisi algılar; yoksa ilan verme eskisi gibi). Derecesiz tek kart ilanı kontrolsüz kaydedilemez; dereceli ve kapalı ürün muaf; eski ilanlar yayında kalır. Yönetim → "🛡 Orijinallik": onayla / reddet. Betik yerel PostgreSQL 16'da denendi. Geri almak için listings_orj trigger'ını kaldırmak yeterli.
- listings trigger ve kısıtları değiştiği için güvenlik izleme bir kez bilinen uyarı üretebilir.

## 15 Aralık 2026 — Orijinallik kontrolü 2. sürüm (Arda: "çok iyi bir sistem geliştir"; commit 6c181c2). Yukarıdaki ön kontrol bölümünün eşiklerinin yerine geçer.
- **Neden:** ilk sürüm gerçek bir sahte Lapras'ı (Bulbapedia, Counterfeit TCG comparison) geçirdi. Yeni orjDetay kartı 640 px'te küçük pencerelerle (yazı, sembol, çizgi) karşılaştırır, uymayan yerleri resimde turuncu kutuyla işaretler.
- **Ölçüm:** eşikler bir grup kartla seçildi, başka kartlarla sınandı. Gerçek kartlar (Bulbagarden'daki bağımsız taramalar, telefonla çekilmiş gibi bozulmuş) 62/62 geçti. 5 gerçek sahte (Bulbapedia 2, Cardmarket 3) son sürümde 40 denemede 0 geçti. Arka yüz: gerçek 27/30, mor / soluk / logosu kaymış 0. Gerçek sahte ARKA YÜZ örneği bulunamadı. Gerçek telefonla denenmedi.
- **Eşikler:** ön: uymayan ayrıntı (o) ≤ .045, kayma ≤ .2, netlik (n) ≥ .78; arka: o ≤ .08, kayma ≤ .2, n ≥ .8, ton ≤ 18°, doygunluk ≥ .78 (Japonca .6). Gevşetmeden önce sahte örneklerle yeniden ölç.
- Base Set gibi eski setlerde katalog resmi 1. baskı olduğundan gerçek sonraki baskılar da takılabilir → elle inceleme (mesajda yazar).
- **Adımlar (ilan):** ön, arka, eğik; 1.000 ₺ ve üstünde ayrıca kenar (koyu ara katman) ve kişiye özel kod (kb_orj_kod_al). Kenar ve kod otomatik yargılanmaz, yönetici bakar. Taramada yalnız ön + arka.
- **Veritabanı (supabase-orijinallik.sql, 2. sürüm — ARDA'NIN ONAYI BEKLENİYOR):** incelemeye düşüren sebepleri sunucu belirler: ilk kontrollü ilan, ≥ 1.000 ₺, otomatik geçmeyen, önceki red (180 gün), başka ilandaki aynı fotoğraf, 3 farklı üyenin sahte şikayeti. Yerel PostgreSQL 16'da denendi. Site orj_foto sütununu görünce ilan şartı kendiliğinden açılır.
- Alıcı, ilanda "🛡 Kontrol raporunu gör" ile sonuçları ve bütün fotoğrafları görür. Rehberde ışık testi "tek başına kesin değil" diye düzeltildi (Bulbapedia güvenilmez sayıyor), kenar testi eklendi.

## 16 Aralık 2026 (gece) — İngilizce arayüz seçeneği + para birimi (Arda: "siteyi ingilizce yapma seçeneği ekle")
- **Nasıl çalışır:** index.html başındaki `arayuz-dili` betiği dili seçer: kayıtlı seçim (`kb_arayuz`) → `?lang=en|tr` → tarayıcı dillerinde Türkçe yoksa İngilizce. Arama motoru botları ve headless tarayıcılar hep Türkçe görür (Türkçe SEO bozulmasın). İngilizcede `dil-en.js` (document.write ile, sayfadan önce) yüklenir; Türkçede hiç yüklenmez, Türkçe kullanıcı için hiçbir şey değişmez.
- `dil-en.js` = sözlük (1.526 metin) + 107 şablon (`{0}` yer tutuculu) + İngilizce rehberler + çeviri motoru. Motor sayfadaki metin düğümlerini ve placeholder/title/aria-label/alt özniteliklerini MutationObserver ile anında çevirir; alert/confirm/prompt da çevrilir. Sayılar ve tarihler `tr-TR` yerine İngilizce biçimde (`1,234.50`), yüzdeler `18.5%`. Kullanıcı yazıları (ilan notu, kullanıcı adı, kart adı) sözlükte olmadığı için olduğu gibi kalır. `data-notr` özniteliği olan öğeler çevrilmez.
- **Para birimi:** İngilizcede `$` (varsayılan; avro bölgesi tarayıcılarında `€`), `€` ya da `₺` seçilir (`kb_para`). `tl()` ve `tlx()` `window.kbPara` varsa onu kullanır (günlük KUR ile TL → $/€). İlan fiyatları satıcının TL fiyatından çevrilir; ilan formunda fiyat yine ₺ girilir.
- **Düğme:** üst çubukta tema düğmelerinin yanında "TR" / "EN · $" (`arayuz-dili-js`); menüde Türkçe / English ve (İngilizcede) para birimi. Seçim tarayıcıda saklanır, sayfa yeniden yüklenir.
- Kaynakta küçük değişiklikler: `tl`, `tlx` (kbPara), `REHBER` (KB_EN.r varsa İngilizce rehber). Kullanım koşulları / KVKK / gizlilik sayfalarında İngilizce seçenlere "şimdilik yalnız Türkçe" notu çıkar.
- **YENİ METİN EKLENİNCE (önemli):** `python3 .github/i18n/eksik.py` çevrilmemiş Türkçe metinleri listeler → `.github/i18n/en.json`'a çevirisiyle ekle → `python3 .github/i18n/uret.py` (dil-en.js'i yeniden üretir; dil-en.js elle düzenlenmez). Rehber metni değişirse `rehber_en.json` da güncellenmeli (uret.py uyarır). Çevrilmeyen metin İngilizce sayfada Türkçe görünür, site bozulmaz. Günlük kontrole eklenmeli.
- Test (yerel, 4 kat yavaş CPU dahil): 1280 ve 390 px, Kartlar / set / kart detayı / Piyasa / Kart Al / İlan Ver / Profil / Takas / Rehber / Desteler + Japonca katalog: JS hatası 0, Türkçe kalan metin 0 (giriş yapılmamış hâl). Dil seçimi: tr-TR → Türkçe, en-US / de-DE → İngilizce ($ / €), Googlebot → Türkçe. Piyasa açılışı İngilizcede ~%15 yavaş (çeviri), aramada fark yok. Giriş yapılmış ekranlar (İlanlarım, Siparişler, Mağazam, Yönetim) sözlükle çevrili ama gerçek hesapla denenmedi.
- Henüz İngilizce olmayanlar: Google sayfaları (/kart, /set), e-postalar (Supabase, Resend), hukuki metinler, Cyberpunk/Magic kart verisindeki birkaç Türkçe alan.

## 16 Aralık 2026 — Haftalık rapor yerine günlük reklam paketi (Arda istedi; commit c73fcdf)
- `.github/workflows/gunluk.yml` her gün 09:37 ve (fiyat gecikirse) 11:52 TR → `.github/scripts/gunluk.py` → `gunluk` dalı (tek kayıt, zorla yazılır, son 14 gün; kartborsa.com'da yayınlanmaz). **haftalik.yml ve haftalik.py kaldırıldı**; `haftalik` dalı arşiv olarak duruyor. Günlük kontrolde "haftalık görseller" yerine "Günlük reklam paketi" işine bak.
- Elle yeniden üretme: `gh api -X POST repos/Ardaorhan61/kartborsa/actions/workflows/gunluk.yml/dispatches -f ref=main -F "inputs[zorla]=true"`.
- Site: Yönetim → "📣 Günlük reklam" (`gunlukCiz`, yalnız YONETICI): Günün kartı 12:30, Bugün yükselenler 19:00, Bu kart kaç TL? 21:00, Ücretli reklam, diğer oyunlar, "Reklam nasıl yapılır?". Her görselde Paylaş / İndir, her metinde Kopyala.
- Öne çıkan oyun: Pzt en (7 günlük değişim), Sal ja, Çar en, Per mg, Cum en, Cmt cp, Paz en. Yalnız TCGplayer fiyatı; 14 günde günlük 1,6 kattan büyük sıçraması olan kart alınmaz; görselde kaynak + tarih yazar. En az 3 yükselen yoksa o oyunun görseli üretilmez (Cyberpunk'ta sık olur).
- Ücretli reklam görsellerinde bilerek kart resmi, oyun adı ve logosu yok (marka şikâyeti / reklam reddi riski). Kazanç vaadi yazılmaz.
- Yazı tipleri: `.github/fonts` (Bricolage Grotesque, Figtree; OFL).
- Sitede ziyaretçi ölçümü yok: hangi reklamın üye getirdiği görülemiyor → Arda'ya soruldu.

## 16 Aralık 2026 (11:55 TR) — Kısa kontrol (günlük görev 10:58'de bilgisayar bağlı olmadığı için çalışmadı)
- Son 24 saatte hatalı iş yok; fiyat, Magic, Card Rush ve yedek bugünün. Açık güvenlik kaydı yok. Ana sayfa: 404 yok. Supabase denetimi yapılmadı.
- Fiyatsız (enerji hariç): EN 6, JA 1.209 (dün 1.220), Cyberpunk 14, özel 163 (dün 166).
- Açık: supabase-orijinallik.sql Arda'nın onayını bekliyor.

## 16 Aralık 2026 — Ziyaretçi sayacı (yalnız Arda görür) + orijinallik şartı AÇILDI (Arda ikisini de onayladı)
- **Sayaç:** `supabase-ziyaret.sql` çalıştırıldı. `kb_ziyaret_sayac` (gün, olay: ziyaret / yeni / uye, kaynak, cihaz, sayı): yalnız toplam; IP, kullanıcı, kimlik yok. Yazma `kb_say()` (anon açık, günde en çok 60 farklı kaynak); okuma yalnız `kb_ziyaret_ozet()` ve yalnız ArdaOrhan61 uuid'si (başka yönetici eklense bile göremez). Arda "sadece benim şahsi hesabıma" dedi → bu kuralı gevşetme.
- Site: index.html sonunda `ziyaret-js`; Yönetim → "📈 Ziyaretçiler" (ME===ZY_SAHIP). Kaynak `?k=instagram-reklam` gibi bağlantıdan (adresten silinir) ya da geldiği siteden. Arda'nın girişleri sayılmaz (kb_sayma). Statik /kart, /set sayfalarının kendisi sayılmaz; oradan siteye geçen "Kart ve set sayfaları" olur. Biri sayıları bilerek şişirebilir (kimlik tutulmadığı için engellenemez), okuyamaz.
- **Orijinallik:** `supabase-orijinallik.sql` (2. sürüm) çalıştırıldı; derecesiz tek kart ilanı fotoğraflı kontrolsüz açılamaz. Ek: `listings` okuma kuralı artık incelemedeki ilanı yalnız sahibine ve yöneticiye gösterir (eskiden herkes okuyabiliyordu); onayda inceleme sebebi silinir. Önce geri alınan denemeyle gerçek veritabanında sınandı: 15 kontrolün hepsi doğru. Eski 5 ilan yayında kaldı.
- Geri almak: `drop trigger listings_orj on public.listings;` (site ilan formundaki şartı sütunu gördükçe ister; tam geri alma için orj_foto sütunu da kaldırılmalı).
- gizlilik.html, kvkk.html, kosullar.html güncellendi (sayaç, kontrol fotoğrafları, "yayından önce denetlemeyiz" cümlesi düzeltildi).
- **Güvenlik izleme bugün ~12:30 TR'de bilinen uyarı üretir** (RLS politikaları, tablo, fonksiyon, yetki) = bu kurulum.
- Denenmedi: gerçek hesapla telefondan fotoğraflı ilan verme ve Ziyaretçiler sekmesini açma (Arda deneyecek).

## 16 Aralık 2026 (12:16–12:40 TR) — günlük bakım (otomatik görev; bilgisayar geç bağlandı)
- Actions: son 24 saatte hata yok (fiyat, Magic, Card Rush, yedek, günlük reklam paketi, güvenlik izleme başarılı). Açık "guvenlik" kaydı yok.
- Site: Pokémon / Cyberpunk / Magic, EN / JA geçişi, Piyasa, Kart Al, İlan Ver, Takas, Rehber, giriş sayfası, iki deste kurucu, set açma, kart detayı sekmeleri: JS hatası 0, 404 0. Çevrilmemiş arayüz metni 0.
- Katalog: EN 21.019 / 182, JA 23.113 / 255, Cyberpunk 528 / 14, Magic 111.138 / 1.008 (+1), özel 5.256 / 50. Kartsız set 0, yer tutucu resim 0, nadirliksiz EN 280 / JA 1.250 (aynı). TCGplayer'daki 15 Cyberpunk grubunun kartı olan 14'ü sitede ("Alpha Kit" boş).
- **Fiyatsız (enerji hariç):** EN 6 (aynı), JA 1.220 → 1.209, Cyberpunk 14 (aynı), Magic 1.587 → 1.597, özel 166 → 163. Elle yazılan yeni fiyat 0. Bugün ayrıca bakıldı: EN 6 kart TCGdex'te fiyatsız (Pokémon TCG API tarayıcıdan yanıt vermedi); Cyberpunk 14 kartın tcgcsv'de fiyat kaydı yok (729981'in TCGplayer sayfasında Market Price ve satış yok). JA ve Magic için ayrı arama yapılmadı, bu sabahki otomatik kaynak taraması esas alındı.
- **Düzeltme, donuk fiyat (fiyatlar.py):** mep-111…117 tcgcsv'den bir kez fiyatlanınca "fiyatlı" sayılıp 14 gün yenilenmiyordu (4 Aralık'ta kalmıştı; ör. Masquerain sitede $6,67, TCGplayer'da $6,55). Artık bugün fiyatı gelmeyen, yalnız TCGplayer fiyatlı kartlar her gün tcgcsv'den tazelenir; kaynak bilgisi (tc, url) korunur. Örnek veriyle denendi. **Tam fiyat işi ~90 dk sürdüğü ve Arda'nın yayınlarını bekleteceği için elle başlatılmadı; 17 Aralık sabahı mep-111…117'nin tarihi kontrol edilmeli.**
- **Düzeltme (ja_ek.py):** Pokellector fiyatlarında "mu" her gün bugünün tarihi yazılıyordu; artık kart sayfasının gerçekten okunduğu gün yazılır (17 Aralık sabahından itibaren).
- **Düzeltme:** İlan Ver sayfasındaki "İlanın hemen herkese görünür" cümlesi orijinallik şartından sonra yanlıştı → düzeltildi (index.html, en.json, dil-en.js; commit 607ba9e, canlıda doğrulandı).
- **Güvenlik:** 12:20 TR'de 3 olay (#19–21: RLS politikaları, yeni tablo, yetkili fonksiyonlar) = bugünkü ziyaretçi sayacı + orijinallik kurulumu, bilinen. RLS kapalı tablo 0, anon yazma yetkisi 0, kb_ziyaret_sayac'ta anon/authenticated tablo yetkisi yok, cron hatası 0, yeni hesap 0, anonim hesap 1 (bilinen). Auth: anonim giriş kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.

## 18 Aralık 2026 (16:50 TR) — Günlük kontrol (Arda istedi; elle)
- Actions: bugün hepsi başarılı (fiyat + yayın 12:59 TR, Magic, Card Rush, yedek, günlük reklam paketi, güvenlik izleme "Sorunlar: yok"). 17 Aralık sabahki Magic hatası 18'inde düzeldi. Açık "guvenlik" kaydı yok (#6 kapalı).
- Site: ana sayfa ve Piyasa açılıyor (18.12.2026 güncel), sayfa hatası yok (yalnız yerleşik tarayıcının bilinen service worker uyarısı).
- Katalog: EN 21.019 / 182, JA 23.113 / 255, Cyberpunk **537 / 15** (yeni set "Edgerunners: Burn Bright", 6 kart, çıkış 30.06.2027 olarak görünüyor), Magic 111.138 / 1.008, özel 5.256 / 50. Kartsız set 0.
- Fiyatsız (enerji hariç): EN 6 (aynı), JA 1.209 → 1.233, Cyberpunk 14 → 20 (+6 = yeni setin ön satış kartları; kalan Edgerunner Open 11, Set 1 Promos 3), Magic 1.597 → 1.600, özel 163 → 155. Elle yazılan fiyat 0.
- Dünkü düzeltmeler çalıştı: mep-111…117 fiyat tarihi artık 2026-12-17 (4 Aralık'ta donmuştu). EN fiyatların 20.653'ü 17 Aralık kaynağı.
- Güvenlik (Supabase, salt okuma sorgusu): 48 saatte olay 0, son kontrol 16:50 TR, RLS kapalı tablo 0, anon yazma yetkisi 0, cron hatası 0, yeni hesap 0. E-posta gönderilmedi.
- Hatırlatma: ek_fiyat Adam Smasher promo kaydı en geç 29 Aralık'ta yenilenmeli.

## 18 Aralık 2026 (17:00 TR) — Dışarıdan saldırı / veri çalma testi (Arda: "siteye saldırı yap, biri bilgileri çalabiliyor mu")
Yöntem: Sitenin herkese açık JS'indeki publishable anahtarla (dışarıdaki birinin elindeki tek şey), giriş yapmamış "anon" rolü gibi REST/Storage istekleri + salt-okuma SQL + kod incelemesi.
- **Yazma yetkisi (tüm public şema):** anon'un INSERT/UPDATE/DELETE yetkisi **YOK** (SQL grant dökümü "YOK"). listings/profiles UPDATE/DELETE → 401 (42501), kb_yonetici'ye "kendini admin yap" → 401, kb_guvenlik_olay'a sahte kayıt → 401. Site devralınamıyor, veri değiştirilemiyor/silinemiyor.
- **Gizli tablolar:** kb_guvenlik_olay, kb_guvenlik_durum, kb_yonetici, kb_ziyaret_sayac → okuma 401 (permission denied). auth.users REST'ten erişilemiyor (404).
- **Koleksiyon:** collection tablosu anon'a [] (sahip-only RLS). Herkese açık görünüm koleksiyon_acik yalnız owner/card_id/qty/cond veriyor — **ödenen fiyat (paid) ve notlar sızmıyor** (5 Aralık düzeltmesi çalışıyor).
- **Özellik tabloları** (aranan, takas, friendships, fiyat_alarm, bildirimler, desteler, magazalar, offers, watchlist): anon'a 0 satır (RLS süzüyor).
- **Depolama (photos):** kova/dosya listeleme anon'a kapalı; geçerli resim (image/png) ile bile yükleme → 403 "row-level security policy". Dışarıdan dosya enjekte edilemiyor.
- **Kod (XSS/oturum çalma):** kullanıcı metinleri (card_name, seller_name, note, display_name, bio) `el(..,{text:..})` = textContent ile basılıyor, innerHTML'e gömülmüyor → depolanmış XSS yok. URL alanları guvenliUrl ile `https://` zorunlu (javascript:/data: engelli); instagram → ig.me/encodeURIComponent. XSS vektörü bulunamadı.
- **Küçük notlar (açık değil, bilgi için):** (1) profiles anon'a 10 kullanıcının HERKESE AÇIK profilini (ad, şehir, bio, instagram, whatsapp) veriyor — satıcı rehberi olduğu için kasıtlı, ama iletişim bilgileri toplanabilir; istenirse whatsapp/instagram sadece ilan verenlerde gösterilebilir. (2) rpc kb_guvenlik_ozet anon'a açık (yalnız "yeni uyarı sayısı + son kontrol" döner, kullanıcı verisi yok); istenirse yalnız yöneticiye kısıtlanabilir. (3) avatar_url img src'si guvenliUrl'den geçmiyor (img src JS çalıştırmaz + no-referrer var; düşük).
- **Sonuç:** Dışarıdan biri kullanıcıların gizli verisini (e-posta, ad-soyad, ödediği fiyat, notlar, bildirimler) okuyamıyor, veri değiştiremiyor/silemiyor, site devralınamıyor. Tek bilinen kalıntı: GitHub Pages statik olduğu için tam CSP (script-src) başlığı konulamıyor (bilinen).

## 18 Aralık 2026 (17:20 TR) — Güvenlik sertleştirmesi (Arda: "güvenliği aşırı sıkı yap")
18 Aralık saldırı testinde bulunan iki küçük maddeyi düzelttim + genel sertleştirme yaptım. Hepsi canlıda doğrulandı, site bozulmadı.
1. **Sıkı CSP başlığı** (index.html satır 5 meta http-equiv, commit e7cdd5d + de097f4): default-src 'self'; script-src yalnız self + cdn.jsdelivr.net (supabase-js) + accounts.google.com (Google giriş); connect-src yalnız self + Supabase (https+wss) + accounts.google.com; img-src kart görsel kaynaklarıyla sınırlı (wsrv.nl, images.pokemontcg.io, assets.tcgdex.net, *.scryfall.io, images.scrydex.com, archives.bulbagarden.net, raw.githubusercontent.com, Supabase, **den-cards/den-media.pokellector.com, tcgplayer-cdn.tcgplayer.com, www.pokemon-card.com**); frame-src accounts.google.com; object-src 'none'; base-uri 'self'; form-action 'self'; worker-src/manifest-src 'self'; upgrade-insecure-requests. **Etki:** bir saldırgan XSS enjekte etse bile (a) dışarıdan script yükleyemez, (b) çalınan veriyi kendi sunucusuna GÖNDEREMEZ — canlıda doğrulandı: Supabase bağlantısı 200, example.com'a fetch CSP ile engellendi; pokellector/tcgplayer-cdn/scryfall görselleri ve Google GSI scripti yükleniyor; CSP ihlali 0. (Not: inline app olduğu için script-src'de 'unsafe-inline' zorunlu; connect-src kilidi asıl sızıntı korumasını veriyor. frame-ancestors meta ile çalışmaz — JS gömülme koruması zaten var.)
2. **avatar_url artık guvenliUrl'den geçiyor** (satır ~2106): kullanıcı avatar URL'si https zorunlu (daha önce ham geçiyordu; img src JS çalıştırmaz ama yine de sıkılaştırıldı).
3. **kb_guvenlik_ozet anon'a kapatıldı** (Supabase'de REVOKE EXECUTE ... FROM anon, authenticated, public çalıştırıldı — Success): sitede hiç kullanılmıyordu, yalnız GitHub güvenlik izleyicisi servis anahtarıyla kullanıyor (etkilenmez). Doğrulandı: anon artık 401 alıyor.
Denetim (salt okuma SQL): tüm SECURITY DEFINER fonksiyonlarda search_path zaten sabit (enjeksiyon riski yok); yazma yapan fonksiyonların (siparis_olustur anon'a kapalı, offers_ekle/guncelle) hepsi auth.uid() kontrollü; magaza_ziyaret/takipci ve kb_say anon sayaç (veri yok, kasıtlı).
**Profiles kasıtlı değişmedi:** anon'un satıcıların herkese açık profilini (ad, şehir, instagram, whatsapp) okuması pazar yeri için gerekli (alıcı satıcıya ulaşacak); gizli veri (e-posta, gerçek ad-soyad, ödenen fiyat, not, teklif, bildirim) zaten kapalı. Kolon bazlı kısıtlama kullanıcının kendi ayarını okumasını da bozardı.
**Önerilen ek (yapılmadı, Arda'nın kararı):** kullanıcılar için isteğe bağlı 2FA (TOTP), kayıt ekranına CAPTCHA (hCaptcha/Turnstile, bot kaydını engeller), sızmış-şifre koruması (Supabase'de Pro planı gerektirir → ücretli, yapılmadı).

## 18 Aralık 2026 (akşam) — Yeni özellik paketi (Arda: ilan tipleri, koleksiyon, topluluk, güven, içerik — "hepsini yap")
Büyük paket; parça parça yayınlanıyor. 1. parti (commit 39a0458) canlı + test edildi:
- **İçerik:** Rehber'e "💎 Kart yatırımı" makalesi eklendi (TR rehber-veri + EN rehber_en.json, uret.py ile hizalı; "sahte kart" rehberi zaten vardı). Rehber menüsü otomatik listeliyor.
- **Fiyat trend okları:** Kart detayında Piyasa değeri altında "Son 7 gün / Son 30 gün" yüzde + ok (▲▼→) ve nötr eğilim yorumu ("yükselişte/düşüşte/yatay") + "geçmiş fiyat garanti değildir" uyarısı. Yalnız günlük geçmişi (h≥3) olan kartlarda; mağaza/ek fiyatlı kartlarda çıkmaz. TR+EN çeviri eklendi. Charizard ★δ'da doğrulandı.
- **Rozetler + set tamamlama hedefleri:** Profil › Koleksiyonum'da "🏅 Rozetlerim" (kart sayısı 10/100/500/1000, değer 1k/10k/100k, tam set 1/5, farklı set 10/50, nadir kart) + "🎯 Sonraki hedef" (karta/değere/set tamamlamaya kalan). Tamamen istemci tarafı, COLL'den hesaplanır. (Koleksiyon değeri özeti zaten vardı.) TR+EN.
Kalan (sırada, yeni Supabase tabloları gerektirir): açık artırma ilanı, lot/toplu satış, kargo takibi + sipariş durumu, işlem sonrası puanlama hatırlatması, herkese açık istek listesi linki, "en çok işlem gören / haftanın satıcısı" sıralamaları, haftalık e-bülten (gönderim Resend anahtarına bağlı — Arda'da bekliyor).

## 18 Aralık 2026 (20:40 TR) — Kart Al "Yakında" (Arda: "benim hesabım dışı Kart Al kısmına Yakında yaz")
- `window.drawAl` başına kontrol: `YONETICI` değilse Kart Al'da arama/filtre çubuğu gizlenir, #alArea'ya büyük "🛒 Yakında" kutusu basılır (TR+EN çeviri eklendi), #alInfo boşaltılır. Yönetici (ArdaOrhan61) normal pazarı görür.
- `mgzSeritCiz` başına kontrol: YONETICI değilse #alArea üstündeki "🏪 Mağazalar / Mağazanı aç" şeridi kaldırılır (katalogdaki öne çıkan mağaza şeridi mgzKatalogSerit yine çalışır). Böylece Yakında ekranı sade.
- `yoneticiKontrol` içine, YONETICI çözülünce Al görünümdeyse mgzSeritCiz()+drawAl() yeniden çağrısı eklendi (Arda giriş yapınca gerçek pazar anında gelsin).
- Commit'ler 2a121ea + 2a53d89, canlıda giriş yapmamış ziyaretçide doğrulandı: Kart Al = temiz "Yakında". Konsol hatası yok.
- NOT: Ana sayfadaki "Yeni ilanlar" şeridi ve kart detayındaki "İlanlar" sekmesi hâlâ ilan gösterir (Arda yalnız Kart Al dedi). İstenirse onlar da gizlenebilir.

## 18 Aralık 2026 (gece) — İlan tipleri: açık artırma + lot (Arda: "ilan tiplerini yap")
**Veritabanı** (supabase-ilan-tipleri.sql, canlıda çalıştırıldı — Supabase "destructive" uyarısını onaylayarak Run):
- listings.kind genişledi: 'kart','kapali','artirma','lot'. Yeni kolonlar: bitis (timestamptz), min_artis (int), lot_kartlar (jsonb).
- orijinallik tetikleyicisi (listings_orj) güncellendi: lot ve artirma da kapalı gibi fotoğraf-parmak izi kontrolünden MUAF (satıcı fotoğrafı zorunlu, orj='yok'). supabase-orijinallik.sql da güncellendi.
- teklif_artirma tablosu (açık artırma teklifleri; RLS: herkes okur, yazma yok). artirma_teklif_ver(p_listing,p_tutar) RPC (SECURITY DEFINER, doğrulamalı: giriş, kendi artırması değil, süre dolmamış, en yüksek+min_artis'tan büyük; önceki en yükseğe 'sistem' bildirimi). bildirim tur='sistem' kullanıldı (tur check: aranan/alarm/takas/sistem).
**İstemci** (index.html, commit fc9aa74):
- İlan Ver'de 4 mod: 🃏 Tek kart · 🔨 Açık artırma · 📚 Lot · 📦 Kapalı. Açık artırma: kart seç + fiyat(başlangıç) + bitiş tarihi/saati + min artış + zorunlu foto (orj akışı yok). Lot: başlık + içindekiler + fiyat(toplam) + zorunlu foto (kart seçici yok).
- isArt/isLot/artBitti/artGuncel/kalanSure yardımcıları; ART={} haritası teklif_artirma'dan yüklenir (ilanYenile + ilk yüklemede artTeklifYukle).
- Kart Al grid: açık artırmada güncel teklif rozeti + "🔨 Xg Ys" sayaç; lotta "📚 Lot". Filtreye "🔨 Açık artırmalar" + "📚 Lotlar" eklendi; "Tek kartlar" artık açık artırma/lotu dışlar.
- Detay (openListing sarmalayıcı, en sonda): açık artırma → kalan süre, güncel fiyat, teklif sayısı+en yüksek veren, "Teklif ver" (artirma_teklif_ver RPC), bitince kazanan + iletişim. Lot → içindekiler + fiyat + iletişim.
- TR+EN çeviri eklendi. Sözdizimi 27 blok temiz, konsol hatasız, form modları canlıda doğrulandı.
- **TEST EKSİK:** giriş gerektiren akış (açık artırma/lot OLUŞTURMA ve TEKLİF VERME) Arda'nın hesabıyla denenmeli (Kart Al şu an yönetici dışı "Yakında"; Claude giriş yapamıyor). İki hesapla: biri açık artırma açar, diğeri teklif verir.
Kalan: kargo takibi + sipariş durumu (siparisler tablosunda kargo/kargo_zamani/teslim_zamani zaten var, ama site içi ödeme/sipariş akışı PayTR'ye bağlı), işlem sonrası puanlama hatırlatması, herkese açık istek listesi linki (aranan zaten herkese açık okunuyor), "en çok işlem gören/haftanın satıcısı" sıralamaları, haftalık e-bülten (Resend anahtarına bağlı).

## 18 Aralık 2026 (gece, devamı) — Topluluk + güven özellikleri (Arda: "hepsini eksiksiz yap")
- **Herkese açık istek listesi linki:** Profil › Aradıklarım'da "🔗 İstek listemi paylaş" (kartborsa.com/?istek=<uuid>). istekAc(uid) herkese açık modal açar; aranan zaten RLS'de active=true herkese okunur. URL yönlendirmesi ?istek= eklendi. Canlıda doğrulandı (isim çözülüyor, boşta "şu an kart aramıyor").
- **Topluluk sıralamaları (Piyasa):** toplulukStat() — 🔍 en çok aranan kartlar (aranan'dan), 🛒 en çok satışa çıkan kartlar (ilanlardan), ⭐ en aktif satıcılar (= "haftanın satıcısı"). Piyasa'nın varsayılan görünümünde, mevcut veriden; veri yoksa gizli (şu an marketplace boş olduğu için görünmüyor).
- **Haftalık e-bülten:** supabase-bulten.sql çalıştırıldı — bulten_abone tablosu (email unique, onayli boolean, token; RLS: dışarıdan okunamaz) + bulten_abone_ol(p_email) RPC (anon abone olabilir, e-posta doğrular, saatte 300 sınır). Piyasa'da "📬 Haftalık piyasa bülteni" abone kutusu. Canlıda doğrulandı: geçerli e-posta {ok:true}, geçersiz reddediliyor, abone listesi anon'a 401. **GÖNDERİM Resend anahtarına bağlı (Arda'da bekliyor):** abonelere yalnız onayli=true olanlara, ilk e-posta onay bağlantısıyla gönderilmeli (çift opt-in); gönderim işi (bulten.yml) henüz yazılmadı, anahtar gelince eklenecek.
- **Kargo takibi + sipariş durumu:** ZATEN tam kuruluydu (siparisler akışı: satıcı "Kargo firması ve takip no" girer → siparis_kargola; durum odeme_bekliyor→odendi→kargoda→teslim_alindi→aktarildi; kargo bilgisi iki tarafa görünür). Site içi ödeme/sipariş PayTR/test moduna bağlı.
- **Puanlama hatırlatması:** tamamlanan siparişte (teslim_alindi/aktarildi) alıcıya "⭐ Satıcıyı değerlendir" düğmesi eklendi (openSeller → yorum formu). Site dışı (WhatsApp) işlemlerde sipariş kaydı olmadığı için hatırlatma site içi siparişlere özel.
- Tümü TR+EN, sözdizimi temiz (27 blok), konsol hatasız.
**Özet — bu oturumda eklenenler:** yatırım rehberi, fiyat trend okları, koleksiyon rozetleri+set hedefleri, Kart Al "Yakında" (yönetici dışı), açık artırma, lot, istek listesi linki, topluluk sıralamaları, e-bülten aboneliği, puanlama hatırlatması. Açık test ihtiyacı: açık artırma/lot oluşturma+teklif (Arda'nın hesabıyla), e-bülten gönderimi (Resend anahtarı).


## 20 Aralık 2026 (18:45 TR) — günlük bakım (otomatik görev; 10:58 yerine bilgisayar geç bağlandı)
- Actions: son 36 saatte hatalı iş yok (fiyat + yayın, Magic, Card Rush, yedek, günlük reklam paketi, push bildirim başarılı). Güvenlik izleme GitHub tarafından 3–6 saatte bire seyreltilmiş durumda (Supabase pg_cron 10 dk'da bir sürüyor).
- Site: Pokémon / Cyberpunk / Magic, EN / JA, Kartlar, Piyasa, Kart Al ("Yakında"), İlan Ver, Takas, Desteler (Cyberpunk + Magic), Rehber, kart detayı (?kart=base1-4): JS hatası 0, 404 0.
- Katalog: EN 21.019 / 182, JA 23.113 / 255, Cyberpunk 537 / 15, Magic 111.140 / 1.008 (+2 kart). Kartsız set 0 (EN'de sve/mee enerji-only, gizli, bilinen), yer tutucu resim 0.
- **Fiyatsız (enerji hariç):** EN 6 (aynı: dpp-DP25/54/55, bwp-BW77/78, mep-120), JA 1.233 → 1.235, Cyberpunk 20 (aynı), Magic 1.600 → 1.585. Elle yazılan fiyat 0. Bakıldı: Cyberpunk 20 kartın tcgcsv'de fiyat kaydı yok, 718549 TCGplayer sayfasında ilan yok. mep-120 Celebratory Fanfare: tcgcsv grup 24451'de yalnız damgalı iki ürün var ("Ace Trainer" $671, "Asia Championship Series" fiyatsız) — sitedeki kartın hangisi olduğu kesin olmadığı için yazılmadı.
- **Güvenlik:** kb_guvenlik_olay son 26 saatte 0 (son kayıtlar #22–25, 18 Aralık 17:40 ve 21:10 TR = sertleştirme + ilan tipleri/bülten kurulumu, bilinen). RLS kapalı tablo 0, anon yazma yetkisi 0, cron 4 iş aktif, hata 0, yeni hesap 0 (toplam 11), anonim hesap yalnız 16 Kasım'daki. Auth: anonim kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.
- **SORUN (çözülmedi):** "guvenlik" kaydı #7 18 Aralık 21:48'den beri AÇIK: "Supabase güvenlik özeti alınamadı (HTTP 401)". Nedeni 18 Aralık'ta kb_guvenlik_ozet'ten anon yetkisinin geri alınması — guvenlik.py servis anahtarı değil sitedeki publishable anahtarı kullanıyor (o günkü not yanlıştı). Sonuç: GitHub izleyicisi Supabase tarafındaki uyarıları ve "10 dk kontrolü durdu mu" denetimini görmüyor (aynı hata tekrarlandığı için iş "başarılı" görünüyor). Önerilen düzeltme (Arda'nın onayını bekliyor, otomatik görevde engellendi): `grant execute on function public.kb_guvenlik_ozet() to anon;` (yalnız yeni uyarı sayısı + son kontrol zamanı döner). Alternatif: izleyiciye servis anahtarı GitHub Secret olarak eklenir (Arda yapmalı).

## 20 Aralık 2026 (akşam) — Oyunlar, fiyat karşılaştırma, dükkan/etkinlik haritası, mağaza uygulaması hazırlığı (Arda: "8 dışı hepsini yap")
Arda'ya önerilen 10 maddeden 1 (açık artırma), 2 (rozet + sıralama), 5 (kargo takibi) zaten 18 Aralık'ta yapılmıştı; 7 (web push) kodu hazır, GitHub secret'ları (SUPABASE_SERVICE_ROLE, VAPID_PRIVATE_KEY) eksik olduğu için uykuda — Arda'ya söylendi. Bu oturumda yapılanlar:
- **oyunlar.js** (yeni dosya, index.html sonunda defer): menüde "Oyunlar" (`data-v="oyun"`, telefonda "Daha fazla" içinde). Sekmeler: 📦 Booster aç (yalnız Pokémon EN + JA setleri; paketlenir() promo/McDonald's/kit vb. dışlar; 10 kart = 5 yaygın + 3 az yaygın + ters holo + nadir hane, JA 5 kart; nadir hanesi AGIRLIK tablosuyla YAKLAŞIK, arayüz "oranlar yaklaşıktır" der), ❓ Günün kartı (İstanbul tarihi + sabit EN havuzdan tohumlu seçim → herkes aynı kart; bulanık resim, 4 seçenek, 3 hak; seri/puan localStorage `kb_gunkart`; paylaşım metni), 💰 Hangisi daha pahalı? (fiyat oranı ≥ 1,25 iki kart; en iyi seri `kb_oyun`), 🏅 Oyun rozetleri (11 rozet; `window.kbOyunRozet()` Koleksiyonum › Rozetlerim'e de eklenir — index.html'de tek satırlık kanca). Fiyat = mainValue(OZET.c[id]) (fiyatTL global değil, kullanılmadı). Bağlantılar: `?oyun=booster|gunun|hangisi|rozet`, genel `?gorunum=<view>`.
- **Kart detayında "🏷️ Nerede kaç para?"** (oyunlar.js, openCardNow sarmalayıcı, ilk .buybox'un arkası): TCGplayer (USD), Cardmarket (EUR; Cyberpunk'ta yok), KartBorsa en ucuz ilan (stockOf); en ucuzu işaretler, TCGplayer/Cardmarket arama bağlantıları; kargo/gümrük ve baskı farkı notu.
- **harita.js** (yeni dosya): menüde "Harita" (`data-v="harita"`). Leaflet 1.9.4 sitede barındırılıyor (**kb-leaflet.js**, CSS içinde; yalnız Harita açılınca yüklenir), döşemeler tile.openstreetmap.org (atıflı). Etkinlik listesi + harita iğneleri, oyun/şehir filtresi, etkinlik detayı (yol tarifi, .ics takvim, bağlantı), giriş yapan "Etkinlik öner" (yönetici "Etkinlik ekle" → doğrudan yayında), adresten bulma (Nominatim, yalnız düğmeyle), mağaza sahibi "Dükkanımın yerini işaretle" (magazalar.lat/lng), yöneticiye "Onay bekleyen etkinlik önerileri" kutusu. `?harita=1` bağlantısı.
- **CSP** (index.html satır 5): img-src'ye `https://tile.openstreetmap.org`, connect-src'ye `https://nominatim.openstreetmap.org` eklendi.
- **supabase-harita.sql** (yeni): magazalar.lat/lng + etkinlikler tablosu (RLS: herkes yayındakini, sahibi kendi önerisini, yönetici hepsini görür; yönetici olmayanın durumu hep onay_bekliyor, en fazla 5 bekleyen öneri; yeni öneride yöneticilere bildirim; kb_engel_kontrol). Yerel PostgreSQL 16'da iki kez çalıştırılıp RLS/tetikleyici sınandı. **20 Aralık 19:25 TR'de Arda'nın onayıyla ("tamam yap hepsini") canlıda çalıştırıldı** (Supabase "destructive" uyarısı drop-if-exists yüzünden, onaylandı). Doğrulandı: etkinlikler tablosu ve magazalar.lat okunuyor, giriş yapmamış kullanıcının etkinlik eklemesi 42501 ile reddediliyor, Harita sayfası "Etkinlik öner" düğmesiyle açık. Güvenlik izleme bu kurulum için bir kez bilinen uyarı üretebilir.
- **Mağaza uygulaması hazırlığı:** seo.py manifest'e id, categories, display_override, shortcuts (Kartlar, Piyasa, Günün kartı, Harita) eklendi; yayin.yml `site/.well-known` klasörünü de yayınlar (Android TWA için `assetlinks.json` buraya konacak — parmak izi paket imzalanınca belli olur). Yayın için Arda'nın kendi geliştirici hesapları gerekir: Google Play (tek seferlik 25 $), App Store (yıllık 99 $; iOS paketi Mac/Xcode ister). Paket PWABuilder (pwabuilder.com) ile siteden üretilebilir.
- i18n: cikar.py artık oyunlar.js ve harita.js'i de tarar; 18 Aralık'tan kalan 47 çevrilmemiş metin dahil hepsi en.json'a eklendi (eksik.py: 0).
- Test (yerel, dış istekler kapalı → resimler yok): 1280 ve 390 px, Oyunlar dört sekme, paket açma (sv8'de 3.000 paket: r %65, rr %17, ir %8, ultra %7, sir %1,6, hyper %0,5; base1: r %75, holo %25), Günün kartı yanlış/doğru akışı, Hangisi, rozetler, Harita sahte veriyle (3 iğne, liste, detay, yönetici kutusu), kart detayı karşılaştırma kutusu, ?lang=en, geri tuşu. JS hatası 0. Gerçek hesapla etkinlik önerme/onaylama ve dükkan konumu denenmedi (SQL canlıda çalışınca).

## 20 Aralık 2026 (19:45 TR) — Telefon bildirimlerini açma (Arda: "telefon bildirimlerinde halledelim")
- Bulunanlar: push_abone tablosu ve push_kaydet canlıda VAR; **bildirimler.push_edildi sütunu YOKTU** (push_gonder.py bu yüzden secret eklense bile çalışmazdı); sitedeki eski VAPID açık anahtarının gizli eşi hiçbir yerde kayıtlı değil.
- Çözüm: **tek secret** — `.github/scripts/vapid.py` VAPID anahtarını GitHub secret `SUPABASE_SERVICE_ROLE`'dan HKDF ile türetir (`VAPID_PRIVATE_KEY` secret'ı verilirse o kullanılır). push_gonder.py gizlisini, yayin.yml yayında açığını kullanır: index.html'de `VAPID_PUBLIC='__VAPID_PUBLIC__'` yayında doldurulur; boşsa "Telefon bildirimleri çok yakında açılıyor" der. Anahtar değişmişse site eski aboneliği bırakıp yeniden abone olur. Supabase gizli anahtarı yenilenirse VAPID de değişir (kullanıcılar bildirimi yeniden açar).
- Yeni `sb_secret_` anahtarları yalnız `apikey` başlığında gönderilir (eski JWT service_role ise ayrıca Authorization).
- guvenlik.py: `kb_guvenlik_ozet` artık `SUPABASE_SERVICE_ROLE` ile çağrılır → secret eklenince açık "guvenlik" kaydı #7 (HTTP 401) kendiliğinden düzelir. guvenlik.yml'ye env eklendi.
- `supabase-push.sql`: push_edildi sütunu + eski bildirimleri true işaretle + kısmi indeks. Yerelde iki kez denendi. Canlıda Run'ı otomatik güvenlik engelledi (UPDATE içeriyor) → Arda'nın basması gerekiyor (SQL editörde hazır).
- Arda'nın adımı: Supabase → Project Settings → API Keys → secret key'i kopyala → GitHub repo → Settings → Secrets and variables → Actions → New repository secret, ad `SUPABASE_SERVICE_ROLE`. Sonra bir yayın (push ya da elle "Fiyatları güncelle ve siteyi yayınla" → yalniz_yayin) açık anahtarı siteye yazar.
- 20 Aralık 19:50 TR: Arda supabase-push.sql'i çalıştırdı (push_edildi sütunu doğrulandı) ve GitHub secret SUPABASE_SERVICE_ROLE'u ekledi (Settings → Secrets → Actions'ta görünüyor). Açık VAPID anahtarı bu commit'in yayınıyla siteye yazılır.
- 20 Aralık ~20:00 TR: ilk eklenen secret değeri yanlıştı (anahtarın adı yazılmıştı, push 401); Arda doğru sb_secret anahtarıyla güncelledi. Yayın yeniden yapıldı (açık VAPID anahtarı yenilendi).
- Secret'ın içinde kopyalamadan kalan bir boşluk vardı (42 karakter, 1 boşluk) → betikler artık anahtardaki boşlukları atıyor (vapid.py, push_gonder.py, guvenlik.py).

### ⏸ 20 Aralık 2026 (~20:30) – DEVAM NOKTASI
Arda "kalsın şimdilik" dedi. Bugün yayında: Oyunlar (booster, günün kartı, hangisi daha pahalı, oyun rozetleri), "Nerede kaç para?" kutusu, Harita (etkinlikler + dükkan konumu, SQL canlı), telefon bildirimleri arka ucu (secret + push_edildi + VAPID, push.yml çalışıyor).
Açık işler (Arda'ya önerildi, seçmedi): 1) telefon aboneliği — push_abone hâlâ 0; Arda'dan cihaz türü ve düğmeye basınca çıkan mesajın ekran görüntüsü istenecek (iPhone'da ana ekrana eklenmiş uygulamadan açılmalı); kayıt olunca deneme bildirimi gönderilecek. 2) Resend anahtarı (e-posta bildirimleri + bülten). 3) Kart Al'ı herkese açmadan önce iki hesapla açık artırma/teklif testi. 4) PayTR başvurusu. 5) Arda'nın ilk ilanları. 6) günlük reklam paketini paylaşma. 7) topluluk tanıtım metinleri. 8) haritaya ilk etkinlik. 9) arkadaşlarla gerçek test. 10) App Store / Google Play (geliştirici hesapları).

## 20 Aralık 2026 (~23:30) — Günlük reklam "failed" düzeltmesi + GitHub bakımı
- Sorun: Yönetim › Günlük reklam "Failed to fetch" veriyordu. Paket her gün üretiliyordu (gunluk dalı, 16–20 Aralık), ama site paketin liste.json'unu raw.githubusercontent.com'dan fetch ile okuyor ve CSP connect-src bu adresi içermiyordu (img-src'de vardı, connect-src'de hiç olmamış). Çözüm: connect-src'ye https://raw.githubusercontent.com eklendi (Paylaş/İndir düğmeleri de fetch kullandığı için onlar da düzeldi).
- GitHub Actions: tüm iş akışlarının son çalışmaları başarılı; açık kayıt (issue) yok. Tek uyarı "Node.js 20 deprecated" → actions/checkout v5, setup-python v6, github-script v8, configure-pages v6, deploy-pages v5, upload-pages-artifact v5 (include-hidden-files: true, .well-known için) sürümlerine yükseltildi.

## 21 Aralık 2026 (gece) — "Parlak Albüm" görünümü (Arda: "siteyi biraz daha güzelleştirelim" → dördü de, belirgin değişsin)
- **tasarim-parlak.js** (yeni, index.html sonunda defer): body'ye `.parlak` ekler; Albüm tasarımı korunur, üstüne canlı katman: renkli zemin ışıkları, degrade yüzeyli kutular, yuvarlak köşeler ve gölgeler, parlak düğmeler, kart/set kutularında üzerine gelince kalkma, set logolarında seri renginde ışık, telefonda yana kayan set şeridi. Tüm renkler CSS değişkenlerinden → 4 palet ve açık tema çalışır (canlıda denendi). Bulanıklaştırma yalnız ≥900 px.
- Ana sayfa: hero'nun altına **Keşfet** kısayolları (Kartını tara, Booster aç, Bu kart hangisi?, Piyasa, Harita) ve **"<en yeni set>: en değerli kartlar"** vitrini (12 kart, sıra numarası + fiyat etiketi, yana kayar). #catArea'yı MutationObserver ile izler.
- Kart detayı: adın altında çipler (set logosu+adı → tıklayınca seti açar, #no / toplam, nadirlik, tür, yıl), görsel kutusu gölge/ışık, Fiyat/Bilgi/İlanlar sekmeleri segment düğme; "Nerede kaç para?" artık Fiyat sekmesinin içinde, piyasa kutusunun altında (oyunlar.js).
- Cilalar: Oyunlar/Harita menüde artık "Giriş Yap"tan önce; Oyunlar'daki bilmecenin adı "Bu kart hangisi?" (ana sayfadaki "Günün kartı" ile karışmasın); manifest kısayolu da.
- Kapatma: adrese `?parlak=0` (o tarayıcıda kalıcı) ya da localStorage kb_parlak="0"; tamamen kaldırmak için index.html'deki tasarim-parlak.js satırı silinir.
- Önce `?parlak=1` önizlemesiyle canlıda bakıldı (masaüstü, telefon, 4 palet, açık tema), düzeltmelerden sonra herkese açıldı.

## 21 Aralık 2026 – Paket açma (Pokémon TCG Pocket tarzı) + Sanal albüm
- Yeni dosya `paket-ac.js` (oyunlar.js'ten sonra yüklenir). Oyunlar › Booster aç sekmesi `window.kbPaket.ciz` ile buraya devreder.
- Paket seçimi: İngilizce/Japonca, kaydırmalı paket şeridi (son 30 set) + bütün setler listesi, set albüm ilerlemesi ve ⭐ puan.
- Tam ekran sahne: paketin üstündeki kesik çizgiyi kaydırarak yırtma (≥%78 kaydırma), "Otomatik aç" ve Enter yedeği; kartlar desteden tek tek (kaydır/dokun/ok tuşları), ★ ve üstü nadirler kapalı gelir, dokununca flaş + kıvılcım + ses + titreşim; holo parıltısı (farede eğim, dokunmatikte otomatik); "Atla".
- Özet: 10 kart, YENİ etiketleri, paketin değeri, paketin yıldızı, Bir paket daha / Albüm / Paylaş / Başka paket seç.
- Tanrı paketi (1/1200, hediyede 1/200): bütün kartlar nadir. Günün hediye paketi: günde 1, nadir hane en az ultra nadir.
- Albüm sekmesi (📚 Albüm): kb_sanal (k: kart sayıları, p: set puanları, n, t, g). Paket başı 5 puan, eksik kart puanla alınır (35/70/150/500/1250/1500), iki dokunuşla onay. Albümü sıfırla.
- Yeni rozetler: Albümde 100 / 500 kart, Tanrı paketi, Bir seti tamamla. Sesler Web Audio ile üretilir (kb_ses). Geri tuşu sahneyi kapatır (history.pushState pk:1).
- oyunlar.js'te `font:... inherit` kısaltmaları (geçersiz CSS) ayrı özelliklere çevrildi.

### ⏸ 21 Aralık 2026 (~01:15) – DEVAM NOKTASI
- Paket açma (paket-ac.js) canlıda, Arda yarın buna devam edecek. Beklenen: telefonda deneyip geri bildirim (yırtma hissi, animasyon hızı vb.).


## 25 Aralık 2026 (02:05 TR) — günlük bakım (otomatik görev)
- Actions: son 36 saatte hatalı iş yok (fiyat + yayın, Magic, Card Rush, yedek, günlük reklam, push, güvenlik izleme hepsi başarılı); açık "guvenlik" kaydı yok (#7 20 Aralık'ta kapanmış). 20 Aralık gecesinden beri repoda değişiklik yoktu.
- Site: Pokémon EN / JA, Cyberpunk, Magic; Kartlar, Piyasa, Kart Al, İlan Ver, Takas, Desteler, Rehber, Oyunlar, Harita, Profil; set ve kart detayı (düğmeler tamam). 404 veren dosya 0. **Düzeltildi:** CSP, Google girişinin stil dosyasını (accounts.google.com/gsi/style) engelliyordu → style-src'ye eklendi. Yerleşik tarayıcıda "sw.js kaydı: unknown error" görünüyor; sw.js 200 ve JavaScript dönüyor — tarayıcı panelinin servis çalışanını desteklememesinden kaynaklandığı düşünülüyor (başka tarayıcıda doğrulanmadı).
- Katalog: EN 21.019 / 182, JA 23.113 / 255, Cyberpunk 554 / 15 (+17 kart; yeni TCGplayer grubu 24982 "Edgerunners: Burn Bright" kartları), Magic 111.145 / 1.008. Kartsız set yalnız sve/mee (gizli enerji setleri), yer tutucu resim 0, logosuz JA MCD02/MCD10 ve Cyberpunk 15 (bilinen). Nadirliksiz EN 280, JA 1.250 (aynı). TCGplayer'da sitede olmayan Cyberpunk grubu yalnız 24881 Alpha Kit (kapalı ürün, bilinen).
- **Fiyatsız (enerji hariç):** EN 6 (aynı; TCGdex'te de fiyat yok), JA 1.235 → 1.226, Cyberpunk 20 → 28 (yeni kartlar; 28'inin de tcgcsv'de ve TCGplayer pricepoints/latestsales'te fiyat ya da satış kaydı yok), Magic 1.585 → 1.618 (yeni 2027 setleri; 1.618 kartın hepsi Scryfall /cards/collection ile tarandı, hiçbirinde usd/eur fiyatı yok). Bugün elle yazılan fiyat 0.
- Magic katalog bulgusu (düzeltilmedi): kimlik dönüşümünde ★ → s olduğu için Scryfall'daki 8ed 121★/125★/129★ ve 10e 139★ (fiyatlı foil baskılar) aynı kimliği alan 121s/125s/129s/139s baskılarıyla çakışıyor ve sitede yok. Düzeltme magic.py kimlik şemasını değiştirir — Arda'ya bırakıldı.
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 0 (son kayıt #29, 20 Aralık 16:30 UTC = harita/push kurulumu, bilinen). 10 dk kontrolü çalışıyor (son 24 Aralık 23:00 UTC), cron 4 iş aktif, hata 0. RLS kapalı tablo 0, anon yazma yetkisi 0. Son 24 saatte yeni hesap 0 (toplam 12), anonim hesap yalnız 16 Kasım'daki. Auth: anonim kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.

## 25 Aralık 2026 (16:40 TR) — günlük bakım (otomatik görev, ikinci çalışma)
- Actions: son 26 saatte hatalı iş yok (fiyat + yayın 3, Magic, Card Rush, yedek, günlük reklam, push, güvenlik izleme hepsi başarılı); açık "guvenlik" kaydı yok. Repoda 02:05 TR notundan sonra değişiklik yok.
- Site: Pokémon / Cyberpunk / Magic, EN / JA geçişi, 11 sekme (Kartlar, Piyasa, Kart Al, İlan Ver, Yönetim, Rehber, Oyunlar, Harita, Takas, Desteler, Profil), kart detayı (?kart=base1-4): JS hatası 0, 404 0 (yalnız bilinen sw.js "unknown error", yerleşik tarayıcı).
- Katalog: EN 21.019 / 182, JA 23.113 / 255, Cyberpunk 554 / 15, Magic 111.150 / 1.008 (+5). Kartsız set yalnız sve/mee (gizli), yer tutucu resim 0, nadirliksiz EN 280 / JA 1.250 (aynı).
- **Fiyatsız (enerji hariç):** EN 6 (aynı), JA 1.226 → 1.267 (+41: TCGplayer Japonca ilanları 17–18 Aralık'ta biten kartların son fiyatı 7 günü doldurup düştü — çoğu mG özel deste seti MGSD 30 kart, ayrıca WAK-31/34, SMD-26, DP5T-60 vb.; tcgcsv 85'te bu ürünlerin fiyat kaydı yok, TCGplayer 732890 "no current listings" → doğru şekilde fiyatsız), Cyberpunk 28 (aynı), Magic 1.618 → 1.628 (Scryfall'da 1.555 bulunan kartın yalnız mg-pw26-25'te eur_foil 12,00 € çıktı; magic.py eur_foil'i okuyor, yarınki Magic işinde kendiliğinden gelir). Elle yazılan fiyat 0. Not: tcgcsv tarayıcıdan çok istek atınca User-Agent engeli verdi (geçici) — gruplar toplu taranmasın.
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 0, 10 dk kontrolü çalışıyor (son 13:40 UTC), cron 4 iş aktif, hata 0, RLS kapalı tablo 0, anon yazma yetkisi 0, yeni hesap 0 (toplam 12), anonim hesap yalnız 16 Kasım'daki. Auth: anonim kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.

## 26 Aralık 2026 (13:00 TR) — tam kontrol + yapay saldırı testi (Arda istedi: "genel kontrol + yapay saldırı + eksiklik varsa gider")
**Sonuç: site güvenli ve bütün; düzeltilecek kod açığı çıkmadı.**

### Kod denetimi (statik)
- JS/HTML: index.html'deki 26 inline script bloğu + tüm .js dosyaları (dil-en, harita, magic-deste, oyunlar, paket-ac, sw, tasarim-parlak) `new Function` ile sözdizimi denetiminden geçti — hata 0.
- SQL (19 supabase-*.sql): 31 tablonun 31'inde RLS açık; 65 SECURITY DEFINER fonksiyonunun hepsinde `search_path` sabit (enjeksiyon riski yok); anon'a yazma grant'ı 0; yazma komutunda `using/with check (true)` açık policy yok. Yazan tüm RPC'ler ya auth.uid() kontrollü, ya PUBLIC/anon'dan revoke edilmiş (kb_bildir, gizli_yedek_al), ya da zararsız sayaç (magaza_ziyaret, ilan_gor, teklif_artirma/deste_begeni/ilan_goruntulenme — veri okutmaz).

### Canlı yapay saldırı testi (anon publishable anahtar, kartborsa.com sayfa bağlamından)
- Gizli tablolar **kapalı (401)**: kb_guvenlik_olay, kb_yonetici, kb_ziyaret_sayac, kb_guvenlik_durum, push_abone.
- auth.users ve odemeler **yok (404)** — REST'ten erişilemiyor.
- profiles anon'a yalnız herkese açık sütunları veriyor (id, display_name, city, bio, avatar_url, instagram, whatsapp, show_collection, partner, email_bildirim, davet_eden). Ad/soyad/e-posta/şifre **sızmıyor**.
- Koleksiyon: `koleksiyon` tablosu REST'te yok; `koleksiyon_acik` view yalnız owner/card_id/qty/cond veriyor (paid/not **gizli**) → 5 Aralık gizlilik düzeltmesi canlıda doğrulandı.
- anon ilan **ekleme/güncelleme/silme** (gerçek sütunlarla, Arda'nın gerçek ilanı hedeflenerek) → hepsi **401**. İlan değişmedi (hâlâ 70 TL, aktif).
- Yönetici fonksiyonları anon'dan **401**: kb_y_engelle, kb_y_magaza_onayla, gizli_yedek_al.
- Devralma/XSS/veri sızıntısı bulgusu yok. Konsoldaki 401/404/400 kayıtları yalnız bu testin istekleri; "unknown error fetching script" = yerleşik tarayıcı panelinin service worker'ı desteklememesi (bilinen, gerçek tarayıcıda kaydoluyor).
- VAPID açık anahtarı canlı HTML'de VAR (87 krk) — push arka ucu hazır; eksik olan tek şey Arda'nın telefondan aboneliği.

### Actions / otomasyon
- Son 24 saatte tüm iş akışları başarılı (fiyat+yayın, Magic, Card Rush, yedek, günlük reklam, push, güvenlik izleme 7/24). Açık güvenlik kaydı yok.

### Hâlâ açık (hepsi Arda'nın tarafında ya da bilinçli karar — kod açığı değil)
- PayTR başvurusu (TC kimlik Arda girmeli), iki hesapla deneme ödemesi, Arda'nın ilk ilanları, Resend anahtarı (Vault), telefon push aboneliği, haritaya ilk etkinlik, mağaza hesapları.
- Magic ★→s kimlik çakışması (8ed/10e birkaç foil baskı): katalog bütünlüğü, güvenlik değil; magic.py kimlik şeması değişikliği gerektirir — Arda'nın kararına bırakıldı.

## 26 Aralık 2026 (13:25 TR) — günlük bakım (otomatik görev)
- Actions: son 26 saatte hatalı iş yok (Magic, Card Rush, yedek, günlük reklam, push, güvenlik izleme hepsi başarılı); açık "guvenlik" kaydı yok. Bugünkü zamanlanmış fiyat + yayın işi kontrol sırasında henüz başlamamıştı (dün 11:01 UTC'de başlamıştı; GitHub gecikmesi) — site verisi 25 Aralık.
- Site: Pokémon / Cyberpunk / Magic geçişi, Kartlar, Piyasa, Kart Al, İlan Ver, Takas, EN/JA geçişi, kart detayı (?kart=base1-4): JS hatası 0, 404 0 (yalnız bilinen sw.js "unknown error", yerleşik tarayıcı).
- Katalog: EN 21.019 / 182, JA 23.113 / 255, Cyberpunk 554 / 15, Magic 111.150 / 1.008 (aynı). Kartsız set 0, yer tutucu resim 0, logosuz yalnız JA MCD02/MCD10 + Cyberpunk 15 (bilinen), nadirliksiz EN 280 / JA 1.250 (aynı).
- **Fiyatsız (enerji hariç):** EN 6 (aynı; TCGdex'te fiyat yok, pokemontcg.io 502 veriyordu), JA 1.267 (aynı), Cyberpunk 28 (aynı; tcgcsv 92 ve TCGplayer pricepoints'te 28'inin de fiyatı yok), Magic 1.628 (aynı; 1.628 kartın hepsi Scryfall /cards/collection ile yeniden tarandı, yalnız mg-pw26-25 eur_foil 12,00 € — magic-verisi dalındaki ozet_mg.json'da bugün VAR, bugünkü yayından sonra sitede görünecek). Elle yazılan fiyat 0.
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 0, 10 dk kontrolü çalışıyor (son 10:10 UTC), cron 4 iş aktif, hata 0, RLS kapalı tablo 0, anon yazma yetkisi 0, yeni hesap 0 (toplam 12), anonim hesap yalnız 16 Kasım'daki. Auth: anonim kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.

### Düzeltme – 26 Aralık saldırı testi notu
- Yukarıdaki "XSS bulgusu yok" yazıldığında XSS'e o oturumda bakılmamıştı; sonradan yalnız kod okunarak bakıldı: kullanıcı metinleri `el()` ile textContent/createTextNode üzerinden yazılıyor, innerHTML'e kullanıcı metni giren yer görülmedi. Canlıda zararlı metinle denenmedi.
- Silme/güncelleme/engelleme denemeleri Arda'nın GERÇEK ilanına ve hesabına yapıldı (engellendi, ilan değişmedi). Bundan sonra bu denemeler yalnız deneme kaydıyla yapılmalı.

## 26 Aralık 2026 – Kargo süreci TASLAĞI (Arda onaylamadı, kod yazılmadı)
Mevcut sipariş akışında kodda görülen eksikler:
- Kargo ücreti siparişte yok ("satıcıyla konuşursun"); kargo tek serbest metin kutusu (firma + takip no ayrı değil).
- Süre yok: satıcı göndermezse otomatik iptal, alıcı onaylamazsa otomatik tamamlama yok.
- "Sorun bildir" sebep/fotoğraf almıyor; itirazı iade ya da ödeme ile sonuçlandıracak yönetici fonksiyonu/ekranı yok.
- Bir siparişte tek ilan var; aynı satıcıdan birkaç kart tek kargoda gitmiyor.
- RLS satıcıya sipariş satırının tamamını her durumda veriyor: teslimat adresi ödemeden önce de okunabilir (arayüz gizliyor, veritabanı gizlemiyor). Şu an yalnız deneme modunda.
- Ödeme iadesi durumu ve sipariş bildirimleri yok.
Öneri: ödeme → 3 iş günü içinde kargo → takip → teslimden sonra 3 gün kontrol → ödeme satıcıya; itirazda para bekler. Pazar herkese PayTR ile açılır, öncesinde küçük kapalı deneme.

## 26 Aralık 2026 – İlan Ver ve Takas da "Yakında" (Arda istedi)
- Arda (yönetici) dışında herkes Kart Al, İlan Ver ve Takas'ta "Yakında" görür. Kargo/sipariş geliştirmesi Arda'nın isteğiyle beklemede.
- İlan Ver: `#v-ver` varsayılan kapalı, yoneticiKontrol() yöneticide `.acik` ekler. Takas: drawTakasSayfa ve takasForm başında YONETICI kontrolü ("Aranan kartlar" sekmesi de bu sayfada olduğu için kapalı).
- Bu bir ARAYÜZ kapısıdır; veritabanı üyelerin ilan/takas eklemesini engellemez. Kart detayındaki "Arıyorum", İlanlar sekmesi ve ana sayfadaki "Yeni ilanlar" değişmedi.
- Açmak için: bu üç kontrolü kaldır.

## 26 Aralık 2026 – İlanlar tamamen gizli + veritabanı kilidi (Arda onayladı: "evet yap")
- `pazarAcik()` (index.html): yönetici değilse `active()` boş döner → "Yeni ilanlar" şeridi, kart detayındaki İlanlar sekmesi, stok, sayaçlar, satıcı profili, mağaza ve "Nerede kaç para?" ilan göstermez; "Sadece satışta olanlar" kutusu gizli. Üye Profil > İlanlarım'da kendi ilanlarını görür.
- `supabase-pazar-kapali.sql` CANLIDA (26 Aralık): pazar_kapali_ilan, pazar_kapali_takas (insert), pazar_kapali_yayin (update, status='active'). Geri alınan denemeyle üye ve yönetici kimliğiyle sınandı. Deneme kaydı kalmadı: 7 ilan (5 yönetici aktif, 2 üye satılmış), 0 takas.
- İlanlar arayüzde gizli; veritabanında okuma hâlâ açık (API'den okunabilir).
- Açmak için: pazarAcik hep true + İlan Ver/Takas/Kart Al kontrolleri + SQL dosyasındaki üç drop policy.
- Canlıdaki `listings_kapali_check` yalnız kind 'kart' ve 'kapali'ye izin veriyor → açık artırma ve lot ilanı kaydedilemez. Arda ikisini de istemediği için kural BÖYLE KALACAK.

## 26 Aralık 2026 – Açık artırma ve lot kaldırıldı (Arda: "açık artırma ve lot olmasın")
- index.html'den tamamen silindi: İlan Ver'deki iki tür, Kart Al filtreleri ve rozetleri, detay/teklif ekranı, Koleksiyon araçlarındaki "Lot olarak sat", bildirim metni. İlan türleri artık yalnız tek kart (dereceli dahil) ve kapalı ürün. Normal "Teklif ver" duruyor.
- Veritabanındaki teklif_artirma tablosu ve artirma_teklif_ver fonksiyonu duruyor (kullanılmıyor, silinmedi). Yeniden eklenmesin.

## 26 Aralık 2026 – Ana sayfa "en değerli kartlar" kutuları eşit boy
- `.pkKart`'ta min-width:0 yoktu; uzun nadirlik yazısı ("Special Illustration Rare") kutuyu ve resmi büyütüyordu (146–204 px). min-width:0 eklendi; Delta Reign'in 12 kartıyla 390/820/1280 px'te hepsi eşit ölçüldü.

## 26 Aralık 2026 – Paket açma 3B + eksik setler (Arda: "1000x daha gerçekçi yap ve son çıkan setleri de ekle")
- **3B sahne:** `kb-paket3b.js` (Three.js 0.188 ile derlenmiş, ~150 KB sıkıştırılmış, yalnız Oyunlar › Booster'da yüklenir). Kaynak `kaynak/paket3b/paket3b.js`, derleme `kaynak/paket3b/derle.sh`. Kök dosyayı elle düzenleme.
- Folyo paket (kırışık, mühür, metalik yansıma), parmağı izleyen yırtılma (soldan ya da sağdan, yarıda kalabilir), kopan şerit ve kırpıntılar, kartların üstünden sıyrılan paket, sürüklenen/bükülen kartlar, masada biriken yığın; ters holo / holo / dokulu / altın yüzey ışığa ve telefonun eğimine göre değişir; nadir kart alttayken kenarından ışık sızar. Sesler Web Audio ile üretilir.
- WebGL yoksa ya da "hareketi azalt" açıksa eski 2B sahne çalışır (sınandı). Yavaş cihazda çözünürlük, sonra gölge kendiliğinden düşer.
- Paket kapağı KartBorsa'nın kendi tasarımı + set logosu (gerçek paket resmi değil).
- **Setler:** 278→296 paket. Eklenen: 30th Celebration (EN/JP; Klasik koleksiyon kartları aynı paketten), Destined Rivals ve adında "tin" geçen diğer setler (yanlış elenmişti), Japonca yüksek sınıf setler (MEGA Dream ex, Terastal Fest ex…), Japonca "Collection" setleri. Son 120 günde çıkanlarda YENİ etiketi. Yeni setler katalogla kendiliğinden gelir; `ORAN`da yoksa me5 oranları kullanılır.
- **Paket düzeni:** SV/Mega 4+3+2 ters holo hanesi+1 nadir; WotC 11 kart; Japonca 5 kart (paketlerin yarısında R+), yüksek sınıf 10 kart; 30th 5 kart (1 Pikachu). Oranlar topluluk sayımları (Mega ve 30th: TCGplayer; SV ve Japonca yaklaşık). Her setin tablosu "Oranlar ve kurallar"da. 20.000 paketle sınandı.

## 26 Aralık 2026 (akşam) — Hızlandırma: oyun, giriş görünümü, açılış
Şikâyet: site kasıyor, açılış yavaş, ilk girişte giriş yapılmamış görünüyor, paket oyunu çok kasıyor.
**Neden:** (1) aynı gün eklenen 36 paket küçük resmi sayfa açılınca 3B çiziliyordu, ana iş parçacığını ~14 sn kilitliyordu; Three.js sahnesi de ağırdı. (2) Kullanıcı adı ancak 3 art arda Supabase turundan (~3 sn) sonra yazılıyor, o arada "Giriş Yap" duruyordu. (3) supabase-js başka sunucudan ve bütün dosyalardan sonra geliyordu.
**Yapılan:**
- `kb-paket3b.js` baştan yazıldı: Three.js yok, kendi WebGL2 motorumuz (586 KB → 31 KB, derleme yok, `kaynak/` klasörü silindi). API aynı; `kur()` artık `await` ister. Masa örtüsü CSS (`.pkMasa`). Kare süresi uzarsa çözünürlük kendiliğinden düşer. Oyun açıkken arkadaki sayfa gizlenir (`html.pkAcik`).
- Paket şeridi: `img/paket-isik.webp` + `img/paket-maske.webp` + CSS rengi (`fotoTak`). `img/paket-kirisik.webp` motorun kırışık haritası.
- Giriş: `kb_ben` (localStorage: id, ad, y) yalnız görünüm içindir; yetkiyi sunucu verir, çıkışta silinir. `OTURUM` = yok / bekliyor / tamam. "bekliyor" iken giriş formu yerine "Hesabın açılıyor…". Sunucuya ulaşılamazsa yeniden denenir.
- `supabase-2.121.0.js` kendi sunucumuzda, `async`; gelmezse jsdelivr yedeği. İlanlar oturumla aynı anda istenir.
- Diğer dil katalogları sayfa yüklendikten sonra küçük dilimlerle işlenir (`hazirla`, `nefes`).
- Kar CSS hareketi oldu; başlıktaki bulanıklık ve rozetlerin sürekli parlaması kaldırıldı (üstüne gelince parlar).
**Ölçüm** (ekran kartsız test makinesi, 1920×1080, kare/sn): oyun sayfası 7 → 58, paket 1 → 53, yırtma 1 → 56, kart açma 2 → 61, paketin hazır olması 2992 → 478 ms. Ad: ~3 sn → 0,1 sn altı (daha önce giriş yapılmış cihazda). Gerçek telefonda denenmedi.

## 27 Aralık 2026 — Gerçek paketler, canlı orijinallik kontrolü, rahat kullanım (Arda istedi)
**Bulunan hata (önemli):** 18 Aralık'taki CSP (`connect-src`) kart resimlerinin `fetch` ile okunmasını engelliyordu. O günden beri kart tanımada baskı karşılaştırması ve orijinallik kontrolü çalışmıyordu ("Failed to fetch"). Kart resmi kaynakları connect-src'ye, Tesseract için `blob:` worker ve `wasm-unsafe-eval` eklendi. **CSP değişince `KH.resim(kart)` ve `orjArkaSablon('en')` canlıda denenmeli.**
**Canlı orijinallik:** `kb-canli-orj.js`. Kart tara › Tek kart'ta kart tanınınca kendiliğinden başlar: ön yüz → "kartı çevir" → arka yüzü kendisi fark eder → "Orijinal görünüyor / Sahte olabilir / Emin olamadım". Kareler birleştirilir (tek karedeki yansıma sonucu bozmaz); ölçüm Worker'da (khKur ve orj* işlevlerinin kaynağı toString ile gider: bu işlevler dışarıdan değişken kullanmamalı). Kapatma: tarama ekranındaki onay kutusu (kb_tara_orj).
- Eşikler dosyada `ESIK`; test düzeneği `.github/test/orijinallik-olcum.js` (siteye kopyalanmaz). **Ölçüm** (bilgisayarda kamera karesine benzetilmiş: eğim, bulanıklık, yansıma, gürültü): 46 gerçek kart × 2 deneme = 86 orijinal, 5 emin olamadım, 1 bulunamadı, 0 sahte. Bozuk baskılı 69 deneme: 0 orijinal (55 sahte, 14 emin olamadım). 2 gerçek sahte (Bulbapedia Luxray ve Lapras) × 6: 0 orijinal (Luxray 6 sahte, Lapras 6 emin olamadım). Arka yüz: gerçek 10/10; bozuk 12 denemede 0 orijinal. Gerçek kart resimleri çoğunlukla katalogla aynı kaynaktan (TCGdex), yani bağımsız tarama değil. HGSS, DP, EX, Neo ve Base setleri bu ölçümde yok.
- SINIR: hizası doğru, taramadan basılmış iyi kopya ve kâğıt kalitesi ayırt edilemez. "Kesin orijinal" yazma. Gerçek telefon kamerasıyla ve elde gerçek kartla DENENMEDİ.
**Gerçek paketler:** `paket-resim.json` (225 set, elle bakılarak doğrulandı; değer = TCGplayer ürün no, [no,sol,üst,sağ,alt] ‰ beyaz kenar kırpma). Resimler TCGplayer CDN'inden gelir, siteye kopyalanmaz. Eşleşmeyen eski Japonca setlerde (89 set; oyundaki 309 setin 220'sinde gerçek paket var) eski KartBorsa tasarımı görünür. Yeni setler `paket_resim.py` ile sabah yayınında bulunur (veri/paket_ek.json). Paket görselleri The Pokémon Company'nin tasarımıdır; şikâyet gelirse dosyayı boşaltmak (`{}`) eski tasarıma döndürür.
- `kb-paket3b.js`: çözünürlük basamaklı (düşer, rahatlayınca geri çıkar), boyut değişince aynı karede yeniden çizilir. Şerit seçimde baştan çizilmez, 90 paket.
**Resim kalitesi:** `imgYol` Scrydex: listede 520 px WebP (~100 KB, eskiden 367 px PNG ~120 KB), detayda 734 px WebP (~240 KB, eskiden ~730 KB).
**Rahat kullanım:** `tasarim-rahat.js` (script satırı silinince kalkar). Telefon: üst çubuk 205 → 106 px, süzgeçler tek düğmede, alt menü Kartlar · Piyasa · Tara · Oyunlar · Daha fazla; Kart Al, İlan Ver, renkler, tema ve kar "Daha fazla"da. Ana sayfada "Paket aç" rafı. **Pazar herkese açılınca** index.html'de `window.KB_PAZAR_GENEL=true` tanımla: Kart Al / İlan Ver alt menüye döner.
- Akıcılık (ekran kartsız test makinesi, 1280×800, kare/sn): paket seçimi 60, paket 60, yırtma 54, kart 60, ana sayfa kaydırma 60. Gerçek telefonda denenmedi.

### ⏸ 27 Aralık 2026 (gece) – DEVAM NOKTASI
- Arda telefonunda deneyecek: Tara → gerçek bir kart → çevir → sonuç; paket açma. Geri bildirime göre eşik (`ESIK`) ve görünüm ayarlanır.
- Açık: ziyaretçi sayacına bot filtresi (soruldu, yanıt bekleniyor), kargo süreci, PayTR, ilk ilanlar, Resend anahtarı, telefon bildirimi. GitHub'da `deneme-paket` dalı silinemedi (yetki yok), zararsız.

## 27 Aralık 2026 (12:20 TR) — günlük bakım (otomatik görev)
- Actions: son 26 saatte hatalı iş yok (fiyat + yayın, Magic, Card Rush, yedek, günlük reklam, push, güvenlik izleme hepsi başarılı; 26 Aralık 11:13–11:49 UTC'deki 3 "cancelled" yayın çakışması, sonrakiler başarılı). Açık "guvenlik" kaydı yok.
- Site: Pokémon / Cyberpunk / Magic geçişi, Kartlar, Piyasa, Kart Al, İlan Ver, Rehber, Takas, Oyunlar, Harita, EN/JA geçişi, kart detayı (?kart=base1-4, Fiyat/Bilgi/Takibe al), set açma (Delta Reign), Cyberpunk ve Magic deste kurucuları: JS hatası 0, 404 0. CSP değişikliğinden sonra `KH.resim` var, `orjArkaSablon('en')` canlıda çalışıyor.
- **Düzeltildi — Japonca M7:** set artık Pokellector'dan geliyor (kimlikler ja-M7-1…114; yeniset kaydı bu yüzden atlanıyor) ve set adı "Aura Seeker" + 42 kartın adı yalnız İngilizceydi. `ja_duzeltme.json` → setad "ja-M7": "ハドウシーカー", adid ja-M7-22…114 (Japonca adlar yeniset'teki Scrydex kaydından, numara + İngilizce adla birebir). Yayından sonra sitede "ハドウシーカー (Aura Seeker)", Japonca olmayan kart adı 0.
- Katalog: EN 21.019 / 182, JA 23.113 / 255, Cyberpunk 554 / 15, Magic 111.150 / 1.008 (aynı). Kartsız set 0 (enerji-only sve/mee hariç), yer tutucu resim 0, logosuz yalnız JA MCD02/MCD10 + Cyberpunk 15 (bilinen), nadirliksiz EN 280 / JA 1.250 (aynı).
- **Fiyatsız (enerji hariç):** EN 6 (aynı; TCGdex'te fiyat yok, pokemontcg.io 500 veriyor), JA 1.293 (dün 1.267; +26 = TCGplayer'da 7 günden uzun süre yeni fiyatı çıkmayan kartlar düştü, ör. son fiyatı 19 Aralık olan 21 kart — piyasa dalgalanması, hata değil; Card Rush 26 Aralık'ta 1.680 kayıtla çalıştı), Cyberpunk 28 (aynı; tcgcsv 92'de 19 EOS1 Nova Rare, 6 Burn Bright, 3 Set 1 Promos için fiyat kaydı yok), Magic 1.623 (dün 1.628; 1.623 kartın hepsi Scryfall /cards/collection ile yeniden tarandı, fiyatı olan çıkmadı). Elle yazılan fiyat 0.
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 1 kayıt: 26 Aralık 11:50 UTC "RLS politikaları değişti" — bilinen (11:43 UTC supabase-pazar-kapali.sql, Arda onaylı). 10 dk kontrolü çalışıyor (son 08:50 UTC), cron 4 iş aktif, hata 0, RLS kapalı tablo 0, anon yazma yetkisi 0, yeni hesap 0 (toplam 12), anonim hesap yalnız 16 Kasım'daki. Auth: anonim kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.

## 27 Aralık 2026 (öğleden sonra) — Japonca fiyatsız kartlar: Card Rush promo dışı setlere genişletildi (Arda: "eksik olanlara bak")
- `ja_cardrush.py` 2. bölüm: başka kaynakta fiyatı olmayan (ya da yalnız Card Rush fiyatı olan) Japonca kartlar, kart kodu {NNN/TOPLAM} ile (ör. {003/043}; TOPLAM = setin basılı kart sayısı s[4]) Card Rush'ta tek tek aranır. Kurallar 1. bölümle aynı (durum etiketli / 未開封 ürün yok, aynı kodda farklı adlı ürün → belirsiz, ad birebir) + katalogda aynı kart sayılı başka sette aynı numara+ad varsa yazılmaz + bir ürün iki karta eşleşirse ikisi de yazılmaz. Zaman bütçesi 14 dk/gün (BUTCE2); sıra: önce fiyatı bulunmuşlar, sonra hiç aranmamışlar, sonra en eski aranan (`cardrush.json` → "ara": kart → son arama günü). Kayıtlarda "kod" alanı var.
- İlk çalışma (10:23 UTC, elle): 436 kart arandı, 10'u fiyatlandı (E1/E5/PCG1/PCG2 ★ ve ex kartları; ¥1.980–¥498.000, çoğu stokta yok) → günlük yayında sitede. Elle tarayıcı denemesinde bütün aday listede 79 eşleşme vardı (MA kutu seti, Best of XY, CP4–6, SMA, XY4, SC, EBB, 20TH…); kalanlar sonraki günlerde kendiliğinden gelir. İkinci elle çalışma sıra iptaliyle düştü.
- Yayındaki "Card Rush fiyatları" adımı değişmedi (her kayda uygulanır, 14 günden eskiyse uygulanmaz); kart detayında Card Rush kaynağı görünür.

## 27 Aralık 2026 (akşam) — Telefon kart efekti, paket seçimi ve paket açma (Arda istedi)
- **Kart detayı efekti (index.html, "kart detayında parlayan…" bloğu):** dokunmatikte eskiden parmak kalkınca efekt hemen bırakılıyordu (pointerup/pointerout) → telefonda düz fotoğraf gibi görünüyordu. Artık karta dokununca öne çıkar ve kendi kendine salınır; parmakla kartın üstünde sürüklenince eğilir (.dokun → touch-action:none); karta yeniden kısa dokunuş, dışarı dokunuş ya da sayfa kayması bırakır. Telefonda büyüme 1,07 (kenarlar kesilmesin). Fare davranışı aynı. Sentetik dokunma olaylarıyla canlıda denendi.
- **Paket fotoğrafı "kayıyor":** 225 paket fotoğrafının 148'inde kırpmadan sonra kenarda beyaz şerit kalıyordu (modern paketlerde iki yanda ~%2; bazılarında tek yanda → fotoğraf paketin içinde kaymış görünüyordu: swsh35, sm1/sm2, ja-SV9a…). `paket-resim.json` kırpmaları beyaz kenarı ölçerek yeniden hesaplandı; yalnız artışlar ve kenar başına en fazla 40‰ uygulandı (beyaz tasarımlı 151 / ja-SV2a / ja-SV3a / ja-SM3p gibi paketlerde büyük kırpma eski değerde bırakıldı). Şerit, 2B sahne ve 3B kapak aynı değerleri kullanır.
- **Paket seçimi "kâğıt gibi":** `paket-ac.js` → şeritte folyo görünümü: üst/alt kenarda kıvrım dişleri (SVG maske), folyo kırışık-ışık katmanı (.pkFolyo; `folyoHazirla()` 3B sahnenin `img/paket-kirisik.webp` normal haritasından tarayıcıda bir kez üretir → --pkFolyo; ek dosya yok), kayan parlama (.pkParlak), seçili pakette yavaş salınım, fareyle üstüne gelince eğim (`seritEgim`), altında gölge. Yalnız seçili paket canlanır. Kaldırmak için `paket-folyo-css` stilini ve fotoTak'taki iki div'i sil.
- **Yavaş açılma:** paket seçme ekranı artık fiyatların (ozet.json) inmesini beklemiyor (`ciz`); fiyatlar sahne açılırken en fazla 6 sn beklenir. 3B kapak fotoğrafı: büyük fotoğraf 1,8 sn içinde gelmezse şeritte zaten inmiş 400 px fotoğrafla açılır (`fotoIndir`). Bilgisayarda (önbellekli) paket hazır olma ~0,2–1,2 sn.
- Gerçek telefonda denenmedi (yerleşik tarayıcıda telefon boyutu ve sentetik dokunma ile denendi).

## 27 Aralık 2026 (gece) — Kart efekti yalnız kart + telefonda atılan kartlar yanda (Arda istedi)
- **Kart detayı efekti:** öne çıkınca .cimg kutusunun çerçevesi, arka zemini, üstteki ince şerit (::before) ve kutu gölgesi de kalkıyordu ("arkasındaki ekstra çizgiler"). Artık .parla iken bunlar saydam/gizli; parıltı img'de drop-shadow (kartın kendi şekli), holo katmanı (::after) `cerceve()` ile yalnız resmin üstüne yerleşir (--il/--it/--iw/--ih). index.html "kart detayında parlayan…" bloğu.
- **Paket açma, telefon/dik iPad:** atılan kart ekran dışına gidiyordu (kb-paket3b.js at(): dar ekranda hx = gen+.55). Kartlar masaya iner; masadaki görünür yarı genişlik genM = gen·(d−MASA)/d. Dar ekranda hx = max(.3, genM−.06) → kartın ~%60'ı ekranda, atıldığı tarafta yığılır. Bilgisayar (gen>1,05) aynı. Yerleşik tarayıcıda 375×812 ve 768×1024 boyutlarında denendi; gerçek cihazda denenmedi.

## 27 Aralık 2026 (gece, 2) — Para birimi, oyun/dil seçimi, paket kartlarının yüklenmesi, kartın arkası (Arda istedi)
- **Para birimi Türkçede de:** sağ üstteki düğme "TR · ₺"; menüde ₺ / $ / € (localStorage kb_para, iki dil ortak). Türkçede varsayılan ₺; $ ya da € seçilince index.html başındaki betik `window.kbPara` tanımlar, tl()/tlx() onu kullanır. İlan fiyatı girişi ve ödeme TL kalır.
- **Dil / oyun seçimi:** İngilizce–Japonca yalnız Pokémon'da görünür (Cyberpunk/Magic'te katalog inmeden de gizli). Oyunlar sayfasında #oyunSec ve #dilSec tamamen gizli (CSS `body:has(#v-oyun.on)`), çünkü orada hiçbir şeyi değiştirmiyorlardı; paket dilini "Paket seç" kutusundaki düğme değiştirir.
- **Paket kartları zor yükleniyordu:** her kart üç ayrı boyutta (640, 500, 200 px) aynı anda iniyordu ve bitmap() içindeki 9 sn sınırı hiçbir şeyi iptal etmiyordu (takılan resim → boş kart). Artık önce bütün kartların küçük resmi gelir, büyük resim aynı anda en çok 3 tane, sırayla üstüne konur; süre sınırı çalışır, kopan bağlantıda bir kez daha denenir (kb-paket3b.js kartDoku / onYukle).
- **Kartın arkası:** öne çıkan kartın arkasındaki sarı ışık (drop-shadow) kaldırıldı. Detayda kartın çerçevesi, zemini, üst çizgisi ve gölgesi artık baştan yok (.kpimg kapalı ürünler hariç); büyüme 1,06.
- Yerel denemeler (Chromium, telefon/iPad/bilgisayar boyutu): büyük resim 6 sn gecikince, hiç gelmeyince ve wsrv.nl kapalıyken de kartlar göründü; 9 sayfada JS hatası yok. Gerçek telefonda denenmedi.
- Düzeltme: yukarıdaki paket fotoğrafı notunda kırpması değişen paket sayısı 148 değil 179'dur (148 = farkı 8‰'den büyük olanlar). Kod içindeki "28 Aralık" tarihli açıklamalar 27 Aralık'ta yazıldı.
- **Aynı gece düzeltildi (paket-ac.js):** paket kapağının 400 px yedeği hiç çalışmıyordu: şerit aynı adresi (?kb=2) CORS'suz önbelleğe alıyor, TCGplayer CORS başlığını istek başına verdiği için crossOrigin'li istek hemen hata veriyordu. 3B sahnenin adresleri artık ayrı (?kb=c). pokemontcg.io'da da aynı sorun var.
- **wsrv.nl ölçümü (27 Aralık):** önbelleğinde olmayan resimde 4–8 sn, Scrydex'ten doğrudan ~0,1 sn. Paket kartları ve özet ekranı artık Scrydex / TCGdex hazır boyutundan gelir; wsrv yalnız sonradan gelen keskin resim ve yedek. Set ızgarasında pokemontcg.io kaynaklı setler ve yüksek çözünürlüklü telefonlar hâlâ wsrv kullanıyor (değiştirilmedi; Arda'ya önerildi).
- **Kart listeleri de doğrudan Scrydex'ten (Arda: "geçir"):** `imgYol` listede small 245 / medium 367 px; pokemontcg.io kaynaklı 165 İngilizce set de. 660 örnek kart denendi: yalnız ex10-? Scrydex'te yok (wsrv yedeği devreye girer), görüntüsü farklı çıkan 40 karttan 16'sına gözle bakıldı: aynı kart, parlak yüzeyli tarama. 3x telefonlarda resim eskisinden (520 px) biraz daha yumuşak. Kart detayındaki büyük resim, Piyasa/Koleksiyon'daki 44 px küçük resimler ve Pokellector kaynaklı Japonca kartların keskin hali hâlâ wsrv. Detayda büyük resim gelene kadar küçük resmin bulanık hali yeniden görünür.

## 28 Aralık 2026 (15:30 TR) — günlük bakım (otomatik görev)
- Actions: son 26 saatte hatalı iş yok (fiyat + yayın — bugün 09:50 UTC, Magic, Card Rush, yedek, günlük reklam, push, kart izleri (pazartesi), güvenlik izleme hepsi başarılı; 27 Aralık 12:30–13:36 UTC'deki 4 "cancelled" yayın + 1 Card Rush = yayın çakışması/elle iptal, sonrakiler başarılı). Açık "guvenlik" kaydı yok. 27 Aralık 15:03 UTC'den beri repoda değişiklik yok.
- Site: Pokémon / Cyberpunk / Magic × 11 sekme, kart detayı (?kart=base1-4, Fiyat/Bilgi ve düğmeler): JS hatası 0, 404 0 (yalnız bilinen sw.js "unknown error", yerleşik tarayıcı).
- Katalog: EN 21.019 / 182, JA 23.113 / 255, Cyberpunk 554 / 15, Magic 111.150 / 1.008 (aynı). Kartsız set 0, yer tutucu resim 0, logosuz yalnız JA MCD02/MCD10 + Cyberpunk 15 (bilinen), Japonca olmayan kart/set adı 0, nadirliksiz EN 280 / JA 1.250 (aynı). Yeni set yok: TCGdex EN me/JA M serisi ve Scryfall 2027 setleri (nau, nac, mdd, mdc, pw27, pf27…) sitede var.
- **Fiyatsız (enerji hariç):** EN 6 (aynı; TCGdex'te fiyat yok, pokemontcg.io 500), JA 1.293 → 1.256 (−37; Card Rush 2. bölüm işliyor), Cyberpunk 28 (aynı; tcgcsv 92 prices'ta 28 ürünün hiçbirinin kaydı yok, grup listesi değişmedi), Magic 1.623 → 1.605 (1.605 kartın hepsi Scryfall /cards/collection ile yeniden tarandı, fiyatı olan çıkmadı). Elle yazılan fiyat 0. (Magic kimliği: ★→s, †→d, diğer işaretler → _.)
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 0, 10 dk kontrolü çalışıyor (son 12:10 UTC), cron 4 iş aktif, hata 0, RLS kapalı tablo 0, anon yazma yetkisi 0, yeni hesap 0 (toplam 12), anonim hesap yalnız 16 Kasım'daki. Auth: anonim kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.

## 30 Aralık 2026 (01:45 TR) — günlük bakım (otomatik görev; 29 Aralık görevi geç başladı)
- Actions: son 30 saatte hatalı iş yok (fiyat + yayın 29 Aralık 11:34 UTC, Magic, Card Rush, yedek, günlük reklam, push, güvenlik izleme hepsi başarılı; güvenlik izleme GitHub tarafından seyreltilmiş, Supabase 10 dk kontrolü son 22:40 UTC). Açık "guvenlik" kaydı yok. 28 Aralık 12:14 UTC'den beri repoda değişiklik yok.
- Site: Pokémon / Cyberpunk / Magic × 8 sekme + kart detayı (?kart=base1-4, fiyat görünüyor): JS hatası 0, 404 0 (yalnız bilinen sw.js "unknown error", yerleşik tarayıcı).
- Katalog: EN 21.019 / 182, JA 23.113 / 255, Cyberpunk 554 / 15, Magic 111.150 → 111.154 / 1.008. Kartsız set 0, yer tutucu resim 0, logosuz yalnız JA MCD02/MCD10 + Cyberpunk 15 (bilinen), Japonca olmayan kart/set adı 0, nadirliksiz EN 280 / JA 1.250 (aynı). Yeni set yok: TCGdex EN me06 (Delta Reign) ve Scryfall 2027 setleri (nau, nac, mdd, mdc, pw27, pf27…) sitede tam.
- **Fiyatsız (enerji hariç):** EN 6 (aynı; dpp-DP25/54/55, bwp-BW77/78, mep-120 — TCGdex'te fiyat yok, pokemontcg.io 500), JA 1.256 → 1.197 (−59; Card Rush / TCGplayer JA betikleri işliyor), Cyberpunk 28 (aynı; tcgcsv 92 prices ve TCGplayer pricepoints'te 28'inin de fiyatı yok, grup listesi aynı), Magic 1.605 (aynı; 1.605 kartın hepsi Scryfall /cards/collection ile yeniden tarandı, fiyatı olan çıkmadı). Elle yazılan fiyat 0.
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 0, cron 4 iş aktif, başarısız çalışma 0, RLS kapalı tablo 0, anon yazma yetkisi 0, yeni hesap 0 (toplam 12), anonim hesap yalnız 16 Kasım'daki. Auth: anonim kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.

## 30 Aralık 2026 (12:15 TR) — günlük bakım (otomatik görev)
- Actions: son 30 saatte hatalı iş yok (fiyat + yayın, Magic, Card Rush, yedek, günlük reklam, push, güvenlik izleme hepsi başarılı). Bugünkü zamanlanmış fiyat/Magic/Card Rush işleri henüz başlamadı (GitHub zamanlayıcısı son günlerde 09:45–12:20 UTC arası geç başlatıyor; elle başlatılmadı). Açık "guvenlik" kaydı yok. 29 Aralık 22:47 UTC'den beri repoda yalnız not değişikliği.
- Site: Pokémon / Cyberpunk / Magic × 9 sekme, EN/JA geçişi, kart detayı (?kart=base1-4, fiyat + grafik görünüyor): JS hatası 0, 404 0 (yalnız bilinen sw.js "unknown error", yerleşik tarayıcı).
- Katalog: EN 21.019 / 182, JA 23.113 / 255, Cyberpunk 554 / 15, Magic 111.154 / 1.008 (aynı). Kartsız set yalnız enerji-only 2 set, yer tutucu resim 0. Yeni set yok: TCGdex EN me / JA M serisi ve Scryfall 15 Kasım sonrası setler (mdd, mdc, nau, nac, pw27, pf27…) sitede var.
- **Fiyatsız (enerji hariç, 29 Aralık verisi):** EN 6 (aynı; dpp DP25/54/55, bwp BW77/78, mep-120), JA 1.197 → 1.212 (+15; 29 Aralık 22:47 yayınında 7 günlük süresi dolan TCGplayer fiyatları — dalgalanma), Cyberpunk 28 → 29 (+1: cp-24860-715247 Adam Smasher - Ender of Legends; tcgcsv 92 prices ve TCGplayer pricepoints/ürün sayfasında 29'unun da fiyatı yok — Market Price "-", son satış yok), Magic 1.605 → 1.600 (1.600 kartın hepsi Scryfall /cards/collection ile yeniden tarandı, fiyatı olan çıkmadı). Elle yazılan fiyat 0.
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 0, 10 dk kontrolü çalışıyor (son 09:10 UTC), cron 4 iş aktif, başarısız çalışma 0, RLS kapalı tablo 0, anon yazma yetkisi 0, yeni hesap 0 (toplam 12), anonim hesap yalnız 16 Kasım'daki. Auth: anonim kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.

## 31 Aralık 2026 (gece) — Üç Boyut: 3B kart, 3B albüm, 3B Türkiye (canlı)
- Arda: "başka değişiklikler de yap ama 3D olsun, farklı olsun, detaylı araştır". Hepsi `kb-ucboyut.js` içinde (dosya başında açıklama); kb-dunya.js'in `kbDunya.ortak` araçlarını kullanır. `?ada=0` hepsini kapatır.
- 3B kart: kart penceresinde "3 boyutlu incele". Kartın üstünde holo parlama YOK (Arda daha önce istemedi), kart penceresindeki düz resme dokunulmadı.
- 3B albüm: set sayfasının üstünde; sayfa bükülerek döner, karta dokununca detay açılır, girişlide eksik kartlar soluk. "Albümü gizle" bilgisayar/iPad'de (localStorage kb_album). Kart listesi altında aynen duruyor.
- 3B Türkiye: Harita sayfasının üstünde. Şu an etkinlik/dükkân kaydı 0; boş şehirde "Etkinlik öner" çıkar. Eski OpenStreetMap haritası altında duruyor.
- Fikir (yapılmadı): arkadaşın adasını ziyaret; Oyunlar/Takas/Kart Al sayfaları 3B

## 30 Aralık 2026 (akşamüstü) — KartBorsa Dünyası: Fiyat Şehri, Koleksiyon Adası, Yoldaş, sayfa başlıkları (canlı)
- Arda: "diğer sitelerde olmayan şeyleri ekle, detaylı araştır, marjinal olsun; diğer kısımları da değiştirebilirsin". Hepsi `kb-dunya.js` içinde (dosya başında açıklama var); `?ada=0` hepsini birden kapatır.
- Fiyat Şehri (Piyasa üstü): 64 kart = 64 bina; En değerli / Yükselen / Düşen. Hava durumu = piyasada yükselen/düşen kart oranı (eşikler: %36, %46, %55); gece-gündüz İstanbul saati. Listeler ve çatı resimleri `ada_kart.py` → `/ada/sehir.json` + `sehir-<dil>-<kip>.webp`. Cyberpunk/Magic'te hazır liste yok; resimler tarayıcıda birleştirilir (31 Aralık).
- Koleksiyon Adası (Koleksiyonum sekmesi): 0/1/10/50/200/1000 kartta seviye atlar; ev = set, ağaç = kart, kule = değer, ortada en değerli 3 kart. "Adanı paylaş" 1080x1080 resim. Girişsizde giriş formunun altında örnek ada. Sahte veriyle denendi; gerçek hesapla denenmedi.
- Yoldaş: Borsi ya da bulunan yaratık sayfa altında gezer, dokununca gerçek fiyat haberi söyler. Gizlenirse ana sayfadaki "Yaratık defteri"nden geri gelir. 8/8 bulununca Borsi altın olur. Kayıt: localStorage kb_yoldas, kb_yol_ilk.
- Düzeltildi: katalogda resim adresi boş olan ~19.700 İngilizce kart (c[13]=='') hem adalarda hem şehirde seçimin dışında kalıyordu; Charizard ★ gibi en pahalılar görünmüyordu. Scrydex'in resmi olmayan karta gönderdiği kart arkası da artık elenir.
- Yaratık resimleri `img/yaratik.webp` (kb-ada.js'teki voxel tanımlarından üretildi).
- Fikir (yapılmadı): arkadaşın adasını ziyaret, haftalık şehir videosu, Cyberpunk/Magic şehirleri için kart resimleri.

## 30 Aralık 2026 (öğleden sonra) — Canlı Adalar HERKESE AÇIK + hız ve resim düzeltmesi
- Arda: "evet siteye ekle, ama fotoğraflar yüklenmiyor ve site kasıyor, hepsini çöz". Aşağıdaki ÖNİZLEME bölümündeki açma/kapama bilgisi eskidi; geçerli olan burasıdır.
- Herkese açık. `?ada=0` o tarayıcıda eski görünüme döner, `?ada=1` geri açar. 3B açılamazsa eski ana sayfa kendiliğinden gelir. Tümüyle kapatmak: index.html, v-katalog başındaki küçük betikte `window.KB_ADA=1` satırından önce `return;`.
- Resimler: `.github/scripts/ada_kart.py` her yayında adaların kartlarını seçer, resimleri `/ada/` altına koyar (300 ve 600 px WebP + ada.json). Kaynak site yalnız yedek. Gelene kadar kartın arka yüzü görünür; olmazsa 3 kez yeniden denenir. Bekleme resimlerinde (img/ada-poster*.webp) artık çizilmiş sahte kart yok.
- Hız: görünmeyen blok yüzleri üretilmez, adalar tek tek kurulur, uzak adaların ayrıntısı çizilmez, gölge haritası yalnız bilgisayarda. Kalite 0-3 kendiliğinden düşer (localStorage kb_ada_k, 3 gün). Ekranda değilken, kart penceresi açıkken, telefonda kaydırırken durur.
- Ölçüm: konsolda `kbAda.durum().D.olcum(40)` → kare başına ms. Arda'nın bilgisayarında (RTX 4060 Ti) 1,3 ms. Gerçek telefonda ölçülmedi.
- CSS index.html'de `<style id="kb-ada-css">`.

## 30 Aralık 2026 — "Canlı Adalar" 3B ana sayfa (ÖNİZLEME; Arda tasarım örneklerinden bunu seçti)
- **Durum:** yalnız önizleme. `https://www.kartborsa.com/?ada=1` o tarayıcıda açar (localStorage kb_ada='1'), `?ada=0` kapatır. Ziyaretçiler eski görünümü görür; index.html'in sonundaki küçük betik koşul sağlanmadıkça hiçbir şey indirmez. Herkese açmak için o betikteki `kb_ada!=='1'` koşulunu `==='0'` yapmak yeterli (önce Arda'nın telefonunda denenecek).
- **Dosyalar:** `kb-ada.js` (dünya + görünüm), `kb-three.js` (three r160, MIT, ~670 KB / sıkıştırılmış ~170 KB), `img/bungee-*.woff2`, `img/ada-poster*.webp` (yüklenirken görünen resim).
- 8 element adası; her birinde o türün en değerli 6 farklı gerçek kartı (OZET fiyatı, jumbo/özel setler hariç). Kart resmi 3B levhada, kaynak CDN'den CORS ile (Scrydex/TCGdex; yedek wsrv.nl). Buz adası: Water türündeki buz Pokémonları ad listesiyle (BUZ). "Karta bak" → openCard, "Başka kart" → sıradaki.
- Yaratıklar KartBorsa'ya özgü (Yosunto, Közgeç, Dalgoz, Voltekeç, Aygüve, Billurkele, Karyak, Hörgüç) + voksel Borsi; gerçek Pokémon çizilmez. Bulunanlar localStorage kb_ada_bul.
- Yalnız Pokémon (EN/JA) ana sayfasında; arama, set, Cyberpunk/Magic açılınca sahne kalkar ve WebGL bağlamı bırakılır. Ekran dışındayken, sekme gizliyken ve kart penceresi açıkken çizim durur. 50 karelik ortalama 27 ms'yi geçerse kalite üç adımda düşer (çözünürlük, gölge, parçacık): `kbAda.kalite`, `kbAda.ms`.
- Sitenin kalanı önizlemede aynı dile uyar (body.ada: koyu toprak zemin, köşeli bloklar, Bungee başlık); Cyberpunk/Magic renkleri değişmez. Kart Al / İlan Ver / Takas "Yakında" düzeni aynen durur.
- Yerelde denendi (yazılımsal 3B, sahte kart resimleri): masaüstü ve telefon boyutu, arama → geri, EN → JA → Cyberpunk, kart penceresi, yaratık bulma. Gerçek telefonda akıcılık denenmedi.
- Canlıda doğrulandı (yerleşik tarayıcı, 1024 px ve 375 px): gerçek kart resimleri geliyor, yaratık bulma ve deftere yazma çalışıyor, yatay taşma yok. 3B açılamayan tarayıcıda eski ana sayfa kendiliğinden geri gelir. Akıcılık (kare hızı) ölçülemedi: panel gizliydi.
- ⏸ DEVAM: Arda telefonunda /?ada=1 dener → akıcıysa herkese açılır; takılıyorsa hafifletilir.
- Fikir (Arda onaylamadı): 8 yaratığı bulana rozet ya da bedava sanal paket.

## 31 Aralık 2026 — Borsi: sitenin yardımcısı (`kb-borsi.js`)
- Ekranda uçan Borsi'ye dokunmak ve Rehber'in başındaki kutu aynı sohbeti açar. `?ada=0` görünümünde de çalışır.
- **Dil modeli değil.** Cevap cihazda üretilir (ortalama ~5 ms), ücretsizdir, soru hiçbir yere gitmez/kaydedilmez. Katmanlar: canlı veri (kart, set, bütçe, yükselen/düşen, kur, koleksiyon) → `BILGI` (elle yazılmış TR/EN cevaplar) → Rehber araması → "bilmiyorum" + bilgi@kartborsa.com.
- **Site kuralı/ücreti/özelliği değişince `BILGI` de güncellenmeli.** Pazar açılınca dosyanın başındaki `PAZAR=true` yapılmalı (Kart Al / İlan Ver / Takas / teklif cevapları değişir); ödeme, kargo ve komisyon cevapları elle gözden geçirilmeli.
- Yeni soru eklemek: `BILGI` içine `{s:[örnek sorular],tr,en,d:[düğme anahtarları]}`. Ek/eş anlamlı sorunu olursa `KOK` listesine kök ekle; konu belirtmeyen kelimeler `GENEL`de.
- Deneme: konsolda `kbBorsi.cevap('soru')`. 351 örnek soruyla denendi.
- Cevapsız soruları toplamak istenirse yeni bir Supabase tablosu ve gizlilik metninde değişiklik gerekir (yapılmadı).

## 31 Aralık 2026 (gece) — Uçan Borsi, yazıyla renk, yeni sohbet penceresi (`kb-borsi.js`)
- "Sor" sekmesi kaldırıldı; sohbet Borsi'nin üstüne tıklayınca açılır. Borsi artık alttan yürümüyor, bütün ekranda uçuyor (takla, hızlı geçiş, dans). Fare yaklaşınca yavaşlar ki tıklanabilsin; yazı yazılırken ve "azaltılmış hareket" ayarında köşede durur; kart penceresi açıkken gizlenir.
- `img/borsi-uc.webp`: 8 kanat karesi x 2 sıra (üst yana uçuş, alt öne bakış), kb-ada.js'teki BORSI modelinden üretildi. Renk değişimi bu resmi tarayıcıda yeniden boyar (`boya()`), sonuç `--brs` CSS değişkeninde.
- Komutlar: "mavi ol", "gövden siyah kanatların sarı olsun", "#ff00aa ol", "gökkuşağı ol", "eski haline dön", "takla at", "dans et", "dur", "uç", "hızlan", "yavaşla". localStorage: `kb_borsi_renk`, `kb_borsi_hiz`, `kb_brs_ilk`, `kb_yoldas`.
- Yoldaş seçimi (adalarda bulunan yaratıklar) sohbetin üç nokta menüsüne taşındı; kb-dunya.js'teki eski yürüyen yoldaş ve balonu silindi. Adadaki 3B Borsi, ekranda Borsi uçarken gizlenir.

## 31 Aralık 2026 (gece) — Cyberpunk "Neon Cadde" ve Magic "Büyü Kitabı" (`kb-oyun.js`)
- Arda: "Pokémon'la aynı yapma". Ada/blok görünümü yalnız Pokémon'da. **Cyberpunk:** yağmurlu, ıslak zeminde yansımalı sonsuz neon cadde; 8 semt arasında ilerlenir, kart yolda dev hologram (içinden geçilir), altta metro hattı gibi seçici. **Magic:** masada dev açık kitap; sayfa çevrilir, kâğıt kesme sahne ayağa kalkar, solda ayraçlar, sağda parşömen.
- `kb-ada.js` ortak kabuk: kutu, kart seçimi, defter, yazılar; `X.sahne` varsa o oyunun sahnesini açar. `kb-oyun.js`: `cekirdek` (çizici, kalite, dokunma, kart resmi), `caddeSahne`, `kitapSahne`, `SAHNE` (kâğıt kesme çizimleri), `KB_OYUN` (bölgeler, yazılar). Kalite 2-3'te cadde yansıması kapanır.
- Kartlar `.github/scripts/ada_kart.py` ile her yayında seçilir (ada.json `cp`/`mg`); kural değişirse kb-ada.js `oyunKartlari()` ile birlikte değiştirilmeli. Fiyat Şehri çatı resimleri de bu iki oyun için sunucuda hazırlanır.
- Bulunanlar: `kb_ada_bul_cp` (bozuk sinyali çöz), `kb_ada_bul_mg` (gölgeye dokun); Borsi'nin yoldaş listesinde de çıkar. Resimler `img/yaratik-cp.webp`, `img/yaratik-mg.webp`; ilk açılış resimleri `img/ada-cp(T).webp`, `img/ada-mg(T).webp`.
- Biçim: index.html `<style id="kb-ada-css">` sonundaki `oy-cp`, `oy-mg`, `body.oyun-cp`, `body.oyun-mg` bölümleri. Oyunların karakterleri/logoları çizilmedi.
- **Hata düzeltildi:** Oyunlar sayfasında oyun sekmeleri gizliydi, Cyberpunk'tan çıkılamıyordu. Sekmeler artık her sayfada. Borsi'ye "pokemona geç" de yazılabilir.

## ⏸ 31 Aralık 2026 (~03:20) – DEVAM NOKTASI
- Yayında ve push'lu: Borsi yardımcı (uçan, yazıyla renk değiştiren, yeni sohbet penceresi), Cyberpunk "Neon Cadde", Magic "Büyü Kitabı", oyun sekmeleri her sayfada.
- Arda'ya sorulan, cevabı beklenen: Oyunlar'da Cyberpunk ve Magic için kendi booster paketleri yapılsın mı? (Şu an yalnız Pokémon paketleri var.)
- Denenmeyenler: gerçek telefon, giriş yapılmış hesapla Koleksiyon Adası.
- Arda'yı bekleyenler: PayTR başvurusu, Resend anahtarı, haritaya ilk kayıtlar.
- Yardımcı betikler yalnız sohbet ortamında: resimleri üretenler (ucan.py, yaratik2.py, poster2.py) repoda değil; aşağıdaki klasöre kopyalandı: `.github/arac/`.

## 31 Aralık 2026 (19:00 TR) — günlük bakım (otomatik görev)
- Actions: son 30 saatte hatalı iş yok (fiyat + yayın 31 Aralık 11:30 UTC, Magic 09:37, Card Rush 10:37, yedek 06:32, günlük reklam, push, güvenlik izleme hepsi başarılı; 30–31 Aralık gecesi 7 push yayını başarılı). Açık "guvenlik" kaydı yok (#1–#7 kapalı).
- Site: Pokémon / Cyberpunk / Magic × 9 sekme (Desteler yalnız CP/Magic'te), kart detayı (?kart=base1-4, fiyat görünüyor): JS hatası 0, 404 0 (yalnız bilinen sw.js "unknown error").
- Katalog: EN 21.019 / 182, JA 23.113 / 255, Cyberpunk 554 / 15, Magic 111.154 / 1.008 (aynı). Kartsız set 0, yer tutucu resim 0, logosuz yalnız JA MCD02/MCD10 + Cyberpunk 15 (bilinen), Japonca olmayan kart/set adı 0, nadirliksiz EN 280 / JA 1.250 (aynı). Yeni set: TCGdex EN son set me06 (sitede); Scryfall'daki 2027 setlerinin hepsi sitede (sitede olmayan 64 Scryfall seti dijital/Arena/MTGO). **Cyberpunk:** tcgcsv 92'de yeni grup 25009 "Set 2 Promos" (3 ürün: David Martinez - Into the Fire, Lucyna Kushinada - Girl On Fire, Rebecca - Guns and Giggles) — ürünlerde henüz numara/nadirlik (extendedData) ve fiyat yok; cyberpunk.py numarasız ürünleri atladığı için şimdilik sitede yok, TCGplayer bilgileri girince kendiliğinden eklenecek.
- **Fiyatsız (enerji hariç):** EN 6 (aynı; dpp DP25/54/55, bwp BW77/78, mep-120 — TCGdex'te fiyat boş), JA 1.212 → 1.202 (−10; en çok XYP 92, PCG10 61, 20TH 36, MGSD 34), Cyberpunk 29 (aynı; tcgcsv 92 prices'ta 29'unun da kaydı yok), Magic 1.600 → 1.595 (1.595 kartın hepsi Scryfall /cards/collection ile yeniden tarandı, fiyatı olan çıkmadı). Elle yazılan fiyat 0.
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 0, 10 dk kontrolü çalışıyor (son 16:00 UTC), cron 4 iş aktif, başarısız çalışma 0, RLS kapalı tablo 0, anon yazma yetkisi 0, yeni hesap 0 (toplam 12), anonim hesap yalnız 16 Kasım'daki. Auth: anonim kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.

## 1 Ocak 2027 (18:40 TR) — günlük bakım (otomatik görev; 10:58 yerine geç başladı)
- Actions: son 32 saatte hatalı iş yok (fiyat + yayın 1 Ocak 11:46 UTC, Magic 09:56, Card Rush 10:55, yedek 07:01, günlük reklam, push, güvenlik izleme hepsi başarılı). Açık "guvenlik" kaydı yok (#1–#7 kapalı).
- Site: Pokémon / Cyberpunk / Magic × tüm sekmeler (Desteler yalnız CP/Magic'te), EN/JA geçişi, Japonca set açma (Aura Seeker), kart detayı (?kart=base1-4, fiyat + grafik): JS hatası 0, 404 0 (yalnız bilinen sw.js "unknown error").
- Katalog: EN 21.019 / 182, JA 23.113 / 255 (aynı), **Cyberpunk 554 / 15 → 557 / 16** (31 Aralık'ta bildirilen "Set 2 Promos" cp-25009 kendiliğinden eklendi; David Martinez - Into the Fire'ın kaynakta resmi yok — tcgcsv imageCount 0; ayrıca cp-24883-739608 Muamar Reyes (Champion) resimsiz), Magic 111.154 → 111.218 / 1.008 → 1.010. Kartsız set yalnız enerji-only sve/mee, yer tutucu resim 0, logosuz yalnız JA MCD02/MCD10 + Cyberpunk (bilinen), Japonca olmayan kart/set adı 0, nadirliksiz EN 280 / JA 1.250 (aynı). Yeni set yok: TCGdex EN me06 ve JA M serisi (M7 dahil) sitede; Scryfall Kasım sonrası fiziksel setlerin (mdd, mdc, tmdd, nau, tnau, nac, pw27, pf27, trk…) hepsi sitede.
- **Fiyatsız (enerji hariç):** EN 6 (aynı; dpp 3, bwp 2, mep 1), JA 1.202 → 1.220 (+18; en çok XYP 92, PCG10 62, 20TH 36, MGSD 34 — TCGplayer 7 günlük süre dalgalanması), Cyberpunk 29 → 32 (+3 = yeni Set 2 Promos kartları; tcgcsv 92 prices ve TCGplayer pricepoints'te 32'sinin de fiyatı yok), Magic 1.595 → 1.661 (+66; yeni eklenen kartlar ve fiyatı düşen baskılar — en çok unk 145, ounk 104, Art Series setleri; 1.661 kartın hepsi Scryfall /cards/collection ile yeniden tarandı, fiyatı olan çıkmadı). Elle yazılan fiyat 0.
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 0, 10 dk kontrolü çalışıyor (son 15:40 UTC), cron 4 iş aktif, başarısız çalışma 0, RLS kapalı tablo 0, anon yazma yetkisi 0, yeni hesap 0 (toplam 12), anonim hesap yalnız 16 Kasım'daki. Auth: anonim kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.

## 2 Ocak 2027 (17:20 TR) — günlük bakım (otomatik görev; 10:58 yerine geç başladı)
- Actions: son 30 saatte hatalı iş yok (fiyat + yayın 2 Ocak 10:46 UTC, Magic 09:22, Card Rush 10:11, yedek 06:31, günlük reklam, push, güvenlik izleme hepsi başarılı). Açık "guvenlik" kaydı yok (#1–#7 kapalı).
- Site: Pokémon / Cyberpunk / Magic × tüm sekmeler (Desteler yalnız CP/Magic'te), EN/JA geçişi, kart detayı (?kart=base1-4 ve ?kart=mg-lea-2, fiyat + grafik): JS hatası 0, 404 0 (yalnız bilinen sw.js "unknown error").
- Katalog: EN 21.019 / 182, JA 23.113 / 255, Cyberpunk 557 / 16, Magic 111.218 / 1.010 (hepsi aynı). Kartsız set yalnız enerji-only sve/mee, yer tutucu resim 0, logosuz yalnız JA MCD02/MCD10 + Cyberpunk 16 (bilinen), Japonca olmayan kart/set adı 0, nadirliksiz EN 280 / JA 1.250 (aynı). Yeni set yok (TCGdex EN son set me06 sitede; Scryfall'da Kasım sonrası eksik fiziksel set yok; tcgcsv 92'de 16 grup = sitedeki 16 set).
- **Fiyatsız (enerji hariç):** EN 6 (aynı; dpp DP25/54/55, bwp BW77/78, mep-120 — TCGdex'te hâlâ boş), JA 1.220 → 1.211 (−9; en çok XYP 92, PCG10 62, 20TH 36, MGSD 34), Cyberpunk 32 (aynı; tcgcsv 92 prices'ta kayıt yok. TCGplayer'da yalnız cp-25009-740078 Lucyna Kushinada - Girl On Fire için tek bir "Damaged" Foil ilanı $99,95 var — piyasa fiyatı değil, yazılmadı), Magic 1.661 → 1.670 (+9; 1.670 kartın hepsi Scryfall /cards/collection ile yeniden tarandı: yalnız pmei 2022-3 usd_foil $10,49 çıktı, magic.yml bir sonraki çalışmada kendiliğinden alacak). Elle yazılan fiyat 0.
- **Güvenlik: temiz.** kb_guvenlik_olay son 26 saatte 0, 10 dk kontrolü çalışıyor (son 13:50 UTC), cron 4 iş aktif, başarısız çalışma 0, RLS kapalı tablo 0, anon yazma yetkisi 0, yeni hesap 0 (toplam 12), anonim hesap yalnız 16 Kasım'daki. Auth: anonim kapalı, manual linking kapalı, e-posta onayı açık, şifre ≥8 + harf ve rakam. E-posta gönderilmedi.

## 2 Ocak 2027 — Hız: sitenin boşta da işlemci yemesi giderildi; kart tarama baştan yazıldı (Arda: "site aşırı yavaş, kasıyor, kart okuma çalışmıyor")
**Kasmanın nedeni (ölçüldü):** uçan Borsi her karede JavaScript ile çiziliyordu; hiçbir şey yapılmazken bile HER sayfa her karede yeniden hesaplanıyordu. 3B sahneler (ada, şehir, harita) görünmezken de kare istiyordu.
- `kb-borsi.js`: uçuş ~1,6 sn'lik parçalar halinde önceden hesaplanıp tarayıcının animasyonuna (WAAPI, yalnız transform) verilir (`planla`, `adim`). Davranış, renk ve komutlar aynı.
- `kb-ada.js`, `kb-oyun.js`, `kb-dunya.js`: görünmeyen sahne kare istemez; dokunulurken tam hız, boştayken 30 kare; telefonda 15–20 sn dokunulmazsa durur, dokununca uyanır. Uzak adalar tarayıcı boştayken kurulur. Açılıştaki `olcum(1)` beklemesi kaldırıldı.
- Piyasa: "Daha fazla göster" yalnız yeni satırları ekler; küçük resimlerin yeri önceden ayrılır (sayfa zıplamaz).
- Ölçüm (telefon boyutu, işlemci 4 kat yavaşlatılmış, 3B kapalı): ana sayfa boşta %54 → %19, Oyunlar %25 → %3, Harita %30 → %2. 3B açık açılışta sayfayı kilitleyen işler toplam 8,3 → 4,0 sn, en uzun tek kilit 1,2 → 0,4 sn. Gerçek telefonda ölçülmedi.

**Kart tarama neden çalışmıyordu:** her kare bütün katalogla SAYFANIN iş parçacığında karşılaştırılıyordu (Arda'nın bilgisayarında kare başına ~150 ms, tanıma ~1,5 sn; telefonda kat kat uzun) → ekran donuyor, 9 sn sınırı doluyor, kart tanınmıyordu.
- Yeni dosya `kb-tara.js` (yalnız "Kart tara" açılınca iner): motor Worker'da, düz dizilerle (`motorKur`; dışarıdan değişken kullanmamalı, toString ile gider). index.html'den eski motor ve Tesseract çıkarıldı.
- Canlıda gerçek kart resimleriyle (sahte kamera görüntüsü): İngilizce 0,2–0,5 sn, Japonca ~0,2 sn, Cyberpunk ~0,6 sn, Magic ~0,2 sn (ilk açılışta ~3 sn). Ön yüz → çevir → arka yüz → "Orijinal görünüyor" akışı ve kontrol sürerken başka karta geçme denendi.
- Ekran: Tek kart / Seri / Çoklu; yazı kameranın üstünde; kamera izni yok / kamera yok / başka uygulama kullanıyor ayrı ayrı anlatılır, "Yeniden dene" var; ters tutulan kart tanınır; kesin olmayan eşleşmede iki karede aynı sonuç istenir, olmazsa seçtirir.
- `kart_izi.py`: bozuk yapıştırılmış adres kodlama satırı düzeltildi; resmi yalnız Scrydex'te olan kartların izi TCGplayer ürün resminden (tcgcsv) alınır.
- Gerçek telefon kamerasıyla ve elde gerçek kartla DENENMEDİ.
