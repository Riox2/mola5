'use strict';
const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const rooms=new Map(),uid=()=>crypto.randomBytes(16).toString('hex'),now=()=>Date.now(),pick=a=>a[crypto.randomInt(a.length)],shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a},clean=(v,n=160)=>String(v??'').trim().slice(0,n),norm=v=>clean(v,2000).toLocaleLowerCase('tr').replace(/[.,!?]/g,'').replace(/\s+/g,' '),dict=()=>Object.create(null);
const words=['elma','orman','bulut','deniz','merdiven','pencere','kedi','güneş','kalem','uçak','çanta','saat','balon','köprü','robot','karpuz','telefon','bisiklet','kitap','kahve','ayna','yıldız','gemi','şemsiye','dondurma','tavşan','anahtar','çilek','fener','tren'];
const pairs=[['Çay','Kahve'],['Deniz','Dağ'],['Kedi','Köpek'],['Sabah','Gece'],['Film','Dizi'],['Tatlı','Tuzlu'],['Yaz','Kış'],['Şehir','Köy']];
const questions=['Bir süper gücün olsa ne olurdu?','En garip yeteneğin ne?','Issız adaya ne götürürdün?','Çocukken ne olmak isterdin?','En sevdiğin tatil anısı?'];
const quiz=[['Türkiye’nin başkenti?','Ankara','İstanbul','İzmir','Bursa'],['8 × 7?','56','54','48','64'],['En büyük gezegen?','Jüpiter','Mars','Venüs','Dünya'],['144 / 12?','12','10','14','16'],['Kırmızı ve mavi karışınca?','Mor','Yeşil','Turuncu','Sarı'],['9 + 16?','25','24','26','27'],['Bir haftada kaç gün var?','7','5','6','8']];
const emoji=[['🦁👑','Aslan Kral'],['🧊👸','Karlar Ülkesi'],['🕷️👨','Örümcek Adam'],['🐟🔍','Kayıp Balık Nemo'],['🚢🧊','Titanik'],['🐢🥷','Ninja Kaplumbağalar'],['🧙⚡','Harry Potter']];
const facts=[['Ahtapotların kalp sayısı ___ .','3'],['En büyük okyanus ___ .','Pasifik'],['Bir düzinede ___ adet vardır.','12'],['Kelebekler tat almak için ___ kullanabilir.','ayaklarını'],['Satürn en çok ___ ile tanınır.','halkaları']];
const symbols=['🍎','🚀','🐱','🎈','🌙','⚡','🌻','🍕','🎲','🐙','⭐','🎸','🦋','🚲','🍉','🍄','🐼','🧩','🎯','🔑','🍋','🏆','🦊','🐬'];
const games={majority:['Kalabalık','🧠','Tahmin','Çoğunluğun seçimini yakala.',2],either:['İki Yol','↔️','Muhabbet','Tercihlerini arkadaşlarınla karşılaştır.',2],rating:['Puan Masası','⭐','Muhabbet','Konulara gizlice 1–10 puan ver.',2],tier:['Sıralama','🏅','Muhabbet','Yiyecekleri S–D arasında değerlendir.',2],personality:['Karakter Testi','🎭','Muhabbet','Cevaplarına göre eğlencelik karakterin.',2],food:['Lezzet Masası','🍽️','Muhabbet','Yiyecek tercihlerini keşfet.',2],vote:['Kim Olurdu?','👥','Muhabbet','En uygun arkadaşını gizlice seç.',3],author:['Kimin Cevabı?','✍️','Tahmin','Anonim cevabın sahibini bul.',3],lie:['Üç Hikâye','🤥','Blöf','İki gerçek, bir uydurma.',3],bluff:['Sahte Bilgi','🃏','Blöf','İnandırıcı yanlış cevaplar yaz.',3],clue:['Tek Sözcük','💡','Kelime','Aynı ipuçları silinir.',3],scale:['Tam İsabet','🎚️','Tahmin','İpucuyla gizli hedefe yaklaş.',3],spy:['Gizli Mekân','🕵️','Blöf','Mekânı bilmeyen kişiyi yakala.',3],impostor:['Gizli Sözcük','🎭','Blöf','Kelimeyi bilmeyen kişiyi bul.',3],timing:['Kronometre','⏱️','Refleks','Hedef saniyeye en yakın dur.',2],collision:['Çakışma','⚡','Refleks','Aynı anda basma, geç kalma.',3],fill:['Taşırma','💧','Refleks','Basılı tut, taşırmadan doldur.',2],emoji:['Emoji Şifresi','🧩','Kelime','Emoji dizisinden filmi bul.',2],anagram:['Harf Karmaşası','🔤','Kelime','Karışık harfleri düzelt.',2],quiz:['Bilgi Kapışması','🧠','Refleks','Doğru yanıtı hızlı ver.',2],tug:['Takım Yarışı','🪢','Takım','İki takım, hızlı sorular.',2],match:['Eşleşme','🔎','Refleks','İki kartın ortak sembolünü seç.',2],number:['Sayı Radarı','🔢','Refleks','Karışık tahtadaki sayıyı bul.',2],previous:['Bir Önceki','⏮️','Kelime','Bir önceki soruyu yanıtla.',2],category:['Harf Maratonu','📝','Kelime','Aynı harfle beş kategori doldur.',2],typing:['Sub5 Yarışı','⌨️','Refleks','Türkçe metni hızlı ve doğru yaz.',2],draw:['Çiz ve Bul','🎨','Kelime','Çiz, arkadaşların tahmin etsin.',3],taboo:['Söylemeden Anlat','🚫','Kelime','Yasak kelimeler kullanmadan anlat.',3],water:['Su Arenası','💦','Refleks','Gizlice konum ve yön seç.',2],geo:['Şehir Pusulası','🧭','Tahmin','Şehri koordinat ızgarasında bul.',2]};

const moreGames={
wordbattle:['Word Battle','⚔️','Kelime','1v1 İngilizce kelime zinciri · 3 can · 15 saniye',2],
psych:['Psikiyatrist','🛋️','Çıkarım','Gizli cevap kuralını sorularla çöz.',3],
cards:['Tek Kart','🃏','Kart','Renk veya sayı eşleştirerek elini bitir.',2],
mafia:['Vampir Köylü','🧛','Gizli rol','Gece gizli hamle, gündüz tartışma ve oylama.',5],
district:['Mahalle Hesabı','☕','Kart','Gizli taraflarla itibar mücadelesi.',4],
oracle:['Hayal Kartları','🌙','Blöf','Sembollü kartlara ipucu ver, anlatıcının kartını bul.',3],
agents:['Kod Adı','🕶️','Takım','İpucuyla takımının kelimelerini aç.',4],
telephone:['Kırık Telefon','📞','Çizim','Cümleyi çiz, çizimi tahmin et, zinciri aç.',3],
alien:['Aramızda Biri Var','👽','Çizim','Farklı kelime alan oyuncuyu çizimlerden bul.',4],
estimate:['Kıl Payı','📏','Tahmin','Sayısal cevaba en yakın tahmini yap, ardından oy ver.',2],
order:['Sırala','🔢','Bilgi','Beş öğeyi doğru sıraya diz.',2],
eye:['Göz Kararı','👁️','Algı','Görseldeki noktaları ve oranları tahmin et.',2],
horse:['Dörtnala','🐎','Yarış','Bilgi sorularıyla atını ilerlet.',2],
bomb:['Kelime Bombası','💣','Kelime','Verilen heceyi içeren kelimeyi zamanında yaz.',2],
reverse:['Ters Kayıt','🎙️','Ses','Kısa bir kaydı tersten dinle ve ifadeyi bul.',3],
music:['Hızlı Melodi','🎵','Ses','Hızlandırılmış klasik melodiyi tanı.',2]
};
Object.assign(games,moreGames);
const extraIds=new Set(Object.keys(moreGames));
const rules={
wordbattle:'Tam 2 oyuncu, kişi başı 3 can. Başlangıçta rastgele harf verilir. 15 saniyede o harfle başlayan İngilizce tek kelime yaz ve Enter ile gönder. Rakibin süresi 15 saniye olarak yeniden başlar; yeni kelime önceki kelimenin son harfiyle başlamalıdır. Sözlükte olmayan, Türkçe karakterli, birden fazla kelimeden oluşan, yanlış harfle başlayan veya daha önce kullanılan girişler reddedilir; süre akmaya devam eder. Süre dolarsa bir can kaybedersin, yeni harf verilir ve sıra rakibe geçer. Canı sıfırlanan kaybeder.',
majority:'Her tur iki seçenekten birini gizlice işaretle. En çok seçilen şıkkı seçenler 3 puan kazanır. Turlar sonunda en yüksek skor kazanır.',
either:'İki tercih arasından birini seç. Cevaplar tur sonunda açılır ve çoğunluk puanlanır. Arkadaşlarınla ortak zevklerini keşfet.',
rating:'Gösterilen konuya 1–10 arası puan ver. Diğerlerinin puanını görmeden seçimini gönder. Tur sonunda ortalama puan gösterilir; bu mod puansız bir sohbet oyunudur.',
tier:'Gösterilen yiyeceği S (en iyi) ile D (en düşük) arasında değerlendir. Çoğunlukla aynı sırayı seçenler puan alır.',
personality:'Her soruda kendine en yakın seçeneği seç. Tur sonunda cevaplar birikir ve finalde eğlencelik kişilik tipin çıkar; psikolojik değerlendirme değildir.',
food:'Yiyecek sorularına gizli cevap ver. Cevaplar açılınca ortak seçimler çoğunluk puanıyla değerlendirilir.',
vote:'Soruda tarif edilen kişiye en uygun arkadaşını seç. Oylar gizli verilir, sonuçta çoğunluğun seçimi puan getirir.',
author:'Herkes soruya bir cevap yazar. Seçilen oyuncunun cevabı anonim açılır. Herkes sahibini tahmin eder; doğru cevap 3 puan. Cevabın sahibi kendi cevabından puan alamaz.',
lie:'Sırası gelen oyuncu iki gerçek ve bir uydurma yazar. Üç ifadesi karışık gösterilir. Yalanı bilen 3 puan, anlatıcı kandırdığı kişilerden bonus alır.',
bluff:'Eksik bilgiye inandırıcı yanlış cevap yaz. Gerçek ve uydurmalar karışır. Doğruyu bulmak 3, yalanına gelen her oy 1 puan.',
clue:'Bir oyuncu tahminci olur. Diğerleri gizli kelimeye tek sözcüklük ipucu yazar; tekrar edenler silinir. Tahminci kalan ipuçlarıyla kelimeyi bulur.',
scale:'Anlatıcı 0–100 arasındaki gizli hedefi görür, ipucu verir. Diğerleri sürgüyü ayarlar. Her 10 birim hata puanı azaltır.',
spy:'Herkes gizli mekânı görür, bir kişi görmez. İpucu yaz, sonra şüphelendiğin oyuncuya oy ver. Gizli oyuncu yakalanmamaya çalışır.',
impostor:'Bir oyuncu kelimeyi bilmez. Herkes kısa ipucu yazar ve ardından gizli oyuncuya oy verir. Oylar sonunda kimlik ortaya çıkar.',
timing:'Hazırlık bittiğinde BAŞLA işaretini gör. O andan itibaren hiçbir sayaç gösterilmez. İçinden sayıp hedef saniyede DUR düğmesine bas. Süren ve hedefe uzaklığın yalnız sonuçta açılır. En yakın olan kazanır; eşit farklar eşit puan alır.',
collision:'Geri sayımdan sonra bir kez bas. 350 ms içinde çakışanlar ve son basan puan alamaz; diğerleri 3 puan kazanır.',
fill:'Düğmeyi hedef süre kadar basılı tut ve bırak. Süre sunucuda ölçülür, ekranda sayaç görünmez. Hedefi aşanlar puan alamaz; taşırmadan en yakın kalan öne çıkar.',
emoji:'Emoji dizisinin anlattığı film veya ifadeyi yaz. Doğru cevaplar geliş sırasına göre 5, 4, 3, 2, 1 puan alır.',
anagram:'Karıştırılan harflerden doğru Türkçe kelimeyi oluştur. Doğru cevabı daha erken gönderen daha çok puan alır.',
quiz:'Dört seçenek arasından doğruyu işaretle. İlk doğru cevaba 5, sonraki doğru cevaplara azalan puan verilir.',
tug:'Oyuncular iki takıma ayrılır. Her tur bilgi sorusuna cevap ver; doğru cevap puanı takım toplamına eklenir. Finalde yüksek toplam kazanır.',
match:'İki sembol kartında tek ortak emoji vardır. Ortak emojiyi seç; hızlı ve doğru olan daha fazla puan alır.',
number:'Hedef sayıyı karışık sayı tahtasında bul ve tıkla. Doğru seçim hız sırasıyla puanlanır.',
previous:'Ekrandaki yeni soruya değil bir önceki soruya cevap ver. İlk turda önceki soru ipucu olarak gösterilir.',
category:'Belirlenen harfle isim, şehir, hayvan, bitki ve eşya yaz. Aynı cevaplar daha az puan getirir. Baş harf kontrolü otomatik, sözlük doğrulaması yoktur.',
typing:'Herkes aynı 25 kelimeyi görür. Metni sırayla yaz ve süre dolmadan gönder. Doğru konumdaki kelimeler ve tamamlama bonusu puan getirir.',
draw:'Sıradaki çizer gizli kelimeyi görür ve tuvale çizer. Diğerleri tahminlerini gönderir. Yanlış tahminden sonra tekrar deneyebilirsin. Doğru bilenler ve çizer puan kazanır.',
taboo:'Anlatıcı gizli kelimeyi ve yasak kelimeleri görür. Yasakları kullanmadan yazılı ipucu verir. Diğerleri tahmin eder; doğru cevaplar puan kazandırır.',
water:'5×5 alanda gizli konum ve dört yönden birini seç. Hamleler birlikte çözülür; su ilk hedefe çarpar. Her tur isabetler skorlanır.',
geo:'İstenen şehrin yerini enlem-boylam ızgarasında seç. Gerçek konuma en yakın tahmin daha çok puan alır.',
psych:'Bir oyuncu psikiyatrist olur. Diğerleri gizli kural seçeneklerinden birini seçer. Psikiyatrist sohbetten veya sesli görüşmeden sorular sorar, diğerleri kurala uygun cevap verir. Tahmin gönderilince masa doğru/yanlış oyu verir; doğruysa 5, değilse cevaplayanlar 2 puan alır. Rol sırayla değişir.',
cards:'Herkese 5 gizli kart dağıtılır. Sıranda ortadaki kartla aynı renk veya sayıyı taşıyan kartı at; yoksa kart çek. İlk eli boşalan 8 puan kazanır. Süre dolarsa en az kartı kalan öne çıkar. Bu sürüm sayı kartlarıyla oynanır.',
mafia:'Köylüler, vampirler ve doktor gizli rol alır. Gece vampirler hedef, doktor koruma seçer. Gündüz kalanlar şüpheliye oy verir. Vampirler yok olursa köy, sayıları köylülere yetişirse vampirler kazanır.',
district:'Lider açık, müttefik ve rakip roller gizlidir. Sıranda birine baskı yap, itibarını onar veya savunma hazırla. İtibarı biten elenir. Lider tarafı rakipleri, rakip taraf lideri elerse kazanır. Kart eylemleri basitleştirilmiştir.',
oracle:'Anlatıcı gizli sembol kartını seçer ve çağrışım ipucu yazar. Diğerleri kendi sembollerinden tuzak seçer. Karışık kartlar açılır; anlatıcının kartını bul. Herkes veya hiç kimse bilirse anlatıcı puan alamaz.',
agents:'İki takım, 25 kelime. Takım kaptanı renkleri görür, tek kelimelik ipucu verir. Takım arkadaşı bir kart seçer. Kendi kartını açarsa puan alır, tuzağı açarsa rakip kazanır. Takımlar sırayla oynar.',
telephone:'Herkes kısa bir cümle yazar. Bir sonraki oyuncu o cümleyi çizer; sonraki kişi çizimi yorumlar. Finalde cümle, çizim ve yorum birlikte gösterilir. Puan yerine eğlence odaklıdır.',
alien:'Herkese gizli çizim konusu verilir; bir kişiye benzer ama farklı kelime gelir. Herkes kendi çizimini yollar. Çizimler açıldığında şüpheliyi seç. Uzaylı yakalanmazsa bonus alır.',
estimate:'Sayısal soruya tahmin yaz. Tüm tahminler açılınca en yakın olduğunu düşündüğün cevaba oy ver. Gerçeğe en yakın tahmin 3, ona verilen oy 2 puan kazandırır.',
order:'Beş öğeyi verilen ölçüte göre en küçükten büyüğe sırala. Her öğeyi yalnız bir kez seç. Doğru yerdeki her öğe 1, kusursuz sıra ayrıca 3 puan.',
eye:'Noktalar yalnız 3,5 saniye görünür. Kaybolduğunda kaç nokta gördüğünü tahmin et. Hedef gizlidir; en yakın tahminler hız sırasıyla değil hata miktarına göre puanlanır.',
horse:'Her tur dört seçenekli bir bilgi sorusunu cevapla. Doğru cevap atını ilerletir; hızlı doğru cevap daha fazla adım getirir. En ilerideki at finalde kazanır.',
bomb:'Sırayla verilen heceyi içeren kullanılmamış bir kelime yaz. Süre 12 saniye; geçerli kelime 2 puan. Kullanılmış veya heceyi içermeyen kelime kabul edilmez. Sözlük kontrolü bu sürümde yoktur.',
reverse:'Sıradaki anlatıcı gizli kısa ifadeyi mikrofonla kaydeder. Diğer oyuncular ters çevrilmiş kaydı dinler ve doğru ifadeyi tahmin eder. Doğru tahminler hız sırasına göre puan kazanır. Mikrofon izni anlatıcı için gereklidir; kayıt yalnızca oda içinde geçici olarak tutulur.',
music:'Kamu malı klasik ve geleneksel melodiler sentetik sesle hızlandırılarak çalınır. Önce hızlı, sonra yavaş dinle ve dört seçenekten doğru melodiyi seç. Hızlı doğru cevap daha çok puan getirir. Ticari şarkı kayıtları kullanılmaz.'
};
const maxBy={wordbattle:2,mafia:16,district:7,oracle:8,cards:10,spy:8,water:10,category:10,author:10,bluff:10,number:8};
const alias={majority:'Sürü',either:'Bu mu O mu?',rating:'Kaç Puan?',tier:'Raf',personality:'Kişilik Testi',food:'Sofra',vote:'Kim Daha?',author:'Kim Dedi?',lie:'Bir Yalan',bluff:'Palavra',clue:'Tek İpucu',scale:'Ayar',spy:'Köstebek',impostor:'Sahtekâr',timing:'Dakik',collision:'Bir İki',fill:'Musluk',emoji:'Emojice',anagram:'Doğrusu Neydi',tug:'Halat Çekme',match:'Ortak Emoji',number:'Sayı Avcısı',previous:'Rötar',category:'İsim Şehir',typing:'Gazla',draw:'Çiz Bul',taboo:'Yasak Kelime',water:'Su Savaşı',geo:'Nerede?',district:'Racon türü',oracle:'Telve türü'};
const catalog=Object.entries(games).map(([id,[name,icon,cat,desc,min]])=>({id,name,icon,cat,desc,min,max:maxBy[id]||12,how:rules[id],alias:alias[id]||'',extra:extraIds.has(id)}));
const battleDictionary=new Set(require('an-array-of-english-words').filter(w=>/^[a-z]+$/.test(w)&& (w.length>1||w==='a'||w==='i')));
if(battleDictionary.size<100000)throw Error('Word Battle English dictionary is incomplete');
const battleLetters='abcdefghijklmnoprstuvw';
function battleNewLetter(previous){return pick([...battleLetters].filter(c=>c!==previous))}
function battleStart(r){let s=r.s;s.turn=crypto.randomInt(2);s.lives=Object.fromEntries(s.ids.map(id=>[id,3]));s.used=[];s.battleLog=[];s.letter=battleNewLetter('');s.lastWord='';s.move=1;s.winner=null;s.q='İngilizce kelime zinciri';r.rounds=1;phase(r,'x-wordbattle',15)}
function battleAdvance(r,word){let s=r.s,id=s.ids[s.turn];if(word){s.used.push(word);s.lastWord=word;s.letter=word.slice(-1);s.battleLog.push({id,word,kind:'word'});}else{s.lives[id]--;s.battleLog.push({id,kind:'timeout'});if(s.lives[id]===0){let winner=s.ids[1-s.turn];s.winner=winner;let rows=[];for(let pid of s.ids)xAdd(r,rows,pid,pid===winner?'Kazandı':'Canları bitti',pid===winner?1:0);xResult(r,rows,name(r,winner)+' Word Battle maçını kazandı!');r.phase='finished';return;}s.letter=battleNewLetter(s.letter);s.lastWord='';}s.turn=1-s.turn;s.move++;phase(r,'x-wordbattle',15)}
function battleSubmit(r,p,value){let s=r.s;if(r.phase!=='x-wordbattle'||p.id!==s.ids[s.turn]||now()>=r.deadline)throw Error('Sıran değil veya süre doldu.');if(typeof value!=='string'||value.length>100)throw Error('Tek bir İngilizce kelime yaz.');let w=value.trim().toLowerCase();if(!/^[a-z]+$/.test(w))throw Error('Tek bir İngilizce kelime yaz; boşluk, sayı ve özel karakter kullanma.');if(w[0]!==s.letter)throw Error('Kelime '+s.letter.toUpperCase()+' ile başlamalı.');if(!battleDictionary.has(w))throw Error('Bu kelime İngilizce sözlükte bulunamadı.');if(s.used.includes(w))throw Error('Bu kelime daha önce kullanıldı.');battleAdvance(r,w)}
const secretRules=['Cevabın son kelimesi bir renk olsun.','Herkes kendisinden sonraki oyuncuymuş gibi cevap versin.','Her cevaba bir hayvan adı ekle.','Evet/hayır sorularında tersini söyle.','Her cevaba bir sayı ekle.','Her cevap bir soru şeklinde olsun.','Her cevaba bir yiyecek ekle.','Her cevaba Ben diye başla.'];
const numeric=[['Bir saatte kaç saniye var?',3600],['Dünya çevresi yaklaşık kaç km?',40075],['Bir haftada kaç dakika var?',10080],['Everest yaklaşık kaç metre?',8849],['Bir yılda normalde kaç saat var?',8760],['Türkiye kaç ile ayrılır?',81]];
const ordering=[['Küçükten büyüğe (km)',[['Ay-Dünya',384400],['Bursa-İstanbul yaklaşık',150],['Dünya çapı',12742],['Maraton',42],['Ekvator',40075]]],['Eskiden yeniye', [['Cumhuriyet ilanı',1923],['Ay yürüyüşü',1969],['İstanbul fethi',1453],['İlk modern olimpiyat',1896],['Berlin Duvarı yıkılışı',1989]]],['Küçükten büyüğe',[['Bir düzine',12],['Bir saat dakika',60],['Bir gün saat',24],['Bir hafta gün',7],['Bir yıl gün',365]]]];
const symbols2=['🌌','🦋','🌊','🕰️','🔥','🪐','🌳','🗝️','🐉','🪞','🎈','🏰','🌙','🛶','🧭','🦉','🧊','🎭','🍄','🌻','🛸','🧸','🪁','🏔️','🪶','🧩','🐋','🕯️','🌈','🎻'];
const cardColors=['🔴','🟡','🟢','🔵'];
const melodyBank=[
 ['Neşeye Övgü',[64,64,65,67,67,65,64,62,60,60,62,64,64,62,62]],
 ['Parla Küçük Yıldız',[60,60,67,67,69,69,67,65,65,64,64,62,62,60]],
 ['Frère Jacques',[60,62,64,60,60,62,64,60,64,65,67,64,65,67]],
 ['Jingle Bells',[64,64,64,64,64,64,64,67,60,62,64]],
 ['Für Elise',[76,75,76,75,76,71,74,72,69,60,64,69]],
 ['Old MacDonald',[67,67,67,62,64,64,62,71,71,69,69,67]]
];
function extraStart(r){let s=r.s,g=r.game,ids=r.players.map(p=>p.id);s.ids=ids;
 switch(g){
 case 'wordbattle':battleStart(r);break;
 case 'reverse':s.secret=pick(['Kırmızı elma','Sarı balon','Güzel hava','Beyaz kedi','Yeşil çanta','Hızlı tren','Soğuk su','Küçük kuş']);s.q='Gizli ifadeyi mikrofona oku.';phase(r,'x-record',60);break;
 case 'music':{let a=at(melodyBank,r.round);s.secret=a[0];s.melody=a[1];s.opts=shuffle([a[0],...shuffle(melodyBank.filter(x=>x!==a)).slice(0,3).map(x=>x[0])]);s.q='Hangi melodi?';phase(r,'x-choice',40);break;}
 case 'psych':s.rules=shuffle(secretRules).slice(0,3);s.q='Psikiyatrist dışındaki oyuncular gizli kuralı seçsin.';phase(r,'x-rule',35);break;
 case 'estimate':[s.q,s.secret]=at(numeric,r.round);phase(r,'x-num',40);break;
 case 'order':{let[q,a]=at(ordering,r.round);s.q=q;s.order=[...a].sort((a,b)=>a[1]-b[1]);s.opts=shuffle(a.map(x=>x[0]));phase(r,'x-order',60);break;}
 case 'eye':s.secret=crypto.randomInt(12,43);s.dots=Array.from({length:s.secret},()=>[crypto.randomInt(3,97),crypto.randomInt(4,96)]);s.q='Noktaları 3,5 saniye incele, sonra sayısını tahmin et.';phase(r,'x-num',25);break;
 case 'horse':{let[q,a,...b]=at(quiz,r.round);s.q=q;s.secret=a;s.opts=shuffle([a,...b]);phase(r,'x-choice',25);break;}
 case 'bomb':s.turn=0;s.used=[];s.syllable=pick(['ar','an','el','ma','ka','su','ba','de','at','in']);s.q='Heceyi içeren kelimeyi yaz: '+s.syllable;phase(r,'x-bomb',12);break;
 case 'oracle':{let deck=shuffle(symbols2);s.hands=Object.fromEntries(ids.map((id,i)=>[id,deck.slice(i*3,i*3+3)]));}s.q='Anlatıcı bir kart seçip ipucu yazsın.';phase(r,'x-oracle-clue',60);break;
 case 'telephone':s.q='Bir cümle yaz. Sonraki oyuncu onu çizecek.';phase(r,'x-text',45);break;
 case 'alien':s.hidden=pick(ids);s.secret=pick([['kedi','kaplan'],['araba','otobüs'],['elma','armut'],['güneş','ay'],['ev','kule'],['balık','köpekbalığı']]);s.q='Gizli konunu çiz. Harf yazma!';phase(r,'x-alien-draw',65);break;
 case 'cards':s.turn=0;s.hands=Object.fromEntries(ids.map(id=>[id,Array.from({length:5},newCard)]));s.top=newCard();s.q='Sıranda aynı renk veya sayıyı oyna.';phase(r,'x-card',25);break;
 case 'mafia':{let a=shuffle(ids);s.roles=dict();a.forEach((id,i)=>s.roles[id]=i<Math.max(1,Math.floor(ids.length/4))?'Vampir':i===Math.max(1,Math.floor(ids.length/4))?'Doktor':'Köylü');s.alive=ids.slice();s.cycle=1;s.q='Gece: vampirler hedef, doktor koruma seçer.';phase(r,'x-night',35);break;}
 case 'district':{let a=shuffle(ids);s.roles=dict();a.forEach((id,i)=>s.roles[id]=i===0?'Lider':i===1?'Müttefik':'Rakip');s.leader=a[0];s.hp=Object.fromEntries(ids.map(id=>[id,id===s.leader?4:3]));s.shield=dict();s.turn=ids.indexOf(s.leader);s.moves=0;s.q='Mahallede sıran geldiğinde hamle yap.';phase(r,'x-district',30);break;}
 case 'agents':s.board=shuffle(words).slice(0,25).map((w,i)=>({w,team:i===24?-2:i<8?0:i<16?1:-1,open:false}));s.board=shuffle(s.board);s.team=0;s.captains=[r.players.find(p=>p.team===0).id,r.players.find(p=>p.team===1).id];s.turns=0;s.q='Takım kaptanı bir kelimelik ipucu versin.';phase(r,'x-agent-clue',40);break;
 }}
function newCard(){return pick(cardColors)+String(crypto.randomInt(0,10))}
function extraEligible(r){let s=r.s,ids=s.ids||[],a=s.actor,f=r.phase;switch(f){
case'x-rule':case'x-judge':case'x-oracle-decoy':case'x-oracle-vote':return ids.filter(id=>id!==a);
case'x-psych-guess':case'x-oracle-clue':case'x-record':return[a];
case'x-record-guess':return ids.filter(id=>id!==a);
case'x-wordbattle':case'x-card':case'x-bomb':case'x-district':return [ids[s.turn]];
case'x-night':return s.alive.filter(id=>['Vampir','Doktor'].includes(s.roles[id]));
case'x-day':return s.alive;
case'x-agent-clue':return[s.captains[s.team]];
case'x-agent-pick':return r.players.filter(p=>p.team===s.team&&p.id!==s.captains[s.team]).map(p=>p.id);
default:return ids;
}}
function extraView(r,p,v){let s=r.s,f=r.phase,id=p.id,g=r.game;v.opts=[];v.extra=true;v.mode=f;v.turn=s.ids?.[s.turn];v.ruleOptions=f==='x-rule'&&id!==s.actor?s.rules:undefined;if(g==='psych'){if(['x-psych-guess','x-judge'].includes(f)&&id!==s.actor)v.secret=s.secret;if(f==='x-judge')v.guess=s.guess;v.actor=s.actor;}
if(g==='wordbattle'){v.lives=s.lives;v.letter=s.letter;v.lastWord=s.lastWord;v.move=s.move;v.battleLog=s.battleLog?.slice(-30)||[];v.wordCount=s.used?.length||0;v.winner=s.winner;v.dictionarySize=battleDictionary.size;}
if(g==='reverse'){if(f==='x-record'&&id===s.actor)v.secret=s.secret;if(f==='x-record-guess')v.audio=s.audio;}
if(g==='music'){v.melody=s.melody;v.opts=s.opts;}
if(g==='estimate'&&f==='x-num-vote')v.choices=s.guesses.map((x,i)=>({id:String(i),label:String(x[1])}));
if(g==='eye'&&f==='x-num'){v.dots=now()<r.started+3500?s.dots:[];v.lookUntil=r.started+3500;}
if(g==='order')v.opts=s.opts;
if(g==='horse')v.opts=s.opts;
if(g==='bomb'){v.secret=s.syllable;v.used=s.used;}
if(g==='oracle'){if(['x-oracle-clue','x-oracle-decoy'].includes(f))v.hand=s.hands[id];if(f==='x-oracle-decoy'||f==='x-oracle-vote')v.clues=[s.clue];if(f==='x-oracle-vote')v.choices=s.deck.map((x,i)=>({id:String(i),label:x.card,disabled:x.owner===id}));}
if(g==='telephone'){let prev=s.ids[(s.ids.indexOf(id)-1+s.ids.length)%s.ids.length];if(f==='x-phone-draw')v.secret=s.texts[prev]||'Bir manzara';if(f==='x-phone-guess')v.picture=s.drawings[prev]||[];if(f==='result'||f==='finished')v.albums=s.albums;}
if(g==='alien'){if(f==='x-alien-draw')v.secret=s.secret[id===s.hidden?1:0];if(f==='x-alien-vote'){v.pictures=s.drawings;v.opts=s.ids.filter(x=>x!==id);}}
if(g==='cards'){v.hand=s.hands[id];v.top=s.top;v.counts=Object.fromEntries(s.ids.map(x=>[x,s.hands[x].length]));}
if(g==='mafia'){v.secret=s.roles[id];v.opts=s.alive.filter(x=>f==='x-night'?(s.roles[id]!=='Vampir'||s.roles[x]!=='Vampir'):x!==id);v.alive=s.alive;if(s.roles[id]==='Vampir')v.allies=s.alive.filter(x=>s.roles[x]==='Vampir').map(x=>name(r,x));}
if(g==='district'){v.secret=s.roles[id];v.hp=s.hp;v.leader=s.leader;v.opts=s.ids.filter(x=>x!==id&&s.hp[x]>0);}
if(g==='agents'){v.team=s.team;v.captain=s.captains[s.team];v.clues=s.clue?[s.clue]:[];v.board=s.board.map((c,i)=>({i,w:c.w,open:c.open,team:c.open||s.captains.includes(id)?c.team:undefined}));}
return v}
function xResult(r,rows,note){r.s.result={rows,note};r.phase='result';r.deadline=0}
function xAdd(r,rows,id,value,points=0){let p=r.players.find(x=>x.id===id);if(!p)return;p.score+=points;rows.push({name:p.name,value:String(value),points})}
function xWin(r,winners,note){let rows=[];for(let id of r.s.ids)xAdd(r,rows,id,winners.includes(id)?'Kazandı':'Tur bitti',winners.includes(id)?8:0);xResult(r,rows,note)}
function xNext(r,phaseName,seconds,alive){let s=r.s;do{s.turn=(s.turn+1)%s.ids.length}while(alive&&!alive(s.ids[s.turn]));phase(r,phaseName,seconds)}
function xTop(entries,allowTie=false){let counts=dict();for(let[,v]of entries)counts[v]=(counts[v]||0)+1;let sorted=Object.keys(counts).sort((a,b)=>counts[b]-counts[a]);if(!allowTie&&sorted.length>1&&counts[sorted[0]]===counts[sorted[1]])return undefined;return sorted[0]}
function xDraw(v){if(!Array.isArray(v)||v.length>500||v.some(l=>!Array.isArray(l)||l.length!==4||!l.every(n=>Number.isFinite(n)&&n>=0&&n<=1)))throw Error('Çizim geçersiz.');return v}
function extraSubmit(r,p,v){let s=r.s,f=r.phase,id=p.id,g=r.game;if(g==='wordbattle')return battleSubmit(r,p,v);
if(!extraEligible(r).includes(id)||Object.hasOwn(r.answers,id)||now()>r.deadline)throw Error('Sıran değil veya süre doldu.');
switch(f){
case'x-record':if(typeof v!=='string'||v.length<1000||v.length>44000||v.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(v))throw Error('Kısa ses kaydı gerekli.');break;
case'x-rule':if(!s.rules.includes(v))throw Error('Kural seç.');break;
case'x-judge':if(!['yes','no'].includes(v))throw Error('Oy seç.');break;
case'x-num':if(g==='eye'&&now()<r.started+3500)throw Error('Görselin kaybolmasını bekle.');v=Number(v);if(!Number.isFinite(v)||Math.abs(v)>1e12)throw Error('Sayı yaz.');break;
case'x-num-vote':if(!s.guesses[Number(v)]||String(Number(v))!==v)throw Error('Tahmin seç.');break;
case'x-order':if(!Array.isArray(v)||v.length!==5||new Set(v).size!==5||v.some(x=>!s.opts.includes(x)))throw Error('Beş farklı öğeyi sırala.');break;
case'x-choice':if(!s.opts.includes(v))throw Error('Seçenek seç.');break;
case'x-oracle-clue':if(!v||!s.hands[id].includes(v.card)||!clean(v.clue))throw Error('Kart ve ipucu gerekli.');v={card:v.card,clue:clean(v.clue,100)};break;
case'x-oracle-decoy':if(!s.hands[id].includes(v))throw Error('Elindeki kartı seç.');break;
case'x-oracle-vote':if(!s.deck[Number(v)]||s.deck[Number(v)].owner===id)throw Error('Başkasının kartını seç.');break;
case'x-phone-draw':case'x-alien-draw':v=xDraw(v);break;
case'x-alien-vote':if(!s.ids.includes(v)||v===id)throw Error('Başkasına oy ver.');break;
case'x-card':if(v!=='draw'){let i=Number(v);if(!Number.isInteger(i)||!s.hands[id][i]||!(s.hands[id][i].slice(0,-1)===s.top.slice(0,-1)||s.hands[id][i].slice(-1)===s.top.slice(-1)))throw Error('Renk veya sayı eşleşmeli.');v=String(i)}break;
case'x-night':case'x-day':if(!s.alive.includes(v)||(f==='x-day'&&v===id)||(f==='x-night'&&s.roles[id]==='Vampir'&&s.roles[v]==='Vampir'))throw Error('Geçerli hedef seç.');break;
case'x-district':if(!v||!['hit','heal','shield'].includes(v.op)||v.op==='hit'&&(!s.ids.includes(v.target)||v.target===id||s.hp[v.target]<=0))throw Error('Hamle seç.');break;
case'x-agent-pick':v=Number(v);if(!Number.isInteger(v)||!s.board[v]||s.board[v].open)throw Error('Kapalı kart seç.');break;
case'x-bomb':v=norm(v);if(v.length<3||!/^[a-zçğıöşü]+$/i.test(v)||!v.includes(s.syllable)||s.used.includes(v))throw Error('Heceyi içeren yeni bir kelime yaz.');break;
default:v=clean(v,200);if(!v||f==='x-agent-clue'&&/\s/.test(v))throw Error('Cevabı yaz.');
}
r.answers[id]=v;if(f==='x-agent-pick'||extraEligible(r).every(x=>Object.hasOwn(r.answers,x)))extraTransition(r)
}
function extraTransition(r){let s=r.s,f=r.phase,g=r.game,e=Object.entries(r.answers),rows=[],ids=s.ids,a=s.actor;
switch(f){
case'x-wordbattle':battleAdvance(r,null);return;
case'x-record':if(!e.length){xResult(r,[],'Kayıt yapılmadı; tur geçildi.');return}s.audio=e[0][1];s.q='Ters kaydı dinle ve ifadeyi tahmin et.';phase(r,'x-record-guess',60);return;
case'x-record-guess':{let n=0;for(let[id,v]of e)xAdd(r,rows,id,v,norm(v)===norm(s.secret)?Math.max(1,5-n++):0);if(n)xAdd(r,rows,a,'Anlatıcı',n);delete s.audio;xResult(r,rows,'Gizli ifade: '+s.secret);return}
case'x-rule':s.secret=xTop(e)||pick(s.rules);s.q='Sorular sor, gizli kuralı tahmin et. Sohbeti kullanabilirsin.';phase(r,'x-psych-guess',120);return;
case'x-psych-guess':if(e.length){s.guess=e[0][1];s.q='Psikiyatrist kuralı buldu mu?';phase(r,'x-judge',30);return}for(let id of ids)xAdd(r,rows,id,'Süre doldu',id===a?0:2);xResult(r,rows,'Gizli kural: '+s.secret);return;
case'x-judge':{let yes=e.filter(x=>x[1]==='yes').length>e.length/2;for(let id of ids)xAdd(r,rows,id,id===a?(s.guess||'—'):'Kuralı korudu',id===a?(yes?5:0):yes?0:2);xResult(r,rows,'Gizli kural: '+s.secret);return}
case'x-num':if(g==='estimate'){s.guesses=e;s.q='Gerçeğe en yakın tahmine oy ver.';if(!e.length){xResult(r,[],'Tahmin yok.');return}phase(r,'x-num-vote',30);return}e.sort((a,b)=>Math.abs(a[1]-s.secret)-Math.abs(b[1]-s.secret)).forEach(([id,v])=>xAdd(r,rows,id,v,Math.max(1,5-e.findIndex(x=>Math.abs(x[1]-s.secret)===Math.abs(v-s.secret)))));xResult(r,rows,'Doğru sayı: '+s.secret);return;
case'x-num-vote':{let d=Math.min(...s.guesses.map(x=>Math.abs(x[1]-s.secret)));for(let [id,v] of s.guesses)xAdd(r,rows,id,v,Math.abs(v-s.secret)===d?3:0);for(let[id,v]of e)xAdd(r,rows,id,'Oy: '+s.guesses[Number(v)][1],Math.abs(s.guesses[Number(v)][1]-s.secret)===d?2:0);xResult(r,rows,'Gerçek: '+s.secret);return}
case'x-order':for(let[id,v]of e){let n=v.filter((x,i)=>x===s.order[i][0]).length;xAdd(r,rows,id,v.join(' → '),n+(n===5?3:0))}xResult(r,rows,s.order.map(x=>x.join(': ')).join(' · '));return;
case'x-choice':{let n=0;for(let[id,v]of e)xAdd(r,rows,id,v,v===s.secret?Math.max(1,5-n++):0);xResult(r,rows,'Doğru: '+s.secret);return}
case'x-bomb':{let id=ids[s.turn],v=r.answers[id];s.bombRows??=[];if(v)s.used.push(v);xAdd(r,s.bombRows,id,v||'Süre doldu',v?2:0);if(s.turn===ids.length-1){xResult(r,s.bombRows,'Kullanılan kelimeler: '+s.used.join(', '));return}s.turn++;s.syllable=pick(['ar','an','el','ma','ka','su','ba','de','at','in']);s.q='Heceyi içeren kelimeyi yaz: '+s.syllable;phase(r,'x-bomb',12);return}
case'x-oracle-clue':{let v=r.answers[a]||{card:s.hands[a][0],clue:'Gizem'};s.clue=v.clue;s.card=v.card;s.q='İpucuna uygun bir tuzak kartı seç.';phase(r,'x-oracle-decoy',40);return}
case'x-oracle-decoy':s.deck=shuffle([{owner:a,card:s.card},...ids.filter(x=>x!==a).map(id=>({owner:id,card:r.answers[id]||s.hands[id][0]}))]);s.q='Anlatıcının kartını bul.';phase(r,'x-oracle-vote',35);return;
case'x-oracle-vote':{let n=e.filter(x=>s.deck[Number(x[1])].owner===a).length,all=n===ids.length-1||n===0;xAdd(r,rows,a,'Anlatıcı',all?0:3);for(let id of ids.filter(x=>x!==a)){let v=r.answers[id];let bonus=e.filter(x=>s.deck[Number(x[1])].owner===id).length;xAdd(r,rows,id,v===undefined?'—':s.deck[Number(v)].card,(all?2:v!==undefined&&s.deck[Number(v)].owner===a?3:0)+bonus)}xResult(r,rows,'Anlatıcının kartı: '+s.card+' · '+s.clue);return}
case'x-text':s.texts=Object.fromEntries(e);s.q='Gelen cümleyi çiz.';phase(r,'x-phone-draw',65);return;
case'x-phone-draw':s.drawings=Object.fromEntries(e);s.q='Gelen çizimi bir cümleyle anlat.';phase(r,'x-phone-guess',45);return;
case'x-phone-guess':s.albums=ids.map((id,i)=>({text:s.texts[id]||'—',picture:s.drawings[ids[(i+1)%ids.length]]||[],guess:r.answers[ids[(i+2)%ids.length]]||'—'}));xResult(r,ids.map((id,i)=>({name:name(r,id),value:s.albums[i].text+' → '+s.albums[i].guess,points:0})),'Albüm tamamlandı.');return;
case'x-alien-draw':s.drawings=Object.fromEntries(e);s.q='Hangi çizim farklı?';phase(r,'x-alien-vote',45);return;
case'x-alien-vote':{let caught=xTop(e)===s.hidden;for(let[id,v]of e)xAdd(r,rows,id,name(r,v),id===s.hidden?caught?0:5:v===s.hidden?3:0);xResult(r,rows,'Uzaylı: '+name(r,s.hidden)+' · '+s.secret.join(' / '));return}
case'x-card':{let id=ids[s.turn],v=r.answers[id]??'draw';if(v==='draw')s.hands[id].push(newCard());else{s.top=s.hands[id].splice(Number(v),1)[0];if(!s.hands[id].length){xWin(r,[id],name(r,id)+' elini bitirdi.');return}}s.moves=(s.moves||0)+1;if(s.moves>=100){let m=Math.min(...ids.map(x=>s.hands[x].length));xWin(r,ids.filter(x=>s.hands[x].length===m),'Hamle sınırı: en az kart kazanır.');return}xNext(r,'x-card',25);return}
case'x-night':{let target=xTop(e.filter(([id])=>s.roles[id]==='Vampir')),protect=e.find(([id])=>s.roles[id]==='Doktor')?.[1];if(target&&target!==protect)s.alive=s.alive.filter(x=>x!==target);s.q=target&&target!==protect?name(r,target)+' gece elendi. Şüpheliyi seç.':'Gece kimse elenmedi. Şüpheliyi seç.';if(mafiaEnd(r))return;phase(r,'x-day',60);return}
case'x-day':{let t=xTop(e);if(t)s.alive=s.alive.filter(x=>x!==t);if(mafiaEnd(r))return;if(++s.cycle>8){xResult(r,[],'Gece sınırı: beraberlik.');return}s.q=(t?name(r,t)+' elendi. ':'')+'Gece hamleni seç.';phase(r,'x-night',35);return}
case'x-district':{let id=ids[s.turn],v=r.answers[id]||{op:'shield'};if(v.op==='hit'){if(s.shield[v.target])delete s.shield[v.target];else s.hp[v.target]--}if(v.op==='heal')s.hp[id]=Math.min(id===s.leader?4:3,s.hp[id]+1);if(v.op==='shield')s.shield[id]=true;if(s.hp[s.leader]<=0){xWin(r,ids.filter(x=>s.roles[x]==='Rakip'),'Rakip taraf kazandı.');return}if(ids.every(x=>s.roles[x]!=='Rakip'||s.hp[x]<=0)){xWin(r,ids.filter(x=>s.roles[x]!=='Rakip'),'Lider taraf kazandı.');return}if(++s.moves>=60){xResult(r,[],'Hamle sınırı: beraberlik.');return}xNext(r,'x-district',30,id=>s.hp[id]>0);return}
case'x-agent-clue':s.clue=e[0]?.[1]||'Pas';s.q='İpucuyla doğru kartı aç.';phase(r,'x-agent-pick',40);return;
case'x-agent-pick':{if(e.length){let c=s.board[e[0][1]];c.open=true;if(c.team===-2){xWin(r,r.players.filter(p=>p.team!==s.team).map(p=>p.id),'Tuzak açıldı!');return}if(c.team===s.team)for(let p of r.players.filter(p=>p.team===s.team))p.score+=2;for(let t of [0,1])if(s.board.filter(c=>c.team===t).every(c=>c.open)){xWin(r,r.players.filter(p=>p.team===t).map(p=>p.id),'Takım kelimelerini bitirdi.');return}}if(++s.turns>=40){xResult(r,[],'Hamle sınırı.');return}s.team=1-s.team;s.clue='';s.q='Takım kaptanı ipucu versin.';phase(r,'x-agent-clue',40);return}
default:xResult(r,[],'Tur tamamlandı.');return;
}}
function mafiaEnd(r){let s=r.s,v=s.alive.filter(id=>s.roles[id]==='Vampir').length,n=s.alive.length-v;if(v===0||v>=n){xWin(r,s.ids.filter(id=>(s.roles[id]==='Vampir')===(v>0)),v?'Vampirler kazandı.':'Köylüler kazandı.');return true}return false}

const geo=[['Bursa',40.19,29.06],['Ankara',39.93,32.86],['İzmir',38.42,27.14],['Antalya',36.90,30.70],['Trabzon',41,39.72],['Erzurum',39.9,41.27],['İstanbul',41.01,28.97]];
const taboo=[['Deniz',['su','mavi','dalga','sahil','yüzmek']],['Telefon',['arama','ekran','cep','mesaj','numara']],['Kedi',['hayvan','miyav','tüy','pati','köpek']],['Kitap',['sayfa','okumak','yazar','roman','kâğıt']],['Futbol',['top','gol','maç','takım','saha']]];
const at=(a,i)=>a[(i-1)%a.length],name=(r,id)=>r.players.find(p=>p.id===id)?.name||'Oyuncu';
function join(r,n){if(r.phase!=='lobby'||r.players.length>=(r.game==='wordbattle'?2:16))throw Error('Oda dolu veya oyun devam ediyor.');let p={id:uid(),key:uid(),name:clean(n,24)||'Oyuncu',score:0,team:r.players.length%2};r.players.push(p);r.host??=p.id;r.touched=now();return p}
function create(n){if(rooms.size>=200)throw Error('Oda sınırı dolu.');let code;do code=String(crypto.randomInt(100000,1000000));while(rooms.has(code));let r={code,players:[],host:null,game:'majority',rounds:5,round:0,phase:'lobby',s:{},answers:dict(),deadline:0,touched:now(),chat:[]};rooms.set(code,r);return {r,p:join(r,n)}}
function phase(r,p,seconds=40){r.seq=(r.seq||0)+1;r.phase=p;r.answers=dict();r.started=now();r.deadline=r.started+seconds*1000}
function startRound(r){let i=++r.round,g=r.game,s=r.s={q:'',opts:[],actor:r.players[(i-1)%r.players.length].id};phase(r,'answer');if(extraIds.has(g)){extraStart(r);return}switch(g){
case'majority':case'either':s.q='Hangisini seçersin?';s.opts=at(pairs,i);break;
case'rating':s.q=at(['Ananaslı pizza','Yağmurda yürümek','Erken kalkmak','Kamp yapmak','Kış tatili'],i);s.opts=Array.from({length:10},(_,j)=>String(j+1));break;
case'tier':s.q='Hangi seviye? '+at(['Baklava','Mantı','Sütlaç','Pizza','Künefe','Aşure'],i);s.opts=['S','A','B','C','D'];break;
case'personality':s.q=at(['Boş günün nasıl geçer?','Takımda hangi rolü alırsın?','Tatile nereye gidersin?'],i);s.opts=at([['Keşfe çıkarım','Evde dinlenirim','Arkadaşları toplarım','Yeni şey öğrenirim'],['Lider','Destek','Neşeli','Planlayıcı'],['Dağ','Sahil','Şehir','Müze']],i);break;
case'food':s.q=at(['Kahvaltıda ilk hangisi?','Patatesin yanında ne olsun?','Tatlı olarak ne seçersin?'],i);s.opts=at([['🥚 Yumurta','🧀 Peynir','🍅 Domates','🥐 Simit'],['Ketçap','Mayonez','Yoğurt','Sade'],['Baklava','Dondurma','Sütlaç','Künefe']],i);break;
case'vote':s.q=at(['Kim bir adada en iyi hayatta kalır?','Kim en komik hikâyeyi anlatır?','Kim en iyi takım lideri olur?'],i);s.opts=r.players.map(p=>p.id);break;
case'author':s.q=at(questions,i);phase(r,'write');break;
case'lie':s.q='Kendin hakkında iki doğru ve bir yalan yaz.';phase(r,'write',60);break;
case'bluff':[s.q,s.secret]=at(facts,i);phase(r,'write');break;
case'clue':s.secret=pick(words);s.q='Tek kelimelik ipucu ver.';phase(r,'clue');break;
case'scale':s.secret=crypto.randomInt(0,101);s.q=at(['Soğuk ← Sıcak','Ucuz ← Pahalı','Sıkıcı ← Heyecanlı'],i);phase(r,'clue');break;
case'spy':case'impostor':s.secret=pick(g==='spy'?['Havalimanı','Kütüphane','Stadyum','Fırın','Müze','Lunapark']:words);s.hidden=pick(r.players).id;s.q='Rolünü ele vermeden bir ipucu yaz.';phase(r,'clue');break;
case'timing':case'collision':s.target=g==='timing'?crypto.randomInt(4,11):undefined;s.q=g==='timing'?'Hedef: '+s.target+' saniye':'Aynı anda basma!';phase(r,'answer',15);r.started+=3000;r.deadline=r.started+15000;break;
case'fill':s.target=crypto.randomInt(3,8);s.q='Hedef '+s.target+' saniye. Basılı tut ve bırak.';phase(r,'answer',20);break;
case'emoji':[s.q,s.secret]=at(emoji,i);break;
case'anagram':s.secret=pick(words);s.q=shuffle([...s.secret]).join(' ');break;
case'quiz':case'tug':{let[q,a,...b]=at(quiz,i);s.q=q;s.secret=a;s.opts=shuffle([a,...b]);break}
case'match':{let a=shuffle(symbols);s.secret=a[0];s.q='Tek ortak emojiyi bul.';s.cards=[shuffle(a.slice(0,6)),shuffle([a[0],...a.slice(6,11)])];s.opts=[...new Set(s.cards.flat())];break}
case'number':s.secret=String(crypto.randomInt(0,64));s.q='Hedef: '+s.secret;s.opts=shuffle(Array.from({length:64},(_,j)=>String(j)));break;
case'previous':s.q=at(quiz,i+1)[0];s.secret=at(quiz,i)[1];s.hint=i===1?at(quiz,i)[0]:'';break;
case'category':s.letter=pick(['A','B','D','E','K','M','S','T']);s.q='Harf: '+s.letter;phase(r,'answer',60);break;
case'typing':s.secret=Array.from({length:25},()=>pick(words)).join(' ');s.q=s.secret;phase(r,'answer',60);break;
case'draw':s.secret=pick(words);s.q='Çizilen kelimeyi bul.';s.lines=[];phase(r,'draw',70);break;
case'taboo':[s.secret,s.banned]=at(taboo,i);s.q='Yasak kelimeler olmadan anlat.';phase(r,'clue');break;
case'water':s.q='Konum ve su yönünü seç.';break;
case'geo':{let[c,lat,lon]=at(geo,i);s.q=c+' nerede?';s.lat=lat;s.lon=lon;break}
}}
function eligible(r){if(extraIds.has(r.game)&&r.phase.startsWith('x-'))return extraEligible(r);let ids=r.players.map(p=>p.id),a=r.s.actor,g=r.game;if(r.phase==='clue'&&['scale','taboo'].includes(g))return [a];if(r.phase==='clue'&&g==='clue')return ids.filter(id=>id!==a);if(r.phase==='write'&&g==='lie')return [a];if(r.phase==='guess'&&g==='clue')return [a];if(r.phase==='guess'&&['scale','taboo','lie'].includes(g)||r.phase==='draw')return ids.filter(id=>id!==a);return ids}
function view(r,p){let s=r.s,g=r.game,f=r.phase;let v={q:s.q,opts:s.opts,actor:g==='author'&&f==='guess'?undefined:s.actor,cards:s.cards,hint:s.hint,target:s.target,letter:s.letter,lines:f==='draw'?s.lines:undefined,clues:f==='guess'?s.clues:undefined,choices:f==='guess'?s.choices?.map(({id,label,owner})=>({id,label,disabled:owner===p.id})):undefined,result:['result','finished'].includes(f)?s.result:undefined};if(f==='clue'){if(g==='clue'&&p.id!==s.actor||['scale','taboo'].includes(g)&&p.id===s.actor||['spy','impostor'].includes(g)&&p.id!==s.hidden)v.secret=s.secret;if(['spy','impostor'].includes(g)&&p.id===s.hidden)v.secret='Gizli oyuncu sensin!';if(g==='taboo'&&p.id===s.actor)v.banned=s.banned}if(f==='draw'&&p.id===s.actor)v.secret=s.secret;if(extraIds.has(g)&&f!=='lobby')extraView(r,p,v);return {code:r.code,you:p.id,host:r.host,game:g,round:r.round,rounds:r.rounds,phase:f,seq:r.seq||0,deadline:r.deadline,started:r.started,serverNow:now(),players:r.players.map(({id,name,score,team})=>({id,name,score,team,ready:Object.hasOwn(r.answers,id)})),submitted:Object.hasOwn(r.answers,p.id),eligible:eligible(r).includes(p.id),view:v,chat:r.chat.slice(-20)}}
function finish(r){let s=r.s,g=r.game,entries=Object.entries(r.answers),rows=[],note='';const add=(id,value,points=0,anonymous=false)=>{let p=r.players.find(p=>p.id===id);if(p)p.score+=points;rows.push({name:anonymous?'Gizli oy':name(r,id),value:String(value),points})};const bonus=(id,n)=>{let p=r.players.find(p=>p.id===id);if(p)p.score+=n};
if(['majority','either','rating','tier','personality','food','vote'].includes(g)){let counts=dict();for(let[,v]of entries)counts[v]=(counts[v]||0)+1;let max=Math.max(0,...Object.values(counts));for(let[id,v]of entries){add(id,g==='vote'?name(r,v):v,['majority','either','tier','food','vote'].includes(g)&&counts[v]===max?3:0,g==='vote');if(g==='personality'){let p=r.players.find(p=>p.id===id);if(p){p.personality??=[0,0,0,0];p.personality[s.opts.indexOf(v)]++}}}if(g==='rating'&&entries.length)note='Ortalama: '+(entries.reduce((a,[,v])=>a+Number(v),0)/entries.length).toFixed(1);}
else if(g==='timing'||g==='fill'){let sorted=entries.map(([id,v])=>({id,v,d:g==='fill'&&v>s.target?Infinity:Math.round(Math.abs(v-s.target)*100)})).sort((a,b)=>a.d-b.d);for(let x of sorted){let rank=sorted.findIndex(y=>y.d===x.d);add(x.id,x.v.toFixed(2)+' sn · '+(Number.isFinite(x.d)?(x.d/100).toFixed(2)+' sn fark':'Taştı'),Number.isFinite(x.d)?Math.max(1,5-rank):0)}note='Hedef: '+s.target+' sn';}
else if(g==='collision'){let a=entries.sort((a,b)=>a[1]-b[1]);for(let[j,[id,v]]of a.entries()){let hit=a.some(([o,t])=>o!==id&&Math.abs(t-v)<350);add(id,hit?'Çakıştı':(v/1000).toFixed(2)+' sn',hit||j===a.length-1?0:3)}}
else if(g==='scale'){for(let[id,v]of entries)add(id,v,Math.max(0,5-Math.floor(Math.abs(v-s.secret)/10)));note='Gizli hedef: '+s.secret;}
else if(g==='spy'||g==='impostor'){let count=dict();for(let[,v]of entries)count[v]=(count[v]||0)+1;let caught=count[s.hidden]>0&&count[s.hidden]===Math.max(...Object.values(count))&&Object.values(count).filter(n=>n===count[s.hidden]).length===1;for(let[id,v]of entries)add(id,name(r,v),id!==s.hidden&&v===s.hidden?3:id===s.hidden&&!caught?5:0);note='Gizli oyuncu: '+name(r,s.hidden)+' · '+s.secret+' · '+(caught?'Yakalandı':'Kaçtı (eşit oyda kimse elenmez)');}
else if(['author','lie','bluff'].includes(g)){for(let[id,v]of entries){let o=s.choices?.find(o=>o.id===v);add(id,o?.label||'—',o?.correct&&!(g==='author'&&id===s.actor)?3:0);if(g==='bluff'&&!o?.correct&&o?.owner)bonus(o.owner,1);if(g==='lie'&&!o?.correct)bonus(s.actor,1)}note='Doğru: '+(s.choices?.find(o=>o.correct)?.label||'—');}
else if(g==='category'){let counts=dict();for(let[,a]of entries)a.forEach((v,j)=>{let k=j+':'+norm(v);counts[k]=(counts[k]||0)+1});for(let[id,a]of entries)add(id,a.join(' · '),a.reduce((n,v,j)=>n+(norm(v).startsWith(norm(s.letter))&&norm(v).length>1?(counts[j+':'+norm(v)]===1?2:1):0),0));note='Harf ve tekrar kontrolü yapıldı; kelimelerin geçerliliğini grupça tartışın.';}
else if(g==='typing'){let target=s.secret.split(' ');for(let[id,v]of entries){let correct=String(v).trim().split(/\s+/).filter((x,j)=>x===target[j]).length;add(id,correct+' / '+target.length+' kelime',correct+(correct===target.length?Math.max(0,5-entries.findIndex(([k])=>k===id)):0))}}
else if(g==='water'){const dirs={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]},hits=dict();for(let[id,v]of entries){let[dx,dy]=dirs[v.dir];for(let k=1;k<5;k++){let found=entries.filter(([j,b])=>j!==id&&b.x===v.x+dx*k&&b.y===v.y+dy*k);if(found.length){for(let[j]of found)hits[j]=(hits[j]||0)+1;bonus(id,2);break}}}for(let[id,v]of entries)add(id,'('+v.x+','+v.y+') '+v.dir+' · '+(hits[id]||0)+' isabet',hits[id]?0:2)}
else if(g==='geo'){let sorted=entries.map(([id,v])=>({id,d:Math.round(Math.hypot((v.lat-s.lat)*111,(v.lon-s.lon)*85))})).sort((a,b)=>a.d-b.d);for(let x of sorted)add(x.id,x.d+' km yaklaşık',Math.max(1,5-sorted.findIndex(y=>y.d===x.d)));note='Hedef: '+s.lat+', '+s.lon;}
else {let rank=0;for(let[id,v]of entries){let ok=norm(v)===norm(s.secret);add(id,v,ok?Math.max(1,5-rank++):0);if(ok&&['draw','taboo','clue'].includes(g)&&id!==s.actor)bonus(s.actor,1)}note='Doğru cevap: '+s.secret;}
s.result={rows,note,clues:s.clues||[]};r.phase='result';r.deadline=0;}
function transition(r){if(extraIds.has(r.game)&&r.phase.startsWith('x-'))return extraTransition(r);let s=r.s,g=r.game,f=r.phase,e=Object.entries(r.answers);if(f==='write'){if(g==='bluff'){s.choices=shuffle([{id:uid(),label:s.secret,correct:true},...e.map(([owner,v])=>({id:uid(),label:v,owner,correct:false}))]);s.q='Hangisi gerçek?'}else{let x=e.find(([id])=>id===s.actor)||e[0];if(!x){finish(r);return}s.actor=x[0];if(g==='author'){s.q='Bu cevabı kim yazdı? “'+x[1]+'”';s.choices=shuffle(r.players.map(p=>({id:uid(),label:p.name,correct:p.id===s.actor})));}else{s.q=name(r,s.actor)+' hakkında hangisi yalan?';s.choices=shuffle(x[1].map((v,i)=>({id:uid(),label:v,correct:i===2})))}}phase(r,'guess');return}if(f==='clue'){if(g==='clue'){let counts=dict();for(let[,v]of e)counts[norm(v)]=(counts[norm(v)]||0)+1;s.clues=e.filter(([,v])=>counts[norm(v)]===1).map(([,v])=>v);s.q='Kalan ipuçlarından kelimeyi bul.'}else if(['scale','taboo'].includes(g)){s.clues=e.map(([,v])=>v);if(g==='taboo')s.q='İpucundan kelimeyi bul.'}else{s.clues=e.map(([id,v])=>name(r,id)+': '+v);s.opts=r.players.map(p=>p.id);s.q='Gizli oyuncu kim?'}phase(r,'guess');return}finish(r)}
function submit(r,p,v){if(extraIds.has(r.game)&&r.phase.startsWith('x-'))return extraSubmit(r,p,v);if(!['answer','write','clue','guess','draw'].includes(r.phase)||!eligible(r).includes(p.id)||Object.hasOwn(r.answers,p.id))throw Error('Bu turda cevap veremezsin.');if(now()<r.started)throw Error('Başlangıcı bekle.');if(now()>r.deadline)throw Error('Süre doldu.');let s=r.s,g=r.game,f=r.phase;
if(f==='write'){if(g==='lie'){if(!Array.isArray(v)||v.length!==3||v.some(x=>!clean(x)))throw Error('Üç ifade gerekli.');v=v.map(x=>clean(x))}else{v=clean(v);if(!v||g==='bluff'&&norm(v)===norm(s.secret))throw Error('Farklı bir cevap yaz.')}}
else if(f==='clue'){v=clean(v,200);if(!v||g==='clue'&&/\s/.test(v))throw Error('İpucunu yaz.');if(g==='taboo'&&[s.secret,...s.banned].some(w=>norm(v).includes(norm(w))))throw Error('Yasak kelime kullandın.');if(g==='clue'&&norm(v)===norm(s.secret))throw Error('Cevabı söyleme.');}
else if(f==='guess'&&s.choices){if(!s.choices.some(o=>o.id===v&&o.owner!==p.id))throw Error('Geçersiz seçim.');}
else if(['timing','collision'].includes(g)){v=now()-r.started;if(g==='timing')v/=1000}
else if(g==='fill'){let started=s.holds?.[p.id];if(!Number.isFinite(started))throw Error('Önce basılı tut.');v=(now()-started)/1000;if(v<0||v>20)throw Error('Geçersiz süre.');}else if(g==='scale'){v=Number(v);if(!Number.isFinite(v)||v<0||v>100)throw Error('Geçersiz değer.');}
else if(g==='category'){if(!Array.isArray(v)||v.length!==5)throw Error('Beş alan gerekli.');v=v.map(x=>clean(x,40))}
else if(g==='water'){if(!v||![v.x,v.y].every(n=>Number.isInteger(n)&&n>=0&&n<5)||!['N','S','E','W'].includes(v.dir))throw Error('Konum ve yön seç.');v={x:v.x,y:v.y,dir:v.dir}}
else if(g==='geo'){if(!v||!Number.isFinite(v.lat)||!Number.isFinite(v.lon)||v.lat<35||v.lat>43||v.lon<25||v.lon>46)throw Error('Izgaradan seç.');v={lat:v.lat,lon:v.lon}}
else if(s.opts.length){v=clean(v);if(!s.opts.includes(v)||(['spy','impostor'].includes(g)&&f==='guess'&&v===p.id))throw Error('Geçersiz seçim.');}
else {v=clean(v,g==='typing'?1500:200);if(!v)throw Error('Cevap boş.');}
if(g==='draw'&&f==='draw'&&norm(v)!==norm(s.secret))throw Error('Doğru değil, tekrar dene.');r.answers[p.id]=v;if(eligible(r).every(id=>Object.hasOwn(r.answers,id)))transition(r);}
function tick(r){if(r.deadline&&now()>=r.deadline)transition(r)}
function action(r,p,b){let s=r.s;switch(b.op){case'config':if(p.id!==r.host||r.phase!=='lobby')throw Error('Sadece oda sahibi.');if(!Object.hasOwn(games,b.game))throw Error('Oyun bulunamadı.');if(b.game==='wordbattle'&&r.players.length>2)throw Error('Word Battle tam 2 kişiyle oynanır.');r.game=b.game;r.rounds=b.game==='wordbattle'?1:Math.min(10,Math.max(3,Math.floor(Number(b.rounds)||5)));break;case'start':if(p.id!==r.host||r.phase!=='lobby')throw Error('Sadece oda sahibi.');if(r.players.length<games[r.game][4]||r.players.length>(maxBy[r.game]||12))throw Error('Oyuncu sayısı bu oyun için uygun değil.');for(let [i,x] of r.players.entries()){x.score=0;x.personality=[0,0,0,0];x.team=i%2}r.round=0;startRound(r);break;case'next':if(p.id!==r.host||r.phase!=='result')throw Error('Sadece oda sahibi.');if(r.round>=r.rounds){r.phase='finished';if(r.game==='personality')r.s.result={rows:r.players.map(p=>({name:p.name,value:['Maceracı','Sakin','Sosyal','Planlayıcı'][p.personality.indexOf(Math.max(...p.personality))],points:0})),note:'Eğlencelik sonuçlar'};}else if(r.players.length<games[r.game][4]){r.phase='finished';r.s.result={rows:[],note:'Oyuncu sayısı azaldı. Oyun tamamlandı.'};}else startRound(r);break;case'lobby':if(p.id!==r.host||!['finished','result'].includes(r.phase))throw Error('Sadece oda sahibi.');r.phase='lobby';r.seq=(r.seq||0)+1;r.s={};r.deadline=0;r.answers=dict();break;case'hold':if(r.game!=='fill'||r.phase!=='answer'||b.seq!==r.seq||now()<r.started||now()>r.deadline||Object.hasOwn(r.answers,p.id))throw Error('Bu turda basılı tutamazsın.');s.holds??=dict();if(!Object.hasOwn(s.holds,p.id))s.holds[p.id]=now();break;case'hold-cancel':if(r.game==='fill'&&r.phase==='answer'&&b.seq===r.seq&&s.holds)delete s.holds[p.id];break;case'answer':if((r.game==='wordbattle'||b.seq!==undefined)&&b.seq!==(r.seq||0))throw Error('Bu hamle önceki aşamaya ait.');submit(r,p,b.value);break;case'draw':if((b.seq!==undefined&&b.seq!==(r.seq||0))||r.phase!=='draw'||p.id!==s.actor)throw Error('Çizme sıran değil.');if(!Array.isArray(b.line)||b.line.length!==4||!b.line.every(x=>Number.isFinite(x)&&x>=0&&x<=1)||s.lines.length>=1800)throw Error('Çizgi geçersiz.');s.lines.push(b.line);break;case'clear':if((b.seq===undefined||b.seq===(r.seq||0))&&r.phase==='draw'&&p.id===s.actor)s.lines=[];break;case'chat':{let m=clean(b.value,180);if(m){r.chat.push({name:p.name,text:m});r.chat=r.chat.slice(-30)}break}case'leave':r.players=r.players.filter(x=>x!==p);delete r.answers[p.id];if(r.host===p.id)r.host=r.players[0]?.id;if(!r.players.length)rooms.delete(r.code);else if(!['lobby','result','finished'].includes(r.phase)){if(r.game==='wordbattle'){r.s.winner=r.players[0].id;r.players[0].score=1;r.s.result={rows:[{name:r.players[0].name,value:'Rakip ayrıldı',points:1}],note:'Rakip ayrıldı. Maçı kazandın!'};r.phase='finished';r.deadline=0;break;}delete r.s.audio;r.s.result={rows:[],note:'Oyuncu ayrıldı; tur iptal edildi.'};r.phase='result';r.deadline=0}break;default:throw Error('İşlem bulunamadı.')}}
const index=fs.readFileSync(path.join(__dirname,'index.html'));function send(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))}
async function body(req){let a=[],n=0;for await(let c of req){n+=c.length;if(n>65536)throw Error('İstek büyük.');a.push(c)}return JSON.parse(Buffer.concat(a).toString()||'{}')}
const server=http.createServer(async(req,res)=>{try{let u=new URL(req.url,'http://localhost');if(req.method==='GET'&&u.pathname==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});return res.end(index)}if(req.method==='GET'&&u.pathname==='/health')return send(res,200,{ok:true,games:catalog.length});if(req.method==='GET'&&u.pathname==='/api/catalog')return send(res,200,catalog);if(req.method!=='POST'||u.pathname!=='/api')return send(res,404,{error:'Bulunamadı.'});let b=await body(req);if(['create','join'].includes(b.op)){let out;if(b.op==='create')out=create(b.name);else{let r=rooms.get(String(b.code));if(!r)throw Error('Oda bulunamadı.');out={r,p:join(r,b.name)}}return send(res,200,{key:out.p.key,...view(out.r,out.p)})}let r=rooms.get(String(b.code)),p=r?.players.find(p=>p.key===b.key);if(!p)return send(res,403,{error:'Oda bağlantısı sona erdi.'});r.touched=now();tick(r);if(b.op!=='poll')action(r,p,b);return send(res,200,b.op==='leave'?{ok:true}:view(r,p))}catch(e){send(res,400,{error:e.message||'İşlem başarısız.'})}});
const timer=setInterval(()=>{for(let[code,r]of rooms){if(now()-r.touched>7200000)rooms.delete(code);else tick(r)}},1000);timer.unref();if(require.main===module)server.listen(Number(process.env.PORT)||3000,'0.0.0.0',()=>console.log('Mola5 ready'));module.exports={server,rooms,create,join,action,view,catalog,tick,battleDictionary};
