'use strict';
// Stage 1: independent content banks, sampled without repetition during each match.
const split=s=>s.split('|').map(x=>x.trim()).filter(Boolean);
const majorityGroups=[
['Arkadaş grubunun tatil tercihi hangisi olur?', 'Deniz tatili|Dağ evi|Kamp|Kültür gezisi|Karavan|Kayak tatili|Ada gezisi|Gemi turu|Orman evi|Termal otel|Yayla|Şehir turu|Sahil kasabası|Göl kenarı|Köy evi'],
['Grupça bir akşam hangisini seçerdiniz?', 'Sinema|Bowling|Karaoke|Masa oyunu|Bilardo|Konser|Tiyatro|Kaçış odası|Sahil yürüyüşü|Evde film|Kafe|Piknik|Lunapark|Basketbol|Korku oyunu'],
['Hangisi daha iyi bir hafta sonu planı?', 'Kitap okumak|Geç kalkmak|Yeni tarif denemek|Arkadaşlarla buluşmak|Bisiklet sürmek|Müze gezmek|Fotoğraf çekmek|Alışveriş|Balık tutmak|Oyun oynamak|Bahçeyle uğraşmak|Yüzmek|Resim yapmak|Spor yapmak|Dizi izlemek'],
['Birlikte hangi oyunu oynamak daha eğlenceli?', 'Korku|Yarış|Futbol|Satranç|Hayatta kalma|Bulmaca|Platform|Simülasyon|Strateji|Rol yapma|Ritim|Macera|Parti|Gizem|Çizim'],
['Grupça hangi etkinliği denemeyi seçerdiniz?', 'Seramik|Dans|Doğa yürüyüşü|Tırmanış|Okçuluk|Paten|Dalış|Sörf|Binicilik|Yelken|Kayak|Kamp ateşi|Fotoğraf turu|Yemek atölyesi|Go-kart'],
['Arkadaşların hangisini daha çok sever?', 'İlkbahar|Yaz|Sonbahar|Kış|Gün doğumu|Gün batımı|Yağmurlu gün|Karlı gün|Rüzgarlı sahil|Yıldızlı gece|Sisli orman|Güneşli park|Deniz manzarası|Dağ manzarası|Şehir ışıkları'],
['Film gecesinde hangisi çoğunluk kazanır?', 'Komedi|Bilim kurgu|Korku|Macera|Polisiye|Fantastik|Animasyon|Belgesel|Romantik|Gizem|Aksiyon|Dram|Müzikal|Tarihi|Spor'],
['Bir gezi için hangi şehir daha çok oy alır?', 'İstanbul|Bursa|İzmir|Antalya|Eskişehir|Ankara|Trabzon|Mardin|Gaziantep|Çanakkale|Muğla|Rize|Edirne|Nevşehir|Konya'],
['Grubun en çok öğrenmek isteyeceği beceri hangisi?', 'Gitar|Piyano|Resim|Fotoğrafçılık|Yazılım|Yabancı dil|Aşçılık|Dans|Yüzme|İlk yardım|Satranç|Video düzenleme|El işi|Bahçecilik|Dikiş'],
['Birlikte hangi temalı etkinlik daha iyi olur?', '80’ler gecesi|Film karakterleri|Kostüm partisi|Bilgi yarışması|Oyun turnuvası|Pijama partisi|Açık hava sineması|Müzik gecesi|Yemek yarışması|Dedektif oyunu|Hazine avı|Spor günü|Kamp gecesi|Fotoğraf yarışması|Karaoke yarışması']
];
const dilemmaGroups=[
['Bir yıl boyunca boş zamanında yalnızca hangisini yapabileceksin?', 'Kitap okumak|Film izlemek|Müzik dinlemek|Video oyunu oynamak|Spor yapmak|Resim çizmek|Dans etmek|Yemek yapmak|Yürüyüş yapmak|Fotoğraf çekmek|Masa oyunu oynamak|Bahçecilik|Enstrüman çalmak|El işi yapmak|Bulmaca çözmek'],
['Bir ay ücretsiz, diğer seçenek tamamen yasak: hangisini seçersin?', 'Sinema|Konser|Kafe|Restoran|Spor salonu|Müze|Tiyatro|Bowling|Bilardo|Karaoke|Lunapark|Yüzme havuzu|Buz pateni|Kaçış odası|Go-kart'],
['Bir günlüğüne sadece bir yeteneği kusursuz kullanabileceksin. Hangisi?', 'Her dili konuşmak|Çok hızlı öğrenmek|Harika şarkı söylemek|Harika resim çizmek|Mükemmel hafıza|Çok hızlı koşmak|Enstrümanları çalmak|Çok iyi yemek yapmak|Kusursuz yön bulmak|Zor bulmacaları çözmek|Herkesi güldürmek|Usta dansçı olmak|Müthiş fotoğraf çekmek|Çok iyi hikâye anlatmak|Her sporu öğrenmek'],
['Ömür boyu ücretsiz ama yalnızca tek ulaşım türü seçebilirsin. Hangisi?', 'Tren|Uçak|Otobüs|Metro|Bisiklet|Tramvay|Vapur|Taksi|Araba|Karavan|Gemi|Elektrikli scooter|Motosiklet|Teleferik|Hızlı tren'],
['Bir ay boyunca dünyanın geri kalanından uzakta yaşayacaksın. Hangisini seçersin?', 'Dağ kulübesi|Sahil evi|Orman evi|Küçük ada|Göl evi|Karavan|Yayla evi|Köy evi|Çöl vahası|Karlı kulübe|Yelkenli|Deniz feneri|Taş ev|Çiftlik|Ağaç ev'],
['Bir daha yalnızca bu türde oyun oynayabileceksin. Hangisi?', 'Strateji|Macera|Simülasyon|Yarış|Spor|Korku|Bulmaca|Platform|Rol yapma|Hayatta kalma|Parti|Ritim|Dedektiflik|Şehir kurma|Çiftçilik'],
['Bir festivalde tek bir etkinliğe katılma hakkın var. Hangisi?', 'Sevdiğin müzisyenin konseri|Ünlü bir yönetmenle söyleşi|Oyun turnuvası|Yemek atölyesi|Stand-up gösterisi|Film galası|Spor finali|Sihirbaz gösterisi|Dans gösterisi|Fotoğraf sergisi|Bilim gösterisi|Karaoke finali|Sokak sanatı|Tiyatro oyunu|Hazine avı'],
['Bir aylık kursa gideceksin, yalnızca birini seçebilirsin. Hangisi?', 'Aşçılık|Gitar|Yüzme|Programlama|İngilizce|Fotoğrafçılık|Resim|Dans|Seramik|Marangozluk|Video montajı|Satranç|Diksiyon|Bahçecilik|Yaratıcı yazarlık'],
['Küçük evinde yalnızca bir hobi alanı için yer var. Hangisi?', 'Oyun köşesi|Kütüphane|Müzik stüdyosu|Spor köşesi|Resim atölyesi|Film odası|Bitki köşesi|El işi masası|Fotoğraf stüdyosu|Maket masası|Kahve köşesi|Masa oyunu odası|Dikiş köşesi|Yazı masası|Mini laboratuvar'],
['Bir ömür sadece bir film türünün yeni yapımlarını izleyebilirsin. Hangisi?', 'Komedi|Bilim kurgu|Korku|Macera|Polisiye|Fantastik|Animasyon|Belgesel|Romantik|Gizem|Aksiyon|Dram|Müzikal|Tarihi|Spor']
];
function pairs(groups){return groups.flatMap(([q,items])=>{let a=split(items),out=[];for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)out.push({q,opts:[a[i],a[j]]});return out})}
const majority=pairs(majorityGroups),either=pairs(dilemmaGroups);
either.push(...[
['Geçmişteki bir hatanı düzeltmek','Gelecekten bir gün görmek'],['Bir hafta internetsiz kalmak','Bir hafta telefonsuz kalmak'],['Her zaman 10 dakika erken gelmek','Her zaman 10 dakika geç gelmek'],['Hayalindeki iş, az boş zaman','Ortalama iş, çok boş zaman'],['Her dili anlamak','Her enstrümanı çalmak'],['Her gün aynı kahvaltı','Her gün aynı akşam yemeği'],['Bir yıl boyunca hiç tatil yapmamak','Bir yıl boyunca hafta sonu çalışmak'],['Sonsuz kitap','Sonsuz film'],['Bir sırrı tutmak','Bir sürprizi gizlemek'],['Çok iyi bir hafıza','Çok iyi bir hayal gücü'],['Her zaman doğru yolu bilmek','Her zaman doğru zamanı bilmek'],['Bir ay boyunca sessiz bir kasabada yaşamak','Bir ay kalabalık bir şehirde yaşamak']
].map(opts=>({q:'İki seçenekten birini seçmek zorundasın. Hangisi?',opts})));
const tierGroups={
'Yemek': 'Baklava|Mantı|Sütlaç|Pizza|Künefe|Aşure|Lahmacun|Döner|Simit|Kumpir|Tantuni|Çiğ köfte|Menemen|Waffle|İskender|Pide|Karnıyarık|Mercimek çorbası|Kısır|Su böreği|Tavuk şiş|Hamburger|Sushi|Taco|Ramen|Makarna|Kuru fasulye|Poğaça|Dondurma|Çikolatalı kek',
'Oyun türü':'Simülasyon|Korku|Strateji|Macera|Spor|Yarış|Bulmaca|Platform|Rol yapma|Hayatta kalma|Parti|Ritim|Şehir kurma|Dedektiflik|Çiftçilik',
'Film ve dizi türü':'Komedi|Bilim kurgu|Korku|Macera|Polisiye|Fantastik|Animasyon|Belgesel|Romantik|Gizem|Aksiyon|Dram|Müzikal|Tarihi|Spor',
'Şehir':'İstanbul|Bursa|İzmir|Antalya|Eskişehir|Ankara|Trabzon|Mardin|Gaziantep|Çanakkale|Muğla|Rize|Edirne|Nevşehir|Konya|Adana|Samsun|Amasya|Kars|Van',
'Araç':'Sedan|Hatchback|SUV|Station wagon|Coupe|Cabrio|Pickup|Minibüs|Karavan|Spor otomobil|Elektrikli otomobil|Klasik otomobil',
'Müzik türü':'Pop|Rock|Rap|Caz|Klasik|Elektronik|Türk halk müziği|Türk sanat müziği|Blues|Metal|Funk|Reggae|Indie|Soul|Film müziği',
'Etkinlik':'Karaoke|Sinema|Konser|Piknik|Kamp|Bowling|Masa oyunu|Bilardo|Müze|Tiyatro|Lunapark|Dans|Fotoğraf|Yürüyüş|Spor|Paten|Bisiklet|Yüzme'
};
const tier=Object.entries(tierGroups).flatMap(([category,items])=>split(items).map(item=>({category,item,q:category+' · '+item,opts:['S','A','B','C','D']})));
const ratingSubjects=split('Yağmurda yürümek|Erken kalkmak|Gece yolculuğu|Karaoke gecesi|Evde sinema|Sokak lezzetleri|Sürpriz partiler|Uzun otobüs yolculuğu|Online ders|Açık hava sineması|Sıcak duş|Soğuk duş|Sabah kahvesi|Gece yürüyüşü|Yağmur sesi|Karlı hava|Yıldızlı gökyüzü|Kitap kokusu|Yeni ayakkabı|Uzun telefon konuşmaları|Kalabalık konser|Sessiz kafe|Müzik dinleyerek çalışmak|Kütüphanede çalışmak|Evden çalışmak|Takım çalışması|Yalnız çalışmak|Plansız yolculuk|Erken rezervasyon|Arkadaşla yemek yapmak|Kendi başına yemek yapmak|Pazar kahvaltısı|Doğum günü sürprizi|Sahilde yürümek|Ormanda kamp|Küçük kasabalar|Büyük şehirler|Eski fotoğraflara bakmak|Kutu açma videoları|Oyun yayınları|Kısa videolar|Podcast dinlemek|Spor karşılaşması izlemek|El yazısıyla not almak|Dijital not almak|Fotoğraf albümleri|Bitki yetiştirmek|Yağmurlu tatil|Telefonu sessize almak|Uzun bir günün ardından duş|Kışın dondurma yemek|Yazın sıcak çay içmek|Ananaslı pizza|Evde ekmek yapmak|Açık büfe|Gece atıştırmalığı|Kahvaltıda çorba|Piknikte kahvaltı|Uzun film maratonu|Korku filmi gecesi|Dizi finalini beklemek|Eski oyunları yeniden oynamak|Yeni oyun keşfetmek|Zor bulmaca çözmek|Takım oyunu|Tek kişilik oyun|Arkadaşlarla video sohbet|Masa oyununda rekabet|Yeni bir hobi denemek|Eski müzikleri dinlemek');
const rating=[...new Set([...ratingSubjects,...Object.values(tierGroups).flatMap(split),...majorityGroups.flatMap(x=>split(x[1]))])].map(item=>({q:item+' · 1–10 arasında puanla',opts:Array.from({length:10},(_,i)=>String(i+1))}));
const personalityRows=[
['Boş bir günün var. Ne yaparsın?','Yeni bir yere giderim','Evde dinlenirim','Arkadaşlarımla buluşurum','Haftamı planlarım'],
['Takım projesinde neyi üstlenirsin?','Yeni yöntemleri denerim','Sakin kalıp destek olurum','İletişimi yürütürüm','Görevleri düzenlerim'],
['Tatile giderken en çok neyi önemsersin?','Keşif','Dinlenmek','Birlikte eğlenmek','İyi hazırlanmak'],
['Bir sorun çıkınca ilk tepkin ne?','Farklı çözüm denerim','Düşünüp sakinleşirim','Birine danışırım','Adım adım plan yaparım'],
['Yeni bir hobi seçsen?','Doğa sporu','Kitap okuma','Dans grubu','Maket yapma'],
['Bir arkadaşın spontane gezi önerdi.','Hemen çıkarım','Biraz dinlenmeyi tercih ederim','Herkesi çağırırım','Önce rotayı incelerim'],
['Bir oyunda nasıl rol alırsın?','Riskli hamleleri denerim','Savunmayı üstlenirim','Takımı motive ederim','Stratejiyi kurarım'],
['Bir kafede en çok ne hoşuna gider?','Yeni tatlar','Sessiz ortam','Sohbet','Düzenli servis'],
['Bir etkinlik organize edeceksin.','Sürpriz fikir bulurum','Sade bir ortam seçerim','Davetlileri bir araya getiririm','Saatleri ve işleri ayarlarım'],
['Yeni bir şehre vardın.','Rastgele sokakları keşfederim','Sessiz bir yerde otururum','İnsanlarla tanışırım','Harita ve program çıkarırım'],
['Bir kitap seçeceksin.','Macera','Huzurlu bir hikâye','Arkadaşlık hikâyesi','Bilgi ve yöntem kitabı'],
['Bir arkadaşın moralini kaybetmiş.','Birlikte farklı bir etkinlik denerim','Sakince dinlerim','Sohbet edip güldürürüm','Çözüm seçenekleri çıkarırım'],
['Bir yarışma seçsen?','Macera parkuru','Dikkat bulmacası','Takım yarışması','Strateji yarışması'],
['Yeni bir telefon aldın.','Yeni özellikleri kurcalarım','Temel ayarlarla kullanırım','Arkadaşlarımla paylaşırım','Dosyaları düzenlerim'],
['Bir filmi nasıl seçersin?','Hiç bilmediğim bir tür','Bildiğim rahat bir film','Arkadaşların tercihi','İncelemeleri okuyarak'],
['Pikniğe giderken rolün ne olur?','Yeni yer keşfederim','Dinlenme köşesini bulurum','Herkesi eğlendiririm','Malzeme listesini yaparım'],
['Bir hafta sonu yağmur yağdı.','Yeni bir kapalı etkinlik ararım','Evde huzurla kalırım','Arkadaşlarla buluşurum','Ev işlerini tamamlarım'],
['Öğrenirken en çok ne işe yarar?','Deneme yapmak','Sessizce çalışmak','Birlikte tartışmak','Not ve program hazırlamak'],
['Bir ödül kazansan hangisini seçersin?','Macera gezisi','Dinlenme tatili','Arkadaşlarla etkinlik','Yeni öğrenme araçları'],
['Yeni bir oyuna başlıyorsun.','Kuralları keşfederim','Yavaş yavaş öğrenirim','Arkadaşla oynarım','Rehberi incelerim'],
['Bir mutfak atölyesinde?','Tarife farklı tat eklerim','Sade tarifi uygularım','Grupça yemek yaparım','Malzemeleri ölçerim'],
['Bir doğum gününde ne yaparsın?','Sürpriz etkinlik öneririm','Sakin kutlamayı severim','Herkesle sohbet ederim','Hazırlıkları planlarım'],
['Bir gün internetsiz kalınca?','Dışarıda yeni yer ararım','Dinlenirim','Bir arkadaşımı ziyaret ederim','Yapılacak işleri bitiririm'],
['Bir yürüyüşte yol ayrımı var.','Yeni rotayı denerim','Rahat olanı seçerim','Gruba sorarım','Haritadan kontrol ederim'],
['Bir masa oyunu alacaksın.','Alışılmadık bir oyun','Sakin bir bulmaca','Kalabalık parti oyunu','Derin strateji oyunu'],
['Bir müzik aleti seçsen?','Yeni sesleri keşfetmeye uygun','Sakin melodiler çalabileceğim','Grupla çalabileceğim','Düzenli çalışabileceğim'],
['Bir şey satın almadan önce?','Yeni seçenekleri denerim','Alıştığım ürüne bakarım','Arkadaş tavsiyesi alırım','Özellikleri karşılaştırırım'],
['Bir evcil hayvanla ilgilenirken?','Yeni oyunlar öğretirim','Yanında huzurla otururum','Birlikte vakit geçiririm','Bakım rutinini hazırlarım'],
['Bir hedef belirlediğinde?','Hemen denemeye başlarım','Kendi hızımda giderim','Birlikte çalışacak kişi bulurum','Takvim oluştururum'],
['Bir grup fotoğrafında?','Farklı poz öneririm','Doğal kalırım','Herkesi toplarım','Kadrajı ayarlarım'],
['Bir yolculuğun en güzel kısmı?','Beklenmedik keşif','Rahat manzara','Yol arkadaşları','Sorunsuz rota'],
['Bir evi dekore etsen?','Farklı renkler','Sade mobilyalar','Misafir alanı','İşlevsel düzen']
];
const personality=personalityRows.map(([q,...opts])=>({q,opts}));
const foodGroups={
'Türk mutfağı':'🍢 İskender|🥙 Döner|🥟 Mantı|🍕 Lahmacun|🫓 Pide|🥘 Menemen|🍲 Kuru fasulye|🥣 Mercimek çorbası|🍆 Karnıyarık|🥗 Kısır|🥔 Kumpir|🥩 Köfte|🥙 Tantuni|🥟 Su böreği|🥗 Çiğ köfte|🥣 Yayla çorbası',
'Dünya mutfakları':'🍕 Pizza|🍔 Hamburger|🌮 Taco|🍣 Sushi|🍜 Ramen|🥙 Falafel|🍛 Köri|🥘 Paella|🍝 Lazanya|🥟 Gyoza|🥖 Baget sandviç|🥗 Sezar salata|🧆 Humus|🍜 Pad Thai|🫔 Burrito|🥞 Krep',
'Tatlılar':'🍮 Sütlaç|🍯 Baklava|🍨 Dondurma|🧇 Waffle|🍰 Cheesecake|🍫 Brownie|🍩 Donut|🍮 Kazandibi|🥧 Elmalı turta|🍰 Tiramisu|🍯 Künefe|🍫 Profiterol|🍪 Kurabiye|🍮 Panna cotta|🍰 Revani|🍨 Sorbe',
'Kahvaltı':'🥚 Yumurta|🧀 Peynir|🫒 Zeytin|🍅 Domates|🥯 Simit|🥐 Kruvasan|🥞 Pancake|🍯 Bal|🍓 Reçel|🍳 Omlet|🥪 Tost|🧈 Tereyağı|🍞 Ekmek|🥣 Yulaf|🥛 Yoğurt|🍇 Meyve'
};
const food=Object.entries(foodGroups).flatMap(([category,items])=>split(items).map(item=>({category,item})));
const vote=split('Kim ıssız adada en iyi hayatta kalır?|Kim en komik hikâyeyi anlatır?|Kim en iyi takım lideri olur?|Kim bir bulmacayı en hızlı çözer?|Kim uzaya gitmeye ilk gönüllü olur?|Kim en iyi sürpriz partiyi düzenler?|Kim bir yarışma programını kazanır?|Kim bir gün ünlü bir oyuncu olur?|Kim kaybolduğunda en iyi yolu bulur?|Kim bir zombi filminde sona kadar kalır?|Kim en iyi şef olur?|Kim en iyi dedektif olur?|Kim arkadaş grubunun tatilini planlar?|Kim en iyi şarkıyı seçer?|Kim en uzun süre telefonsuz kalır?|Kim yeni bir şehirde hemen arkadaş edinir?|Kim bir kahve dükkânı açar?|Kim en güzel fotoğrafı çeker?|Kim bir filmde başrol olur?|Kim bir oyunun gizli bölümünü bulur?|Kim bir masa oyununun kurallarını en hızlı öğrenir?|Kim en iyi kamp kurar?|Kim en yaratıcı hediyeyi seçer?|Kim en iyi film önerisini yapar?|Kim en hızlı valiz hazırlar?|Kim karaoke gecesinde sahneye çıkar?|Kim bir kitap yazar?|Kim kendi oyununu geliştirir?|Kim grubun en iyi DJ’i olur?|Kim bir hazine avını kazanır?|Kim en ilginç müzeyi keşfeder?|Kim en iyi taklit yapar?|Kim kalabalıkta arkadaşlarını hemen bulur?|Kim en iyi piknik sepetini hazırlar?|Kim bir kediyle en hızlı dost olur?|Kim bir turnuvada takım kaptanı olur?|Kim bir bilgi yarışmasında jokerleri iyi kullanır?|Kim en güzel çizimi yapar?|Kim yeni bir dili en çabuk öğrenir?|Kim bir bulmacada en sabırlı olur?|Kim en iyi şifreyi çözer?|Kim arkadaşının doğum gününü hatırlar?|Kim en iyi seyahat rotasını hazırlar?|Kim en iyi kutlama konuşmasını yapar?|Kim yeni bir müzik aleti öğrenir?|Kim bir festivalde en çok etkinliğe katılır?|Kim en iyi takım ismini bulur?|Kim bir yarış arabası kullanmayı öğrenmek ister?|Kim en güzel kar topunu yapar?|Kim bir çadırı en hızlı kurar?|Kim en güzel manzarayı bulur?|Kim kendi podcastini başlatır?|Kim en iyi komedi filmi önerir?|Kim bir restoranda yeni lezzet dener?|Kim bir oyunda en yaratıcı çözümü bulur?|Kim bir satranç maçında sakin kalır?|Kim bir robot tasarlar?|Kim bir müzik yarışmasına katılır?|Kim bir hafta sonu için herkesi toplar?|Kim kayıp bir anahtarı bulur?|Kim bir fotoğraf yarışmasını kazanır?|Kim bir tiyatro oyununda rol alır?|Kim en güzel doğum günü pastasını yapar?|Kim bir bahçe kurar?|Kim bir spor takımını motive eder?|Kim bir kamp ateşinde hikâye anlatır?|Kim herkese uygun bir film seçer?|Kim yeni bir masa oyunu icat eder?|Kim en iyi yolculuk çalma listesini yapar?|Kim bir korku oyununda cesur davranır?|Kim en iyi internet memesini bulur?|Kim bir çizim yarışmasında dereceye girer?|Kim en iyi yol tarifini verir?|Kim tatilde en çok fotoğraf çeker?|Kim bir kitap kulübü kurar?|Kim en iyi sunumu yapar?|Kim en iyi takım stratejisini oluşturur?|Kim en güzel dondurma çeşidini keşfeder?|Kim bir hayvan barınağında gönüllü olur?|Kim bir yardım etkinliği organize eder?|Kim bir yarışmada en iyi taktik geliştirir?|Kim sabah yürüyüşüne herkesi ikna eder?|Kim bir bilim müzesinde saatler geçirir?|Kim en iyi sürpriz rotayı seçer?|Kim bir bilmecede ipuçlarını fark eder?|Kim yeni bir arkadaş grubuna en hızlı alışır?|Kim en iyi ev sineması gecesini hazırlar?|Kim bir hafta boyunca günlük tutar?|Kim müzik festivalini organize eder?|Kim bir sohbeti en ilginç hale getirir?|Kim bir kamp oyununu yönetir?|Kim sahilde en güzel kum kalesini yapar?|Kim bir kostüm yarışmasında ödül alır?|Kim bir takımın moralini yükseltir?|Kim en iyi komik video çeker?|Kim bir müzik aletini tamir etmeyi öğrenir?|Kim arkadaşlarını yeni bir hobiye teşvik eder?|Kim bir hazine haritasını en hızlı okur?|Kim bir gece gözleminde yıldızları tanır?|Kim bir oyun gecesini en iyi yönetir?').map(q=>({q}));
const banks={majority,either,rating,tier,personality,food,vote};
function deck(id,rounds,shuffle){let bank=banks[id];if(!bank)throw Error('Bilinmeyen sohbet oyunu');if(id==='food'){let categories=Object.keys(foodGroups),category=categories[0];category=shuffle(categories)[0];let chosen=shuffle(bank.filter(x=>x.category===category));return chosen.concat(shuffle(bank.filter(x=>x.category!==category))).slice(0,rounds+1)}
if(id==='majority'||id==='either'){// spread themes rather than drawing one context repeatedly
let buckets=[...new Set(bank.map(x=>x.q))].map(q=>shuffle(bank.filter(x=>x.q===q))),out=[];while(out.length<rounds&&buckets.some(b=>b.length)){for(const bucket of shuffle(buckets)){if(bucket.length&&out.length<rounds)out.push(bucket.pop())}}return out}
return shuffle(bank).slice(0,rounds)}
function distribution(opts,entries){let counts=Object.fromEntries(opts.map(o=>[o,0]));for(let [,v] of entries)if(Object.hasOwn(counts,v))counts[v]++;let total=entries.length,max=Math.max(0,...Object.values(counts)),winners=opts.filter(o=>counts[o]===max&&max>0);return {total,winner:total>=2&&winners.length===1?winners[0]:null,items:opts.map(value=>({value,count:counts[value],percent:total?Math.round(100*counts[value]/total):0}))}}
module.exports={banks,deck,distribution};
