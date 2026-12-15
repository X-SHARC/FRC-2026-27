/* Ünite 1–2: FRC'ye giriş, robotu tanı */
FRC.unit({n: 1, t: "FRC'ye giriş", d: 'FRC nedir, bir sezon nasıl geçer, maçlar nasıl oynanır ve yazılım takımı bu resmin neresindedir?', lessons: [
{id: 'u1-frc-nedir', t: 'FRC nedir?', lv: 'B', dk: 7, b: () => `
<p class="lead">FIRST Robotics Competition (FRC), lise öğrencilerinden oluşan takımların yaklaşık 6–8 haftada, tam boyutlu (50 kg civarı) bir robot tasarlayıp ürettiği ve programladığı uluslararası bir robotik yarışmasıdır.</p>
<p>FRC'yi düzenleyen kuruluş <strong>FIRST</strong>'tür (<em>For Inspiration and Recognition of Science and Technology</em>). Amaç sadece robot yapmak değil: gençleri mühendisliğe, bilime ve takım çalışmasına ısındırmak. Bu yüzden FRC'de puan tablosu kadar <strong>ödüller</strong>, <strong>topluluk çalışmaları</strong> ve <strong>takım kültürü</strong> de önemlidir.</p>

<h2>Bir FRC takımı neler yapar?</h2>
<p>Her yıl Ocak ayının ilk haftasında yeni oyun açıklanır. Takımlar oyunu analiz eder, bir strateji seçer ve bu stratejiyi uygulayacak bir robotu sıfırdan tasarlar. Robot; mekanik, elektrik ve yazılımın birleşimidir:</p>
${CARDS([
  ['Mekanik', '<p>Şasi, mekanizmalar (toplayıcı, asansör, kol, atıcı…), CAD tasarımı ve üretim.</p>'],
  ['Elektrik', '<p>Akü, güç dağıtımı, motorlar, sensörler, kablolama ve robot kontrolcüsü.</p>'],
  ['Yazılım', '<p>Robotun nasıl hareket edeceğini belirleyen kod: sürüş, mekanizma kontrolü, otonom, görü (vision), telemetri.</p>'],
  ['Strateji ve sürüş', '<p>Oyun analizi, scouting (rakip takımları gözlemleme), sürücü ekibi.</p>']
])}
<p>Robotun ne kadar iyi olduğu, büyük ölçüde <strong>yazılımın mekanik ve elektriği ne kadar iyi kullandığına</strong> bağlıdır. Mükemmel tasarlanmış bir robot, kötü yazılmış kodla maç kazanamaz.</p>

<h2>FRC'nin değerleri</h2>
${TERMS([
  ['Gracious Professionalism', 'Rakiplerine karşı bile nazik, yardımsever ve saygılı olmak. Rekabet sert olabilir ama asla kaba olmaz.'],
  ['Coopertition', 'Cooperation + competition: rakip takımlarla bile işbirliği yapmak. Pitte başka takıma yedek parça vermek ya da kodunu düzeltmesine yardım etmek çok yaygındır.'],
  ['Ödüller', 'Impact Award, Engineering Inspiration, Autonomous Award, Innovation in Control gibi ödüller robotun puanı dışındaki başarıları ödüllendirir. Bazıları doğrudan yazılımla ilgilidir.'],
  ['İttifak', 'FRC maçları 3 takımlık iki ittifak arasında oynanır. Bugün rakibin olan takım, yarın ittifak ortağın olabilir.']
])}
${N('tip', 'Yazılımla ilgili ödüller', '<p><strong>Autonomous Award</strong> otonom performansı ve güvenilirliği, <strong>Innovation in Control</strong> yenilikçi kontrol çözümlerini ödüllendirir. Hakemler pitte "Kodunuzda ne yaptınız?" diye sorabilir: yaptığınız işi anlatabilmek de bu müfredatın bir parçası.</p>')}

<h2>FRC'de yazılım neden bu kadar önemli?</h2>
<p>Bir FRC robotunda yazılım şunlardan sorumludur:</p>
<ul>
  <li><strong>Sürüş:</strong> sürücünün joystick hareketlerini tekerlek hızlarına çevirmek.</li>
  <li><strong>Mekanizma kontrolü:</strong> kolu tam doğru açıya, asansörü tam doğru yüksekliğe getirmek (bunun için PID, feedforward gibi kontrol teorisi kullanılır).</li>
  <li><strong>Otonom:</strong> maçın ilk saniyelerinde robotun hiç insan müdahalesi olmadan görevini yapması.</li>
  <li><strong>Konum ve görü:</strong> robotun sahada nerede olduğunu bilmesi (odometri, AprilTag kameraları).</li>
  <li><strong>Güvenlik ve sağlamlık:</strong> mekanizmaların birbirine çarpmasını önlemek, sensör arızalarına dayanmak.</li>
  <li><strong>Hata ayıklama:</strong> maç arasında kalan 10 dakikada sorunu bulup düzeltmek.</li>
</ul>
<p>Bu sitenin amacı, Java bilen ama FRC'yi hiç bilmeyen birini, bu işlerin hepsini yapabilen bir yazılım takımı üyesine dönüştürmek.</p>

${Q([
  {q: 'FRC maçları kaç takım arasında oynanır?', o: ['1v1', '2v2', '3v3 (iki ittifak)', 'Herkes herkese karşı'], a: 2, e: 'Her maçta 3 takımlık kırmızı ve 3 takımlık mavi ittifak karşılaşır.'},
  {q: '"Coopertition" ne demektir?', o: ['Sadece kendi takımına yardım etmek', 'Rakiplerle bile işbirliği yaparak rekabet etmek', 'Kooperatif kurmak', 'Maçta rakibi engellemek'], a: 1, e: 'Cooperation (işbirliği) + competition (rekabet). FRC kültürünün temel taşlarından biridir.'},
  {q: 'Aşağıdakilerden hangisi yazılım takımının sorumluluğunda DEĞİLDİR?', o: ['Otonom rutini yazmak', 'Asansörü doğru yüksekliğe getirmek', 'Şasinin alüminyum profillerini kesmek', 'Robotun sahadaki konumunu hesaplamak'], a: 2, e: 'Profil kesmek mekanik takımın işidir; ama yazılımcıların da mekanizmaların nasıl çalıştığını anlaması gerekir.'}
])}
`},
{id: 'u1-sezon', t: 'Bir sezonun yolculuğu', lv: 'B', dk: 6, b: () => `
<p class="lead">FRC sezonu kısa ve yoğundur. Yazılım takımının işi, mekanik robot bitmeden çok önce başlar.</p>
<h2>Sezon takvimi</h2>
${STEPS([
  ['Sezon dışı (yaz–sonbahar)', 'Eğitim zamanı. Yeni üyeler bu siteyi bitirir; geçen yılın robotuyla pratik yapılır, kod altyapısı (swerve, loglama, simülasyon) hazırlanır.'],
  ['Kickoff (Ocak başı)', 'Yeni oyun ve kurallar (Game Manual) açıklanır. Takımlar oyunu analiz eder, stratejiye karar verir.'],
  ['Tasarım ve üretim (≈6–8 hafta)', 'Mekanik ekip robotu tasarlayıp üretir. Yazılım ekibi bu sırada simülasyonda ve eski robotlarda kod yazar, robot hazır olur olmaz test eder.'],
  ['Regional / District yarışmaları (Mart–Nisan)', 'Takımlar bölgesel turnuvalarda yarışır. Her turnuva genelde 2–3 gün sürer: eleme maçları, ittifak seçimi, playoff.'],
  ['FIRST Championship (Nisan sonu)', 'Dünya şampiyonası (Houston). Bölgesel yarışmalarda derece ya da ödül alan takımlar katılır.'],
  ['Sezon sonrası', 'Offseason turnuvaları, yeni üyelerin eğitimi ve gelecek sezon için kod altyapısının iyileştirilmesi.']
])}
${N('info', 'Yazılımın zaman sorunu', '<p>Robot genelde son haftalarda biter. Yazılım ekibi robotu ancak çok kısa bir süre test edebilir. Bu yüzden iyi takımlar <strong>simülasyonda</strong> çalışır, kodu mekanizmalar bitmeden yazar ve robot gelir gelmez yalnızca ayar (tuning) yapar. Bu müfredatta simülasyon ve test konularını ayrıca göreceğiz.</p>')}
<h2>Yazılım takımının sezon planı</h2>
${T(['Dönem', 'Yazılım ne yapar?'], [
  ['Kickoff haftası', 'Oyunu oku, robotun yapması gereken her hareketi listele, subsystem ve komut listesini çıkar.'],
  ['1–2. hafta', 'Proje iskeleti, swerve sürüş (geçen yılın şasisiyle), kontrol şeması taslağı.'],
  ['3–4. hafta', 'Mekanizma subsystem\'leri, simülasyonda test, otonom yolları için ilk taslak.'],
  ['5–6. hafta', 'Gerçek robotta ilk testler: yön, oran, limit kontrolü, PID ayarı.'],
  ['Yarışma öncesi', 'Otonom rutinlerinin tekrar tekrar test edilmesi, sürücü pratiği, pit kontrol listesi.']
])}
${Q([
  {q: 'Yeni oyun ne zaman açıklanır?', o: ['Eylül', 'Kickoff, Ocak ayının başı', 'Mart', 'Şampiyonadan hemen sonra'], a: 1, e: 'Kickoff, Ocak başında yapılır ve sezonun başlangıcıdır.'},
  {q: 'Robot son haftalarda bittiğinde yazılım ekibi ne yapmış olmalıdır?', o: ['Kod yazmaya yeni başlamış olmalı', 'Kodu büyük ölçüde simülasyonda yazıp test etmiş olmalı', 'Sadece sürüş kodunu yazmış olmalı', 'Hiçbir şey'], a: 1, e: 'Simülasyon ve eski robotlar sayesinde yazılım, mekanik ekiple paralel ilerleyebilir.'}
])}
`},
{id: 'u1-mac', t: 'Maç formatı: otonom, teleop, endgame', lv: 'B', dk: 9, b: () => `
<p class="lead">Bir FRC maçı yaklaşık 2,5 dakika sürer ve kodun çalışma şeklini doğrudan belirleyen aşamalara ayrılır.</p>
<h2>Maç aşamaları</h2>
<p>Her maç iki ana aşamadan oluşur. Kod açısından bunlar robotun <strong>modları</strong>dır:</p>
${CARDS([
  ['Otonom (Autonomous)', '<p>Maçın ilk 15–20 saniyesi. Sürücüler robota dokunamaz; robot önceden yazılmış kodla hareket eder. Yazılımın en çok parladığı yer burasıdır.</p>'],
  ['Teleop (Teleoperated)', '<p>Kalan süre. Sürücüler kumandalarla robotu yönetir. Yazılım, sürücünün isteklerini hızlı ve güvenilir şekilde mekanizmalara aktarır.</p>'],
  ['Endgame', '<p>Teleop\'un son saniyeleri. Genellikle tırmanma ya da park gibi bonus görevler vardır. Kod açısından hâlâ teleop modudur.</p>']
])}
${W('match', 'Maç zaman çizelgesi: oynat ve hangi kodun çalıştığını gör')}

<h2>2026 örneği: REBUILT</h2>
<p>2026 sezonunun oyunu <strong>REBUILT</strong> idi. Robotlar sahadaki toplara (FUEL) toplayıp ittifaklarının HUB'ına atıyor, maç sonunda kuleye (TOWER) tırmanıyordu. Bu oyunda yazılım açısından ilginç detaylar vardı:</p>
<ul>
  <li><strong>20 saniyelik otonom:</strong> klasik 15 saniyeden uzun, dolayısıyla otonom daha değerli.</li>
  <li><strong>Aktif/pasif HUB:</strong> teleop'ta HUB'lar sırayla aktif oluyordu. Kod, FMS'ten gelen oyun verisini okuyup sürücüye "şimdi at" bilgisini dashboard'da gösterebiliyordu.</li>
  <li><strong>Seviyeli tırmanma:</strong> Level 1–3 tırmanma, yüksek doğrulukta mekanizma kontrolü gerektiriyordu.</li>
</ul>
${N('info', 'Her sezon farklı, temel aynı', '<p>Oyun her yıl değişir ama yapı aynı kalır: otonom + teleop, 3v3 ittifaklar, oyun parçaları, skor hedefleri ve bir endgame görevi. Bu sitede öğrendiklerin her sezonda geçerlidir.</p>')}

<h2>Turnuva yapısı</h2>
${STEPS([
  ['Eleme maçları (Qualification)', 'Her takım rastgele ittifaklarla 10–12 maç oynar. Kazanmak ve bonus görevler "Ranking Point" (RP) kazandırır; sıralama RP ortalamasına göre yapılır.'],
  ['İttifak seçimi', 'En üst sıradaki 8 takım ittifak kaptanı olur ve diğer takımları ortak olarak seçer. Güvenilir bir otonom, seçilme şansını çok artırır.'],
  ['Playoff', '8 ittifak çift eleme (double elimination) usulüyle oynar. Final serisini kazanan ittifak turnuvayı kazanır.']
])}
${N('tip', 'Scouting ve yazılım', '<p>İttifak kaptanları seçim yaparken scouting verisine bakar. "Bu robotun otonomu her maçta çalışıyor mu?" sorusu çok belirleyicidir. <strong>Güvenilirlik</strong>, gösterişli ama ara sıra çalışan bir otonomdan daha değerlidir.</p>')}
${Q([
  {q: 'Endgame sırasında robot hangi moddadır?', o: ['Autonomous', 'Disabled', 'Teleop', 'Endgame modu diye ayrı bir mod vardır'], a: 2, e: 'Endgame, teleop süresinin son kısmıdır. Kod açısından ayrı bir mod yoktur; gerekirse kod kalan süreyi okuyarak davranışını değiştirir.'},
  {q: 'Otonom sırasında sürücüler robotu nasıl kontrol eder?', o: ['Joystick ile', 'Kontrol etmezler; robot önceden yazılmış kodla hareket eder', 'Sadece acil durumda', 'Sesli komutla'], a: 1, e: 'Otonomda sürücü girdisi yoktur; tüm davranış koddan gelir.'},
  {q: 'Eleme maçlarında sıralamayı ne belirler?', o: ['Toplam puan', 'Ranking Point (RP) ortalaması', 'Robotun ağırlığı', 'Hakem oyu'], a: 1, e: 'Kazanmak ve oyuna özel bonus görevler RP verir. Sıralama RP ortalamasına göre yapılır.'}
])}
`},
{id: 'u1-saha', t: 'Saha, sürücü istasyonu ve FMS', lv: 'B', dk: 7, b: () => `
<p class="lead">Kodun gerçek dünyada nasıl çalıştığını anlamak için sahanın ve robotun sahayla nasıl haberleştiğinin bilinmesi gerekir.</p>
<h2>Saha</h2>
<p>FRC sahası yaklaşık <strong>16,5 m × 8,1 m</strong>'lik halı kaplı bir alandır. Bir uçta mavi ittifakın, diğer uçta kırmızı ittifakın sürücü istasyonları bulunur. Sahadaki önemli noktaların üzerinde <strong>AprilTag</strong> denen siyah-beyaz kare işaretler vardır: robotun kameraları bunları görerek sahada nerede olduğunu hesaplar.</p>
${W('field', 'Sahanın bölgeleri: bir bölgeye tıkla')}

<h2>Sürücü istasyonu ve drive team</h2>
${TERMS([
  ['Driver (sürücü)', 'Şasiyi sürer. Genelde bir gamepad ya da iki joystick kullanır.'],
  ['Operator', 'Mekanizmaları yönetir: toplama, atma, asansör seviyeleri. Kumanda tasarımı yazılım takımının işidir.'],
  ['Coach (koç)', 'Stratejiyi yönetir, sürücülere yön verir. Öğrenci ya da mentor olabilir.'],
  ['Human player', 'Bazı oyunlarda oyun parçalarını sahaya veren takım üyesi.'],
  ['Technician', 'Pitten sahaya robotu getirir; akü, bağlantı ve son kontrollerden sorumludur. Genellikle yazılımdan biri olur.']
])}

<h2>FMS: sahayı yöneten sistem</h2>
<p><strong>FMS (Field Management System)</strong> maçı yöneten bilgisayar sistemidir. Robotların ne zaman otonoma, ne zaman teleop'a geçeceğine ve ne zaman devre dışı (disabled) kalacağına <strong>FMS karar verir</strong>. Senin kodun bu kararları uygular.</p>
${FIG(`<svg viewBox="0 0 760 170" role="img" aria-label="FMS bağlantı şeması">
<rect width="760" height="170" rx="12" fill="#0f141b"/>
${[[20, 'FMS', 'Maçı yönetir'], [215, 'Driver Station', 'Sürücü bilgisayarı + kumandalar'], [410, 'Robot radyosu', 'Sahadaki Wi-Fi'], [605, 'SystemCore', 'Senin kodun burada']].map(([x, t, s]) => `<g><rect x="${x}" y="50" width="135" height="70" rx="10" fill="#141a23" stroke="#2f3b4b" stroke-width="2"/><text x="${x + 67}" y="80" text-anchor="middle" fill="#e8edf4" font-family="Inter" font-weight="700" font-size="15">${t}</text><text x="${x + 67}" y="101" text-anchor="middle" fill="#7f8ca0" font-family="Inter" font-size="11.5">${s}</text></g>`).join('')}
${[155, 350, 545].map(x => `<path d="M${x + 4} 85h48" stroke="#3b8cff" stroke-width="3" marker-end="url(#ar1)"/>`).join('')}
<defs><marker id="ar1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#3b8cff"/></marker></defs>
<text x="380" y="150" text-anchor="middle" fill="#7f8ca0" font-family="Inter" font-size="12.5">Mod bilgisi (auto/teleop/disabled), joystick verileri ve maç zamanı bu zincirle robota ulaşır</text>
</svg>`, 'FMS → Driver Station → radyo → robot kontrolcüsü zinciri. Pratikte (sahada değilken) FMS yoktur; Driver Station modu kendisi seçer.')}
${N('warn', 'Önemli güvenlik kuralı', '<p>Robot <strong>disabled</strong> durumdayken hiçbir motor çıkış veremez; bu, kontrolcü seviyesinde zorlanır. Kodun ne yaparsa yapsın robot disabled iken hareket etmez. Ama enable olur olmaz kodun motorlara verdiği komutlar uygulanır: test ederken robotun etrafında kimse olmadığından emin ol.</p>')}
${Q([
  {q: 'Robotun otonomdan teleop\'a ne zaman geçeceğine maçta kim karar verir?', o: ['Robot kodu', 'Sürücü', 'FMS', 'Hakem elle'], a: 2, e: 'Resmi maçta FMS mod geçişlerini yönetir; kod sadece mod değişikliğine tepki verir.'},
  {q: 'AprilTag\'ler ne işe yarar?', o: ['Süs', 'Robot kameralarının sahada konum hesaplaması için referans işaretler', 'Hakemlerin puan sayması için', 'Robotların takım numarasını göstermek için'], a: 1, e: 'Konumları bilinen AprilTag\'leri gören kamera, robotun sahadaki konumunu hesaplayabilir. Görü ünitesinde detaylı göreceğiz.'}
])}
`},
{id: 'u1-takim', t: 'Yazılım takımının rolü ve iş akışı', lv: 'B', dk: 6, b: () => `
<p class="lead">İyi bir yazılım takımı sadece kod yazmaz; mekanik ve elektrik ekipleriyle sürekli konuşur, test eder, ölçer ve belgeler.</p>
<h2>Yazılım takımı içindeki roller</h2>
<p>Küçük takımlarda bir kişi her şeyi yapar; büyük takımlarda iş bölümü şöyle olabilir:</p>
${T(['Rol', 'Sorumluluk', 'İlgili üniteler'], [
  ['Sürüş & konum', 'Swerve, odometri, pose estimation, vision', 'Ünite 9–11'],
  ['Mekanizmalar', 'Intake, elevator, arm, shooter subsystem\'leri ve ayarları', 'Ünite 5–8'],
  ['Otonom', 'Yol planlama, otonom rutinleri, otonom seçici', 'Ünite 12'],
  ['Altyapı', 'Loglama, dashboard, simülasyon, test, Git düzeni', 'Ünite 3, 13, 14'],
  ['Sürücü deneyimi', 'Kumanda şeması, dashboard tasarımı, sürücü geri bildirimi (titreşim, LED)', 'Ünite 5, 9, 13']
])}
<h2>Diğer ekiplerle ortak dil</h2>
<p>Yazılımcı olarak mekanik ekipten şu bilgileri <strong>mutlaka</strong> almalısın; bunlar kodun doğrudan girdisidir:</p>
${CHECK('u1-bilgi', [
  'Her motorun CAN ID\'si ve hangi mekanizmayı sürdüğü',
  'Dişli oranları (ör. 6.75:1 sürüş, 25:1 kol)',
  'Tekerlek çapı, asansör tamburu çapı',
  'Mekanizmaların fiziksel limitleri (asansörün maksimum yüksekliği, kolun açı aralığı)',
  'Hangi sensörlerin nereye takıldığı (enkoder, limit switch, beam break)',
  'Motorların hangi yöne dönünce mekanizmanın "pozitif" yöne gittiği',
  'Kameraların robot üzerindeki konumu ve açısı'
])}
<p class="hint">Bu kontrol listesi tarayıcında kaydedilir; sezon başında kendi robotun için kullanabilirsin.</p>
${N('tip', 'Altın kural: ölç, tahmin etme', '<p>"Dişli oranı 20 civarıydı galiba" ile yazılan kod saatler kaybettirir. Mekanik ekipten kesin değerleri iste, mümkünse kendin doğrula (motoru 10 tur çevir, mekanizma kaç tur döndü?).</p>')}
${Q([
  {q: 'Asansör kodunu yazmadan önce mekanik ekipten hangi bilgi en kritiktir?', o: ['Asansörün rengi', 'Dişli oranı, tambur çapı ve maksimum yükseklik', 'Hangi firmadan alındığı', 'Ağırlığı'], a: 1, e: 'Dişli oranı ve tambur çapı motor dönüşünü metreye çevirmek için, maksimum yükseklik de güvenlik limitleri için gerekir.'}
])}
`}
]});

FRC.unit({n: 2, t: 'Robotu tanı', d: 'Şasi tipleri, mekanizmalar, motorlar, sensörler ve SystemCore merkezli elektrik sistemi. Kod yazacağın donanımı tanı.', lessons: [
{id: 'u2-anatomi', t: 'Bir FRC robotunun anatomisi', lv: 'B', dk: 8, b: () => `
<p class="lead">Kod yazacağın makineyi tanımadan iyi kod yazamazsın. Önce tipik bir 2027 robotunu parça parça inceleyelim.</p>
${M3('robot', 'Swerve robot: parçalara tıkla, parçalarına ayır, elevator\'u kaldır', {h: 420})}
<h2>Ana parçalar</h2>
${CARDS([
  ['Şasi (frame) ve sürüş', '<p>Robotun iskeleti ve tekerlekleri. Günümüzde rekabetçi takımların büyük çoğunluğu <strong>swerve</strong> kullanıyor: her tekerlek bağımsız olarak hem döner hem yön değiştirir.</p>'],
  ['Mekanizmalar', '<p>Oyunu oynayan parçalar: intake (toplayıcı), elevator (asansör), arm (kol), shooter (atıcı), climber (tırmanıcı)… Her yıl oyuna göre değişir.</p>'],
  ['Bumper', '<p>Robotu çevreleyen, kumaş kaplı köpük koruma. Rengi ittifakı gösterir. Yazılımı doğrudan ilgilendirmez ama robotun dış ölçülerini belirler (yol planlamada önemli).</p>'],
  ['Elektronik', '<p>Akü, ana sigorta, güç dağıtım (PDH), robot kontrolcüsü (SystemCore), radyo, motor kontrolcüleri, sensörler ve CAN kabloları.</p>']
])}
<h2>Yazılımcının gözüyle robot</h2>
<p>Yazılım açısından robot, <strong>girdileri</strong> (sensörler, kumandalar, kameralar) okuyup <strong>çıktıları</strong> (motorlara verilen komutlar) üreten bir sistemdir. Her 20 milisaniyede bir şu döngü döner:</p>
${STEPS([
  ['Oku', 'Sensörleri, enkoderleri, gyro\'yu ve kumandaları oku.'],
  ['Karar ver', 'Hangi komutlar çalışıyor? Mekanizmalar nereye gitmeli?'],
  ['Uygula', 'Motorlara hedef değerleri (voltaj, hız, konum) gönder.'],
  ['Kaydet', 'Neler olduğunu loglara ve dashboard\'a yaz.']
])}
${N('info', 'İpucu', 'Yukarıdaki 3D modelde "Parçalarına ayır" butonuyla elektronikleri ve CAN hattını daha net görebilirsin. Sonraki derslerde bu parçaları tek tek inceleyeceğiz.')}
${Q([
  {q: 'Yazılım açısından bir robot temelde nedir?', o: ['Girdileri okuyup motor çıktıları üreten, sürekli tekrarlanan bir döngü', 'Bir kere çalışıp biten bir program', 'Sadece motorlardan oluşan bir sistem', 'Bir web sunucusu'], a: 0, e: 'Robot kodu her 20 ms\'de oku-karar ver-uygula döngüsünü çalıştırır.'},
  {q: 'Bumper\'ın rengi neyi gösterir?', o: ['Takımın ülkesini', 'Robotun ittifakını (kırmızı/mavi)', 'Robotun hızını', 'Takım numarasını'], a: 1, e: 'Bumper rengi maçtaki ittifakı gösterir. Takımlar genellikle iki takım bumper hazırlar.'}
])}
`},
{id: 'u2-surus', t: 'Şasi tipleri: tank, mecanum, swerve', lv: 'B', dk: 9, b: () => `
<p class="lead">Şasi tipi, robotun sahada nasıl hareket edebileceğini ve yazılımın ne kadar karmaşık olacağını belirler.</p>
${W('drivetrains', 'Üç şasi tipini aynı hareketlerle karşılaştır')}
<h2>Karşılaştırma</h2>
${T(['', 'Tank (differential)', 'Mecanum', 'Swerve'], [
  ['Hareket', 'İleri/geri + dönme', 'Her yöne (holonomik)', 'Her yöne (holonomik)'],
  ['Motor sayısı', '2–6', '4', '8 (4 drive + 4 steer)'],
  ['İtme gücü', 'Yüksek', 'Düşük (makaralar kayar)', 'Yüksek'],
  ['Yazılım zorluğu', 'Kolay', 'Orta', 'Zor (ama hazır kütüphaneler var)'],
  ['Maliyet', 'Düşük', 'Düşük–orta', 'Yüksek'],
  ['Kullanım', 'Yeni takımlar, kit şasi', 'Nadiren', 'Rekabetçi takımların çoğu']
])}
<h2>Holonomik ne demek?</h2>
<p><strong>Holonomik</strong> bir robot, yönünden bağımsız olarak her yöne gidebilir: önü sahanın bir tarafına bakarken yana kayabilir, hatta giderken dönebilir. Bu, sahada çok büyük avantaj sağlar: hedefe bakarken kaçabilir, parça toplarken yönünü koruyabilirsin.</p>
<p>Swerve sürüşte bunu sağlayan şey, her modülün iki motoru olmasıdır:</p>
${CARDS([
  ['Drive motoru', '<p>Tekerleği döndürür. "Ne kadar hızlı?" sorusunun cevabı.</p>'],
  ['Steer (azimuth) motoru', '<p>Tekerleğin baktığı yönü değiştirir. "Hangi yöne?" sorusunun cevabı.</p>']
])}
${N('tip', 'Bu müfredatta', 'Swerve, Ünite 9\'da kinematik matematiğiyle birlikte detaylı anlatılıyor; orada kendi swerve robotunu tarayıcıda süreceksin. Tank sürüşü ise WPILib\'in <code>DifferentialDrive</code> sınıfıyla birkaç satırda yazılabilir.')}
${C(`
// Tank sürüş: iki motor grubu, ileri hız ve dönüş
DifferentialDrive drive = new DifferentialDrive(leftMotor::set, rightMotor::set);

// arcadeDrive: ileri/geri bir eksen, dönüş diğer eksen
drive.arcadeDrive(-controller.getLeftY(), -controller.getRightX());
`, 'Tank sürüş örneği (karşılaştırma için)')}
${Q([
  {q: 'Tank sürüşlü bir robot neyi yapamaz?', o: ['İleri gitmek', 'Yerinde dönmek', 'Yönünü değiştirmeden yana kaymak', 'Geri gitmek'], a: 2, e: 'Tank sürüşte tekerlekler sadece ileri-geri döner; yana kaymak için önce dönmek gerekir.'},
  {q: 'Bir swerve modülünde kaç motor vardır?', o: ['1', '2 (drive + steer)', '4', '8'], a: 1, e: 'Her modülde bir drive ve bir steer motoru vardır; 4 modüllü robotta toplam 8 motor.'},
  {q: 'Mecanum\'un swerve\'e göre en büyük dezavantajı nedir?', o: ['Yana gidememesi', 'Makaraların kayması yüzünden itme gücünün düşük olması', 'Daha pahalı olması', 'Dönememesi'], a: 1, e: 'Mecanum holonomiktir ama açılı makaralar yüzünden itme gücü ve sürtünme kaybı vardır; savunmada kolay itilir.'}
])}
`},
{id: 'u2-mekanizma', t: 'Mekanizmalar ve kontrol türleri', lv: 'B', dk: 9, b: () => `
<p class="lead">Her sezon mekanizmalar değişir; ama hepsi birkaç temel tipe ayrılır. Önemli olan, her tipin yazılımda nasıl kontrol edildiğini bilmek.</p>
<h2>Temel mekanizma tipleri</h2>
${T(['Mekanizma', 'Ne yapar?', 'Kontrol türü', 'Tipik sensör'], [
  ['Intake (toplayıcı)', 'Yerdeki parçayı robotun içine çeker', 'Voltaj / hız (basit)', 'Beam break, CANrange, akım'],
  ['Indexer / conveyor', 'Parçayı robot içinde taşır, sıraya koyar', 'Voltaj', 'Beam break'],
  ['Shooter / flywheel', 'Parçayı yüksek hızla fırlatır', 'Hız kontrolü (velocity)', 'Motor enkoderi'],
  ['Elevator (asansör)', 'Bir şeyi dikey olarak kaldırır', 'Konum kontrolü + yerçekimi telafisi', 'Motor enkoderi, limit switch'],
  ['Arm / pivot (kol)', 'Bir eksen etrafında döner', 'Konum kontrolü + açıya bağlı yerçekimi', 'Mutlak enkoder (CANcoder)'],
  ['Wrist (bilek)', 'Kolun ucundaki küçük pivot', 'Konum kontrolü', 'Mutlak enkoder'],
  ['Climber (tırmanıcı)', 'Robotu yerden kaldırır', 'Konum / voltaj, yüksek akım', 'Enkoder, limit switch'],
  ['Turret (taret)', 'Atıcıyı yatayda döndürür', 'Konum kontrolü', 'Mutlak enkoder']
])}
${M3('arm', 'Kol (arm) mekanizması: açıyı değiştir, yerçekimi etkisini gör', {h: 360})}
<h2>Üç temel kontrol türü</h2>
${CARDS([
  ['1. Açık döngü (voltaj)', '<p>"Motora 6 V ver." Sonucu ölçmezsin. Intake, conveyor gibi hassasiyet gerekmeyen işler için yeterli.</p>'],
  ['2. Hız kontrolü', '<p>"Saniyede 80 tur dön." Motor, enkoderle hızı ölçüp voltajı ayarlar. Shooter ve sürüş tekerlekleri.</p>'],
  ['3. Konum kontrolü', '<p>"90° açıya git ve orada dur." Elevator, arm, wrist, swerve steer. En çok ayar gerektiren tür.</p>']
])}
${N('info', 'Bu neden önemli?', 'Yeni bir mekanizma geldiğinde ilk sorman gereken soru: <strong>"Bu hangi kontrol türü?"</strong> Cevap, yazacağın kodu ve kullanacağın kontrol yöntemini (Ünite 7) belirler.')}
${Q([
  {q: 'Bir shooter (flywheel) genellikle hangi kontrol türüyle sürülür?', o: ['Açık döngü voltaj', 'Hız kontrolü', 'Konum kontrolü', 'Hiçbiri'], a: 1, e: 'Atışın tutarlı olması için flywheel belirli bir hıza (RPM) getirilir ve orada tutulur.'},
  {q: 'Bir kolun (arm) konumunu ölçmek için neden genellikle mutlak enkoder kullanılır?', o: ['Daha ucuz olduğu için', 'Robot açıldığında kolun gerçek açısını hemen bilmek için', 'Daha hızlı olduğu için', 'Kural gereği'], a: 1, e: 'Göreceli enkoder açılışta 0\'dan başlar; mutlak enkoder ise kolun gerçek açısını hep bilir.'},
  {q: 'Kol yatay konumdayken yerçekimi torku nasıldır?', o: ['Sıfır', 'En büyük', 'Negatif', 'Kolun hızına bağlı'], a: 1, e: 'Tork ∝ cos(θ). Yatayda cos(0)=1 ile en büyük, dikeyde cos(90°)=0.'}
])}
`},
{id: 'u2-motor', t: 'Motorlar ve motor kontrolcüleri', lv: 'B', dk: 10, b: () => `
<p class="lead">FRC robotlarındaki neredeyse her hareket bir elektrik motorundan gelir. Bu takımın standart motoru <strong>Kraken X60</strong>.</p>
<h2>Motor kontrolcüsü nedir?</h2>
<p>Bir motor kendi başına "ne kadar hızlı döneceğini" bilmez; ona aküden ne kadar güç gideceğini ayarlayan bir <strong>motor kontrolcüsü</strong> gerekir. Robot kontrolcüsü (SystemCore) motor kontrolcüsüne CAN üzerinden "%50 güç ver" ya da "şu konuma git" der; motor kontrolcüsü bunu uygular.</p>
${N('info', 'Kraken ve TalonFX', '<p>Kraken X60 ve Kraken X44\'ün içinde <strong>TalonFX</strong> adlı motor kontrolcüsü gömülüdür. Yani ayrı bir kontrolcü kutusu yoktur: motorun kendisi CAN\'e bağlanır ve kodda <code>TalonFX</code> sınıfıyla kontrol edilir. Eski Falcon 500 motorlar da aynı TalonFX\'i kullanır.</p>')}
<h2>Fırçalı ve fırçasız motorlar</h2>
${CARDS([
  ['Fırçasız (brushless)', '<p>Kraken X60, Kraken X44, Falcon 500. Verimli, güçlü, içinde enkoder var. Modern FRC\'nin standardı.</p>'],
  ['Fırçalı (brushed)', '<p>CIM, 775pro, küçük redmotorlar. Eski ve basit. Nadiren, küçük işler için kullanılır.</p>']
])}
<h2>Motor eğrisi: hız, tork, akım</h2>
<p>Bir DC motorun davranışı birkaç sayıyla özetlenir:</p>
${TERMS([
  ['Serbest hız (free speed)', 'Yük yokken ulaşılan en yüksek hız. Kraken X60 için ≈6000 RPM.'],
  ['Durma torku (stall torque)', 'Motor durdurulmuşken üretebildiği en yüksek tork. Kraken X60 için ≈7 N·m (FOC ile ≈9,4).'],
  ['Durma akımı (stall current)', 'Motor zorlanıp durduğunda çektiği akım: yüzlerce amper! Akım limiti koymanın sebebi bu.'],
  ['Redüksiyon (dişli oranı)', 'Motorun yüksek hızını düşürüp torku artırır. 10:1 oran: çıkış 10 kat yavaş, 10 kat güçlü.']
])}
${W('motorcurve', 'Motor eğrisi ve dişli hesaplayıcı')}
<p>Grafikten önemli bir sonuç çıkar: motor <strong>yavaşladıkça daha çok tork üretir ve daha çok akım çeker</strong>. Bir mekanizma sıkışırsa motor durma akımına yaklaşır, ısınır ve sigortaları attırabilir. Yazılımda <strong>akım limiti</strong> koymamızın sebebi budur (Ünite 6).</p>
${N('tip', 'FOC nedir?', '<p><strong>Field Oriented Control</strong>, motoru daha verimli süren bir komütasyon yöntemidir; Kraken\'den yaklaşık %15 daha fazla tepe güç alırsın. CTRE\'de <strong>Phoenix Pro</strong> lisansı gerektirir. Kodda kontrol isteklerinde <code>.withEnableFOC(true)</code> ile açılır.</p>')}
${Q([
  {q: 'Kraken X60 motorunu kodda hangi sınıfla kontrol edersin?', o: ['SparkMax', 'TalonFX', 'VictorSP', 'Kraken'], a: 1, e: 'Kraken X60\'ın içindeki kontrolcü TalonFX\'tir; Phoenix 6 kütüphanesinde TalonFX sınıfıyla kontrol edilir.'},
  {q: 'Bir motor sıkışıp durursa ne olur?', o: ['Akım düşer', 'Akım çok yükselir (durma akımına yaklaşır)', 'Hiçbir şey olmaz', 'Motor ters döner'], a: 1, e: 'Hız sıfıra yaklaştıkça akım durma akımına yaklaşır. Bu yüzden akım limitleri hayati önemdedir.'},
  {q: '6000 RPM serbest hızlı bir motora 20:1 redüksiyon takılırsa çıkış serbest hızı kaçtır?', o: ['120000 RPM', '300 RPM', '6000 RPM', '3000 RPM'], a: 1, e: '6000 / 20 = 300 RPM. Tork ise yaklaşık 20 katına çıkar.'}
])}
`},
{id: 'u2-sensor', t: 'Sensörler', lv: 'B', dk: 9, b: () => `
<p class="lead">Kapalı döngü kontrolün, otomatik davranışın ve otonomun hepsi sensörlere dayanır. Robot neyi ölçebiliyorsa onu kontrol edebilir.</p>
<h2>Enkoderler: dönüşü ölçmek</h2>
${CARDS([
  ['Göreceli (relative) enkoder', '<p>Açılıştan beri kaç tur döndüğünü sayar. Robot açıldığında 0\'dan başlar. Kraken\'in içindeki enkoder bu türdür (ama çok hassastır).</p>'],
  ['Mutlak (absolute) enkoder', '<p>Mevcut açıyı her zaman bilir, güç gidip gelse bile. <strong>CTRE CANcoder</strong> bu türdür: swerve modüllerinde ve kollarda kullanılır.</p>']
])}
<h2>Yaygın sensörler</h2>
${T(['Sensör', 'Ölçtüğü', 'Bağlantı', 'Kullanım'], [
  ['Motor içi enkoder', 'Rotor konumu ve hızı', 'CAN (TalonFX)', 'Elevator, flywheel, sürüş'],
  ['CANcoder', 'Mutlak açı', 'CAN', 'Swerve modül açısı, kol açısı'],
  ['Pigeon 2.0', 'Robot yönü (yaw), eğim, ivme', 'CAN', 'Field-oriented sürüş, odometri'],
  ['SystemCore dahili IMU', 'Robot yönü ve ivme', 'Dahili', 'Gyro alternatifi (2027)'],
  ['Limit switch', 'Mekanizma sona ulaştı mı?', 'Smart I/O (dijital)', 'Elevator alt limiti, sıfırlama (homing)'],
  ['Beam break', 'Işın kesildi mi? (parça var mı?)', 'Smart I/O (dijital)', 'Intake\'te parça algılama'],
  ['CTRE CANrange', 'Mesafe (time-of-flight)', 'CAN', 'Parça algılama, mesafe ölçümü'],
  ['Kamera (Limelight, PhotonVision)', 'AprilTag, hedefler', 'Ethernet/USB', 'Konum tahmini, hedefe hizalama']
])}
${N('y27', 'SystemCore ile değişenler', '<p>roboRIO\'daki 10 DIO + 10 PWM + 4 analog portun yerine SystemCore\'da <strong>6 adet "Smart I/O"</strong> portu var. Her biri yazılımda dijital giriş, dijital çıkış, analog giriş ya da PWM çıkışı olarak ayarlanabilir. SPI ve bazı eski sensör türleri (analog gyro, SPI IMU\'lar) desteklenmiyor. Bu yüzden 2027\'de sensörlerin çoğu <strong>CAN</strong> üzerinden bağlanıyor.</p>')}
<h2>Gyro (IMU) neden bu kadar önemli?</h2>
<p>Swerve robotun "sahanın ilerisi" kavramını bilmesi için hangi yöne baktığını bilmesi gerekir. Bunu gyro sağlar. Gyro hatalıysa field-oriented sürüş ve odometri bozulur. Gyro, robot üzerinde düz ve sağlam monte edilmelidir.</p>
${Q([
  {q: 'Swerve modülünün açısını robot açılır açılmaz bilmek için hangi sensör kullanılır?', o: ['Beam break', 'Göreceli enkoder', 'Mutlak enkoder (CANcoder)', 'Limit switch'], a: 2, e: 'Mutlak enkoder, güç kesilse bile açıyı bilir.'},
  {q: 'Intake\'e parçanın girip girmediğini anlamanın yaygın yolu nedir?', o: ['Gyro', 'Beam break ya da mesafe sensörü', 'Kamera zorunludur', 'Motor sıcaklığı'], a: 1, e: 'Beam break ya da CANrange gibi bir sensör parçanın varlığını algılar. Alternatif olarak motor akımındaki ani artış da kullanılabilir.'},
  {q: 'SystemCore\'da roboRIO\'daki DIO/PWM portlarının yerini ne aldı?', o: ['Hiçbir şey', '6 adet yapılandırılabilir Smart I/O portu', '20 PWM portu', 'Sadece CAN'], a: 1, e: 'Smart I/O portları yazılımda dijital, analog ya da PWM olarak yapılandırılır.'}
])}
`},
{id: 'u2-elektrik', t: 'Elektrik sistemi ve SystemCore', lv: 'B', dk: 11, b: () => `
<p class="lead">Elektrik sistemini anlamak, "robot neden çalışmıyor?" sorusunun yarısını cevaplar. 2027\'den itibaren sistemin merkezinde <strong>SystemCore</strong> var.</p>
${W('electric', 'Elektrik sistemi: güç, CAN ve ağ katmanları')}
<h2>Güç zinciri</h2>
${STEPS([
  ['Akü (12 V)', 'Kurşun-asit akü. Dolu akü ≈12,5–13 V gösterir; yük altında voltaj düşer.'],
  ['Ana sigorta (120 A)', 'Robotun açma/kapama düğmesi ve tüm sistemin ana koruması.'],
  ['PDH (güç dağıtım)', 'Gücü kanallara böler. Her motor kendi sigortalı kanalından beslenir.'],
  ['Cihazlar', 'Motorlar, SystemCore, radyo, sensörler.']
])}
<h2>SystemCore</h2>
<p>SystemCore, FIRST ve Limelight\'ın geliştirdiği, 2027 sezonundan itibaren roboRIO\'nun yerini alan yeni robot kontrolcüsüdür. Yazdığın Java programı bu cihazda çalışır.</p>
${T(['Özellik', 'SystemCore', 'roboRIO 2 (eski)'], [
  ['İşlemci', 'Raspberry Pi CM5, 4 çekirdek Cortex-A76', '2 çekirdek ARM Cortex-A9'],
  ['CAN', '5 adet CAN-FD hattı', '1 CAN 2.0 hattı'],
  ['G/Ç', '6 Smart I/O (dijital/analog/PWM yapılandırılabilir), 2 I2C', '10 DIO, 10 PWM, 4 analog, SPI…'],
  ['Diğer', 'USB, Ethernet, dahili IMU, ekran, LED\'ler', 'USB, Ethernet'],
  ['Yazılım', 'WPILib 2027+', 'WPILib 2026 ve öncesi']
])}
${N('y27', 'Birden fazla CAN hattı', '<p>SystemCore\'un 5 ayrı CAN-FD hattı var. Bu sayede örneğin swerve modüllerini bir hatta, mekanizmaları başka bir hatta koyup yükü bölebilirsin. Kodda bir cihazı oluştururken hangi hatta olduğunu da belirtirsin. Detaylar için WPILib ve CTRE\'nin 2027 dokümanlarına bak; bu konudaki API\'ler alfa/beta sürecinde değişebilir.</p>')}
<h2>CAN veri yolu</h2>
<p>CAN, cihazların aynı iki kablo (sarı CAN-High, yeşil CAN-Low) üzerinden haberleştiği bir veri yoludur. Cihazlar <strong>papatya zinciri</strong> (daisy chain) şeklinde birbirine bağlanır. Bilmen gerekenler:</p>
<ul>
  <li>Her cihazın aynı türde (ör. iki TalonFX) <strong>benzersiz bir CAN ID\'si</strong> olmalı. Farklı türde cihazlar (TalonFX 5 ve CANcoder 5) aynı ID\'yi kullanabilir ama karışıklığı önlemek için çoğu takım her cihaza farklı ID verir.</li>
  <li>Hattın iki ucunda 120 Ω sonlandırma direnci olmalı (SystemCore\'un portlarında dahili sonlandırma var).</li>
  <li>Gevşek bir CAN konnektörü, zincirdeki tüm cihazların kaybolmasına yol açabilir. "Robot sarsılınca motorlar kayboluyor" şikâyetinin sebebi genelde budur.</li>
</ul>
${W('canplan', 'CAN ID planlayıcı: çakışmayı bul ve düzelt')}
<h2>Brownout</h2>
<p>Motorlar aynı anda çok akım çektiğinde akü voltajı düşer. Voltaj çok düşerse kontrolcü kendini korumak için motor çıkışlarını keser: buna <strong>brownout</strong> denir. Maç ortasında robotun bir anlığına "ölmesi" genelde budur. Önlem: akım limitleri, iyi şarj edilmiş akü, sağlam kablolama.</p>
${Q([
  {q: 'Robotun "ana açma/kapama düğmesi" hangisidir?', o: ['PDH', '120 A ana sigorta', 'SystemCore\'un güç düğmesi', 'Radyo'], a: 1, e: 'Ana sigorta hem açma/kapama düğmesi hem de tüm sistemin korumasıdır.'},
  {q: 'Robot sarsılınca birçok CAN cihazı birden kayboluyor. En olası sebep nedir?', o: ['Kod hatası', 'Gevşek bir CAN bağlantısı', 'Akü dolu', 'Kamera arızası'], a: 1, e: 'Zincirdeki gevşek bir bağlantı, sonraki cihazların hepsini etkiler.'},
  {q: 'Brownout nedir?', o: ['Robotun aşırı ısınması', 'Akü voltajı çok düştüğünde kontrolcünün motor çıkışlarını kesmesi', 'CAN hattının kopması', 'Radyonun bağlantıyı kaybetmesi'], a: 1, e: 'Brownout, düşük voltajda sistemin kendini korumasıdır. Akım limitleri bunu önlemenin en iyi yoludur.'},
  {q: 'SystemCore kaç CAN hattına sahiptir?', o: ['1', '2', '5', '10'], a: 2, e: 'SystemCore 5 ayrı CAN-FD hattı sunar.'}
])}
`}
]});
