/* Ünite 13–15 ve ekler */
FRC.unit({n: 13, t: 'Telemetri, loglama ve hata ayıklama', d: 'NetworkTables, Elastic ve AdvantageScope, log dosyaları, AdvantageKit IO katmanı ve sistematik hata ayıklama.', lessons: [
{id: 'u13-nt', t: "NetworkTables ve dashboard'lar", lv: 'B', dk: 9, b: () => `
<p class="lead">Robotun içinde ne olduğunu göremezsen hata ayıklayamazsın. <strong>NetworkTables</strong>, robottaki değerleri canlı olarak bilgisayardaki dashboard\'lara gönderen yayın/abonelik (publish/subscribe) sistemidir.</p>
<h2>NetworkTables 4</h2>
${TERMS([
  ['Topic', 'İsimli bir veri kanalı: <code>/Elevator/Height</code>. Klasör gibi "/" ile düzenlenir.'],
  ['Publisher', 'Bir topic\'e değer yazan taraf (genelde robot).'],
  ['Subscriber', 'Bir topic\'i okuyan taraf (dashboard, ya da ayar değerleri için robot).'],
  ['Struct', 'Pose2d gibi karmaşık tipleri verimli şekilde yayınlama yöntemi; AdvantageScope bunları 2B/3B sahada çizebilir.']
])}
${C(`
private final NetworkTable table = NetworkTableInstance.getDefault().getTable("Elevator");
private final DoublePublisher heightPub = table.getDoubleTopic("HeightM").publish();
private final DoublePublisher targetPub = table.getDoubleTopic("TargetM").publish();
private final BooleanPublisher atTargetPub = table.getBooleanTopic("AtTarget").publish();
private final StructPublisher<Pose2d> posePub = NetworkTableInstance.getDefault()
    .getStructTopic("Robot/Pose", Pose2d.struct).publish();

@Override
public void periodic() {
  heightPub.set(heightM());
  targetPub.set(targetM);
  atTargetPub.set(atTarget());
}
`)}
<h2>Dashboard\'lar</h2>
${CARDS([
  ['Elastic', '<p>Modern, sürücü odaklı dashboard. Otonom seçici, kamera görüntüsü, maç zamanı, uyarılar. Sürücü ekranı için ideal.</p>'],
  ['AdvantageScope', '<p>Veri inceleme aracı: canlı ya da log dosyasından grafikler, 2B/3B saha görünümü, swerve modül görselleştirmesi. Hata ayıklamanın ana aracı.</p>'],
  ['Phoenix Tuner X', '<p>CTRE cihazlarının sinyallerini canlı çizme ve konfigürasyon. Ayar yaparken.</p>']
])}
${N('y27', '2027: Shuffleboard ve SmartDashboard kaldırıldı', '<p>WPILib 2027\'de Shuffleboard (bakımcısı kalmadığı için) ve eski SmartDashboard (NetworkTables 3 kullandığı için) kaldırıldı. Yerine WPILib yeni <strong>Telemetry</strong> ve <strong>Tunable</strong> API\'lerini ekliyor; bunlar Sendable ve SendableChooser\'ın da yerini alıyor. Bu API\'ler henüz alfa ve dokümanı yazılıyor. Yukarıdaki doğrudan NetworkTables kullanımı her durumda çalışır; dashboard olarak <strong>Elastic</strong> ve <strong>AdvantageScope</strong> kullan.</p>')}
${N('tip', 'Neyi yayınlamalı?', '<p>Her mekanizma için: hedef, gerçek değer, "hedefte mi?", motor voltajı, akım, sıcaklık. Robot için: poz, aktif komutlar, akü voltajı, vision ölçüm sayısı. Fazlası CAN ve ağ bant genişliğini zorlar; gerekmeyenleri sadece log\'a yaz.</p>')}
${Q([
  {q: 'Robotun pozunu AdvantageScope\'ta sahada görmek için en uygun yayın tipi?', o: ['Üç ayrı double', 'Pose2d struct', 'String', 'Boolean'], a: 1, e: 'Struct, Pose2d\'yi tek ve tipli bir değer olarak yayınlar; AdvantageScope doğrudan sahaya çizer.'},
  {q: '2027\'de hangisi kaldırıldı?', o: ['NetworkTables 4', 'Shuffleboard', 'AdvantageScope', 'Elastic'], a: 1, e: 'Shuffleboard ve SmartDashboard kaldırıldı; NT4, Elastic ve AdvantageScope devam ediyor.'}
])}
`},
{id: 'u13-log', t: 'Loglama ve AdvantageScope', lv: 'O', dk: 10, b: () => `
<p class="lead">Maç 2,5 dakika sürer ve sorunlar genellikle tam o sırada çıkar. Log dosyaları, maçtan sonra robotun ne yaşadığını saniye saniye incelemeni sağlar: robotun "kara kutusu".</p>
<h2>Log kaynakları</h2>
${T(['Kaynak', 'Ne kaydeder?', 'Nasıl?'], [
  ['WPILib DataLog', 'NetworkTables\'a yayınladığın her şey, Driver Station verileri, konsol', '<code>DataLogManager.start()</code>'],
  ['CTRE SignalLogger', 'Tüm CTRE cihazlarının sinyalleri, yüksek frekansta (.hoot dosyası)', '<code>SignalLogger.start()</code>'],
  ['AdvantageKit', 'Tüm girdiler ve çıktılar; replay ile kodu tekrar çalıştırabilme', 'Ayrı kütüphane (sonraki ders)'],
  ['Driver Station logları', 'Bağlantı, brownout, CPU, paket kaybı', 'Otomatik']
])}
${C(`
public Robot() {
  DataLogManager.start();                                  // NT ve konsolu log'a yaz
  DriverStation.startDataLog(DataLogManager.getLog());    // DS ve kumanda verileri
  SignalLogger.start();                                    // CTRE sinyalleri (.hoot)
  container = new RobotContainer();
}
`, 'Robot.java')}
<h2>Bir log\'u incelemek</h2>
<p>Aşağıdaki örnek log, bir maçta yaşanan gerçekçi bir sorunu içeriyor. Sinyalleri açıp kapat, imleci sürükle ve soruyu cevapla.</p>
${W('loggraph', 'Log görüntüleyici: 9–11. saniyelerde ne oldu?')}
${Q([
  {q: 'Logda elevator 9.–11. saniyeler arasında hedefi takip edemiyor. Grafiğe göre asıl sebep nedir?', o: ['Elevator PID değerleri yanlış', 'Sürüş motorlarının çektiği yüksek akım yüzünden akü voltajı düştü ve brownout oldu', 'Enkoder bozuldu', 'Kod çöktü'], a: 1, e: 'TotalCurrent sinyali sıçrarken BatteryVoltage 7 V\'un altına düşüyor ve BROWNOUT bölgesi başlıyor; o sırada elevator voltajı sıfırlanıyor. Çözüm: sürüş akım limitleri, akü bakımı.'},
  {q: 'Maçtan sonra log incelemesinin en büyük faydası nedir?', o: ['Puanı değiştirmek', 'Sorunun sebebini tahminle değil veriyle bulmak', 'Hakemlere göstermek', 'Kodu hızlandırmak'], a: 1, e: '"Galiba şuydu" yerine "logda gördük" demek, doğru düzeltmeyi bulmanın tek yoludur.'}
])}
${N('tip', 'Epilogue', 'WPILib, sınıf alanlarını <code>@Logged</code> anotasyonuyla otomatik loglayan <strong>Epilogue</strong> adlı bir araç da sunar. Her alan için publisher yazmadan kapsamlı log almanın kolay bir yolu.')}
`},
{id: 'u13-akit', t: 'AdvantageKit ve IO katmanı', lv: 'I', dk: 11, b: () => `
<p class="lead">AdvantageKit (Team 6328 tarafından geliştirildi), robotun tüm girdilerini loglayarak maçtaki kodu sonradan <strong>birebir yeniden çalıştırmayı</strong> (replay) sağlar. Bunun için donanım erişimi bir <strong>IO katmanının</strong> arkasına alınır.</p>
<h2>IO katmanı deseni</h2>
${FIG(`<svg viewBox="0 0 760 210" role="img" aria-label="IO katmanı">
<rect width="760" height="210" rx="12" fill="#0f141b"/>
<rect x="280" y="20" width="200" height="50" rx="9" fill="#1f5fd1"/><text x="380" y="50" text-anchor="middle" fill="#fff" font-family="Inter" font-weight="700" font-size="15">Elevator (subsystem)</text>
<text x="380" y="92" text-anchor="middle" fill="#7f8ca0" font-family="Inter" font-size="12.5">sadece arayüzü bilir</text>
<rect x="280" y="100" width="200" height="40" rx="9" fill="#141a23" stroke="#b18cff" stroke-width="2"/><text x="380" y="125" text-anchor="middle" fill="#cdb6ff" font-family="JetBrains Mono" font-size="14">ElevatorIO</text>
${[[60, 'ElevatorIOTalonFX', 'gerçek robot'], [290, 'ElevatorIOSim', 'simülasyon'], [520, 'ElevatorIO (boş)', 'replay']].map(([x, t, s]) => `<g><rect x="${x}" y="160" width="180" height="40" rx="9" fill="#141a23" stroke="#2f3b4b" stroke-width="2"/><text x="${x + 90}" y="180" text-anchor="middle" fill="#e8edf4" font-family="JetBrains Mono" font-size="12.5">${t}</text><text x="${x + 90}" y="195" text-anchor="middle" fill="#7f8ca0" font-family="Inter" font-size="11">${s}</text></g>`).join('')}
<path d="M380 140v10M150 160v-10h460v10M380 150v10" fill="none" stroke="#4a5668" stroke-width="2"/>
</svg>`)}
${C(`
public interface ElevatorIO {
  @AutoLog
  class ElevatorIOInputs {
    public double positionM = 0;
    public double velocityMps = 0;
    public double appliedVolts = 0;
    public double[] currentAmps = new double[] {};
    public boolean connected = false;
  }
  default void updateInputs(ElevatorIOInputs inputs) {}
  default void setPositionM(double meters) {}
  default void setVoltage(double volts) {}
}
`, 'ElevatorIO.java')}
${C(`
public class Elevator extends SubsystemBase {
  private final ElevatorIO io;
  private final ElevatorIOInputsAutoLogged inputs = new ElevatorIOInputsAutoLogged();

  public Elevator(ElevatorIO io) { this.io = io; }   // hangi IO olduğunu RobotContainer seçer

  @Override
  public void periodic() {
    io.updateInputs(inputs);                    // donanımdan oku (ya da replay'de log'dan)
    Logger.processInputs("Elevator", inputs);   // log'a yaz / log'dan oku
  }

  public Command goTo(double meters) {
    return run(() -> {
      io.setPositionM(meters);
      Logger.recordOutput("Elevator/TargetM", meters);
    }).until(() -> Math.abs(inputs.positionM - meters) < 0.02);
  }
}
`, 'Elevator.java')}
${CARDS([
  ['Faydaları', '<ul><li><span class="pro">Replay:</span> maçtaki hatayı bilgisayarda tekrar üret, kodu değiştirip sonucu gör.</li><li><span class="pro">Simülasyon:</span> aynı subsystem kodu sim IO ile çalışır.</li><li><span class="pro">Test:</span> sahte IO ile unit test.</li></ul>'],
  ['Maliyeti', '<ul><li><span class="con">Daha fazla dosya ve yapı.</span></li><li><span class="con">Ekibin deseni öğrenmesi gerekir.</span></li><li><span class="con">Bazı vendor özelliklerini IO arkasına almak ek iş.</span></li></ul>']
])}
${N('y27', 'Uyumluluk', 'AdvantageKit, WPILib\'in her yeni sürümüne göre güncellenir. 2027 (SystemCore) için AdvantageKit sürümünün hazır olup olmadığını sezon başında <a href="https://docs.advantagekit.org" target="_blank" rel="noopener">docs.advantagekit.org</a> üzerinden kontrol et.')}
${Q([
  {q: 'IO katmanında subsystem neden donanım sınıflarını (TalonFX) doğrudan kullanmaz?', o: ['Yasak olduğu için', 'Aynı subsystem kodunun gerçek robot, simülasyon ve replay\'de değiştirilmeden çalışabilmesi için', 'Daha hızlı olduğu için', 'Gereksiz'], a: 1, e: 'Arayüz sayesinde implementasyon değiştirilebilir; subsystem mantığı aynı kalır.'},
  {q: 'Replay modunda girdiler nereden gelir?', o: ['Robottan', 'Maçta kaydedilen log dosyasından', 'Simülasyondan', 'Rastgele'], a: 1, e: 'Logger.processInputs, replay\'de değerleri log dosyasından okur.'}
])}
`},
{id: 'u13-debug', t: 'Hata ayıklama sanatı', lv: 'O', dk: 10, b: () => `
<p class="lead">Yarışmada iki maç arasında 10 dakikan var ve robot çalışmıyor. Panik değil, yöntem gerekir.</p>
<h2>Sistematik yaklaşım</h2>
${STEPS([
  ['Belirtiyi tam tanımla', '"Elevator çalışmıyor" değil: "Elevator teleop\'ta Y\'ye basınca kıpırdamıyor, otonomda çalışıyordu, motor LED\'i turuncu yanıp sönüyor."'],
  ['Katmanı bul', 'Mekanik mi (sıkışma, kopuk zincir)? Elektrik mi (CAN, güç)? Yazılım mı (komut, mantık)? En hızlı ayrımı yapan testi seç.'],
  ['Veriye bak', 'DS konsolu, DS log görüntüleyici (brownout, CAN kullanımı), AdvantageScope, Tuner X. Tahmin etme, ölç.'],
  ['Değişkeni azalt', 'Sorunu en küçük parçaya indir: motoru Tuner X\'ten elle sür. Çalışıyorsa sorun kodda.'],
  ['Tek bir şeyi değiştir', 'Aynı anda üç şeyi değiştirirsen hangisinin çözdüğünü bilemezsin.'],
  ['Doğrula ve kaydet', 'Düzeltmeyi test et, commit et, nedenini not al.']
])}
<h2>Sık görülen belirtiler</h2>
${T(['Belirti', 'İlk bakılacak yer'], [
  ['Bir motor hiç tepki vermiyor', 'Tuner X\'te görünüyor mu? CAN ID doğru mu? Komut gerçekten zamanlanıyor mu (aktif komut logları)?'],
  ['Robot maç ortasında bir anlığına "ölüyor"', 'DS logunda brownout ya da bağlantı kopması; akü, ana sigorta, radyo gücü'],
  ['Mekanizma titriyor', 'İki komut aynı motoru sürüyor (eksik requirement) ya da kD/kP fazla'],
  ['Swerve tekerleklerinden biri ters dönüyor', 'Modül ofseti ya da drive inversion'],
  ['Field-oriented sürüş "kaymış"', 'Gyro sıfırı; gyro montajı; ittifak yönü'],
  ['Otonom bazen çalışıyor bazen çalışmıyor', 'Başlangıç pozu, timeout\'lar, vision\'ın otonom başında poza etkisi'],
  ['Loop overrun uyarıları', 'Ağır hesaplama, gereksiz yazdırma, bloklayan çağrılar'],
  ['"No robot code"', 'Açılışta exception: DS konsolundaki stack trace\'in ilk satırları']
])}
<h2>Alert\'ler: robot kendi sorununu söylesin</h2>
${C(`
private final Alert disconnected = new Alert("Elevator lider motoru bağlı değil!", AlertType.kError);
private final Alert hot = new Alert("Elevator motoru çok sıcak", AlertType.kWarning);

@Override
public void periodic() {
  disconnected.set(!leader.isConnected());
  hot.set(leader.getDeviceTemp().getValueAsDouble() > 80);
}
// Alert'ler Elastic ve AdvantageScope'ta görünür. Pit kontrolünde hayat kurtarır.
`)}
${Q([
  {q: 'Bir mekanizma çalışmıyor. Sorunun yazılımda mı donanımda mı olduğunu en hızlı nasıl ayırırsın?', o: ['Kodu baştan yazarak', 'Motoru Phoenix Tuner X\'ten doğrudan sürerek', 'Aküyü değiştirerek', 'Robotu yeniden başlatarak'], a: 1, e: 'Tuner X\'ten çalışıyorsa motor, kablo ve CAN sağlamdır; sorun kodda.'},
  {q: 'Hata ayıklarken neden aynı anda tek bir şey değiştirilmeli?', o: ['Daha hızlı olduğu için', 'Hangi değişikliğin sorunu çözdüğünü (ya da yeni sorun yarattığını) bilebilmek için', 'Git zorunlu kılıyor', 'Gerekmez'], a: 1, e: 'Kontrollü deney: tek değişken.'}
])}
`}
]});

FRC.unit({n: 14, t: 'Simülasyon ve test', d: 'Robot olmadan kod çalıştırmak: WPILib simülasyonu, fizik modelleri, CTRE sim state, Mechanism2d ve unit testler.', lessons: [
{id: 'u14-sim', t: 'WPILib simülasyonu', lv: 'O', dk: 12, b: () => `
<p class="lead">Robot son haftaya kadar hazır olmayabilir. Simülasyon, kodunu kendi bilgisayarında çalıştırıp mekanizmaların sanal fizik modelleriyle test etmeni sağlar.</p>
<h2>Simülasyonu başlatmak</h2>
${STEPS([
  ['WPILib: Simulate Robot Code', 'VS Code komut paletinden. "Sim GUI" seçeneğini işaretle.'],
  ['Sim GUI', 'Robot modunu (Disabled/Auto/Teleop) seç, kumanda bağla (klavye ya da gerçek gamepad), NetworkTables değerlerini gör.'],
  ['AdvantageScope\'u bağla', 'Simülasyon NetworkTables\'ına bağlan (localhost), pozları ve mekanizmaları 3B izle.']
])}
<h2>Fizik modeli: ElevatorSim</h2>
<p>Simülasyonda motor gerçekten dönmez; motorun voltajını bir fizik modeline verirsin, model yeni konumu hesaplar, sen de bu konumu sanal sensöre yazarsın:</p>
${C(`
private final ElevatorSim physics = new ElevatorSim(
    DCMotor.getKrakenX60(2),          // 2 Kraken
    ElevatorConstants.GEAR_RATIO,
    6.0,                              // taşıyıcı kütlesi (kg)
    ElevatorConstants.DRUM_RADIUS_M,
    0.0, ElevatorConstants.MAX_HEIGHT_M,
    true,                             // yerçekimini simüle et
    0.0);                             // başlangıç yüksekliği

@Override
public void simulationPeriodic() {
  var sim = leader.getSimState();
  sim.setSupplyVoltage(RobotController.getBatteryVoltage());

  // 1) Motorun uyguladığı voltajı fizik modeline ver
  physics.setInputVoltage(sim.getMotorVoltage());
  physics.update(0.020);

  // 2) Modelin sonucunu sanal enkodere yaz (ROTOR cinsinden!)
  double mechRot = metersToRotations(physics.getPositionMeters());
  double mechRps = metersToRotations(physics.getVelocityMetersPerSecond());
  sim.setRawRotorPosition(mechRot * ElevatorConstants.GEAR_RATIO);
  sim.setRotorVelocity(mechRps * ElevatorConstants.GEAR_RATIO);
}
`, 'Elevator.java')}
${N('info', 'Sınıf imzaları', 'ElevatorSim, SingleJointedArmSim, FlywheelSim ve DCMotorSim\'in kurucuları WPILib sürümleri arasında değişebiliyor (bazıları LinearSystem nesnesi istiyor). 2027 Java API dokümanından imzayı kontrol et; fikir hep aynı: voltaj gir → güncelle → sensöre yaz.')}
<h2>Mechanism2d: mekanizmayı çiz</h2>
${C(`
private final Mechanism2d mech = new Mechanism2d(1.0, 2.0);
private final MechanismLigament2d elevatorLig = mech.getRoot("base", 0.5, 0.1)
    .append(new MechanismLigament2d("elevator", 0.1, 90));
private final MechanismLigament2d armLig = elevatorLig
    .append(new MechanismLigament2d("arm", 0.5, -90, 8, new Color8Bit(Color.kOrange)));

@Override
public void periodic() {
  elevatorLig.setLength(0.1 + heightM());
  armLig.setAngle(armDegrees() - 90);
}
`)}
${N('tip', 'CTRE swerve simülasyonu', 'Tuner X ile üretilen <code>CommandSwerveDrivetrain</code> kendi simülasyon desteğiyle gelir: simülasyonda sürüş, odometri ve PathPlanner otonomlarını hemen deneyebilirsin. Görü için PhotonVision\'ın simülasyon sınıfları sanal kamera görüntüsü üretebilir.')}
${N('y27', '2027', 'WPILib 2027 simülasyon GUI\'si SDL3\'e taşındı, Driver Station bilgisi ve alert\'leri gösteriyor; SystemCore\'un dahili IMU\'su da simüle edilebiliyor.')}
${Q([
  {q: 'simulationPeriodic\'te fizik modeline ne verilir?', o: ['Hedef konum', 'Motorun uyguladığı voltaj', 'PID katsayıları', 'Joystick değeri'], a: 1, e: 'Model, gerçek dünyada olduğu gibi voltajdan hareketi hesaplar.'},
  {q: 'TalonFX sim state\'ine konum yazarken hangi birim kullanılır?', o: ['Mekanizma turu', 'Rotor (motor) turu', 'Metre', 'Derece'], a: 1, e: 'setRawRotorPosition rotor turu bekler; SensorToMechanismRatio\'yu TalonFX kendisi uygular.'}
])}
`},
{id: 'u14-test', t: 'Unit test', lv: 'I', dk: 9, b: () => `
<p class="lead">Unit test, kodunun küçük parçalarını robot olmadan, otomatik olarak doğrulayan kodlardır. "Dün değiştirdiğim şey otonomu bozdu mu?" sorusunu saniyeler içinde cevaplar.</p>
<h2>Neyi test etmeli?</h2>
${CARDS([
  ['İyi adaylar', '<ul><li>Birim dönüşümleri (metre ↔ tur)</li><li>Atış tablosu interpolasyonu</li><li>Durum makinesi geçiş kuralları</li><li>Alan/poz hesapları (hedefe açı, aynalama)</li><li>Sensör filtreleri</li></ul>'],
  ['Zor adaylar', '<ul><li>Gerçek motor davranışı</li><li>Görüntü işleme</li><li>Zamanlamaya çok bağlı kod</li></ul><p>Bunlar için simülasyon ve gerçek robot testi.</p>']
])}
${C(`
class ElevatorMathTest {
  @Test
  void metersAndRotationsRoundTrip() {
    double m = 0.85;
    assertEquals(m, Elevator.rotationsToMeters(Elevator.metersToRotations(m)), 1e-9);
  }

  @Test
  void interpolationBetweenPoints() {
    var table = new ShotTable();
    assertEquals(3450, table.rpmFor(3.0), 1.0);
  }

  @Test
  void cannotGoFromStowToScore() {
    var sm = new SuperStateMachine();
    assertFalse(sm.canTransition(SuperState.STOW, SuperState.SCORE));
  }
}
`, 'src/test/java/frc/robot/ElevatorMathTest.java')}
${C(`
./gradlew test       # tüm testleri çalıştır (build da testleri çalıştırır)
`, {l: 'sh'})}
${N('tip', 'Test edilebilir kod yaz', '<p>Hesaplamaları donanımdan ayır: <code>metersToRotations</code> gibi saf (pure) statik fonksiyonlar test etmesi en kolay kodlardır. Donanım kullanan sınıfları test etmen gerekirse, testin başında HAL\'ı başlatman gerekir ve AdvantageKit\'in IO katmanı burada da işe yarar (sahte IO).</p>')}
${N('info', 'GitHub Actions', 'Repoya bir GitHub Actions iş akışı ekleyerek her Pull Request\'te otomatik build ve test çalıştırabilirsin. Böylece main\'e derlenmeyen kod girmez.')}
${Q([
  {q: 'Aşağıdakilerden hangisi unit test için en uygundur?', o: ['Kameranın tag algılaması', 'metersToRotations dönüşümü', 'Motorun gerçek akımı', 'Radyonun sinyal gücü'], a: 1, e: 'Saf matematiksel fonksiyonlar test için idealdir.'}
])}
`}
]});

FRC.unit({n: 15, t: 'Takım ve yarışma', d: 'Kod standartları, sezon planı, robotu ilk kez açma, pit ve maç günü kontrol listeleri.', lessons: [
{id: 'u15-standart', t: 'Kod standartları ve proje mimarisi', lv: 'O', dk: 8, b: () => `
<p class="lead">Beş kişinin yazdığı kod, tek kişi yazmış gibi okunmalı. Bunu sağlayan şey yazılı kurallar ve kod incelemesidir.</p>
<h2>Önerilen klasör yapısı</h2>
${C(`
frc/robot/
├── Robot.java, RobotContainer.java, Constants.java
├── subsystems/
│   ├── drive/        (CommandSwerveDrivetrain, TunerConstants, DriveCommands)
│   ├── elevator/     (Elevator, ElevatorIO, ElevatorIOTalonFX, ElevatorIOSim, ElevatorConstants)
│   ├── arm/
│   ├── intake/
│   └── vision/
├── superstructure/   (Superstructure, SuperState)
├── auto/             (AutoRoutines, NamedCommands kaydı)
└── util/             (FieldConstants, AllianceFlip, ShotTable, …)
`, {t: 'Klasör yapısı', l: 'txt'})}
<h2>İsimlendirme</h2>
${T(['Ne?', 'Kural', 'Örnek'], [
  ['Sınıflar', 'PascalCase, isim', '<code>Elevator</code>, <code>ShotTable</code>'],
  ['Metotlar', 'camelCase, fiil', '<code>goTo()</code>, <code>hasPiece()</code>'],
  ['Sabitler', 'UPPER_SNAKE_CASE', '<code>MAX_HEIGHT_M</code>'],
  ['Birimler', 'İsme birim ekle', '<code>heightM</code>, <code>angleDeg</code>, <code>speedRps</code>'],
  ['Komut fabrikaları', 'Ne yaptığını söyleyen fiil', '<code>intake()</code>, <code>scoreL4()</code>'],
  ['Komut isimleri', '<code>withName</code> ile okunur isim', '"Elevator → L4"']
])}
<h2>Kod inceleme kontrol listesi</h2>
${CHECK('u15-review', [
  'Sihirli sayı yok; sabitler Constants\'ta ve birimleri isimde',
  'Donanım alanları private final',
  'Her komutun doğru requirement\'ı var (subsystem yardımcıları ya da addRequirements)',
  'end() içinde motorlar güvenli duruma getiriliyor',
  'Sonsuz bitmeyebilecek komutlarda timeout var',
  'Periyodik metotlarda bloklayan çağrı yok',
  'Joystick değerleri Supplier/lambda ile okunuyor',
  'Yeni sinyaller loglanıyor / dashboard\'a yayınlanıyor',
  'Simülasyonda denendi',
  'Commit mesajı ne yapıldığını açıklıyor'
])}
${Q([
  {q: 'Bir değişkenin adı neden heightM gibi birim içermeli?', o: ['Süs', 'Birim karışıklığı hatalarını okurken fark edebilmek için', 'Java kuralı', 'Gradle istiyor'], a: 1, e: '"heightM * 39.37" gördüğünde inç dönüşümü yapıldığı açıktır; birimsiz isimlerde hata gizlenir.'}
])}
`},
{id: 'u15-sezon', t: 'Sezon planı ve robotu ilk kez açmak', lv: 'B', dk: 9, b: () => `
<p class="lead">Kickoff\'tan ilk yarışmaya kadar yazılım takımının işi önceden planlanmalı. En kritik an ise yeni robotun ilk kez açıldığı gündür.</p>
<h2>Haftalık yazılım planı</h2>
${T(['Hafta', 'Hedef', 'Çıktı'], [
  ['0 (kickoff)', 'Oyun kitabını oku, robot hareketlerini ve kumanda şemasını taslakla', 'Subsystem/komut listesi, kumanda şeması'],
  ['1', 'Proje iskeleti, Constants, eski şasiyle swerve', 'Sürülebilen şasi, Git düzeni'],
  ['2', 'Mekanizma subsystem\'leri (IO katmanıyla), simülasyon', 'Simde çalışan mekanizmalar'],
  ['3', 'Superstructure ve otonom taslakları', 'Simde çalışan ilk otonom'],
  ['4', 'Vision ve pose estimator', 'Simde/eski robotta vision'],
  ['5–6', 'Gerçek robot: bring-up, yön/oran, SysId, PID', 'Ayarlanmış mekanizmalar'],
  ['7+', 'Otonom güvenilirliği, sürücü pratiği, hata düzeltme', 'Yarışmaya hazır kod (tag\'li)']
])}
<h2>Robotu ilk kez açmak (bring-up)</h2>
${CHECK('u15-bringup', [
  'Elektrik ekibiyle birlikte kablolamayı gözle kontrol et (kısa devre, gevşek bağlantı)',
  'Ana sigorta kapalıyken aküyü tak, sonra aç; SystemCore ve radyo açılıyor mu?',
  'Tuner X: tüm CTRE cihazları görünüyor mu? ID\'ler ve isimler plana uygun mu?',
  'Tüm firmware\'ler güncel mi?',
  'Robotu takozlara al (tekerlekler havada)',
  'Her motoru Tuner X\'ten düşük güçle tek tek sür: doğru motor mu, doğru yön mü?',
  'Swerve: modül ofsetlerini ölç, Swerve Generator\'ı çalıştır',
  'Kodu deploy et, Driver Station\'da bütün ışıklar yeşil mi?',
  'Her mekanizmanın yönünü ve oranını ölçümle doğrula (10 cm = 10 cm)',
  'Soft limit\'leri ve akım limitlerini doğrula',
  'Ancak şimdi: yerde, düşük hızla sürüş'
])}
${N('warn', 'Takozlar', 'Yeni bir robotu ya da büyük bir kod değişikliğini ilk kez denerken robotu tekerlekleri yerden kesecek şekilde takozlara koy. Yanlış bir işaret robotun masadan atlamasına yol açabilir.')}
${Q([
  {q: 'Yeni robotta ilk yapılacak yazılım testi hangisidir?', o: ['Tam hızla otonom', 'Her motoru tek tek, düşük güçle, doğru motor ve yön için kontrol etmek', 'PID ayarı', 'Vision kalibrasyonu'], a: 1, e: 'Temel doğrulama yapılmadan hiçbir üst seviye test anlamlı değildir.'}
])}
`},
{id: 'u15-pit', t: 'Yarışma günü: pit, maç ve hızlı çözüm', lv: 'B', dk: 10, b: () => `
<p class="lead">Yarışma günü yazılımcının görevi yeni özellik yazmak değil, robotun her maça <strong>güvenilir</strong> şekilde çıkmasını sağlamaktır.</p>
<h2>Altın kurallar</h2>
<ul>
  <li><strong>Test edilmemiş kod sahaya çıkmaz.</strong> Pitte değişiklik yaptıysan en azından takozda ya da pratik sahasında dene.</li>
  <li><strong>Her deploy commit\'li.</strong> Hangi maçta hangi kodun çalıştığını bil.</li>
  <li><strong>Sakin kal.</strong> Panik, bir sorunu üç soruna çevirir.</li>
  <li><strong>Çalışan bir yedek sürüm</strong> (git tag) her zaman hazır olsun.</li>
</ul>
<h2>Maç öncesi kontrol listesi</h2>
${CHECK('u15-onmatch', [
  'Dolu akü takıldı (voltaj > 12,5 V), akü bağlantıları sıkı',
  'Doğru kod deploy edildi ve commit\'li',
  'Otonom seçicide doğru rutin seçili',
  'Robot sahada doğru başlangıç pozisyonunda ve doğru yönde',
  'Bumper rengi ittifaka uygun',
  'Kumandalar Driver Station\'da doğru sırada',
  'Dashboard\'da tüm alert\'ler temiz, kameralar bağlı',
  'Mekanizmalar başlangıç konumunda (kurallara uygun ölçüde)',
  'Gyro/field-centric yönü doğru'
])}
<h2>Maç sonrası</h2>
${STEPS([
  ['Sürücüyü dinle', '"Robot şu anda şunu yaptı" bilgisini maç biter bitmez not al.'],
  ['Logları indir', 'DS logu ve robot logları. Brownout, bağlantı kopması, CAN hatası var mı?'],
  ['Videoyu izle', 'Maç videoları genellikle kısa sürede yayınlanır; log ile birlikte izle.'],
  ['Önceliklendir', 'Bir sonraki maçtan önce düzeltilebilecek ve riski düşük olanı seç.']
])}
<h2>FMS ve bağlantı sorunları</h2>
${T(['Belirti', 'Olası sebep'], [
  ['Robot maç başında enable olmadı', 'Radyo/Ethernet bağlantısı, takım numarası, DS\'nin FMS\'e bağlanamaması'],
  ['Maç ortasında bağlantı kopup geliyor', 'Radyo gücü (kablo/konnektör), radyonun konumu, aşırı ağ trafiği (kamera akışları)'],
  ['Robot açılışta "No Code"', 'Açılışta çöken kod: pitte deploy edip konsolu kontrol et'],
  ['Otonom yanlış rutini çalıştırdı', 'Seçicide yanlış seçim ya da seçimin robota ulaşmaması: maçtan önce dashboard\'da kontrol et']
])}
${N('tip', 'FTA ve CSA', 'Sahada bağlantı sorunları için <strong>FTA</strong> (Field Technical Advisor) ve <strong>CSA</strong> (Control System Advisor) gönüllüleri vardır. Yazılım ve kontrol sistemi konusunda yardım istemekten çekinme; Gracious Professionalism\'in bir parçası.')}
${Q([
  {q: 'Maçlar arasında yeni bir özellik eklemek istiyorsun ama test edecek yer yok. Ne yapmalısın?', o: ['Ekle, sahada denersin', 'Eklememek ya da en azından takozda/pratik sahasında test etmeden sahaya çıkarmamak', 'Sürücüye söylemeden ekle', 'Main\'e push et'], a: 1, e: 'Test edilmemiş değişiklik, çalışan bir robotu bozmanın en hızlı yoludur.'},
  {q: 'Maç sonrası ilk yapılması gereken nedir?', o: ['Kodu değiştirmek', 'Sürücünün gözlemlerini not almak ve logları indirmek', 'Robotu kapatmak', 'Yeni otonom yazmak'], a: 1, e: 'Önce veri toplanır, sonra karar verilir.'}
])}
`}
]});

FRC.unit({n: 'E', t: 'Ekler', d: '2027 değişiklik özeti, sözlük, hızlı başvuru, kaynaklar ve genel sınav.', lessons: [
{id: 'ek-2027', t: "SystemCore ve 2027'de neler değişti?", lv: 'B', dk: 8, b: () => `
<p class="lead">2027 sezonu, WPILib\'in deyişiyle cRIO\'dan bu yana kontrol sistemindeki en büyük değişikliği getiriyor. Bu sayfa tüm sitede geçen 2027 notlarının özetidir.</p>
${N('warn', 'Alfa/beta uyarısı', 'Bu bilgiler WPILib 2027 alfa sürümlerinin değişiklik listesine dayanıyor. Kickoff\'a kadar isimler ve API\'ler değişebilir. Güncel liste: <a href="https://docs.wpilib.org/en/latest/docs/yearly-overview/yearly-changelog.html" target="_blank" rel="noopener">WPILib "New for 2027"</a>.')}
<h2>Donanım</h2>
${T(['Konu', 'Değişiklik'], [
  ['Robot kontrolcüsü', 'roboRIO yerine <strong>SystemCore</strong> (Limelight, Raspberry Pi CM5 tabanlı, 4 çekirdek Cortex-A76)'],
  ['CAN', '5 adet CAN-FD hattı; CAN cihaz sınıfları bir <code>CANPort</code> alıyor'],
  ['G/Ç', '6 adet yapılandırılabilir <strong>Smart I/O</strong> (dijital, analog giriş, PWM); 2 I2C'],
  ['Dahili', 'IMU (montaj yönü Euler açılarıyla ayarlanır), ekran, LED\'ler'],
  ['Kaldırılan', 'SPI, röle, analog çıkış, interrupt\'lar, ultrasonik, analog gyro, SPI IMU\'lar (ADIS, ADXRS…), Talon ve VictorSP gibi eski PWM kontrolcüler'],
  ['Eklenen', 'Expansion Hub desteği (USB dahil), GoBilda Pinpoint, SPARKmini PWM']
])}
<h2>Yazılım</h2>
${T(['Konu', 'Değişiklik'], [
  ['Dil', 'Java 25, C++23'],
  ['Paketler', 'Java <code>edu.wpi.first.*</code> → <code>org.wpilib.*</code>; C++ <code>frc::</code> → <code>wpi::</code>. VS Code içe aktarıcısı kodu güncellemeye çalışır'],
  ['Robot sınıfı', '<code>robotInit()</code> kaldırıldı → kurucu (constructor). "Test" modu → "Utility"'],
  ['DriverStation', 'Daha küçük sınıflara bölündü (<code>MatchState</code>, <code>RobotState</code> …)'],
  ['Komutlar', 'Java için <strong>Commands v3</strong> (coroutine tabanlı) eklendi; v2 birkaç sezon daha destekleniyor. <code>Command.schedule()</code> kullanımdan kalkıyor'],
  ['Motor API', '<code>MotorController.set()</code> → <code>setThrottle()</code>; <code>MotorControllerGroup</code> kaldırıldı'],
  ['Kumandalar', 'Gamepad sınıfı, varsayılan deadband, faceUp/Down/Left/Right isimleri, touchpad'],
  ['Matematik', '<code>Rotation2d</code> açı getter\'ları sarılmış değer döndürüyor; <code>MathUtil.interpolate</code> → <code>lerp</code>; Ramsete ve SwerveControllerCommand kaldırıldı'],
  ['Zaman', 'Zaman damgaları nanosaniye (DataLog ve NT hâlâ mikrosaniye)'],
  ['Dashboard', 'Shuffleboard ve SmartDashboard kaldırıldı; yeni Telemetry/Tunable API\'leri ve <code>Selectable</code> seçici'],
  ['NetworkTables', 'NT3 desteği kaldırıldı; NT4'],
  ['Araçlar', 'PathWeaver ve RobotBuilder kaldırıldı; AprilTag ve CameraServer vendordep\'e taşındı'],
  ['Driver Station', 'Yeni, çok platformlu FIRST Driver Station']
])}
<h2>Takım için ne anlama geliyor?</h2>
${STEPS([
  ['Sezon öncesi', 'Geçen yılın kodunu 2027 projesine içe aktar, derleme hatalarını düzelt, simülasyonda dene.'],
  ['Vendor\'ları takip et', 'CTRE Phoenix 6, PathPlanner, PhotonVision, AdvantageKit\'in 2027 sürümlerini ve SystemCore desteğini kontrol et.'],
  ['Sensör planı', 'SPI veya analog gyro kullanıyorsan alternatif bul (Pigeon 2 ya da dahili IMU). DIO sayısı azaldı: sensörleri CAN\'e taşımayı düşün.'],
  ['Dashboard', 'Shuffleboard düzenlerini Elastic\'e taşı.']
])}
${Q([
  {q: '2027\'de Java paketlerinin kök adı nedir?', o: ['edu.wpi.first', 'org.wpilib', 'com.first', 'frc.wpilib'], a: 1, e: 'edu.wpi.first → org.wpilib.'},
  {q: 'Hangisi SystemCore\'da desteklenmiyor?', o: ['CAN-FD', 'I2C', 'SPI', 'USB'], a: 2, e: 'SPI ve SPI tabanlı sensörler kaldırıldı.'}
])}
`},
{id: 'ek-sozluk', t: 'Sözlük', lv: 'B', dk: 5, b: () => `
<p class="lead">Sitede geçen terimlerin kısa açıklamaları. Aramak için yaz.</p>
${W('glossary', 'FRC yazılım sözlüğü', {items: [
  ['Alliance (ittifak)', 'Maçta birlikte oynayan 3 takım: kırmızı ya da mavi.'],
  ['AprilTag', 'Sahadaki bilinen noktalara yapıştırılmış, kameranın konum hesaplamak için kullandığı kare işaret.'],
  ['AdvantageKit', 'Tüm girdileri loglayıp replay yapmayı sağlayan kütüphane (Team 6328).'],
  ['AdvantageScope', 'Canlı veya loglanmış robot verisini grafik ve 2B/3B saha görünümüyle inceleme aracı.'],
  ['AutoBuilder', 'PathPlannerLib\'in yol takip ve otonom oluşturma sınıfı.'],
  ['Autonomous (otonom)', 'Maçın başında robotun sürücüsüz, kodla hareket ettiği dönem.'],
  ['Bang-bang', 'Hedefin altındaysa tam güç, üstündeyse kapalı: en basit kapalı döngü kontrol.'],
  ['Beam break', 'Bir ışın kesildiğinde sinyal veren sensör; parça algılamada kullanılır.'],
  ['Brownout', 'Akü voltajı çok düşünce kontrolcünün motor çıkışlarını kesmesi.'],
  ['Bumper', 'Robotu çevreleyen, ittifak rengindeki köpük koruma.'],
  ['CAN', 'Motor kontrolcüleri ve sensörlerin iki kablo üzerinden haberleştiği veri yolu.'],
  ['CANcoder', 'CTRE\'nin mutlak manyetik enkoderi.'],
  ['CANrange', 'CTRE\'nin CAN üzerinden çalışan mesafe (time-of-flight) sensörü.'],
  ['ChassisSpeeds', 'Robotun vx, vy, ω hızlarını tutan sınıf.'],
  ['Choreo', 'Zaman-optimal otonom yolları üreten araç.'],
  ['Command', 'Bir davranış; requirement\'ları, yaşam döngüsü ve bitiş koşulu vardır.'],
  ['Commands v3', '2027\'de Java için eklenen coroutine tabanlı komut kütüphanesi.'],
  ['Coroutine', 'Kendi isteğiyle durup (yield) sonra kaldığı yerden devam eden fonksiyon.'],
  ['Deadband', 'Joystick\'in merkezdeki küçük değerlerini sıfıra çeviren işlem.'],
  ['Default command', 'Subsystem\'i başka komut kullanmıyorken çalışan komut.'],
  ['Deploy', 'Kodu derleyip robot kontrolcüsüne göndermek.'],
  ['Driver Station', 'Robotu enable/disable eden, kumanda verilerini gönderen program.'],
  ['Elastic', 'Modern FRC dashboard\'u.'],
  ['Encoder (enkoder)', 'Dönüşü ölçen sensör; göreceli ya da mutlak.'],
  ['Feedforward', 'Fizik modelinden gereken voltajı önceden tahmin eden kontrol terimi (kS, kV, kA, kG).'],
  ['Field-oriented', 'Joystick yönlerinin sahaya göre yorumlandığı sürüş modu.'],
  ['FMS', 'Field Management System: maçları yöneten saha sistemi.'],
  ['FOC', 'Field Oriented Control: TalonFX\'ten daha fazla güç alan komütasyon (Phoenix Pro).'],
  ['Follower', 'Bir motorun başka bir motoru takip etmesini sağlayan request.'],
  ['Gyro / IMU', 'Robotun yönünü (ve ivmesini) ölçen sensör.'],
  ['Holonomic', 'Yönünden bağımsız olarak her yöne hareket edebilen sürüş (swerve, mecanum).'],
  ['Homing', 'Göreceli enkoderli mekanizmanın sıfır noktasını bulma işlemi.'],
  ['Interpolasyon', 'Bilinen noktalar arasındaki değerleri tahmin etme (atış tabloları).'],
  ['kP, kI, kD', 'PID kontrolcünün orantısal, integral ve türev katsayıları.'],
  ['Kinematik', 'Robot hızını modül hızlarına (ve tersine) çeviren matematik.'],
  ['Kraken X60', 'İçinde TalonFX kontrolcüsü olan fırçasız FRC motoru.'],
  ['Limelight', 'Hepsi bir arada FRC görü kamerası; SystemCore\'un da üreticisi.'],
  ['Mechanism (v3)', 'Commands v3\'te donanımın sahibi olan sınıf (v2\'deki subsystem).'],
  ['MegaTag2', 'Limelight\'ın gyro yönünü kullanan kararlı poz tahmini.'],
  ['Motion Magic', 'CTRE\'nin motor içinde hareket profili üreten konum kontrolü.'],
  ['NetworkTables', 'Robot ile dashboard\'lar arasındaki yayın/abonelik veri sistemi.'],
  ['Odometri', 'Tekerlek dönüşleri ve gyro ile konum hesaplama.'],
  ['PathPlanner', 'Görsel yol ve otonom çizme aracı ve kütüphanesi.'],
  ['PDH', 'Power Distribution Hub: güç dağıtım ünitesi.'],
  ['Phoenix 6', 'CTRE cihazlarının Java/C++ kütüphanesi.'],
  ['Phoenix Tuner X', 'CTRE cihazlarını yapılandırma ve test etme uygulaması.'],
  ['PhotonVision', 'Açık kaynak FRC görü yazılımı.'],
  ['Pigeon 2', 'CTRE\'nin CAN gyro/IMU\'su.'],
  ['Pose2d', 'Konum (x, y) ve yön (θ).'],
  ['Pose estimator', 'Odometri ve görüyü birleştiren konum tahmincisi.'],
  ['Requirement', 'Bir komutun kullandığı subsystem; çakışmaları scheduler çözer.'],
  ['Scheduler', 'Komutları her döngüde çalıştıran ve çakışmaları yöneten yönetici.'],
  ['Slew rate limiter', 'Bir değerin değişim hızını sınırlayan filtre.'],
  ['Smart I/O', 'SystemCore\'un yazılımla dijital/analog/PWM olarak ayarlanabilen 6 portu.'],
  ['Soft limit', 'Motor kontrolcüsünde yazılımsal hareket sınırı.'],
  ['Stator / supply akımı', 'Motor sargısındaki akım / aküden çekilen akım.'],
  ['StatusSignal', 'Phoenix 6\'da cihazdan okunan değer, birimi ve zaman damgası.'],
  ['Subsystem', 'Bir mekanizmayı ve donanımını temsil eden sınıf.'],
  ['Superstructure', 'Birbirine çarpabilecek mekanizmaları koordine eden üst yapı.'],
  ['Swerve', 'Her tekerleğin bağımsız dönüp yönlendiği holonomik sürüş.'],
  ['SysId', 'Mekanizmanın kS, kV, kA, kG sabitlerini ölçen karakterizasyon aracı.'],
  ['SystemCore', '2027\'den itibaren roboRIO\'nun yerini alan robot kontrolcüsü.'],
  ['TalonFX', 'CTRE\'nin fırçasız motor kontrolcüsü (Kraken ve Falcon\'un içinde).'],
  ['Teleop', 'Sürücülerin robotu kontrol ettiği maç dönemi.'],
  ['TimedRobot', 'Periyodik metotları her 20 ms\'de çağıran WPILib temel sınıfı.'],
  ['Trajectory', 'Zamanla parametrelenmiş yol: her an için hedef poz ve hız.'],
  ['Trigger', 'Bir koşula bağlı olarak komut başlatan/kesen yapı.'],
  ['Vendordep', 'Üretici kütüphanesi bağımlılığı (JSON dosyası).'],
  ['WPILib', 'FRC\'nin resmi yazılım kütüphanesi ve araç takımı.']
]})}
`},
{id: 'ek-kopya', t: 'Hızlı başvuru (cheat sheet)', lv: 'O', dk: 6, b: () => `
<p class="lead">En sık kullanılan kod kalıpları tek sayfada. Kopyala, uyarla.</p>
${TABS([
  ['Phoenix 6', C(`
TalonFX m = new TalonFX(ID);
var c = new TalonFXConfiguration();
c.MotorOutput.Inverted = InvertedValue.Clockwise_Positive;
c.MotorOutput.NeutralMode = NeutralModeValue.Brake;
c.CurrentLimits.StatorCurrentLimit = 80; c.CurrentLimits.StatorCurrentLimitEnable = true;
c.Feedback.SensorToMechanismRatio = RATIO;
c.Slot0.kS = 0; c.Slot0.kV = 0; c.Slot0.kG = 0; c.Slot0.kP = 0; c.Slot0.kD = 0;
c.Slot0.GravityType = GravityTypeValue.Arm_Cosine;     // ya da Elevator_Static
c.MotionMagic.MotionMagicCruiseVelocity = 2; c.MotionMagic.MotionMagicAcceleration = 6;
m.getConfigurator().apply(c);

m.setControl(new VoltageOut(0).withOutput(6));
m.setControl(new MotionMagicVoltage(0).withPosition(rot));
m.setControl(new VelocityVoltage(0).withVelocity(rps));
double pos = m.getPosition().getValueAsDouble();
`)],
  ['Komutlar', C(`
run(() -> ...)              // her döngü, bitmez
runOnce(() -> ...)          // bir kez
startEnd(() -> on, () -> off)
Commands.sequence(a, b, c)  // sırayla
Commands.parallel(a, b)     // hepsi bitince
Commands.race(a, b)         // ilki bitince
Commands.deadline(a, b)     // a bitince
a.andThen(b)  a.alongWith(b)  a.raceWith(b)  a.deadlineFor(b)
.withTimeout(2)  .until(cond)  .unless(cond)  .repeatedly()
.finallyDo(() -> ...)  .withName("...")
CommandScheduler.getInstance().schedule(cmd);
`)],
  ['Trigger', C(`
ctrl.a().onTrue(cmd);         // basınca başla
ctrl.a().whileTrue(cmd);      // basılıyken
ctrl.a().toggleOnTrue(cmd);   // aç/kapa
ctrl.a().onFalse(cmd);        // bırakınca
new Trigger(sub::hasPiece).debounce(0.1).onTrue(cmd);
ctrl.x().and(sub::ready).onTrue(cmd);
`)],
  ['Swerve (CTRE)', C(`
drivetrain.setDefaultCommand(drivetrain.applyRequest(() -> fieldCentric
    .withVelocityX(-ctrl.getLeftY() * MAX)
    .withVelocityY(-ctrl.getLeftX() * MAX)
    .withRotationalRate(-ctrl.getRightX() * MAX_ANG)));
Pose2d pose = drivetrain.getState().Pose;
drivetrain.addVisionMeasurement(pose, Utils.fpgaToCurrentTime(ts), stdDevs);
drivetrain.seedFieldCentric();
`)],
  ['Geometri', C(`
Pose2d p = new Pose2d(x, y, Rotation2d.fromDegrees(deg));
double d = p.getTranslation().getDistance(target);
Rotation2d aim = target.minus(p.getTranslation()).getAngle();
ChassisSpeeds rr = ChassisSpeeds.fromFieldRelativeSpeeds(vx, vy, w, heading);
MathUtil.applyDeadband(v, 0.08);
MathUtil.clamp(v, -1, 1);
`)],
  ['PathPlanner', C(`
NamedCommands.registerCommand("Intake", intake.intake());
SendableChooser<Command> chooser = AutoBuilder.buildAutoChooser();
Command path = AutoBuilder.followPath(PathPlannerPath.fromPathFile("Name"));
Command go = AutoBuilder.pathfindToPose(targetPose, constraints);
`)]
])}
`},
{id: 'ek-kaynak', t: 'Kaynaklar ve ileri okuma', lv: 'B', dk: 4, b: () => `
<p class="lead">Bu site bir başlangıç. Asıl kaynaklar resmi dokümanlar ve topluluktur.</p>
${T(['Kaynak', 'Ne için?'], [
  ['<a href="https://docs.wpilib.org" target="_blank" rel="noopener">docs.wpilib.org</a>', 'WPILib\'in resmi dokümanı: her şeyin ilk adresi'],
  ['<a href="https://v6.docs.ctr-electronics.com" target="_blank" rel="noopener">v6.docs.ctr-electronics.com</a>', 'Phoenix 6, TalonFX, CANcoder, Pigeon, swerve'],
  ['<a href="https://pathplanner.dev" target="_blank" rel="noopener">pathplanner.dev</a>', 'PathPlanner dokümanı'],
  ['<a href="https://choreo.autos" target="_blank" rel="noopener">choreo.autos</a>', 'Choreo dokümanı'],
  ['<a href="https://docs.limelightvision.io" target="_blank" rel="noopener">docs.limelightvision.io</a>', 'Limelight ve MegaTag'],
  ['<a href="https://docs.photonvision.org" target="_blank" rel="noopener">docs.photonvision.org</a>', 'PhotonVision'],
  ['<a href="https://docs.advantagekit.org" target="_blank" rel="noopener">docs.advantagekit.org</a>', 'AdvantageKit ve IO katmanı'],
  ['<a href="https://www.chiefdelphi.com" target="_blank" rel="noopener">Chief Delphi</a>', 'FRC topluluk forumu: sorular, teknik tartışmalar, takım açıklamaları'],
  ['<a href="https://www.firstinspires.org/robotics/frc" target="_blank" rel="noopener">FIRST Robotics Competition</a>', 'Oyun kitabı, kurallar, takvim'],
  ['<a href="https://file.tavsys.net/control/controls-engineering-in-frc.pdf" target="_blank" rel="noopener">Controls Engineering in FRC</a>', 'Kontrol teorisinin derinlemesine (ileri seviye) kitabı']
])}
<h2>Açık kaynak takım kodları</h2>
<p>Başarılı takımlar kodlarını yayımlar. Okumak, öğrenmenin en hızlı yollarından biridir: Team 254, Team 6328 (Mechanical Advantage), Team 1678 ve birçok takım GitHub\'da kodlarını paylaşıyor. Okurken "neden böyle yapmışlar?" diye sor; körü körüne kopyalama.</p>
${N('tip', 'Soru sorma kültürü', 'Chief Delphi\'de soru sorarken neyi denediğini, hata mesajını ve kodunu paylaş. FRC topluluğu yardımseverdir: Gracious Professionalism sadece sahada değil.')}
`},
{id: 'ek-sinav', t: 'Genel sınav', lv: 'O', dk: 15, b: () => `
<p class="lead">Tüm üniteleri kapsayan 15 soruluk sınav. Yüzde 80 ve üzeri, takımın yazılım tarafında sorumluluk almaya hazır olduğunu gösterir.</p>
${Q([
  {q: 'TimedRobot\'un periyodik metotları varsayılan olarak ne sıklıkla çalışır?', o: ['Her 5 ms', 'Her 20 ms', 'Her 100 ms', 'Her saniye'], a: 1, e: 'Saniyede 50 kez.'},
  {q: 'Bir subsystem için en doğru tasarım hangisidir?', o: ['Motorlar public, her sınıf doğrudan sürsün', 'Donanım private; dışarıya komut fabrikaları ve durum sorguları', 'Tüm kod Robot.java\'da', 'Subsystem içinde Thread.sleep ile zamanlama'], a: 1, e: 'Donanıma tek giriş kapısı subsystem\'dir.'},
  {q: 'whileTrue ile bağlanan bir komut buton bırakılınca ne olur?', o: ['Devam eder', 'Kesilir (end(true))', 'Yeniden başlar', 'Robot disable olur'], a: 1, e: 'whileTrue, koşul false olunca komutu keser.'},
  {q: 'Commands.deadline(a, b) grubu ne zaman biter?', o: ['b bitince', 'a bitince', 'İkisi bitince', 'Hiç'], a: 1, e: 'İlk parametre deadline\'dır.'},
  {q: 'VoltageOut\'un DutyCycleOut\'a göre avantajı nedir?', o: ['Daha hızlı', 'Akü voltajından bağımsız tutarlı çıkış', 'Daha az akım', 'Fark yok'], a: 1, e: 'Aynı komut, akü durumundan bağımsız aynı voltajı verir.'},
  {q: 'Kol için hangi yerçekimi tipi kullanılır?', o: ['Elevator_Static', 'Arm_Cosine', 'Hiçbiri', 'kI'], a: 1, e: 'Kolda gereken tork açının kosinüsüyle değişir.'},
  {q: 'Elevator hedefin hep altında kalıyorsa ilk ne artırılır?', o: ['kD', 'kG', 'Cruise velocity', 'Akım limiti'], a: 1, e: 'Yerçekimi telafisi eksik.'},
  {q: 'Swerve modül optimizasyonunun amacı nedir?', o: ['Hız artırmak', 'Modülün 90°\'den fazla dönmesini engellemek', 'Akım azaltmak', 'Gyro düzeltmek'], a: 1, e: 'Gerekirse 180° çevirip tekerleği tersine döndürür.'},
  {q: 'WPILib saha koordinatlarında orijin neresidir?', o: ['Saha ortası', 'Mavi ittifak duvarının köşesi (ittifaktan bağımsız)', 'Robotun başladığı yer', 'Kırmızı köşe'], a: 1, e: 'Her zaman mavi orijin.'},
  {q: 'Odometri neden zamanla kayar?', o: ['Kod yavaşladığı için', 'Tekerlek kayması ve ölçüm hataları birikir', 'Gyro sıfırlanır', 'Kaymaz'], a: 1, e: 'Entegrasyon hataları birikir; görü füzyonu düzeltir.'},
  {q: 'Vision ölçümüne büyük std dev vermek ne demektir?', o: ['Çok güven', 'Az güven', 'Ölçüm zorunlu', 'Açıyı düzelt'], a: 1, e: 'Büyük belirsizlik = az ağırlık.'},
  {q: 'PathPlanner named command\'ları ne zaman kaydedilmeli?', o: ['Otonom başladıktan sonra', 'Auto\'lar oluşturulmadan önce', 'Teleop\'ta', 'Fark etmez'], a: 1, e: 'Aksi halde auto\'lardaki komutlar boş olur.'},
  {q: 'Logda maç ortasında akü voltajı 6,5 V\'a düşüyor ve tüm motorlar duruyor. Bu nedir?', o: ['CAN hatası', 'Brownout', 'Kod çökmesi', 'FMS hatası'], a: 1, e: 'Düşük voltajda kontrolcü çıkışları keser.'},
  {q: '2027\'de robotInit yerine ne kullanılır?', o: ['teleopInit', 'Robot sınıfının kurucusu', 'Main.java', 'disabledInit'], a: 1, e: 'robotInit kaldırıldı.'},
  {q: 'Yarışmada test edilmemiş bir değişiklik için en doğru yaklaşım?', o: ['Sahada dene', 'Test etmeden sahaya çıkarma; commit\'le ve en azından takozda dene', 'Sürücüye söyleme', 'Main\'i sil'], a: 1, e: 'Güvenilirlik her şeyden önce gelir.'}
], 'Genel sınav: 15 soru')}
`}
]});
