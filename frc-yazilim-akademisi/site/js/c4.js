/* Ünite 7–8: kontrol teorisi, mekanizmalar */
FRC.unit({n: 7, t: 'Kontrol teorisi', d: 'Açık/kapalı döngü, PID, feedforward, hareket profilleri, SysId karakterizasyonu ve ayar (tuning) rehberi; hepsi simülatörlerle.', lessons: [
{id: 'u7-geribesleme', t: 'Açık ve kapalı döngü kontrol', lv: 'B', dk: 8, b: () => `
<p class="lead">Bir mekanizmayı istediğin yere getirmenin iki yolu var: ne olacağını tahmin edip sabit bir komut vermek (açık döngü) ya da sonucu ölçüp sürekli düzeltmek (kapalı döngü).</p>
${FIG(`<svg viewBox="0 0 760 200" role="img" aria-label="Kapalı döngü kontrol şeması">
<rect width="760" height="200" rx="12" fill="#0f141b"/>
<defs><marker id="ar3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#7f8ca0"/></marker></defs>
<text x="30" y="70" fill="#ffcd6b" font-family="Inter" font-weight="700" font-size="14">Hedef</text>
<path d="M80 65h50" stroke="#7f8ca0" stroke-width="2.5" marker-end="url(#ar3)"/>
<circle cx="150" cy="65" r="17" fill="#141a23" stroke="#2f3b4b" stroke-width="2"/><text x="150" y="70" text-anchor="middle" fill="#e8edf4" font-size="16" font-family="Inter">−</text>
<text x="190" y="52" fill="#9cc4ff" font-family="Inter" font-size="12.5">hata</text>
<path d="M168 65h52" stroke="#7f8ca0" stroke-width="2.5" marker-end="url(#ar3)"/>
<rect x="225" y="40" width="130" height="50" rx="9" fill="#1f5fd1"/><text x="290" y="70" text-anchor="middle" fill="#fff" font-family="Inter" font-weight="700" font-size="14">Kontrolcü</text>
<path d="M355 65h50" stroke="#7f8ca0" stroke-width="2.5" marker-end="url(#ar3)"/><text x="365" y="52" fill="#cdb6ff" font-family="Inter" font-size="12.5">voltaj</text>
<rect x="410" y="40" width="130" height="50" rx="9" fill="#141a23" stroke="#2f3b4b" stroke-width="2"/><text x="475" y="70" text-anchor="middle" fill="#e8edf4" font-family="Inter" font-weight="700" font-size="14">Mekanizma</text>
<path d="M540 65h80" stroke="#7f8ca0" stroke-width="2.5" marker-end="url(#ar3)"/><text x="630" y="70" fill="#7fe8ac" font-family="Inter" font-weight="700" font-size="14">Gerçek konum</text>
<path d="M580 65v80H150v-60" fill="none" stroke="#33d17a" stroke-width="2.5" marker-end="url(#ar3)"/>
<rect x="300" y="128" width="130" height="34" rx="8" fill="#0f141b" stroke="#33d17a"/><text x="365" y="150" text-anchor="middle" fill="#7fe8ac" font-family="Inter" font-size="13">Sensör (enkoder)</text>
</svg>`, 'Kapalı döngü: sensör gerçek değeri ölçer, kontrolcü hedefle arasındaki hataya göre voltajı ayarlar.')}
<h2>Üç yaklaşım</h2>
${CARDS([
  ['Açık döngü', '<p>"8 V ver." Basit ama sonucu bilmez: akü zayıflarsa, yük değişirse, sürtünme artarsa sonuç değişir.</p>'],
  ['Bang-bang', '<p>"Hedefin altındaysan tam güç, üstündeysen kapat." En basit kapalı döngü. Flywheel\'lerde işe yarayabilir; konum kontrolünde salınır.</p>'],
  ['PID + feedforward', '<p>Hataya orantılı, yumuşak ve hassas kontrol. FRC\'de mekanizmaların çoğu böyle kontrol edilir.</p>']
])}
${W('ctrl', 'Flywheel simülatörü: üç yaklaşımı karşılaştır', {plant: 'flywheel', modes: ['open', 'bang', 'pid'], show: ['kV', 'kP'], init: {kV: .12, kP: .3}, mode: 'open'})}
<p>Simülatörde şunları dene:</p>
<ul>
  <li><strong>Açık döngü:</strong> 70 rps hedef için voltajı ayarla. Sonra "Top atıldı"ya bas: hız düşer ve kendi kendine toparlanamaz (hedefi bilmiyor).</li>
  <li><strong>Bang-bang:</strong> Hıza hızlıca çıkar ve atıştan sonra hızlıca toparlanır; ama voltaj grafiği sürekli 0 ile 12 arasında zıplar.</li>
  <li><strong>PID + FF:</strong> kV ile hıza "neredeyse" ulaşılır, kP kalan hatayı düzeltir. Yumuşak ve kararlı.</li>
</ul>
${Q([
  {q: 'Açık döngü kontrolün temel zayıflığı nedir?', o: ['Çok karmaşık olması', 'Sonucu ölçmediği için bozulmaları (akü, yük, sürtünme) düzeltememesi', 'Sensör gerektirmesi', 'Çok yavaş olması'], a: 1, e: 'Açık döngü geri besleme almaz; dış etkileri fark edemez.'},
  {q: 'Kapalı döngü kontrol için mutlaka ne gerekir?', o: ['Kamera', 'Kontrol edilen büyüklüğü ölçen bir sensör', 'İki motor', 'Phoenix Pro'], a: 1, e: 'Ölçemediğin şeyi kapalı döngüyle kontrol edemezsin.'}
])}
`},
{id: 'u7-pid', t: "PID'yi anlamak", lv: 'O', dk: 12, b: () => `
<p class="lead">PID, hatayı (hedef − gerçek) kullanarak motor çıkışını hesaplayan üç terimin toplamıdır. Formülden önce sezgiyi yakalayalım.</p>
${FIG(`<svg viewBox="0 0 760 90" role="img" aria-label="PID formülü"><rect width="760" height="90" rx="12" fill="#0f141b"/><text x="380" y="55" text-anchor="middle" fill="#e8edf4" font-family="JetBrains Mono" font-size="20">çıkış = <tspan fill="#3b8cff">kP·hata</tspan> + <tspan fill="#b18cff">kI·∫hata dt</tspan> + <tspan fill="#33d17a">kD·(d hata / dt)</tspan></text></svg>`)}
${CARDS([
  ['<span style="color:#3b8cff">P: orantısal</span>', '<p>"Ne kadar uzaktaysan o kadar it." Hata büyükse büyük çıkış, hedefe yaklaştıkça küçülür. Çok büyük kP salınıma, çok küçük kP yavaşlığa yol açar.</p>'],
  ['<span style="color:#b18cff">I: integral</span>', '<p>"Uzun süredir az da olsa hata varsa itmeyi artır." Kalıcı hatayı yok eder ama aşım ve salınım yaratabilir. FRC\'de genelde gerekmez: feedforward daha iyi çözer.</p>'],
  ['<span style="color:#33d17a">D: türev</span>', '<p>"Hedefe hızla yaklaşıyorsan fren yap." Hatanın değişim hızına tepki verir, aşımı ve salınımı söndürür. Gürültülü sensörde titremeye yol açabilir.</p>']
])}
${W('ctrl', 'Elevator PID simülatörü (henüz feedforward yok)', {plant: 'elevator', modes: ['pid'], show: ['kP', 'kI', 'kD'], init: {kP: 8}})}
<h2>Deneyler</h2>
${STEPS([
  ['Sadece P', 'kP=8 iken elevator hedefin altında kalıyor. Neden? Yerçekimini yenmek için voltaj gerekir; P ise sadece hata varken voltaj üretir. Hata sıfıra yaklaştıkça voltaj yerçekimini yenemez: <strong>kalıcı hata</strong>.'],
  ['kP\'yi büyüt', 'kP\'yi 50\'ye çıkar: kalıcı hata küçülür ama hedefe giderken aşım ve salınım başlar.'],
  ['kD ekle', 'kP=50 iken kD\'yi 2–4 arası yap: salınım söner, hareket daha "kritik sönümlü" olur.'],
  ['kI dene', 'kI\'yi 5–10 yap: kalıcı hata zamanla kaybolur ama aşım artar. Bir sonraki derste aynı sorunu feedforward\'ın çok daha temiz çözdüğünü göreceksin.']
])}
${N('info', 'Birimler önemli', '<p>Phoenix 6\'da <code>PositionVoltage</code> için kP\'nin birimi <strong>volt / mekanizma turu</strong>dur. kP=30, "1 tur hata varsa 30 V iste" demektir (çıkış 12 V ile sınırlanır). Bu yüzden oran ayarı (SensorToMechanismRatio) değişirse kP de değişmelidir.</p>')}
<h2>WPILib PIDController</h2>
<p>Motor içi PID dışında, robot seviyesindeki kontrol için WPILib\'in kendi PID sınıfı vardır. Örneğin robotun bir açıya dönmesi:</p>
${C(`
private final PIDController headingPid = new PIDController(5.0, 0.0, 0.2);

public HeadingController() {
  headingPid.enableContinuousInput(-Math.PI, Math.PI);   // açılar için: 179° ile -179° yan yana
  headingPid.setTolerance(Units.degreesToRadians(2));
}

double omega = headingPid.calculate(currentHeadingRad, targetHeadingRad);   // rad/s
boolean done = headingPid.atSetpoint();
`)}
${Q([
  {q: 'Elevator\'da sadece P kullanınca hedefin hep biraz altında kalıyor. Sebep nedir?', o: ['kP çok büyük', 'Yerçekimini yenmek için sabit bir voltaj gerekiyor; P bu voltajı ancak hata varken üretebiliyor', 'Sensör bozuk', 'kD eksik'], a: 1, e: 'Kalıcı hata. Çözüm: yerçekimi feedforward\'ı (kG).'},
  {q: 'Mekanizma hedefin etrafında salınıyor. İlk ne denenir?', o: ['kP\'yi artırmak', 'kP\'yi azaltmak ya da kD eklemek', 'kI eklemek', 'Akım limitini kaldırmak'], a: 1, e: 'Salınım genellikle fazla kP ya da yetersiz sönümleme (kD) demektir.'},
  {q: 'enableContinuousInput(-π, π) neden kullanılır?', o: ['Hızı artırmak için', 'Açılarda 179° ile -179°\'nin yan yana olduğunu PID\'e anlatmak için', 'I terimini kapatmak için', 'Gürültüyü azaltmak için'], a: 1, e: 'Aksi halde PID, 2° uzaktaki hedef için 358° döner.'}
])}
`},
{id: 'u7-ff', t: 'Feedforward: kS, kV, kA, kG', lv: 'O', dk: 12, b: () => `
<p class="lead">PID hataya tepki verir; feedforward ise hata oluşmadan önce gereken voltajı <strong>fizik modelinden</strong> tahmin eder. İyi bir feedforward varken PID sadece küçük düzeltmeler yapar.</p>
<h2>Motor modeli</h2>
<p>Bir DC motorlu mekanizma için gereken voltaj yaklaşık olarak:</p>
${FIG(`<svg viewBox="0 0 760 90" role="img" aria-label="Feedforward formülü"><rect width="760" height="90" rx="12" fill="#0f141b"/><text x="380" y="55" text-anchor="middle" fill="#e8edf4" font-family="JetBrains Mono" font-size="19">V = <tspan fill="#ffb020">kS·sgn(v)</tspan> + <tspan fill="#ff4f4f">kG</tspan> + <tspan fill="#3b8cff">kV·v</tspan> + <tspan fill="#b18cff">kA·a</tspan></text></svg>`)}
${TERMS([
  ['kS (static)', 'Statik sürtünmeyi yenmek için gereken voltaj. Mekanizmanın kıpırdamaya başladığı en düşük voltaj.'],
  ['kG (gravity)', 'Yerçekimini dengelemek için gereken voltaj. Elevator\'da sabit, kolda kG·cos(θ).'],
  ['kV (velocity)', 'Belirli bir hızı korumak için birim hız başına voltaj. Flywheel\'in ana terimi.'],
  ['kA (acceleration)', 'İvmelenmek için birim ivme başına voltaj. Hareket profilleriyle birlikte kullanılır.']
])}
${W('ctrl', 'Kol simülatörü: kG ile yerçekimini dengele, PID ile hassasla', {plant: 'arm', modes: ['pid'], show: ['kG', 'kP', 'kD'], init: {kG: 0, kP: 8, kD: 0}, challenge: 'Kolu 90°\'ye 1 saniyeden kısa sürede, %5\'ten az aşımla ve 2°\'den az hatayla getir. İpucu: önce kG\'yi kol yatayken hareketsiz kalacak şekilde ayarla.', goal: {t: 1, os: .05, e: 2}})}
<h2>Kolu ayarlamak: adım adım</h2>
${STEPS([
  ['kG\'yi bul', 'kP=0, kD=0 yap. Hedefi 0° (yatay) seç. kG\'yi kol yerinde duracak şekilde artır (gerçekte ≈0,9 V). Hedef 45°\'de de kalıyorsa kG doğru.'],
  ['kP ekle', 'kP\'yi hedefe hızlıca gidip hafif aşım yapacak kadar artır.'],
  ['kD ile sönümle', 'Aşımı kD ile söndür.'],
  ['Test et', '"Dış kuvvet uygula" ile çarpma etkisini dene: kol hızla toparlanmalı.']
])}
<h2>Phoenix 6\'da feedforward</h2>
${C(`
cfg.Slot0.kS = 0.12;   // V
cfg.Slot0.kV = 1.80;   // V / (tur/sn)
cfg.Slot0.kA = 0.10;   // V / (tur/sn²)
cfg.Slot0.kG = 0.90;   // V
cfg.Slot0.GravityType = GravityTypeValue.Arm_Cosine;   // kol: kG·cos(açı)
// Elevator için: GravityTypeValue.Elevator_Static      // sabit kG
cfg.Slot0.kP = 40;
cfg.Slot0.kD = 2;
`)}
${N('warn', 'Arm_Cosine için sıfır noktası', 'Phoenix\'in kG·cos(θ) hesabı, mekanizma konumu 0 iken kolun <strong>yatay</strong> olduğunu varsayar. Kolun sıfırı farklıysa (ör. dikeyde 0) CANcoder ofsetini buna göre ayarla; aksi halde feedforward yanlış yönde çalışır.')}
${W('ctrl', 'Flywheel: kV feedforward gücü', {plant: 'flywheel', modes: ['pid'], show: ['kV', 'kS', 'kP'], init: {kV: 0, kS: 0, kP: .3}})}
<p>Flywheel\'de kV=0.12 civarına getirince hedef hıza kP olmadan bile neredeyse ulaşıldığını gör. Sonra kP ile son hatayı ve atış sonrası toparlanmayı iyileştir.</p>
${Q([
  {q: 'Kol yatayken mi dikken mi daha fazla yerçekimi telafisi gerekir?', o: ['Dikken', 'Yatayken', 'Fark etmez', 'Sadece hareket ederken'], a: 1, e: 'Gereken voltaj kG·cos(θ): yatayda en büyük.'},
  {q: 'Flywheel\'de en önemli feedforward terimi hangisidir?', o: ['kG', 'kV', 'kA', 'kI'], a: 1, e: 'Sabit hızı korumak için gereken voltaj hızla orantılıdır: kV·v.'},
  {q: 'İyi bir feedforward varken PID\'in görevi nedir?', o: ['Tüm işi yapmak', 'Modeldeki küçük hataları ve dış etkileri düzeltmek', 'Hiçbir şey', 'Sadece kalıcı hatayı düzeltmek'], a: 1, e: 'Feedforward işin büyük kısmını yapar; PID küçük farkları kapatır.'}
])}
`},
{id: 'u7-profil', t: 'Hareket profilleri ve Motion Magic', lv: 'O', dk: 10, b: () => `
<p class="lead">Elevator\'a "1,2 m\'ye git" dediğinde PID tam güçle fırlatır: hız ani değişir, mekanizma sarsılır, parça düşebilir. Hareket profili hedefe <strong>planlı</strong> bir yolla gider.</p>
<h2>Yamuk (trapezoid) profil</h2>
<p>Hareket üç aşamadan oluşur: maksimum ivmeyle hızlan, maksimum hızda git, maksimum ivmeyle yavaşla. Mesafe kısaysa maksimum hıza hiç ulaşılmaz ve profil <strong>üçgen</strong> olur.</p>
${W('profile', 'Yamuk hareket profili: mesafe, hız ve ivme limitlerini değiştir')}
<h2>Motion Magic</h2>
<p>CTRE\'nin <strong>Motion Magic</strong>\'i, profili motorun içinde üretir ve her adımda PID + feedforward ile takip eder. Sen sadece hedefi verirsin:</p>
${C(`
var mm = cfg.MotionMagic;
mm.MotionMagicCruiseVelocity = 3.0;   // tur/sn (mekanizma)
mm.MotionMagicAcceleration = 8.0;     // tur/sn²
mm.MotionMagicJerk = 80.0;            // tur/sn³ (0 = yamuk, >0 = S-eğrisi)

// Kullanım
private final MotionMagicVoltage mmReq = new MotionMagicVoltage(0);
motor.setControl(mmReq.withPosition(targetRot));
`)}
${TERMS([
  ['Cruise velocity', 'Profilin maksimum hızı. Motorun serbest hızının ≈%80\'inden fazla olmasın, yoksa takip edemez.'],
  ['Acceleration', 'Maksimum ivme. Büyük değer = hızlı ama sert hareket.'],
  ['Jerk', 'İvmenin değişim hızı. Sıfırdan büyükse köşeler yumuşar (S-eğrisi): daha az sarsıntı.'],
  ['Motion Magic Expo', 'Hız/ivme yerine kV ve kA ile tanımlanan, motor fiziğine uygun üstel profil. Mekanizmanın gerçekten yapabileceği en hızlı hareketi verir.']
])}
${N('tip', 'WPILib karşılığı', 'Motor dışında profil gerektiğinde (ör. robotu bir açıya döndürmek) WPILib\'in <code>TrapezoidProfile</code> ve <code>ProfiledPIDController</code> sınıfları aynı fikri uygular.')}
${Q([
  {q: 'Kısa bir mesafede profil neden üçgen olur?', o: ['Hata olduğu için', 'Maksimum hıza ulaşmadan yavaşlamaya başlamak gerektiği için', 'İvme sıfır olduğu için', 'Jerk yüzünden'], a: 1, e: 'Hızlanma ve yavaşlama mesafeleri toplamı yolu aşıyorsa sabit hız aşaması olmaz.'},
  {q: 'MotionMagicJerk sıfırdan büyük yapılırsa ne olur?', o: ['Hareket daha sarsıntılı olur', 'İvme geçişleri yumuşar (S-eğrisi)', 'Hız limiti kalkar', 'Hiçbir şey'], a: 1, e: 'Jerk limiti ivmenin aniden değişmesini engeller.'}
])}
`},
{id: 'u7-sysid', t: 'SysId ile karakterizasyon', lv: 'I', dk: 11, b: () => `
<p class="lead">kS, kV, kA ve kG\'yi deneme-yanılmayla bulmak yerine ölçebilirsin. <strong>SysId</strong>, mekanizmayı kontrollü voltajlarla sürüp veriden bu sabitleri hesaplar.</p>
<h2>Testler</h2>
${CARDS([
  ['Quasistatic', '<p>Voltaj yavaş yavaş artırılır (ör. 1 V/sn). Mekanizma hep sabit hıza yakındır: ivme ≈ 0. Buradan kS ve kV (ve kG) çıkar.</p>'],
  ['Dynamic', '<p>Ani sabit voltaj verilir (ör. 4–7 V). Mekanizma hızla ivmelenir. Buradan kA çıkar.</p>']
])}
<p>Her test ileri ve geri yönde yapılır: toplam 4 test. Elevator ve kol için testler fiziksel limitlere çarpmadan bitmeli.</p>
<h2>CTRE ile SysId rutini</h2>
${C(`
private final VoltageOut sysIdReq = new VoltageOut(0);

private final SysIdRoutine routine = new SysIdRoutine(
    new SysIdRoutine.Config(
        null,                    // varsayılan rampa: 1 V/sn
        Volts.of(4),             // dynamic test voltajı
        null,                    // varsayılan zaman aşımı
        state -> SignalLogger.writeString("SysIdState", state.toString())),
    new SysIdRoutine.Mechanism(
        volts -> motor.setControl(sysIdReq.withOutput(volts.in(Volts))),
        null,                    // loglama SignalLogger ile yapılıyor
        this));

public Command sysIdQuasistatic(SysIdRoutine.Direction dir) { return routine.quasistatic(dir); }
public Command sysIdDynamic(SysIdRoutine.Direction dir) { return routine.dynamic(dir); }
`, 'Elevator.java')}
${C(`
// Sadece test için ayrı bir kumandaya bağla
testCtrl.a().whileTrue(elevator.sysIdQuasistatic(Direction.kForward));
testCtrl.b().whileTrue(elevator.sysIdQuasistatic(Direction.kReverse));
testCtrl.x().whileTrue(elevator.sysIdDynamic(Direction.kForward));
testCtrl.y().whileTrue(elevator.sysIdDynamic(Direction.kReverse));
testCtrl.leftBumper().onTrue(Commands.runOnce(SignalLogger::start));
testCtrl.rightBumper().onTrue(Commands.runOnce(SignalLogger::stop));
`, 'RobotContainer: test bağlamaları')}
${STEPS([
  ['Logu başlat', 'SignalLogger\'ı başlat. Mekanizmayı güvenli bir başlangıç konumuna getir.'],
  ['Dört testi koş', 'Her butonu, mekanizma limite yaklaşana kadar basılı tut, sonra bırak. Konumu her test arasında sıfırla.'],
  ['Logu durdur ve dışa aktar', 'Tuner X ile robottaki .hoot log dosyasını indirip WPILog formatına çevir.'],
  ['SysId aracında analiz', 'WPILib SysId aracında logu aç, test durumu (SysIdState), konum, hız ve voltaj sinyallerini eşle. Mekanizma tipini seç (Elevator/Arm/Simple).'],
  ['Değerleri gir', 'Çıkan kS, kV, kA, kG değerlerini Slot0\'a yaz. Önerilen kP/kD\'yi başlangıç noktası olarak kullan.']
])}
${N('y27', '2027 notu', 'WPILib 2027 alfa sürümleri Commands v3 ile uyumlu bir <code>SysIdRoutine</code> da ekledi. Yukarıdaki örnek v2 komutlarıyla çalışır.')}
${N('warn', 'Güvenlik', 'SysId testlerinde mekanizma tam güce yakın hareket edebilir. Elevator ve kolda yazılımsal limitler açık olsun, birisi her zaman disable\'a hazır beklesin.')}
${Q([
  {q: 'kA değeri hangi testten elde edilir?', o: ['Quasistatic', 'Dynamic', 'İkisi de değil', 'Elle ölçülür'], a: 1, e: 'İvme bilgisi, ani voltajla yapılan dynamic testten gelir.'},
  {q: 'Quasistatic testte voltaj neden yavaş artırılır?', o: ['Motor yanmasın diye', 'İvmeyi ≈0 tutup kS ve kV\'yi ivmeden bağımsız ölçmek için', 'Log dosyası küçük olsun diye', 'Kural gereği'], a: 1, e: 'Yavaş rampada mekanizma neredeyse sabit hızdadır; voltaj ile hız arasındaki ilişki doğrudan görülür.'}
])}
`},
{id: 'u7-ayar', t: 'PID ayarlama rehberi', lv: 'O', dk: 9, b: () => `
<p class="lead">Gerçek robotta ayar yapmak bir süreçtir. Rastgele sayı denemek yerine bu sırayı izle.</p>
${STEPS([
  ['Mekanik ve yön kontrolü', 'Motor yönü, enkoder yönü ve oran doğru mu? 10 cm hareket = 10 cm okuma? Bunlar yanlışsa hiçbir PID çalışmaz.'],
  ['Feedforward', 'SysId ile ya da elle kS/kG\'yi bul. Kol/elevator kendi kendine yerinde durabilmeli.'],
  ['Profil limitleri', 'Motion Magic hız/ivme değerlerini mekanizmanın gerçekten yapabileceği değerlere ayarla (önce düşük başla).'],
  ['kP', 'Küçük başla, takip hatası kabul edilebilir olana kadar artır. Salınım başlarsa geri çek.'],
  ['kD', 'Aşım ya da titreme varsa küçük kD ekle.'],
  ['Telemetri ile doğrula', 'Hedef ve gerçek konumu aynı grafikte çiz (AdvantageScope ya da Tuner X Plot). Gözle değil grafikle karar ver.']
])}
<h2>Belirti → sebep tablosu</h2>
${T(['Belirti', 'Olası sebep', 'Ne yap?'], [
  ['Hedefin hep biraz altında/üstünde duruyor', 'kG ya da kS eksik', 'Feedforward\'ı artır; kI\'ye koşma'],
  ['Hedef etrafında salınım', 'kP çok büyük, kD yetersiz', 'kP\'yi azalt, kD ekle'],
  ['Hedefe çok yavaş gidiyor', 'kP küçük ya da profil limitleri düşük', 'kP\'yi ya da cruise velocity/acceleration\'ı artır'],
  ['Yüksek frekanslı titreme, ses', 'kD fazla ya da sensör gürültülü', 'kD\'yi azalt'],
  ['Mekanizma hareket etmiyor ama akım yüksek', 'Sıkışma, limit, yanlış yön', 'Hemen disable! Mekaniği ve yönü kontrol et'],
  ['Bazen doğru, bazen yanlış konuma gidiyor', 'Enkoder sıfırı kayıyor, kayış/zincir atlıyor', 'Homing rutini, mutlak enkoder, mekanik kontrol'],
  ['Robot üzerinde farklı, simülasyonda iyi', 'Gerçek sürtünme/kütle farklı', 'SysId\'i gerçek robotta tekrarla']
])}
${N('tip', 'Canlı ayar', 'Her değişiklikte yeniden deploy etmek yerine, değerleri Phoenix Tuner X\'in konfigürasyon ekranından ya da dashboard\'dan canlı değiştirip deneyebilirsin. İyi değeri bulunca <strong>koda yazmayı unutma</strong>: robot yeniden başlayınca koddaki değer uygulanır.')}
${Q([
  {q: 'Elevator hedefe ulaşıyor ama sonra yavaşça aşağı kayıyor. İlk şüphelenilecek şey?', o: ['kD çok büyük', 'kG yetersiz', 'kP çok büyük', 'Profil çok hızlı'], a: 1, e: 'Yerçekimi telafisi yetersizse mekanizma aşağı kayar; P bunu ancak hata büyüyünce fark eder.'},
  {q: 'PID ayarına başlamadan önce mutlaka ne doğrulanmalı?', o: ['Dashboard renkleri', 'Motor yönü, enkoder yönü ve dişli oranı', 'Kumanda modeli', 'Git dalı'], a: 1, e: 'Temel ölçümler yanlışsa ayar boşa gider.'}
])}
`}
]});

FRC.unit({n: 8, t: 'Mekanizmalar', d: 'Intake, elevator, arm ve shooter subsystem\'lerini uçtan uca yazmak; homing, interpolasyon tabloları ve superstructure durum makineleri.', lessons: [
{id: 'u8-intake', t: 'Intake ve parça algılama', lv: 'B', dk: 9, b: () => `
<p class="lead">Intake en basit mekanizma gibi görünür ama maçın kaderini belirler: parçayı hızlı almalı, içeride tutmalı ve aldığını robota bildirmelidir.</p>
<h2>Parçayı nasıl algılarız?</h2>
${T(['Yöntem', 'Artı', 'Eksi'], [
  ['Beam break (ışın kesici)', 'Basit, hızlı, güvenilir', 'Kablolama ve hizalama gerekir'],
  ['CANrange (mesafe sensörü)', 'CAN üzerinden, ayarlanabilir eşik', 'Yansıtıcı yüzeylerde dikkat'],
  ['Motor akımı', 'Ek sensör gerekmez', 'Gürültülü; debounce şart, yanlış algılama riski']
])}
<h2>Intake subsystem\'i</h2>
${C(`
public class Intake extends SubsystemBase {
  private final TalonFX roller = new TalonFX(IntakeConstants.ROLLER_ID);
  private final CANrange sensor = new CANrange(IntakeConstants.CANRANGE_ID);
  private final VoltageOut volts = new VoltageOut(0);

  /** Parça var mı? Titremeyi önlemek için 60 ms debounce. */
  public final Trigger hasPiece =
      new Trigger(() -> sensor.getIsDetected().getValue()).debounce(0.06);

  public Intake() {
    var cfg = new TalonFXConfiguration();
    cfg.MotorOutput.NeutralMode = NeutralModeValue.Brake;
    cfg.CurrentLimits.StatorCurrentLimit = 50;
    cfg.CurrentLimits.StatorCurrentLimitEnable = true;
    roller.getConfigurator().apply(cfg);
    setDefaultCommand(holdOrStop());
  }

  /** Parça gelene kadar topla, gelince kısa süre daha çek ve dur. */
  public Command intake() {
    return run(() -> set(9.0))
        .until(hasPiece)
        .andThen(run(() -> set(3.0)).withTimeout(0.1))
        .withName("Intake");
  }

  /** Parça içerideyse hafifçe tut, yoksa dur. */
  public Command holdOrStop() {
    return run(() -> set(hasPiece.getAsBoolean() ? 0.8 : 0.0)).withName("IntakeIdle");
  }

  public Command eject() {
    return run(() -> set(-8.0)).withTimeout(0.4).withName("Eject");
  }

  private void set(double v) { roller.setControl(volts.withOutput(v)); }
}
`)}
${N('tip', 'Sürücü geri bildirimi', '<p>Parça alındığında kumandayı titretmek ya da LED\'leri yeşile çevirmek sürücünün işini çok kolaylaştırır: <code>intake.hasPiece.onTrue(rumbleCommand)</code>. Sürücü robota bakmadan parçayı aldığını bilir.</p>')}
<h2>Akım tabanlı algılama</h2>
${C(`
// Parça rollere sıkışınca stator akımı yükselir
Trigger stalled = new Trigger(() -> roller.getStatorCurrent().getValueAsDouble() > 35)
    .debounce(0.15);   // motor başlarken oluşan kısa akım sıçramasını yok say
`)}
${Q([
  {q: 'Akım tabanlı algılamada neden debounce gerekir?', o: ['Motor başlarken kısa süreli yüksek akım çeker ve yanlış algılamaya yol açar', 'Akım ölçülemez', 'Kod daha hızlı olsun diye', 'Gerekmez'], a: 0, e: 'Kalkış akımı kısa bir sıçrama yapar; debounce koşulun bir süre kararlı kalmasını bekler.'},
  {q: 'Intake\'in default command\'ı parça içerideyken neden küçük bir voltaj veriyor?', o: ['Motoru ısıtmak için', 'Parçanın kayıp düşmemesi için hafifçe tutmak', 'Sensörü kalibre etmek için', 'Gereksiz'], a: 1, e: 'Düşük bir tutma voltajı, çarpışmalarda parçanın düşmesini önler.'}
])}
`},
{id: 'u8-elevator', t: 'Elevator: yükseklik kontrolü ve homing', lv: 'O', dk: 12, b: () => `
<p class="lead">Elevator, yerçekimine karşı çalışan bir konum kontrol mekanizmasıdır. Doğru birim dönüşümü, Motion Magic, güvenlik limitleri ve <strong>homing</strong> (sıfırlama) gerektirir.</p>
<h2>Metre ↔ tur</h2>
<p>Elevator bir tambur (drum) ya da dişli-zincirle çekilir. Mekanizma oranını konfigürasyona yazdıktan sonra:</p>
${C(`
// SensorToMechanismRatio = dişli oranı ise getPosition() tambur turu verir
static double rotationsToMeters(double rot) { return rot * 2 * Math.PI * DRUM_RADIUS_M; }
static double metersToRotations(double m)   { return m / (2 * Math.PI * DRUM_RADIUS_M); }
// Kademeli (cascade) elevator\'da son kademe tamburdan 2-3 kat hızlı gider: bunu da hesaba kat!
`)}
<h2>Tam elevator subsystem\'i</h2>
${C(`
public class Elevator extends SubsystemBase {
  private final TalonFX leader = new TalonFX(ElevatorConstants.LEADER_ID);
  private final TalonFX follower = new TalonFX(ElevatorConstants.FOLLOWER_ID);
  private final MotionMagicVoltage mm = new MotionMagicVoltage(0);
  private final VoltageOut volts = new VoltageOut(0);
  private final StatusSignal<Angle> pos = leader.getPosition();
  private double targetM = 0;

  public Elevator() {
    var cfg = new TalonFXConfiguration();
    cfg.MotorOutput.Inverted = InvertedValue.Clockwise_Positive;
    cfg.MotorOutput.NeutralMode = NeutralModeValue.Brake;
    cfg.Feedback.SensorToMechanismRatio = ElevatorConstants.GEAR_RATIO;
    cfg.CurrentLimits.StatorCurrentLimit = 80;
    cfg.CurrentLimits.StatorCurrentLimitEnable = true;
    cfg.Slot0.GravityType = GravityTypeValue.Elevator_Static;
    cfg.Slot0.kG = 0.35; cfg.Slot0.kS = 0.1; cfg.Slot0.kV = 1.1; cfg.Slot0.kP = 25; cfg.Slot0.kD = 0.4;
    cfg.MotionMagic.MotionMagicCruiseVelocity = 5;
    cfg.MotionMagic.MotionMagicAcceleration = 15;
    cfg.SoftwareLimitSwitch.ForwardSoftLimitEnable = true;
    cfg.SoftwareLimitSwitch.ForwardSoftLimitThreshold = metersToRotations(ElevatorConstants.MAX_HEIGHT_M);
    leader.getConfigurator().apply(cfg);
    follower.setControl(new Follower(ElevatorConstants.LEADER_ID, MotorAlignmentValue.Opposed));
    setDefaultCommand(holdPosition());
  }

  public double heightM() { return rotationsToMeters(pos.refresh().getValueAsDouble()); }
  public boolean atTarget() { return Math.abs(heightM() - targetM) < 0.02; }

  public Command goTo(ElevatorLevel level) {
    return runOnce(() -> targetM = level.meters)
        .andThen(run(() -> leader.setControl(mm.withPosition(metersToRotations(targetM)))))
        .until(this::atTarget)
        .withName("Elevator → " + level);
  }

  public Command holdPosition() {
    return run(() -> leader.setControl(mm.withPosition(metersToRotations(targetM))));
  }
}
`)}
<h2>Homing: sıfırı bulmak</h2>
<p>Kraken\'in enkoderi göreceli: robot açıldığında elevator nerede olursa olsun 0 der. Elevator yukarıdayken robot açılırsa soft limitler yanlış yere kayar. Çözüm, açılışta ya da her enable\'da <strong>homing</strong> yapmak:</p>
${C(`
/** Yavaşça aşağı in; motor durunca (akım yükselip hız sıfırlanınca) burası sıfırdır. */
public Command home() {
  return run(() -> leader.setControl(volts.withOutput(-1.5)))
      .until(new Trigger(() -> Math.abs(leader.getVelocity().getValueAsDouble()) < 0.05
                            && leader.getStatorCurrent().getValueAsDouble() > 20).debounce(0.2))
      .finallyDo(() -> { leader.setPosition(0); targetM = 0; })
      .withName("Elevator Home");
}
// Alternatif: alt noktaya bir limit switch koy ve ona değince sıfırla.
`)}
${N('warn', 'Soft limit tuzağı', 'Homing sırasında ters soft limit (0) açıksa motor aşağı inemez! Homing komutu boyunca ters soft limiti geçici olarak devre dışı bırak ya da homing\'i soft limitten önce yap.')}
${FILL(`
public Command goTo(ElevatorLevel level) {
  return runOnce(() -> targetM = level.[[meters]])
      .andThen(run(() -> leader.setControl(mm.withPosition([[metersToRotations]](targetM)))))
      .[[until]](this::atTarget);
}`, 'Elevator komutunu tamamla')}
${Q([
  {q: 'Robot elevator yukarıdayken açıldı ve homing yapılmadı. Ne olur?', o: ['Hiçbir şey', 'Enkoder o yüksekliği 0 sanır; hedefler ve soft limitler kayar, elevator tavana çarpabilir', 'Elevator kendiliğinden iner', 'Kod çöker'], a: 1, e: 'Göreceli enkoder başlangıç konumunu bilemez; homing ya da mutlak sensör şarttır.'},
  {q: 'İki motorlu elevator\'da ikinci motor genelde nasıl sürülür?', o: ['Ayrı bir PID ile', 'Follower request ile lideri takip ederek', 'Hiç sürülmez', 'DutyCycleOut ile'], a: 1, e: 'Follower, ikinci motorun lider ile tam aynı (ya da ters) çıkışı vermesini sağlar.'}
])}
`},
{id: 'u8-arm', t: 'Arm (kol) ve mutlak açı', lv: 'O', dk: 10, b: () => `
<p class="lead">Kol, açıya bağlı yerçekimi torku yüzünden elevator\'dan biraz daha zordur. İyi haber: Phoenix 6, kG·cos(θ) hesabını senin yerine yapar.</p>
${M3('arm', 'Kol modeli: açıyı değiştir, cos(θ) etkisini izle', {h: 360})}
<h2>Mutlak açı: CANcoder + TalonFX</h2>
<p>Kolun açısını açılışta bilmek için CANcoder\'ı kol miline (ya da oranı 1:1 olan bir noktaya) takarsın. TalonFX bu sensörü uzaktan okuyabilir:</p>
${C(`
// CANcoder: sıfır noktası kol yatayken olsun
var cc = new CANcoderConfiguration();
cc.MagnetSensor.MagnetOffset = ArmConstants.CANCODER_OFFSET;    // Tuner X ile ölç
cancoder.getConfigurator().apply(cc);

var cfg = new TalonFXConfiguration();
cfg.Feedback.FeedbackRemoteSensorID = ArmConstants.CANCODER_ID;
cfg.Feedback.FeedbackSensorSource = FeedbackSensorSourceValue.RemoteCANcoder;  // Pro ile: FusedCANcoder
cfg.Feedback.SensorToMechanismRatio = 1.0;   // CANcoder doğrudan kol milinde
cfg.Feedback.RotorToSensorRatio = ArmConstants.GEAR_RATIO;
cfg.Slot0.GravityType = GravityTypeValue.Arm_Cosine;
cfg.Slot0.kG = 0.45; cfg.Slot0.kS = 0.1; cfg.Slot0.kV = 2.0; cfg.Slot0.kP = 60; cfg.Slot0.kD = 1.5;
cfg.MotionMagic.MotionMagicCruiseVelocity = 1.0;     // tur/sn = 360°/sn
cfg.MotionMagic.MotionMagicAcceleration = 3.0;
cfg.SoftwareLimitSwitch.ForwardSoftLimitEnable = true;
cfg.SoftwareLimitSwitch.ForwardSoftLimitThreshold = Units.degreesToRotations(110);
cfg.SoftwareLimitSwitch.ReverseSoftLimitEnable = true;
cfg.SoftwareLimitSwitch.ReverseSoftLimitThreshold = Units.degreesToRotations(-20);
armMotor.getConfigurator().apply(cfg);
`)}
${TERMS([
  ['RemoteCANcoder', 'Motor, konumu doğrudan CANcoder\'dan okur. Basit ama CANcoder\'ın güncelleme hızıyla sınırlı.'],
  ['FusedCANcoder (Pro)', 'Motorun yüksek hızlı iç enkoderini CANcoder\'ın mutlak değeriyle birleştirir: hem hassas hem mutlak.'],
  ['SyncCANcoder (Pro)', 'Açılışta CANcoder\'dan senkronize olur, sonra iç enkoderle devam eder.']
])}
${N('tip', 'Ofseti bulmak', 'Kolu bir su terazisiyle tam yatay tut, Tuner X\'te CANcoder\'ın mutlak konumunu oku ve bu değerin eksisini MagnetOffset olarak yaz. Şimdi yatay = 0.')}
${Q([
  {q: 'Arm_Cosine kullanıldığında kG hangi açıda tam olarak uygulanır?', o: ['90° (dik)', '0° (yatay)', '45°', 'Her açıda aynı'], a: 1, e: 'kG·cos(0) = kG. Bu yüzden 0 yatay olmalı.'},
  {q: 'Kolun açılıştaki açısını bilmek için hangi sensör gerekir?', o: ['Kraken iç enkoderi', 'Mutlak enkoder (CANcoder)', 'Gyro', 'Beam break'], a: 1, e: 'Mutlak enkoder güç kesilse bile açıyı bilir.'}
])}
`},
{id: 'u8-shooter', t: 'Shooter: hız kontrolü ve atış tabloları', lv: 'O', dk: 10, b: () => `
<p class="lead">Shooter (atıcı), parçayı belirli bir hızla fırlatan flywheel\'dir. Tutarlı atış için iki şey gerekir: hızın hedefte olması ve mesafeye göre doğru hızın seçilmesi.</p>
<h2>Hız kontrolü</h2>
${C(`
public class Shooter extends SubsystemBase {
  private final TalonFX flywheel = new TalonFX(ShooterConstants.ID);
  private final VelocityVoltage velReq = new VelocityVoltage(0);
  private final StatusSignal<AngularVelocity> vel = flywheel.getVelocity();
  private double targetRps = 0;

  public Shooter() {
    var cfg = new TalonFXConfiguration();
    cfg.MotorOutput.NeutralMode = NeutralModeValue.Coast;   // flywheel serbest yavaşlasın
    cfg.Slot0.kS = 0.15; cfg.Slot0.kV = 0.12; cfg.Slot0.kP = 0.3;
    cfg.Feedback.SensorToMechanismRatio = 1.0 / 1.5;        // 1:1.5 hızlandırma
    flywheel.getConfigurator().apply(cfg);
  }

  public boolean atSpeed() {
    return targetRps > 0 && Math.abs(vel.refresh().getValueAsDouble() - targetRps) < 2.0;
  }

  public Command spinTo(DoubleSupplier rps) {
    return run(() -> { targetRps = rps.getAsDouble(); flywheel.setControl(velReq.withVelocity(targetRps)); })
        .finallyDo(() -> { targetRps = 0; flywheel.stopMotor(); });
  }
}
`)}
<h2>Mesafeye göre hız: interpolasyon tablosu</h2>
<p>Her mesafe için ideal hızı fizikle hesaplamak zordur. Pratik yöntem: birkaç mesafeden deneme atışı yap, iyi sonuç veren RPM\'leri bir tabloya yaz ve aradaki mesafeler için <strong>doğrusal interpolasyon</strong> kullan.</p>
${W('interp', 'Atış tablosu: mesafeyi değiştir, tabloyu düzenle')}
${C(`
private final InterpolatingDoubleTreeMap rpmTable = new InterpolatingDoubleTreeMap();
{
  rpmTable.put(1.5, 2800.0);
  rpmTable.put(2.5, 3200.0);
  rpmTable.put(3.5, 3700.0);
  rpmTable.put(4.5, 4300.0);
}

double distance = drive.getPose().getTranslation().getDistance(FieldConstants.HUB_CENTER);
double rpm = rpmTable.get(distance);    // ara değerler otomatik interpole edilir
`)}
${N('tip', 'Hareket halinde atış', 'İleri takımlar, robot hareket ederken atış yapmak için robotun hızını da hesaba katar: parçanın uçuş süresi boyunca robotun ne kadar kayacağını tahmin edip hedef noktasını kaydırırlar ("shoot on the move"). Önce sabit atışı mükemmel yap.')}
${Q([
  {q: 'Flywheel için nötr mod genelde neden Coast seçilir?', o: ['Daha hızlı durması için', 'Yüksek hızda ani frenlemenin mekanik zorlanma ve akım sıçraması yaratmaması için', 'Kural gereği', 'Fark etmez'], a: 1, e: 'Ağır, hızlı dönen bir flywheel\'i aniden frenlemek gereksiz stres yaratır.'},
  {q: 'Tabloda 2.5 m → 3200 ve 3.5 m → 3700 RPM var. 3.0 m için interpolasyon ne verir?', o: ['3200', '3450', '3700', '3500'], a: 1, e: 'Tam ortası: (3200 + 3700) / 2 = 3450.'}
])}
`},
{id: 'u8-superstructure', t: 'Durum makineleri ve superstructure', lv: 'I', dk: 11, b: () => `
<p class="lead">Elevator, kol, bilek ve intake birlikte çalıştığında birbirlerine çarpabilirler. Bu mekanizmaları tek bir koordinatör altında toplayan yapıya <strong>superstructure</strong> denir; en temiz kurulumu bir <strong>durum makinesi</strong>dir.</p>
<h2>Neden durum makinesi?</h2>
<ul>
  <li>Kol içerideyken elevator yükselirse uç efektör şasiye çarpabilir.</li>
  <li>Elevator yukarıdayken kol aşağı inerse bumper\'a çarpabilir.</li>
  <li>Sürücü butonlara hızlı ve rastgele basar; robotun her durumdan her duruma güvenle geçmesi gerekir.</li>
</ul>
<p>Durum makinesi, robotun hangi durumda olabileceğini ve hangi geçişlerin <strong>izinli</strong> olduğunu açıkça tanımlar.</p>
${W('statemachine', 'Superstructure durum makinesi: geçişleri dene')}
<h2>Kodda durum makinesi</h2>
${C(`
public enum SuperState {
  STOW(0.0, 90), INTAKE(0.0, -10), HOLD(0.0, 90),
  PREP_L2(0.5, 30), PREP_L4(1.2, 60), SCORE(-1, -1);   // -1: mevcut değeri koru

  final double elevatorM; final double armDeg;
  SuperState(double e, double a) { elevatorM = e; armDeg = a; }
}

public class Superstructure extends SubsystemBase {
  private SuperState state = SuperState.STOW;
  private static final Map<SuperState, Set<SuperState>> ALLOWED = Map.of(
      SuperState.STOW,    Set.of(SuperState.INTAKE, SuperState.HOLD),
      SuperState.INTAKE,  Set.of(SuperState.STOW, SuperState.HOLD),
      SuperState.HOLD,    Set.of(SuperState.PREP_L2, SuperState.PREP_L4, SuperState.STOW),
      SuperState.PREP_L2, Set.of(SuperState.SCORE, SuperState.HOLD, SuperState.PREP_L4),
      SuperState.PREP_L4, Set.of(SuperState.SCORE, SuperState.HOLD, SuperState.PREP_L2),
      SuperState.SCORE,   Set.of(SuperState.STOW));

  public Command request(SuperState next) {
    return Commands.either(
        transitionTo(next),
        Commands.print("Reddedildi: " + state + " → " + next),
        () -> ALLOWED.get(state).contains(next));
  }

  private Command transitionTo(SuperState next) {
    // Güvenli sıra: önce kolu güvenli açıya al, sonra elevator'ı taşı, sonra kolu hedefe getir
    return Commands.sequence(
        arm.goTo(ArmAngle.SAFE),
        elevator.goToMeters(next.elevatorM),
        arm.goToDegrees(next.armDeg),
        Commands.runOnce(() -> state = next));
  }
}
`)}
${N('info', 'Alternatifler', '<p>Bazı takımlar durum makinesi yerine her mekanizmaya "güvenli bölge" kısıtları koyar (ör. elevator 0,3 m\'nin altındaysa kol 20°\'den aşağı inemez). Büyük takımlar her ikisini birlikte kullanır. 2027\'de Commands v3, bildirimsel (declarative) bir durum makinesi API\'si de getiriyor.</p>')}
${Q([
  {q: 'Durum makinesinin superstructure için temel faydası nedir?', o: ['Kodu kısaltmak', 'Sadece güvenli ve tanımlı geçişlere izin vererek çarpışmaları önlemek', 'Motoru hızlandırmak', 'Log tutmak'], a: 1, e: 'Durumlar ve izinli geçişler açıkça tanımlanınca tehlikeli kombinasyonlar oluşamaz.'},
  {q: 'Kol içerideyken elevator\'ı yükseltmek çarpışma yaratıyorsa güvenli geçiş sırası nasıl olmalı?', o: ['Elevator ve kol aynı anda', 'Önce kolu güvenli açıya al, sonra elevator\'ı taşı', 'Önce elevator, sonra kol', 'Sıra önemli değil'], a: 1, e: 'Önce çarpışma riskini kaldıran hareket yapılır.'}
])}
`}
]});
