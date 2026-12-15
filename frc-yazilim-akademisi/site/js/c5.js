/* Ünite 9–12: swerve, konum, görü, otonom */
FRC.unit({n: 9, t: 'Swerve drive', d: 'Swerve modülü, kinematik matematiği, modül optimizasyonu, field-oriented sürüş ve CTRE Swerve Generator ile gerçek kod. Tarayıcıda kendi swerve\'ünü sür.', lessons: [
{id: 'u9-swerve-nedir', t: 'Swerve nasıl çalışır?', lv: 'B', dk: 8, b: () => `
<p class="lead">Swerve robotun her köşesinde, hem dönebilen hem yönlenebilen bir tekerlek modülü vardır. Dört modülün açılarını ve hızlarını doğru seçerek robot her yöne gidebilir ve aynı anda dönebilir.</p>
${M3('module', 'Swerve modülü: açıyı ve hızı değiştir, parçalarına ayır', {h: 380})}
<h2>Modül durumu (SwerveModuleState)</h2>
<p>Yazılım açısından her modülün iki değeri vardır:</p>
${CARDS([
  ['Açı (angle)', '<p>Tekerleğin baktığı yön. Steer motoru <strong>konum kontrolüyle</strong> bu açıya getirilir (CANcoder ile).</p>'],
  ['Hız (speed)', '<p>Tekerleğin yüzey hızı (m/s). Drive motoru <strong>hız kontrolüyle</strong> bu hıza getirilir.</p>']
])}
<p>Swerve kodunun bütün işi şudur: sürücünün istediği robot hareketini (ileri, yana, dönme) dört modül durumuna çevirmek ve her modülü o duruma getirmek. Bu çeviriye <strong>kinematik</strong> denir (bir sonraki ders).</p>
${W('swerve', 'Swerve simülatörü: robotu kendin sür')}
<h2>Modüller ve oranlar</h2>
${T(['Terim', 'Anlamı'], [
  ['MK4i, MK5n, X2/X3 vb.', 'Ticari swerve modül modelleri (SDS, WCP, REV...). Her birinin kendi dişli oranları vardır.'],
  ['Drive oranı (L1/L2/L3)', 'Drive redüksiyonu. Örneğin 6,75:1 (L2). Büyük oran = daha yavaş ama daha güçlü.'],
  ['Steer oranı', 'Steer motoru ile modül dönüşü arasındaki oran (ör. 150/7:1).'],
  ['Coupling (bağlaşım) oranı', 'Bazı modüllerde steer dönünce drive tekerleği de biraz döner; yazılım bunu telafi eder.'],
  ['Modül ofseti', 'Her CANcoder\'ın "tekerlek ileri bakıyor" konumundaki değeri. Kurulumda ölçülür.']
])}
${Q([
  {q: 'Bir swerve modülünün durumu hangi iki değerden oluşur?', o: ['Voltaj ve akım', 'Açı ve hız', 'Konum ve ivme', 'kP ve kD'], a: 1, e: 'SwerveModuleState = açı + hız.'},
  {q: 'Steer motoru hangi kontrol türüyle sürülür?', o: ['Hız kontrolü', 'Konum kontrolü', 'Açık döngü', 'Akım kontrolü'], a: 1, e: 'Steer, modülü hedef açıya getirir: konum kontrolü.'}
])}
`},
{id: 'u9-kinematik', t: 'Swerve kinematiği', lv: 'O', dk: 12, b: () => `
<p class="lead">Kinematik, "robot şöyle hareket etsin" isteğini "her tekerlek şu açıda, şu hızda dönsün" komutuna çeviren matematiktir. Temelinde basit bir vektör toplama yatar.</p>
<h2>ChassisSpeeds: robotun hareketi</h2>
${TERMS([
  ['vx', 'İleri hız (m/s). Robotun önü yönünde.'],
  ['vy', 'Sola hız (m/s). WPILib\'de +Y sol taraftır.'],
  ['ω (omega)', 'Dönüş hızı (rad/s). Saat yönünün tersi pozitiftir.']
])}
<h2>Her modülün hızı = öteleme + dönme</h2>
<p>Robot dönerken her modül, robot merkezine göre konumuna dik (teğet) bir yönde hareket eder. Dönmeden gelen hız, modülün merkeze uzaklığıyla orantılıdır: <code>v_dönme = ω × r</code>. Modülün nihai hızı, robotun öteleme hızı ile bu dönme hızının <strong>vektör toplamı</strong>dır:</p>
${FIG(`<svg viewBox="0 0 760 80" role="img" aria-label="Modül hız formülü"><rect width="760" height="80" rx="12" fill="#0f141b"/><text x="380" y="48" text-anchor="middle" fill="#e8edf4" font-family="JetBrains Mono" font-size="17">v_modül = (<tspan fill="#3b8cff">vx</tspan> − <tspan fill="#ff4f4f">ω·y</tspan>,  <tspan fill="#3b8cff">vy</tspan> + <tspan fill="#ff4f4f">ω·x</tspan>)   →   açı = atan2, hız = uzunluk</text></svg>`)}
${W('kin', 'Kinematik görselleştirici: vx, vy ve ω\'yı değiştir')}
<h2>Doyum (desaturation)</h2>
<p>Hızlı ileri giderken aynı anda hızlı dönmek istersen bazı modüllerin hesaplanan hızı motorun yapabileceğinden fazla çıkar. <code>desaturateWheelSpeeds</code> tüm modüllerin hızını <strong>aynı oranda</strong> küçültür: böylece hareketin yönü bozulmaz, sadece yavaşlar. Görselleştiricide vx=4, ω=6 yapıp kutuyu aç/kapa.</p>
${C(`
// Modüllerin robot merkezine göre konumları (metre)
SwerveDriveKinematics kinematics = new SwerveDriveKinematics(
    new Translation2d( 0.28,  0.28),   // ön sol
    new Translation2d( 0.28, -0.28),   // ön sağ
    new Translation2d(-0.28,  0.28),   // arka sol
    new Translation2d(-0.28, -0.28));  // arka sağ

ChassisSpeeds speeds = new ChassisSpeeds(2.0, 0.0, 1.5);   // vx, vy, ω
SwerveModuleState[] states = kinematics.toSwerveModuleStates(speeds);
SwerveDriveKinematics.desaturateWheelSpeeds(states, 4.5);   // maks 4.5 m/s

// Ters yön: modül durumlarından robot hızı (odometri bunu kullanır)
ChassisSpeeds measured = kinematics.toChassisSpeeds(states);
`)}
${N('info', 'CTRE kullanırken', 'CTRE\'nin swerve kütüphanesi bu hesaplamaları senin için motor içi kontrolle birlikte yapar. Yine de kinematiği anlamak, hata ayıklarken ("neden bu modül ters bakıyor?") ve otonomu anlamak için şarttır.')}
${Q([
  {q: 'Robot yerinde dönüyorsa (vx=vy=0, ω>0) modüller hangi yöne bakar?', o: ['Hepsi ileri', 'Hepsi yana', 'Her biri robot merkezine olan yarıçapa dik (teğet) yönde', 'Rastgele'], a: 2, e: 'Saf dönmede her modül bir çember üzerinde, teğet yönde hareket eder.'},
  {q: 'desaturateWheelSpeeds ne yapar?', o: ['En hızlı modülü kırpar, diğerlerini bırakır', 'Tüm modül hızlarını aynı oranda küçültüp hareket yönünü korur', 'Açıları değiştirir', 'Robotu durdurur'], a: 1, e: 'Orantılı ölçekleme hareketin şeklini korur.'},
  {q: 'WPILib koordinatlarında vy pozitifse robot hangi yöne gider?', o: ['Sağa', 'Sola', 'Geri', 'Yukarı'], a: 1, e: 'WPILib: +X ileri, +Y sol, saat yönünün tersi pozitif.'}
])}
`},
{id: 'u9-optimize', t: 'Modül optimizasyonu ve field-oriented sürüş', lv: 'O', dk: 10, b: () => `
<p class="lead">İki küçük fikir swerve sürüşü kullanılabilir hale getirir: modüllerin asla 90°\'den fazla dönmemesi ve sürücünün robota değil sahaya göre sürmesi.</p>
<h2>Optimizasyon: 180° dönme, tersine çevir</h2>
<p>Bir modül 10° bakarken 170°\'ye gitmesi istenirse 160° dönmek yerine 20° dönüp tekerleği <strong>ters</strong> çevirebilir: sonuç aynı hareket. Bu sayede hiçbir modül 90°\'den fazla dönmez.</p>
${W('optimize', 'Modül optimizasyonu')}
${C(`
// WPILib 2025+ (örnek modül kodu)
SwerveModuleState desired = ...;
Rotation2d current = getSteerAngle();
desired.optimize(current);      // gerekirse açıyı 180° çevirir, hızı ters yapar
desired.cosineScale(current);   // modül henüz hedef açıda değilse hızı azaltır
`)}
${TERMS([
  ['Cosine compensation', 'Modül hedef açıya henüz varmadıysa, hızını cos(açı hatası) ile çarparak yanlış yöne itmeyi azaltır.']
])}
<h2>Robot-oriented ve field-oriented</h2>
${CARDS([
  ['Robot-oriented', '<p>Joystick\'i ileri itince robot <strong>kendi önüne</strong> gider. Robot sürücüye bakarken ileri itersen robot sürücüye doğru gelir: kafa karıştırıcı.</p>'],
  ['Field-oriented', '<p>Joystick\'i ileri itince robot, robot nereye bakarsa baksın <strong>sahanın ilerisine</strong> (sürücüden uzağa) gider. Rekabetçi swerve robotların neredeyse hepsi böyle sürülür.</p>']
])}
<p>Field-oriented için robotun yönünü (gyro) bilmek ve joystick vektörünü bu açı kadar döndürmek gerekir:</p>
${C(`
// Sahaya göre istenen hız → robota göre hız
ChassisSpeeds robotRel = ChassisSpeeds.fromFieldRelativeSpeeds(
    vxField, vyField, omega, gyro.getRotation2d());
`)}
${N('warn', 'Gyro sıfırı ve ittifak', '<p>Field-oriented sürüşte "ileri" gyro\'nun 0 açısıdır. Sürücüye bir "gyro sıfırla" butonu ver (robotu sürücüden uzağa baktırıp bas). Ayrıca kırmızı ittifakta sahanın "ilerisi" mavinin tersidir: CTRE\'de <code>setOperatorPerspectiveForward</code> ile ittifaka göre ayarlanır.</p>')}
${W('swerve', 'Field-oriented ve robot-oriented farkını dene: robotu döndür, sonra ileri it')}
${Q([
  {q: 'Optimizasyon sayesinde bir modül en fazla kaç derece döner?', o: ['45°', '90°', '180°', '360°'], a: 1, e: '90°\'den fazla dönmesi gerekiyorsa tersine çevirip daha kısa yoldan gider.'},
  {q: 'Field-oriented sürüş için hangi sensör zorunludur?', o: ['Beam break', 'Gyro (IMU)', 'Limit switch', 'Kamera'], a: 1, e: 'Robotun sahaya göre yönünü bilmek için gyro gerekir.'}
])}
`},
{id: 'u9-ctre', t: 'CTRE Swerve Generator ile swerve', lv: 'O', dk: 12, b: () => `
<p class="lead">Swerve kodunu sıfırdan yazmak öğreticidir ama yarışmada tekerleği yeniden icat etmeye gerek yok. CTRE\'nin Tuner X\'teki <strong>Swerve Project Generator</strong>\'ı, donanımına özel, test edilmiş bir swerve kodu üretir.</p>
<h2>Üretme adımları</h2>
${STEPS([
  ['Tuner X → Mechanisms → Swerve Project Generator', 'Robota bağlıyken aç. Modül tipini (ör. MK4i L2), motor tiplerini (Kraken X60) ve gyro\'yu (Pigeon 2) seç.'],
  ['Cihazları eşle', 'Her modül için drive TalonFX, steer TalonFX ve CANcoder\'ı listeden seç. Blink ile doğrula.'],
  ['Modül yönlerini doğrula', 'Araç her modülü sırayla döndürür; yön ve sıranın doğru olduğunu onayla.'],
  ['Ofsetleri ölç', 'Tüm tekerlekleri düz ileri hizala (bir cetvel kullan), CANcoder ofsetlerini kaydet.'],
  ['Projeyi üret', 'Araç, <code>TunerConstants.java</code> ve <code>CommandSwerveDrivetrain.java</code> dahil bir proje (ya da mevcut projeye eklenecek dosyalar) oluşturur.'],
  ['Sürüş testi', 'Düşük hızla ileri, yana ve dönme testleri yap. Sonra hız ve PID ayarlarını gözden geçir.']
])}
<h2>RobotContainer\'da sürüş</h2>
${C(`
private final double maxSpeed = TunerConstants.kSpeedAt12Volts.in(MetersPerSecond);
private final double maxAngular = RotationsPerSecond.of(0.75).in(RadiansPerSecond);

private final SwerveRequest.FieldCentric fieldDrive = new SwerveRequest.FieldCentric()
    .withDeadband(maxSpeed * 0.08)
    .withRotationalDeadband(maxAngular * 0.08)
    .withDriveRequestType(DriveRequestType.OpenLoopVoltage);
private final SwerveRequest.SwerveDriveBrake brake = new SwerveRequest.SwerveDriveBrake();

public final CommandSwerveDrivetrain drivetrain = TunerConstants.createDrivetrain();
private final CommandXboxController driver = new CommandXboxController(0);

private void configureBindings() {
  // Varsayılan: joystick ile field-centric sürüş (lambda → her döngüde güncel değer!)
  drivetrain.setDefaultCommand(drivetrain.applyRequest(() -> fieldDrive
      .withVelocityX(-driver.getLeftY() * maxSpeed)       // ileri (joystick Y ters)
      .withVelocityY(-driver.getLeftX() * maxSpeed)       // sola
      .withRotationalRate(-driver.getRightX() * maxAngular)));

  // X şeklinde kilitle (savunmaya karşı)
  driver.x().whileTrue(drivetrain.applyRequest(() -> brake));

  // Gyro / field-centric yönünü sıfırla
  driver.start().onTrue(drivetrain.runOnce(drivetrain::seedFieldCentric));
}
`, 'RobotContainer.java')}
<h2>Diğer faydalı request\'ler</h2>
${T(['Request', 'Ne yapar?'], [
  ['<code>FieldCentric</code>', 'Sahaya göre sürüş'],
  ['<code>RobotCentric</code>', 'Robota göre sürüş (ör. intake kamerasıyla parçaya yaklaşırken)'],
  ['<code>FieldCentricFacingAngle</code>', 'Sahaya göre sürerken robotu belirli bir açıya baktırır (hedefe kilitlenme)'],
  ['<code>SwerveDriveBrake</code>', 'Tekerlekleri X şeklinde kilitler'],
  ['<code>PointWheelsAt</code>', 'Tekerlekleri bir yöne çevirir (test için)'],
  ['<code>ApplyRobotSpeeds</code>', 'ChassisSpeeds uygular (PathPlanner bunu kullanır)']
])}
${C(`
// Sürücü serbestçe sürerken robot hep hedefe baksın
private final SwerveRequest.FieldCentricFacingAngle aimDrive = new SwerveRequest.FieldCentricFacingAngle()
    .withDriveRequestType(DriveRequestType.OpenLoopVoltage);
// kurucuda: aimDrive.HeadingController.setPID(6, 0, 0.2);

driver.leftTrigger().whileTrue(drivetrain.applyRequest(() -> aimDrive
    .withVelocityX(-driver.getLeftY() * maxSpeed)
    .withVelocityY(-driver.getLeftX() * maxSpeed)
    .withTargetDirection(angleToHub(drivetrain.getState().Pose))));
`, 'Hedefe kilitlenerek sürme')}
${FILL(`
drivetrain.setDefaultCommand(drivetrain.[[applyRequest]](() -> fieldDrive
    .withVelocityX(-driver.getLeftY() * maxSpeed)
    .[[withVelocityY]](-driver.getLeftX() * maxSpeed)
    .withRotationalRate(-driver.[[getRightX]]() * maxAngular)));`, 'Varsayılan sürüş komutunu tamamla', 'Sağ çubuğun yatay ekseni dönüşü kontrol eder.')}
${Q([
  {q: 'Joystick Y ekseni neden eksiyle çarpılır?', o: ['Hata', 'Çoğu kumandada çubuğu ileri itmek negatif Y verir; robotun ileri gitmesi için işaret çevrilir', 'Robot geri gitsin diye', 'Gerekmez'], a: 1, e: 'Kumandalarda ileri = -Y konvansiyonu yaygındır.'},
  {q: 'applyRequest\'e neden lambda (() -> ...) verilir?', o: ['Süs', 'Joystick değerleri her döngüde yeniden okunabilsin diye', 'Daha hızlı derlensin diye', 'CTRE zorunlu kılıyor ama etkisi yok'], a: 1, e: 'Supplier dersindeki kural: değer değil, değeri üreten fonksiyon.'}
])}
`},
{id: 'u9-surucu', t: 'Sürücü kontrolleri: deadband, eğriler, slew', lv: 'B', dk: 8, b: () => `
<p class="lead">Ham joystick değerlerini doğrudan motorlara vermek robotu sürülmesi zor hale getirir. Üç basit işlem sürüşü çok daha hassas ve rahat yapar.</p>
${W('deadband', 'Joystick şekillendirme: deadband, üs ve slew rate')}
${TERMS([
  ['Deadband', 'Çubuk merkezdeyken bile küçük değerler (0,03 gibi) okunur; robot yavaşça kayar. Deadband, küçük değerleri sıfıra çevirir ve kalan aralığı 0–1\'e yeniden ölçekler.'],
  ['Kare / küp eğri', 'Değerin karesini (işaretini koruyarak) almak, düşük hızlarda hassasiyeti artırır: çubuğu yarıya itmek %25 hız verir. Hassas hizalamada sürücünün işini kolaylaştırır.'],
  ['Slew rate limiter', 'Çıkışın saniyede en fazla ne kadar değişebileceğini sınırlar. Ani hızlanmayı, tekerlek kaymasını ve robotun devrilmesini önler; ama tepkiyi biraz geciktirir.']
])}
${C(`
private final SlewRateLimiter xLimiter = new SlewRateLimiter(3.0);   // birim/sn

private double shape(double raw) {
  double v = MathUtil.applyDeadband(raw, 0.08);    // deadband + yeniden ölçekleme
  return Math.copySign(v * v, v);                   // işaret koruyan kare
}

double vx = xLimiter.calculate(shape(-driver.getLeftY())) * maxSpeed;
`)}
${N('tip', 'Sürücüye sor', 'Eğri ve slew değerleri sürücünün tercihidir. Birkaç seçenek hazırla, sürücü pratik yaparken denesin. Hassas mod (ör. tetiğe basılıyken hız %30) da çok sevilir.')}
${N('y27', '2027', 'WPILib 2027\'nin yeni kumanda sınıfları varsayılan bir deadband ile geliyor. Kendi deadband\'ini eklerken bunu iki kez uygulamamaya dikkat et.')}
${Q([
  {q: 'Robot kimse dokunmadan yavaşça kayıyor. En olası çözüm?', o: ['kP artır', 'Joystick\'e deadband uygula', 'Slew rate kaldır', 'Gyro sıfırla'], a: 1, e: 'Merkezdeki küçük çubuk sapmaları deadband ile sıfırlanır.'},
  {q: 'Slew rate limiter\'ın bedeli nedir?', o: ['Maksimum hız düşer', 'Tepki biraz gecikir', 'Robot daha çok kayar', 'Bedeli yoktur'], a: 1, e: 'Değişimi sınırlamak, ani komutların biraz gecikmeyle uygulanması demektir.'}
])}
`}
]});

FRC.unit({n: 10, t: 'Konum ve odometri', d: 'Saha koordinat sistemi, odometri, kayma ve pose estimator ile sensör füzyonu.', lessons: [
{id: 'u10-koordinat', t: 'Saha koordinat sistemi', lv: 'B', dk: 8, b: () => `
<p class="lead">Otonom, hedefe hizalama ve görü, robotun sahada <em>nerede</em> olduğunu bilmeye dayanır. Önce "nerede"nin tanımını yapalım.</p>
<h2>WPILib saha koordinatları</h2>
${STEPS([
  ['Orijin (0, 0)', 'Mavi ittifak duvarının sağ köşesi (mavi sürücü istasyonlarından sahaya bakınca sağ arka köşe). Bu konvansiyon <strong>ittifaktan bağımsızdır</strong>: kırmızıyken de orijin mavi tarafta.'],
  ['+X', 'Mavi duvardan kırmızı duvara doğru.'],
  ['+Y', 'Mavi sürücülerden bakınca sola doğru.'],
  ['Açı (θ)', '0° = +X yönü (kırmızıya bakmak). Saat yönünün tersi pozitif.']
])}
${W('field', 'Koordinat sistemi: robotu yerleştir, kırmızı bakışa geç', {coords: true})}
<h2>İttifak aynalama (flipping)</h2>
<p>Otonom yollarını genelde mavi ittifak için çizersin. Kırmızı ittifakta aynı rutini çalıştırmak için pozlar sahanın merkezine göre aynalanır (ya da döndürülür; saha simetrisine bağlı). PathPlanner ve Choreo bunu otomatik yapar; sen sadece ittifak bilgisini verirsin.</p>
${C(`
boolean isRed = DriverStation.getAlliance().orElse(Alliance.Blue) == Alliance.Red;
Pose2d flipped = isRed ? FlippingUtil.flipFieldPose(bluePose) : bluePose;   // PathPlanner yardımcı sınıfı
`)}
${N('warn', 'Saha simetrisi', 'Bazı yıllarda saha <strong>ayna simetrik</strong>, bazı yıllarda <strong>dönel (rotational) simetrik</strong>tir. Aynalama yöntemi buna göre değişir; sezon başında kontrol et ve kütüphanenin doğru ayarlandığından emin ol.')}
${Q([
  {q: 'Kırmızı ittifaktayken WPILib koordinat orijini nerededir?', o: ['Kırmızı duvarın köşesinde', 'Hâlâ mavi duvarın köşesinde', 'Sahanın ortasında', 'Robotun başladığı yerde'], a: 1, e: 'WPILib "her zaman mavi orijin" konvansiyonunu kullanır.'},
  {q: 'θ = 90° olan robot hangi yöne bakar?', o: ['Kırmızı duvara (+X)', 'Mavi sürücülerin soluna (+Y)', 'Mavi duvara', 'Sağa (−Y)'], a: 1, e: 'Saat yönünün tersine 90°: +Y yönü.'}
])}
`},
{id: 'u10-odometri', t: 'Odometri', lv: 'O', dk: 9, b: () => `
<p class="lead">Odometri, robotun konumunu tekerleklerin ne kadar döndüğünden ve gyro\'dan hesaplamaktır: gözü kapalı adım sayarak nerede olduğunu tahmin etmek gibi.</p>
<h2>Nasıl çalışır?</h2>
${STEPS([
  ['Modül konumlarını oku', 'Her modülün drive mesafesi (metre) ve açısı: <code>SwerveModulePosition</code>.'],
  ['Değişimi hesapla', 'Son döngüden bu yana modüllerin ne kadar ilerlediği → kinematikle robotun hareketi.'],
  ['Gyro ile yönü al', 'Robotun yönü tekerleklerden değil gyro\'dan alınır (çok daha doğru).'],
  ['Pozu güncelle', 'Önceki poza bu küçük hareket eklenir. Her döngüde, sürekli.']
])}
${C(`
SwerveDriveOdometry odometry = new SwerveDriveOdometry(
    kinematics, gyro.getRotation2d(), getModulePositions(), startPose);

@Override
public void periodic() {
  odometry.update(gyro.getRotation2d(), getModulePositions());
}

public Pose2d getPose() { return odometry.getPoseMeters(); }

// CTRE swerve'de bu otomatik ve yüksek frekansta (ayrı bir thread'de) yapılır:
Pose2d pose = drivetrain.getState().Pose;
`)}
<h2>Sorun: hata birikir</h2>
<p>Tekerlekler kayar (hızlanırken, çarpışmada, savunma yerken), ölçümlerde küçük hatalar vardır ve gyro yavaş yavaş kayar. Her döngüdeki küçük hata <strong>birikir</strong>: maçın sonunda odometri birkaç metre yanılıyor olabilir.</p>
${W('odometry', 'Odometri kayması: gürültüyü artır ve hatanın birikmesini izle')}
${N('tip', 'Kaymayı azaltmak', '<ul><li>Akım limitleri ve slew rate ile tekerlek patinajını azalt.</li><li>Doğru tekerlek çapı: aşınan tekerleği ölç ve güncelle.</li><li>Yüksek frekanslı odometri (CTRE bunu 250 Hz\'te yapabilir).</li><li>Kesin çözüm: dışarıdan mutlak bir referans, yani <strong>görü</strong> (sonraki ders).</li></ul>')}
${Q([
  {q: 'Odometride robotun yönü genellikle nereden alınır?', o: ['Tekerlek farklarından', 'Gyro\'dan', 'Kameradan', 'Joystick\'ten'], a: 1, e: 'Gyro, yön için tekerleklerden çok daha güvenilirdir.'},
  {q: 'Odometri hatası maç boyunca neden büyür?', o: ['Kod yavaşladığı için', 'Her döngüdeki küçük ölçüm/kayma hataları toplanarak biriktiği için', 'Akü bittiği için', 'Büyümez'], a: 1, e: 'Odometri bir entegrasyondur; hatalar düzeltilmezse birikir.'}
])}
`},
{id: 'u10-estimator', t: 'Pose estimator ve sensör füzyonu', lv: 'I', dk: 10, b: () => `
<p class="lead">Odometri sürekli ve pürüzsüz ama zamanla kayar. Görü ölçümleri kaymaz ama gürültülü ve aralıklıdır. <strong>Pose estimator</strong> ikisini birleştirerek her birinin güçlü yanını alır.</p>
<h2>Fikir: güvene göre ağırlıklı ortalama</h2>
<p>Pose estimator (WPILib\'de bir Kalman filtresi çeşidi) her görü ölçümü geldiğinde şuna karar verir: "Odometriye mi daha çok güveniyorum, bu ölçüme mi?" Bu güveni <strong>standart sapma (std dev)</strong> değerleriyle sen söylersin: küçük std dev = "bu ölçüm çok güvenilir".</p>
${W('odometry', 'Vision füzyonu: güven değerini değiştir', {vision: true})}
${C(`
SwerveDrivePoseEstimator estimator = new SwerveDrivePoseEstimator(
    kinematics, gyro.getRotation2d(), getModulePositions(), new Pose2d(),
    VecBuilder.fill(0.05, 0.05, Units.degreesToRadians(1)),   // odometri std dev (x, y, θ)
    VecBuilder.fill(0.7, 0.7, 9999999));                      // varsayılan vision std dev

// Her döngü
estimator.update(gyro.getRotation2d(), getModulePositions());

// Görü ölçümü geldiğinde (zaman damgası ölçümün ALINDIĞI an!)
estimator.addVisionMeasurement(visionPose, timestampSeconds, VecBuilder.fill(0.5, 0.5, 9999999));

// CTRE swerve'de aynı işlev:
drivetrain.addVisionMeasurement(visionPose, Utils.fpgaToCurrentTime(timestampSeconds), stdDevs);
`)}
${TERMS([
  ['Zaman damgası', 'Kamera görüntüsü 30–60 ms önce çekilmiş olabilir. Estimator, ölçümü o anki geçmiş poza göre uygular. Yanlış zaman damgası = yanlış düzeltme.'],
  ['θ için büyük std dev', 'Gyro yön konusunda kameradan genellikle daha iyidir; bu yüzden vision\'ın açı std dev\'i çok büyük verilir (açıyı düzeltmesin).'],
  ['Dinamik std dev', 'Uzak ve tek tag\'li ölçümlere daha az güven: std dev\'i mesafeyle büyüt, tag sayısıyla küçült.']
])}
${N('y27', '2027 zaman birimleri', 'WPILib 2027\'de zaman damgaları birçok API\'de nanosaniyeye geçti (DataLog ve NetworkTables hâlâ mikrosaniye). Vision kütüphanelerinin ve CTRE\'nin zaman damgası dönüşümlerini 2027 dokümanlarından kontrol et.')}
${Q([
  {q: 'Vision ölçümü için küçük standart sapma vermek ne anlama gelir?', o: ['Ölçüme az güven', 'Ölçüme çok güven; poz ölçüme doğru güçlü çekilir', 'Ölçümü yok say', 'Sadece açıyı düzelt'], a: 1, e: 'Std dev, belirsizliğin ölçüsüdür; küçük = kesin.'},
  {q: 'addVisionMeasurement\'a hangi zaman damgası verilmeli?', o: ['Şimdiki zaman', 'Görüntünün çekildiği (ölçümün alındığı) zaman', 'Maç başlangıcı', 'Fark etmez'], a: 1, e: 'Gecikmeyi telafi etmek için ölçümün gerçek zamanı gerekir.'}
])}
`}
]});

FRC.unit({n: 11, t: 'Görü (vision)', d: 'AprilTag\'ler, Limelight ve PhotonVision, MegaTag2, hedefe hizalanma ve ölçüm filtreleme.', lessons: [
{id: 'u11-apriltag', t: 'AprilTag ve kamera temelleri', lv: 'B', dk: 9, b: () => `
<p class="lead">AprilTag\'ler, sahanın bilinen noktalarına yapıştırılmış siyah-beyaz kare işaretlerdir. Kamera bir tag gördüğünde tag\'e göre nerede olduğunu hesaplar; tag\'in sahadaki yeri bilindiği için robotun sahadaki yeri de bulunur.</p>
${FIG(`<svg viewBox="0 0 760 200" role="img" aria-label="AprilTag ile konum hesabı">
<rect width="760" height="200" rx="12" fill="#0f141b"/>
<g transform="translate(60,40)"><rect width="110" height="110" fill="#fff"/><rect x="10" y="10" width="90" height="90" fill="#000"/>${[[20, 20], [50, 20], [70, 40], [20, 60], [50, 70], [30, 40], [70, 70]].map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="16" fill="#fff"/>`).join('')}</g>
<text x="115" y="180" text-anchor="middle" fill="#b7c2d1" font-family="Inter" font-size="13">Tag 7: sahadaki yeri biliniyor</text>
<path d="M300 95h120" stroke="#b18cff" stroke-width="3" stroke-dasharray="6 5"/><text x="360" y="80" text-anchor="middle" fill="#cdb6ff" font-family="Inter" font-size="13">kameradan tag'e dönüşüm</text>
<rect x="430" y="60" width="90" height="70" rx="8" fill="#1a222d" stroke="#ff4f4f" stroke-width="5"/><rect x="430" y="88" width="10" height="14" fill="#b18cff"/>
<text x="475" y="150" text-anchor="middle" fill="#b7c2d1" font-family="Inter" font-size="13">robot</text>
<text x="640" y="90" text-anchor="middle" fill="#7fe8ac" font-family="Inter" font-weight="700" font-size="14">Robotun saha pozu =</text>
<text x="640" y="112" text-anchor="middle" fill="#7fe8ac" font-family="Inter" font-size="13">tag pozu ∘ (tag→kamera) ∘ (kamera→robot)</text>
</svg>`)}
<h2>Bilinmesi gerekenler</h2>
${TERMS([
  ['Tag ailesi', 'FRC, 36h11 ailesini kullanır. Her tag\'in benzersiz bir ID\'si vardır.'],
  ['Saha düzeni (field layout)', 'Her tag\'in sahadaki 3B pozu. WPILib her sezon bir JSON olarak yayımlar: <code>AprilTagFieldLayout</code>.'],
  ['Kamera pozu (robot→kamera)', 'Kameranın robot merkezine göre konumu ve açısı. Yanlış ölçülürse tüm pozlar kayar: titizlikle ölç.'],
  ['FOV (görüş açısı)', 'Kameranın gördüğü açı aralığı. Geniş FOV daha çok tag görür ama uzak tag\'ler küçük kalır.'],
  ['Belirsizlik (ambiguity)', 'Tek bir tag\'e uzaktan bakınca iki farklı poz aynı görüntüyü verebilir. Birden fazla tag görmek bu belirsizliği yok eder.']
])}
${W('vision', 'Kamera görüş alanı: robotu taşı, hangi tag\'lerin göründüğünü izle')}
${N('y27', '2027', 'WPILib 2027\'de AprilTag ve CameraServer bir vendordep\'e taşındı; <code>AprilTagFields</code> bir <code>Fields</code> sınıfının parçası oldu. Saha düzenini yükleme kodu sürüme göre değişebilir.')}
${Q([
  {q: 'Tek bir uzak tag\'den alınan poz ölçümüne neden az güvenilir?', o: ['Kamera bozuk olduğu için', 'Tag küçük göründüğü için gürültü büyür ve poz belirsizliği (ambiguity) artar', 'Tag yanlış yerde olduğu için', 'Güvenilir değildir demek yanlış'], a: 1, e: 'Uzaklık ve tek tag, hatayı büyütür; birden fazla yakın tag en iyi ölçümü verir.'},
  {q: 'Kameranın robot üzerindeki konumu yanlış girilirse ne olur?', o: ['Hiçbir şey', 'Tüm vision pozları sistematik olarak kayar', 'Kamera çalışmaz', 'Sadece açı etkilenir'], a: 1, e: 'Robot pozu, kamera pozundan bu dönüşümle hesaplanır; hata doğrudan aktarılır.'}
])}
`},
{id: 'u11-araclar', t: 'Limelight ve PhotonVision', lv: 'O', dk: 11, b: () => `
<p class="lead">FRC\'de iki popüler görü çözümü var: hepsi bir arada <strong>Limelight</strong> kameraları ve açık kaynak <strong>PhotonVision</strong> yazılımı. İkisi de görüntüyü ayrı bir işlemcide (coprocessor) işler ve sonucu robota gönderir.</p>
${CARDS([
  ['Limelight', '<ul><li>Kamera + işlemci tek kutu</li><li>Web arayüzünden kolay ayar</li><li><strong>MegaTag2</strong>: gyro yönünü kullanarak tek tag\'den bile kararlı poz</li><li>LimelightHelpers.java ile kolay kod</li></ul>'],
  ['PhotonVision', '<ul><li>Açık kaynak, farklı kameralar ve işlemcilerle (Orange Pi vb.)</li><li>Birden fazla kamera, çoklu tag PnP</li><li>Güçlü simülasyon desteği</li><li>PhotonLib vendordep\'i</li></ul>']
])}
${N('info', 'SystemCore ve Limelight', 'SystemCore\'un kendisi Limelight tarafından üretiliyor; ancak görü işleme yine ayrı kamera/işlemciler üzerinde yapılır.')}
<h2>Kod örnekleri</h2>
${TABS([
  ['Limelight (MegaTag2)', C(`
@Override
public void periodic() {
  // MegaTag2 robotun yönünü bilmek ister
  double yawDeg = drivetrain.getState().Pose.getRotation().getDegrees();
  LimelightHelpers.SetRobotOrientation("limelight", yawDeg, 0, 0, 0, 0, 0);

  LimelightHelpers.PoseEstimate mt2 =
      LimelightHelpers.getBotPoseEstimate_wpiBlue_MegaTag2("limelight");

  boolean spinningFast = Math.abs(drivetrain.getState().Speeds.omegaRadiansPerSecond) > Math.toRadians(720);
  if (mt2 != null && mt2.tagCount > 0 && !spinningFast) {
    drivetrain.addVisionMeasurement(
        mt2.pose,
        Utils.fpgaToCurrentTime(mt2.timestampSeconds),
        VecBuilder.fill(0.7, 0.7, 9999999));
  }
}
`)],
  ['PhotonVision', C(`
private final PhotonCamera camera = new PhotonCamera("front");
private final PhotonPoseEstimator estimator = new PhotonPoseEstimator(
    fieldLayout, PoseStrategy.MULTI_TAG_PNP_ON_COPROCESSOR, ROBOT_TO_CAMERA);

@Override
public void periodic() {
  for (var result : camera.getAllUnreadResults()) {
    estimator.update(result).ifPresent(est ->
        drivetrain.addVisionMeasurement(
            est.estimatedPose.toPose2d(),
            Utils.fpgaToCurrentTime(est.timestampSeconds),
            stdDevsFor(est)));
  }
}
// Not: PhotonLib'in tahmin API'si sürümler arasında değişebiliyor; sezon dokümanına bak.
`)]
])}
<h2>Kurulum kontrol listesi</h2>
${CHECK('u11-kurulum', ['Kamera sağlam monte edildi, titreşimde oynamıyor', 'Kameranın robota göre konumu (x, y, z, açılar) ölçüldü ve koda yazıldı', 'Kamera kalibrasyonu yapıldı (lens bozulması)', 'Doğru sezonun saha düzeni seçildi', 'Pozlar dashboard\'da (Field2d / AdvantageScope) odometriyle birlikte görselleştirildi', 'Kamera ağ adresi/ismi kodla eşleşiyor'])}
${Q([
  {q: 'MegaTag2\'nin klasik çözümden farkı nedir?', o: ['Daha ucuz olması', 'Robotun gyro yönünü kullanarak tek tag\'den bile kararlı poz üretmesi', 'Tag gerektirmemesi', 'Sadece mavi ittifakta çalışması'], a: 1, e: 'Yön bilgisi dışarıdan verilince çözülmesi gereken bilinmeyen azalır, belirsizlik ortadan kalkar.'},
  {q: 'Robot çok hızlı dönerken vision ölçümü neden reddedilir?', o: ['Kamera kapanır', 'Hareket bulanıklığı ve zamanlama hataları ölçümü güvenilmez kılar', 'Kural gereği', 'Reddedilmez'], a: 1, e: 'Hızlı dönüşte görüntü bulanıklaşır ve küçük zaman hataları büyük poz hatalarına dönüşür.'}
])}
`},
{id: 'u11-hizalama', t: 'Hedefe hizalanma ve ölçüm filtreleme', lv: 'O', dk: 10, b: () => `
<p class="lead">Görünün iki ana kullanımı var: hedefe doğrudan hizalanmak (kameradaki açıya göre) ve robotun saha pozunu düzeltmek. İyi takımlar ikisini de güvenilir hale getirmek için ölçümleri filtreler.</p>
<h2>Yöntem 1: kamera açısıyla hizalanma</h2>
<p>En basit yöntem: kamera hedefin yatay açı farkını (<code>tx</code>) verir; robot bunu sıfırlayacak şekilde döner.</p>
${C(`
public Command aimAtTag() {
  PIDController pid = new PIDController(0.08, 0, 0.002);
  return drivetrain.applyRequest(() -> robotCentric
      .withVelocityX(-driver.getLeftY() * maxSpeed)
      .withRotationalRate(pid.calculate(LimelightHelpers.getTX("limelight"), 0.0)));
}
`)}
<h2>Yöntem 2: saha pozuna göre hizalanma (önerilen)</h2>
<p>Pose estimator iyi çalışıyorsa hedefin sahadaki yerini zaten biliyorsun; kameranın hedefi o an görmesine gerek yok. Robot pozundan hedefe açıyı hesapla ve <code>FieldCentricFacingAngle</code> ile o açıya dön (Ünite 9). Bu yöntem, kamera tag\'i kaybettiğinde bile çalışır.</p>
<h2>Kötü ölçümleri filtrelemek</h2>
${T(['Filtre', 'Neden?'], [
  ['Tag sayısı = 0 ise atla', 'Ölçüm yok.'],
  ['Robot hızlı dönüyorsa atla', 'Bulanıklık ve zamanlama hatası.'],
  ['Poz saha dışındaysa atla', 'Açıkça yanlış ölçüm.'],
  ['Z (yükseklik) 0\'dan çok farklıysa atla', 'Robot havada uçmuyor: 3B çözüm yanlış.'],
  ['Tek tag ve yüksek ambiguity ise atla', 'İki olası poz arasında kararsız.'],
  ['Std dev\'i mesafeyle büyüt', 'Uzak tag\'lere daha az güven: örn. <code>0.1 * mesafe² / tagSayısı</code>.']
])}
${C(`
private Matrix<N3, N1> stdDevsFor(double avgTagDist, int tagCount) {
  double xy = 0.08 * avgTagDist * avgTagDist / tagCount;
  if (tagCount == 1 && avgTagDist > 4.0) xy = Double.MAX_VALUE;   // tek uzak tag: güvenme
  return VecBuilder.fill(xy, xy, 9999999);
}
`)}
${Q([
  {q: 'Pozla hizalanmanın tx ile hizalanmaya göre avantajı nedir?', o: ['Daha az kod', 'Kamera hedefi görmese bile çalışır ve tüm saha bilgisini kullanır', 'Kamera gerektirmez hiç', 'Daha yavaştır'], a: 1, e: 'Pose estimator güncel olduğu sürece hedef açısı hesaplanabilir.'},
  {q: 'Vision pozu z = 1,4 m (robot havada) diyor. Ne yapmalı?', o: ['Kabul et', 'Ölçümü reddet', 'Sadece x\'i kullan', 'Gyro\'yu sıfırla'], a: 1, e: 'Fiziksel olarak imkânsız bir ölçüm, çözümün yanlış olduğunu gösterir.'}
])}
`}
]});

FRC.unit({n: 12, t: 'Otonom', d: 'Otonom rutinleri, yol takibi, PathPlanner, Choreo ve otonom seçici.', lessons: [
{id: 'u12-temel', t: 'Otonom temelleri', lv: 'B', dk: 9, b: () => `
<p class="lead">Otonom, maçın ilk saniyelerinde robotun kendi başına yaptığı rutindir. İyi bir otonom maçı başlamadan kazandırabilir; kötü bir otonom ise ittifakın puanını sıfırlayabilir.</p>
<h2>Otonomun gelişim basamakları</h2>
${STEPS([
  ['Zamanlı (timed)', '"2 saniye ileri git, dur." Çok basit ama akü ve sürtünmeye bağlı, tutarsız. Sadece "hiç yoktan iyidir".'],
  ['Sensörlü', '"Enkoder 2 metre diyene kadar git." Daha tutarlı ama yön ve kayma hataları var.'],
  ['Yol takibi (path following)', 'Önceden çizilmiş bir yolu odometri/pose estimator ile takip et. FRC\'nin standardı.'],
  ['Dinamik', 'Sahadaki duruma göre karar veren otonom: parça yoksa diğerine git, yol kapalıysa yeniden planla (pathfinding).']
])}
<h2>Otonom = komut</h2>
<p>Komut tabanlı programlamanın güzelliği burada çıkar: otonom rutini, teleop\'ta kullandığın komutların bir <strong>sequence</strong>\'ıdır.</p>
${C(`
public Command twoPieceAuto() {
  return Commands.sequence(
      superstructure.request(SuperState.PREP_L4),
      superstructure.request(SuperState.SCORE),
      Commands.deadline(
          AutoBuilder.followPath(PathPlannerPath.fromPathFile("Score to Pickup")),
          intake.intake()),
      AutoBuilder.followPath(PathPlannerPath.fromPathFile("Pickup to Score")),
      superstructure.request(SuperState.PREP_L4),
      superstructure.request(SuperState.SCORE)
  ).withName("İki parça otonomu");
}
`)}
<h2>Otonom seçici</h2>
<p>Maçtan önce hangi otonomun çalışacağını dashboard\'dan seçersin. Başlangıç pozisyonu, ittifak ortaklarının planı ve rakibe göre farklı rutinler gerekir.</p>
${C(`
// PathPlanner, deploy klasöründeki tüm .auto dosyalarından bir seçici oluşturabilir
private final SendableChooser<Command> autoChooser = AutoBuilder.buildAutoChooser("Hiçbir şey yapma");

public RobotContainer() {
  // Dashboard'a yayımla (2027: yeni Telemetry/Selectable API'sine bak)
  SmartDashboard.putData("Otonom", autoChooser);
}

public Command getAutonomousCommand() { return autoChooser.getSelected(); }
`)}
${N('y27', '2027 dashboard değişikliği', 'WPILib 2027\'de SmartDashboard, Shuffleboard ve SendableChooser yerine yeni <strong>Telemetry/Tunable</strong> API\'leri ve <code>Selectable</code> seçici geliyor; geçiş için kısa süreli bir uyumluluk katmanı var. PathPlanner\'ın 2027 sürümünün hangi seçiciyi döndürdüğünü kontrol et.')}
${N('tip', 'Otonom kontrol listesi', '<ul><li>Her rutinin <strong>başlangıç pozunu</strong> sahada işaretle (bant ile).</li><li>Robotun pozu otonom başında doğru ayarlanıyor mu (resetPose)?</li><li>Her rutini en az 10 kez arka arkaya dene. 8/10 yetmez.</li><li>Bir mekanizma takılırsa rutin ne yapıyor? Zaman aşımları (withTimeout) ekle.</li></ul>')}
${Q([
  {q: 'Otonom rutinlerinde neden withTimeout kullanılır?', o: ['Rutini hızlandırmak için', 'Bir adım takılırsa (sensör hiç tetiklenmezse) rutinin tamamen durmasını önlemek için', 'Kural gereği', 'Pilin ömrü için'], a: 1, e: 'Örneğin intake parça göremezse until() asla bitmez; timeout rutini kurtarır.'},
  {q: 'Zamanlı otonomun en büyük sorunu nedir?', o: ['Çok karmaşık olması', 'Akü voltajı ve sürtünmeye göre her seferinde farklı sonuç vermesi', 'Sensör gerektirmesi', 'Yasak olması'], a: 1, e: 'Aynı süre, farklı koşullarda farklı mesafe demektir.'}
])}
`},
{id: 'u12-yol', t: 'Yol takibi nasıl çalışır?', lv: 'O', dk: 10, b: () => `
<p class="lead">Bir yolu takip etmek iki parçadan oluşur: yolun her anında robotun nerede ve ne hızda olması gerektiğini söyleyen bir <strong>trajectory</strong> ve robotu o plana yapıştıran bir <strong>kontrolcü</strong>.</p>
${W('path', 'Yol çizici: sahaya tıklayarak waypoint ekle ve otonomu oynat')}
<h2>Trajectory: zamanla parametrelenmiş yol</h2>
<p>Çizdiğin eğri sadece bir şekildir. Trajectory üreteci, hız ve ivme limitlerine uyarak bu şekil üzerinde her zaman anı için bir hedef üretir: <em>t = 1,3 sn\'de robot şu pozda, şu hızla</em>. Yukarıdaki simülatörde maksimum hız ve ivmeyi değiştirerek toplam sürenin nasıl değiştiğini gör.</p>
<h2>Holonomik takip kontrolcüsü</h2>
${FIG(`<svg viewBox="0 0 760 120" role="img" aria-label="Takip kontrolcüsü formülü"><rect width="760" height="120" rx="12" fill="#0f141b"/><text x="380" y="50" text-anchor="middle" fill="#e8edf4" font-family="JetBrains Mono" font-size="17">komut hızı = <tspan fill="#3b8cff">trajectory hızı</tspan> + <tspan fill="#33d17a">PID(hedef poz − gerçek poz)</tspan></text><text x="380" y="85" text-anchor="middle" fill="#7f8ca0" font-family="Inter" font-size="13.5">Feedforward: planın kendisi. PID: plandan sapmayı düzeltir (x, y ve açı için ayrı).</text></svg>`)}
<p>Takip ancak robot kendi pozunu doğru biliyorsa iyi çalışır. Odometri kaymışsa robot yolu "mükemmel" takip eder ama yanlış yerde. Bu yüzden otonomda da vision füzyonu önemlidir.</p>
${N('info', 'Holonomik avantaj', 'Swerve robotta yolun şekli ile robotun baktığı yön birbirinden bağımsızdır: robot yan yan giderken hedefe bakabilir. PathPlanner ve Choreo\'da bunun için "rotation target" tanımlanır.')}
${Q([
  {q: 'Yol takip kontrolcüsünde trajectory hızı (feedforward) olmasaydı ne olurdu?', o: ['Hiçbir fark olmazdı', 'Robot sadece hata oluştuktan sonra hareket eder, sürekli geride kalırdı', 'Daha hızlı olurdu', 'Robot dönmezdi'], a: 1, e: 'Feedforward planı uygular; PID yalnızca sapmayı düzeltir.'},
  {q: 'Robot yolu takip ettiğini düşünüyor ama sahada 40 cm yanlış yerde. En olası sebep?', o: ['PID çok güçlü', 'Robotun poz tahmini (odometri) yanlış', 'Yol çok kısa', 'Akım limiti'], a: 1, e: 'Kontrolcü tahmini poza göre çalışır; tahmin yanlışsa sonuç da yanlış olur.'}
])}
`},
{id: 'u12-pathplanner', t: 'PathPlanner', lv: 'O', dk: 12, b: () => `
<p class="lead">PathPlanner, yolları ve otonom rutinlerini görsel olarak çizdiğin bir uygulama ve bu dosyaları robotta çalıştıran bir kütüphanedir (PathPlannerLib).</p>
<h2>Kavramlar</h2>
${TERMS([
  ['Path', 'Bezier eğrisiyle tanımlı bir yol: waypoint\'ler, hız sınırları, bitiş açısı. <code>deploy/pathplanner/paths/*.path</code>.'],
  ['Auto', 'Yolları ve komutları birleştiren rutin (sequence/parallel blokları). <code>*.auto</code>.'],
  ['Named Command', 'Kodda isimle kaydettiğin komutlar ("Intake", "ScoreL4"). Auto\'larda isimle çağrılır.'],
  ['Event Marker', 'Yolun belirli bir noktasında bir komut başlatır (yol boyunca intake\'i aç).'],
  ['Pathfinding', 'Engelleri dolaşarak bir hedefe çalışma anında yol bulur: teleop\'ta otomatik hizalama için.'],
  ['RobotConfig', 'Robotun kütlesi, eylemsizliği, modül bilgileri. GUI\'den girilir ve yol üretiminde kullanılır.']
])}
<h2>AutoBuilder kurulumu (CTRE swerve)</h2>
${C(`
// CommandSwerveDrivetrain kurucusunda
private final SwerveRequest.ApplyRobotSpeeds pathSpeeds = new SwerveRequest.ApplyRobotSpeeds();

private void configureAutoBuilder() {
  try {
    RobotConfig config = RobotConfig.fromGUISettings();
    AutoBuilder.configure(
        () -> getState().Pose,                 // mevcut poz
        this::resetPose,                       // otonom başında pozu ayarla
        () -> getState().Speeds,               // robot-relative hızlar
        (speeds, ff) -> setControl(pathSpeeds
            .withSpeeds(speeds)
            .withWheelForceFeedforwardsX(ff.robotRelativeForcesXNewtons())
            .withWheelForceFeedforwardsY(ff.robotRelativeForcesYNewtons())),
        new PPHolonomicDriveController(
            new PIDConstants(10, 0, 0),        // öteleme PID
            new PIDConstants(7, 0, 0)),        // dönme PID
        config,
        () -> DriverStation.getAlliance().orElse(Alliance.Blue) == Alliance.Red,  // kırmızıda aynala
        this);
  } catch (Exception e) {
    DriverStation.reportError("AutoBuilder kurulamadı", e.getStackTrace());
  }
}
`, 'CommandSwerveDrivetrain.java')}
<h2>Named command\'lar</h2>
${C(`
public RobotContainer() {
  // ÖNEMLİ: auto'lar oluşturulmadan ÖNCE kaydet
  NamedCommands.registerCommand("Intake", intake.intake().withTimeout(2.0));
  NamedCommands.registerCommand("ScoreL4", superstructure.scoreL4());
  NamedCommands.registerCommand("Stow", superstructure.request(SuperState.STOW));

  autoChooser = AutoBuilder.buildAutoChooser();
  configureBindings();
}
`)}
<h2>Teleop\'ta pathfinding</h2>
${C(`
PathConstraints constraints = new PathConstraints(3.0, 3.0, Math.toRadians(540), Math.toRadians(720));
Command goToScoring = AutoBuilder.pathfindToPose(new Pose2d(3.2, 4.0, Rotation2d.k180deg), constraints);
driver.b().whileTrue(goToScoring);   // butona basılı tuttukça hedefe otomatik git
`)}
${ORD(['NamedCommands.registerCommand("Intake", ...)', 'autoChooser = AutoBuilder.buildAutoChooser()', 'SmartDashboard.putData("Otonom", autoChooser)', 'Robot autonomousInit: seçili komutu zamanla'], 'PathPlanner kurulum sırası', 'Named command\'lar, auto\'lar yüklenmeden önce kaydedilmeli; aksi halde auto\'daki komutlar boş kalır.')}
${Q([
  {q: 'Named command\'lar neden auto\'lar oluşturulmadan önce kaydedilmelidir?', o: ['Hız için', 'Auto dosyası yüklenirken isimler çözülür; kayıt yoksa komut boş (hiçbir şey yapmayan) olur', 'Kural değil', 'Dashboard için'], a: 1, e: 'Sıra hatası, otonomda mekanizmaların hiç çalışmaması olarak görünür.'},
  {q: 'AutoBuilder\'a verilen "shouldFlipPath" fonksiyonu ne işe yarar?', o: ['Yolu ters yönde koşar', 'Kırmızı ittifakta mavi için çizilmiş yolları sahaya göre aynalar', 'Robotu döndürür', 'Hızı yarıya indirir'], a: 1, e: 'Yollar bir kez mavi için çizilir, kırmızıda otomatik aynalanır.'}
])}
`},
{id: 'u12-choreo', t: 'Choreo ve zaman-optimal yollar', lv: 'I', dk: 8, b: () => `
<p class="lead">Choreo, robotun fiziksel modelini (motor torku, kütle, sürtünme) kullanarak verilen noktalar arasındaki <strong>zaman olarak en kısa</strong> yolu bir optimizasyon problemi olarak çözen bir araçtır.</p>
${T(['', 'PathPlanner', 'Choreo'], [
  ['Yol şekli', 'Sen çizersin (Bezier)', 'Optimizasyon bulur'],
  ['Hız profili', 'Sabit limitler', 'Robotun fiziğine göre maksimum'],
  ['Hız', 'İyi', 'Genellikle daha hızlı'],
  ['Değişiklik', 'Anında', 'Yeniden çözmek gerekir (saniyeler)'],
  ['Teleop pathfinding', 'Var', 'Yok (önceden üretilen yollar)'],
  ['Kod kütüphanesi', 'PathPlannerLib', 'ChoreoLib (PathPlanner da Choreo yollarını okuyabilir)']
])}
${C(`
// ChoreoLib: AutoFactory ile rutin (API sürüme göre değişebilir)
AutoRoutine twoPiece() {
  AutoRoutine routine = autoFactory.newRoutine("TwoPiece");
  AutoTrajectory toPickup = routine.trajectory("ScoreToPickup");
  AutoTrajectory toScore = routine.trajectory("PickupToScore");

  routine.active().onTrue(Commands.sequence(
      toPickup.resetOdometry(),
      toPickup.cmd()));
  toPickup.atTime("intake").onTrue(intake.intake());      // yol üzerindeki olay
  toPickup.done().onTrue(toScore.cmd());
  toScore.done().onTrue(superstructure.scoreL4());
  return routine;
}
`)}
${N('tip', 'Hangisini seçmeli?', 'Yeni bir takım için PathPlanner\'ın görsel ve esnek yapısı genellikle daha kolaydır. Otonomda saniyelerin önemli olduğu ileri seviye rutinlerde Choreo avantaj sağlar. Birçok takım ikisini birlikte kullanır: Choreo yolları + PathPlanner auto\'ları.')}
${N('y27', 'PathWeaver kaldırıldı', 'WPILib 2027\'de eski PathWeaver aracı kaldırıldı; WPILib, yerine Choreo, PathPlanner ya da BLine önermektedir.')}
${Q([
  {q: 'Choreo yolu nasıl bulur?', o: ['Kullanıcı eğriyi çizer', 'Robotun fiziksel modelini kullanarak zaman-optimal bir optimizasyon problemi çözer', 'Rastgele', 'Kameradan'], a: 1, e: 'Choreo, verilen kısıtlar altında en kısa süreli yolu hesaplar.'}
])}
`}
]});
