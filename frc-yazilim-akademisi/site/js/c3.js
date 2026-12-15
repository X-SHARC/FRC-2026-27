/* Ünite 5–6: Command-based programlama, Phoenix 6 */
FRC.unit({n: 5, t: 'Command-based programlama', d: 'Subsystem, Command, Scheduler ve Trigger kavramlarıyla düzenli, birleştirilebilir robot kodu. 2027\'nin Commands v3\'üne giriş.', lessons: [
{id: 'u5-neden', t: 'Neden command-based?', lv: 'B', dk: 7, b: () => `
<p class="lead">Robot büyüdükçe "her şeyi teleopPeriodic\'e yaz" yaklaşımı çöker. Command-based programlama, robotu <strong>ne</strong> olduğuna (subsystem) ve <strong>ne yaptığına</strong> (command) göre düzenler.</p>
<h2>Sorun: spagetti kod</h2>
${C(`
public void teleopPeriodic() {
  if (ctrl.getAButton()) intake.set(0.8);
  else if (ctrl.getBButton()) intake.set(-0.5);
  else intake.set(0);

  if (ctrl.getYButton()) elevatorTarget = 1.2;
  if (elevatorTarget > 0.5 && armAngle < 30) { /* çarpışma! */ }
  // ... 400 satır daha. Otonomda aynı şeyleri tekrar yaz.
}
`, 'Komut tabanlı OLMAYAN kod')}
<p>Bu kodda otonom için her şeyi baştan yazman gerekir, iki butona aynı anda basılınca ne olacağı belirsizdir ve iki kişi aynı dosyada çalışamaz.</p>
<h2>Çözüm: dört kavram</h2>
${CARDS([
  ['Subsystem', '<p>Bir donanım parçası ve onun durumu: Intake, Elevator, Drivetrain. Motorlar ve sensörler subsystem\'in içinde, gizli (private) durur.</p>'],
  ['Command', '<p>Bir davranış: "parça gelene kadar topla", "L4\'e çık". Hangi subsystem\'leri kullandığını (requirements) bildirir.</p>'],
  ['Scheduler', '<p>Her 20 ms\'de çalışan komutları yürüten, çakışmaları çözen yönetici. Aynı subsystem\'i iki komut aynı anda kullanamaz.</p>'],
  ['Trigger', '<p>Bir komutu başlatan koşul: buton basılması, sensör değişimi, maç zamanı.</p>']
])}
<p>Bu yapı sayesinde aynı <code>elevator.goTo(L4)</code> komutunu hem bir butona bağlar hem de otonomda kullanırsın. Komutları <strong>birleştirerek</strong> (sequence, parallel) karmaşık davranışlar kurarsın.</p>
${N('info', 'Benzetme', '<p>Subsystem\'ler bir orkestranın çalgıları, komutlar partisyonlar, scheduler ise şeftir. Şef aynı kemanın iki farklı partisyonu aynı anda çalmasına izin vermez.</p>')}
${Q([
  {q: 'Motorlar ve sensörler hangi kavramın içinde bulunur?', o: ['Command', 'Subsystem', 'Trigger', 'Scheduler'], a: 1, e: 'Donanım subsystem\'e aittir; komutlar donanıma subsystem üzerinden erişir.'},
  {q: 'İki komut aynı subsystem\'i aynı anda kullanmak isterse ne olur?', o: ['İkisi de çalışır', 'Scheduler yeni komutu başlatır, eskisini keser (varsayılan davranış)', 'Robot çöker', 'Hiçbiri çalışmaz'], a: 1, e: 'Varsayılan olarak yeni zamanlanan komut, aynı requirement\'a sahip eski komutu keser (interrupt).'}
])}
`},
{id: 'u5-subsystem', t: 'Subsystem yazmak', lv: 'B', dk: 10, b: () => `
<p class="lead">Bir subsystem, bir mekanizmayı temsil eden sınıftır. İyi bir subsystem, donanımı gizler ve dışarıya sadece <strong>komutlar</strong> ve <strong>durum sorguları</strong> sunar.</p>
<h2>Tam bir Intake subsystem\'i</h2>
${C(`
public class Intake extends SubsystemBase {
  // Donanım: private ve final
  private final TalonFX motor = new TalonFX(IntakeConstants.MOTOR_ID);
  private final DigitalInput beamBreak = new DigitalInput(IntakeConstants.BEAM_BREAK_PORT);
  private final VoltageOut voltageReq = new VoltageOut(0);

  public Intake() {
    var cfg = new TalonFXConfiguration();
    cfg.MotorOutput.NeutralMode = NeutralModeValue.Brake;
    cfg.CurrentLimits.StatorCurrentLimit = 60;
    cfg.CurrentLimits.StatorCurrentLimitEnable = true;
    motor.getConfigurator().apply(cfg);

    // Hiçbir komut intake'i kullanmıyorsa: dur
    setDefaultCommand(stop());
  }

  // ---- Durum sorguları (public) ----
  public boolean hasPiece() {
    return !beamBreak.get();   // ışın kesildiyse parça var
  }

  // ---- Komut fabrikaları (public) ----
  public Command intake() {
    return run(() -> setVolts(IntakeConstants.INTAKE_VOLTS))
        .until(this::hasPiece)
        .withName("Intake");
  }

  public Command eject() {
    return run(() -> setVolts(-6.0)).withTimeout(0.5).withName("Eject");
  }

  public Command stop() {
    return run(() -> setVolts(0)).withName("IntakeStop");
  }

  // ---- Donanım metotları (private) ----
  private void setVolts(double volts) {
    motor.setControl(voltageReq.withOutput(volts));
  }

  @Override
  public void periodic() {
    // Her döngüde (komutlardan bağımsız) çalışır: telemetri için ideal
  }
}
`, 'subsystems/Intake.java')}
<h2>Tasarım kuralları</h2>
${STEPS([
  ['Donanım private', 'Başka sınıflar motora doğrudan <code>motor.set()</code> diyemesin. Tüm erişim subsystem\'in metotlarından geçsin.'],
  ['Dışarıya komut ver', '<code>intake.intake()</code>, <code>elevator.goTo(L4)</code> gibi komut döndüren metotlar ("command factory") sun. Bunlar <code>run</code>, <code>runOnce</code>, <code>startEnd</code> ile otomatik olarak subsystem\'i requirement olarak ekler.'],
  ['Durum sorgula', '<code>hasPiece()</code>, <code>atSetpoint()</code> gibi boolean metotlar trigger\'larda ve otonomda kullanılır.'],
  ['periodic() hafif olsun', 'Burada sadece okuma ve telemetri yap; motor komutu verme (o komutların işi).']
])}
<h2>Subsystem içindeki hazır komut yardımcıları</h2>
${T(['Yardımcı', 'Davranış', 'Örnek'], [
  ['<code>run(r)</code>', 'Her döngüde r\'yi çalıştırır, hiç bitmez', 'Joystick ile sürüş, motoru sürekli çalıştırma'],
  ['<code>runOnce(r)</code>', 'r\'yi bir kez çalıştırır ve biter', 'Enkoderi sıfırla, hedefi ayarla'],
  ['<code>startEnd(a, b)</code>', 'Başlarken a, biterken/kesilince b', 'Motoru aç, bitince kapat'],
  ['<code>runEnd(r, e)</code>', 'Her döngüde r, biterken e', 'Sürekli çalıştır, sonunda durdur'],
  ['<code>idle()</code>', 'Hiçbir şey yapmadan subsystem\'i tutar', 'Default command olarak "dokunma"']
])}
${FILL(`
public class Shooter extends SubsystemBase {
  private final TalonFX motor = new TalonFX(40);

  public Command spinUp() {
    // başlarken motoru çalıştır, bitince/kesilince durdur
    return [[startEnd]](
        () -> motor.setVoltage(10),
        () -> motor.[[stopMotor]]());
  }

  public Command resetEncoder() {
    // bir kez çalış ve bit
    return [[runOnce]](() -> motor.setPosition(0));
  }
}`, 'Komut fabrikalarını tamamla')}
${Q([
  {q: 'Subsystem\'in run(...) ile oluşturduğu komut ne zaman biter?', o: ['Bir döngü sonra', 'Kendi kendine hiç bitmez; kesilene ya da until/withTimeout gibi bir koşul eklenene kadar çalışır', '1 saniye sonra', 'Buton bırakılınca'], a: 1, e: 'run() sonsuz bir komut üretir. Bitmesi için dekoratör ekler ya da whileTrue gibi bir bağlamayla kullanırsın.'},
  {q: 'Default command ne zaman çalışır?', o: ['Robot açılınca bir kez', 'Subsystem\'i kullanan başka bir komut yokken', 'Sadece otonomda', 'Her zaman, diğer komutlarla paralel'], a: 1, e: 'Default command, subsystem boştayken scheduler tarafından otomatik başlatılır.'},
  {q: 'Motor nesneleri neden private tanımlanır?', o: ['Performans', 'Başka sınıfların donanıma doğrudan erişip scheduler\'ın kontrolünü bozmaması için', 'Java kuralı', 'Gradle uyarı verir'], a: 1, e: 'Donanıma tek giriş kapısı subsystem\'dir; böylece requirement sistemi çakışmaları güvenle yönetir.'}
])}
`},
{id: 'u5-command', t: "Command'lar ve yaşam döngüsü", lv: 'B', dk: 9, b: () => `
<p class="lead">Her komut dört aşamadan geçer: başlar, çalışır, bitip bitmediğini kontrol eder ve temizlik yapar.</p>
${T(['Metot', 'Ne zaman çağrılır?', 'Ne yazılır?'], [
  ['<code>initialize()</code>', 'Komut zamanlandığında bir kez', 'Başlangıç ayarları: hedef belirle, zamanlayıcı başlat'],
  ['<code>execute()</code>', 'Çalıştığı sürece her döngüde', 'Sürekli iş: motoru sür, hesapla'],
  ['<code>isFinished()</code>', 'Her döngüde execute\'tan sonra', 'Bitiş koşulu: hedefe ulaştı mı?'],
  ['<code>end(boolean interrupted)</code>', 'Bitince ya da kesilince bir kez', 'Temizlik: motoru durdur. interrupted=true ise kesildi demektir']
])}
${W('lifecycle', 'Yaşam döngüsünü adım adım yürüt')}
<h2>İki yazım şekli</h2>
${TABS([
  ['Komut fabrikası (önerilen)', C(`
// Intake.java içinde
public Command intakeUntilPiece() {
  return startEnd(
          () -> setVolts(8.0),   // initialize
          () -> setVolts(0))     // end
      .until(this::hasPiece);    // isFinished
}
`)],
  ['Komut sınıfı', C(`
public class IntakeUntilPiece extends Command {
  private final Intake intake;

  public IntakeUntilPiece(Intake intake) {
    this.intake = intake;
    addRequirements(intake);   // unutma!
  }

  @Override public void initialize() { intake.setVolts(8.0); }
  @Override public boolean isFinished() { return intake.hasPiece(); }
  @Override public void end(boolean interrupted) { intake.setVolts(0); }
}
`)]
])}
<p>Basit komutlar için fabrika metotları daha kısa ve hatasızdır. Çok fazla durum tutan karmaşık komutlar (ör. özel bir hizalama algoritması) için sınıf yazmak daha okunaklı olabilir.</p>
${N('warn', 'addRequirements\'ı unutma', 'Sınıf olarak yazılan bir komutta <code>addRequirements</code> unutulursa, scheduler bu komutun intake\'i kullandığını bilmez. Aynı anda başka bir komut da intake\'e komut verir ve motor iki komut arasında titrer. Subsystem\'in <code>run</code>/<code>startEnd</code> gibi yardımcıları bunu otomatik yapar.')}
${BUG(`
public class SpinShooter extends Command {
  private final Shooter shooter;
  public SpinShooter(Shooter shooter) {
    this.shooter = shooter;
    addRequirements(shooter);
  }
  @Override public void initialize() { shooter.setRPM(4000); }
  @Override public boolean isFinished() { return shooter.atSpeed(); }
  @Override public void end(boolean interrupted) { }
}`, 9, 'end() boş: komut kesildiğinde (ör. sürücü butonu bırakınca) shooter hiç durmuyor. Eğer amaç "hıza gelince bit ve dönmeye devam et" ise bu bilinçli olabilir; ama kesilme durumunda motoru durdurmak için <code>if (interrupted) shooter.stop();</code> gibi bir temizlik gerekir. Kural: kaynakları end() içinde serbest bırak.')}
${Q([
  {q: 'Komut başka bir komut tarafından kesilirse hangi metot çağrılır?', o: ['initialize()', 'end(true)', 'end(false)', 'Hiçbiri'], a: 1, e: 'Kesilen komut için end(interrupted=true) çağrılır.'},
  {q: 'isFinished() hep false döndüren bir komut ne zaman biter?', o: ['Hiçbir zaman kendi kendine bitmez; kesilmesi ya da zaman aşımı gerekir', '1 döngü sonra', 'Disabled\'da hemen', 'Bir saniye sonra'], a: 0, e: 'Bu yüzden whileTrue ile bağlanan ya da default command olarak kullanılan komutlar genelde isFinished=false\'tur.'}
])}
`},
{id: 'u5-scheduler', t: 'Scheduler, requirements ve default command', lv: 'O', dk: 9, b: () => `
<p class="lead">CommandScheduler, robotun trafik polisidir. Her 20 ms\'de tetikleyicileri kontrol eder, komutları çalıştırır ve çakışmaları çözer.</p>
<h2>Scheduler her döngüde ne yapar?</h2>
${STEPS([
  ['Subsystem periodic', 'Tüm subsystem\'lerin <code>periodic()</code> metotlarını çağırır.'],
  ['Trigger\'ları kontrol et', 'Butonlara ve koşullara bakar; tetiklenen komutları zamanlar.'],
  ['Komutları çalıştır', 'Çalışan her komut için <code>execute()</code>, sonra <code>isFinished()</code>. Bitenlerin <code>end(false)</code>\'unu çağırır.'],
  ['Default komutları başlat', 'Hiçbir komutun kullanmadığı subsystem\'ler için default command\'ı zamanlar.']
])}
${W('scheduler', 'Scheduler simülatörü: komutları zamanla, çakışmaları izle')}
<p>Simülatörde şunları dene:</p>
<ul>
  <li>"Topla"ya bas, bitmeden "Dışarı at"a bas: ikisi de Intake istediği için Topla kesilir.</li>
  <li>"Skor sırası" iki subsystem ister; çalışırken "Topla"ya basarsan skor sırasının tamamı kesilir.</li>
  <li>"LED yak" hiçbir subsystem istemez; her şeyle paralel çalışır.</li>
  <li>"Hedefe hizalan" Drive\'ı ister: sürücünün joystick komutu (default) kesilir, hizalama bitince geri gelir.</li>
</ul>
<h2>Kesilme davranışı</h2>
<p>Varsayılan olarak yeni komut eskisini keser. Bazen tersini istersin (ör. tırmanma başladıysa hiçbir şey kesmesin):</p>
${C(`
public Command climb() {
  return run(() -> setVolts(12))
      .withInterruptBehavior(Command.InterruptionBehavior.kCancelIncoming);
  // Artık climber'ı isteyen yeni komutlar REDDEDİLİR, tırmanma devam eder.
}
`)}
${N('tip', 'Default command örnekleri', '<ul><li>Drivetrain: joystick ile sürüş.</li><li>Elevator/Arm: mevcut konumu tut (hold) ya da güvenli konuma dön.</li><li>Intake/Shooter: dur.</li></ul><p>Default command\'ın bitmemesi (isFinished=false) gerekir; bitseydi scheduler onu hemen yeniden başlatırdı.</p>')}
${Q([
  {q: '"Skor sırası" Elevator ve Intake\'i istiyor. Çalışırken Intake\'i isteyen "Topla" zamanlanırsa ne olur?', o: ['Sadece skor sırasının intake kısmı durur', 'Skor sırası komutunun tamamı kesilir', '"Topla" reddedilir', 'İkisi birlikte çalışır'], a: 1, e: 'Bir komut grubu tüm parçalarının requirement\'larını bir bütün olarak tutar; kesilince tamamı kesilir.'},
  {q: 'Bir komut hiçbir subsystem\'i istemezse (requirement yoksa)?', o: ['Zamanlanamaz', 'Diğer tüm komutlarla paralel çalışabilir ve onları kesmez', 'Tüm komutları keser', 'Sadece disabled\'da çalışır'], a: 1, e: 'Requirement\'ı olmayan komut kimseyle çakışmaz.'},
  {q: 'kCancelIncoming ne yapar?', o: ['Yeni gelen çakışan komutu reddeder, mevcut komut devam eder', 'Mevcut komutu keser', 'Tüm komutları iptal eder', 'Komutu tekrarlar'], a: 0, e: 'Varsayılan kCancelSelf\'in tersidir.'}
])}
`},
{id: 'u5-trigger', t: 'Trigger ve buton bağlamaları', lv: 'B', dk: 9, b: () => `
<p class="lead">Trigger, "şu koşul olunca şu komutu çalıştır" demenin yoludur. Butonlar en yaygın trigger\'dır ama herhangi bir boolean koşul trigger olabilir.</p>
<h2>Bağlama türleri</h2>
${W('triggers', 'Aynı butona beş farklı bağlama: basılı tut ve farkı gör')}
${T(['Bağlama', 'Davranış', 'Tipik kullanım'], [
  ['<code>onTrue(cmd)</code>', 'Koşul false→true olunca komutu başlatır; komut kendi bitene kadar çalışır', '"L4\'e git", "parçayı at"'],
  ['<code>whileTrue(cmd)</code>', 'Koşul true olunca başlatır, false olunca keser', '"Basılı tuttukça topla", "basılı tuttukça hedefe hizalan"'],
  ['<code>toggleOnTrue(cmd)</code>', 'Her basışta başlat/kes', 'Bir modu aç/kapa'],
  ['<code>onFalse(cmd)</code>', 'Koşul true→false olunca başlatır', '"Bırakınca at"'],
  ['<code>whileFalse(cmd)</code>', 'Koşul false olduğu sürece çalışır', 'Nadiren kullanılır']
])}
<h2>Kumanda ve bağlamalar</h2>
${C(`
private final CommandXboxController driver = new CommandXboxController(0);
private final CommandXboxController operator = new CommandXboxController(1);

private void configureBindings() {
  // Basılı tuttukça topla, parça gelince kendiliğinden durur
  driver.rightTrigger().whileTrue(intake.intake());

  // Bir kez bas: elevator hedefe gider
  operator.y().onTrue(elevator.goTo(ElevatorLevel.L4));
  operator.a().onTrue(elevator.goTo(ElevatorLevel.STOW));

  // Bırakınca at
  driver.rightBumper().onFalse(intake.eject());

  // Kumanda dışı trigger: parça gelince kumandayı titret
  new Trigger(intake::hasPiece)
      .onTrue(Commands.runOnce(() -> driver.setRumble(RumbleType.kBothRumble, 1))
          .andThen(Commands.waitSeconds(0.3))
          .finallyDo(() -> driver.setRumble(RumbleType.kBothRumble, 0)));

  // Koşulları birleştirme
  operator.x().and(intake::hasPiece).onTrue(shootSequence());
}
`, 'RobotContainer.configureBindings()')}
<h2>Trigger yardımcıları</h2>
${TERMS([
  ['and / or / negate', 'Koşulları birleştirir: <code>a.and(b)</code>, <code>a.or(b)</code>, <code>a.negate()</code>.'],
  ['debounce(sn)', 'Koşulun belirli süre boyunca true kalmasını bekler. Titreyen sensörler ve akım tabanlı algılama için.'],
  ['Kendi trigger\'ın', '<code>new Trigger(() -> elevator.getHeight() > 1.0)</code>: herhangi bir koşul.']
])}
${N('y27', '2027 kumanda değişiklikleri', '<p>WPILib 2027\'de kumanda sınıfları yeniden düzenlendi: genel bir <code>Gamepad</code> sınıfı, yüz butonları için faceUp/faceDown/faceLeft/faceRight adları, varsayılan deadband ve touchpad desteği eklendi. Xbox gibi özel sınıflar kullanılmaya devam ediyor; kesin API için 2027 dokümanına bak.</p>')}
${Q([
  {q: 'Sürücü butonu basılı tuttuğu sürece intake çalışsın, bırakınca dursun. Hangi bağlama?', o: ['onTrue', 'whileTrue', 'toggleOnTrue', 'onFalse'], a: 1, e: 'whileTrue, koşul false olunca komutu keser.'},
  {q: 'Operatör bir kez basınca elevator L4\'e gitsin ve buton bırakılsa bile hareket tamamlansın. Hangi bağlama?', o: ['whileTrue', 'onTrue', 'whileFalse', 'debounce'], a: 1, e: 'onTrue, komutu başlatır ve komut kendi bitene kadar çalışır.'},
  {q: 'Akım tabanlı parça algılamada akım bir anlık sıçrayınca yanlış algılama oluyor. Ne kullanırsın?', o: ['negate()', 'debounce(0.1)', 'toggleOnTrue', 'Hiçbiri'], a: 1, e: 'debounce, koşulun bir süre kararlı kalmasını bekleyerek anlık sıçramaları filtreler.'}
])}
`},
{id: 'u5-kompozisyon', t: 'Komutları birleştirmek', lv: 'O', dk: 11, b: () => `
<p class="lead">Asıl güç burada: küçük, test edilmiş komutları birleştirerek karmaşık davranışlar ve otonom rutinleri kurarsın.</p>
${W('compose', 'Komut grupları: süreleri değiştir, grubun nasıl davrandığını gör')}
<h2>Dekoratörler</h2>
${T(['Dekoratör', 'Ne yapar?'], [
  ['<code>a.andThen(b)</code>', 'a bitince b (sequence)'],
  ['<code>a.alongWith(b)</code>', 'Birlikte; ikisi de bitince biter (parallel)'],
  ['<code>a.raceWith(b)</code>', 'Birlikte; ilki bitince biter (race)'],
  ['<code>a.deadlineFor(b)</code>', 'Birlikte; a bitince biter (a deadline)'],
  ['<code>withTimeout(sn)</code>', 'En fazla bu kadar sürer'],
  ['<code>until(koşul)</code>', 'Koşul true olunca biter'],
  ['<code>onlyWhile(koşul)</code>', 'Koşul false olunca biter'],
  ['<code>unless(koşul)</code> / <code>onlyIf(koşul)</code>', 'Başlarken koşula göre hiç çalışmaz'],
  ['<code>repeatedly()</code>', 'Bitince yeniden başlar'],
  ['<code>finallyDo(r)</code>', 'Nasıl biterse bitsin sonunda r çalışır'],
  ['<code>beforeStarting(r)</code>', 'Başlamadan önce r çalışır'],
  ['<code>withName("...")</code>', 'Log ve dashboard\'da görünecek isim'],
  ['<code>ignoringDisable(true)</code>', 'Disabled iken de çalışabilir (motor sürmeyen işler için)']
])}
<h2>Gerçekçi bir skor sırası</h2>
${C(`
public Command scoreL4() {
  return Commands.sequence(
      // 1) Elevator ve kol aynı anda pozisyona gitsin; ikisi de varınca devam
      Commands.parallel(
          elevator.goTo(ElevatorLevel.L4),
          arm.goTo(ArmAngle.SCORE_HIGH)),
      // 2) Parçayı bırak (en fazla 0.5 sn)
      endEffector.release().withTimeout(0.5),
      // 3) Güvenli konuma dön
      Commands.parallel(
          arm.goTo(ArmAngle.STOW),
          elevator.goTo(ElevatorLevel.STOW))
  ).withName("Score L4");
}
`)}
${ORD(['elevator.goTo(L2)', 'intake.intake().until(intake::hasPiece)', 'elevator.goTo(STOW)', 'drive.alignToTarget()', 'shooter.spinUp()', 'feeder.feed().withTimeout(0.5)'], 'Bir otonom adımını sıraya diz', 'Önce intake için elevator\'ı indirmek… Doğru sıra: elevator L2 → parça topla → STOW → hizalan → shooter hızlan → besle.')}
${N('warn', 'Kompozisyon kuralı', '<p>Bir komutu bir gruba koyduğunda o komut nesnesi artık grubun parçasıdır; aynı nesneyi başka bir gruba ya da tek başına zamanlayamazsın (hata alırsın). Çözüm: komut fabrikalarını her seferinde <strong>yeni nesne</strong> döndürecek şekilde yaz (<code>elevator.goTo(L4)</code> her çağrıda yeni komut döndürür).</p>')}
${FILL(`
// Shooter hızlanırken robot hedefe hizalansın; ikisi de bitince 0.5 sn besle
Command shoot = Commands.[[sequence]](
    Commands.[[parallel]](
        shooter.spinUp(),
        drive.alignToTarget()),
    feeder.feed().[[withTimeout]](0.5)
).withName("Shoot");

// Intake en fazla 3 saniye çalışsın, parça gelirse erken bitsin
Command grab = intake.run().[[until]](intake::hasPiece).withTimeout(3.0);`, 'Komutları birleştir')}
${Q([
  {q: 'Commands.race(a, b): a 2 sn, b 5 sn sürüyor. Grup ne zaman biter?', o: ['2 sn', '5 sn', '7 sn', 'Hiç'], a: 0, e: 'race, ilk biten komutla biter; b kesilir.'},
  {q: 'Commands.deadline(a, b, c) ifadesinde deadline hangisidir?', o: ['a (ilk parametre)', 'b', 'c', 'En uzun süren'], a: 0, e: 'İlk parametre deadline komutudur; o bitince grup biter.'},
  {q: 'Bir sequence\'ın requirement\'ları nelerdir?', o: ['Sadece çalışan adımın requirement\'ları', 'Tüm alt komutların requirement\'larının birleşimi, grup boyunca', 'Hiçbiri', 'Sadece ilk komutunki'], a: 1, e: 'Grup, tüm alt komutların subsystem\'lerini baştan sona tutar. Bu yüzden bir sequence çalışırken o subsystem\'lerin default komutları çalışmaz.'}
])}
`},
{id: 'u5-v3', t: 'Commands v3: 2027\'nin yeni komut sistemi', lv: 'I', dk: 9, b: () => `
<p class="lead">WPILib 2027 ile Java takımları için ikinci bir komut kütüphanesi geliyor: <strong>Commands v3</strong>. Komut mantığını düz Java (döngüler, if\'ler, yerel değişkenler) ile yazmayı sağlıyor.</p>
${N('y27', 'Durum', '<p>Commands v3 2027 alfa sürümlerinde eklendi ve <strong>sadece Java</strong> içindir. WPILib, v2 ve v3\'ün <strong>birkaç sezon yan yana destekleneceğini</strong> açıkladı; v2 ancak kullanımı neredeyse sıfıra inince kaldırılacak. PathPlanner ve CTRE örnekleri gibi ekosistemin çoğu hâlâ v2 kullanıyor. Bu müfredat v2\'yi esas alır; v3\'ü tanıman için bu ders var. API kickoff\'a kadar değişebilir.</p>')}
<h2>Temel fikir: coroutine</h2>
<p>v2\'de bir komutu <code>initialize/execute/isFinished/end</code> parçalarına bölersin ya da dekoratörlerle zincirlersin. v3\'te komutun gövdesi tek bir fonksiyondur ve her döngüde bir kez <code>coroutine.yield()</code> ile scheduler\'a sıra verir. Kod, bir sonraki döngüde kaldığı yerden devam eder.</p>
${C(`
public Command countToTen() {
  return Command.noRequirements(coroutine -> {
    for (int i = 1; i <= 10; i++) {
      System.out.println("Sayı: " + i);
      coroutine.yield();          // bu döngülük iş bitti, 20 ms sonra devam
    }
  }).named("Count to Ten");
}
`, 'Commands v3: coroutine ile komut')}
<h2>Mechanism: v3\'ün subsystem\'i</h2>
<p>v3\'te donanımın sahibi olan sınıflara <strong>Mechanism</strong> denir. Bir mechanism\'i aynı anda sadece bir komut kullanabilir (v2\'deki requirement kuralı ile aynı).</p>
${C(`
public class Arm implements Mechanism {
  // ... motor ve sensör alanları

  public Command up() {
    return run(coroutine -> {
      setVolts(6);
      coroutine.waitUntil(this::isUp);   // üstte olana kadar bekle (döngüler boyunca)
      setVolts(0);
    }).named("Arm Up");
  }
}
`, 'Commands v3: Mechanism ve waitUntil')}
<h2>v2 ve v3 karşılaştırması</h2>
${T(['', 'Commands v2', 'Commands v3'], [
  ['Komut gövdesi', 'initialize/execute/isFinished/end ya da dekoratör zinciri', 'Tek fonksiyon, <code>yield()</code> ile döngü döngü ilerler'],
  ['Bekleme', '<code>until()</code>, <code>waitSeconds()</code>, sequence', '<code>coroutine.wait(süre)</code>, <code>waitUntil(koşul)</code>'],
  ['Alt komut', 'sequence/parallel grupları', '<code>coroutine.await(cmd)</code>, <code>fork(cmd)</code>'],
  ['Donanım sahibi', 'Subsystem', 'Mechanism'],
  ['Diller', 'Java, C++, Python', 'Sadece Java'],
  ['Ekosistem', 'Olgun, yaygın', 'Yeni (2027)']
])}
${N('warn', 'En sık hata: yield unutmak', '<p>v3\'te <code>yield()</code> çağırmayan bir döngü, scheduler\'ı (ve tüm robotu) dondurur: bu, 4. ünitedeki "döngüyü bloklama" kuralının v3 hâli. WPILib, yield içermeyen <code>while</code> döngülerini derleme sırasında yakalamaya çalışıyor.</p>')}
${Q([
  {q: 'Commands v3\'te bir döngünün her turunda neden coroutine.yield() çağrılır?', o: ['Hız için', 'Kontrolü scheduler\'a verip robotun diğer işlerinin de o döngüde çalışabilmesi için', 'Log yazmak için', 'Zorunlu değildir'], a: 1, e: 'yield, "bu döngüdeki işim bitti" demektir; çağrılmazsa tüm robot donar.'},
  {q: '2027\'de Commands v2 kaldırılıyor mu?', o: ['Evet, hemen', 'Hayır, v2 ve v3 birkaç sezon yan yana desteklenecek', 'Sadece C++ için kaldırılıyor', 'Sadece Python için'], a: 1, e: 'WPILib iki kütüphaneyi yan yana destekleyeceğini açıkladı.'}
])}
`}
]});

FRC.unit({n: 6, t: 'Phoenix 6 ile motorlar ve sensörler', d: 'TalonFX (Kraken) konfigürasyonu, akım limitleri, control request\'ler, status signal\'lar, CANcoder ve Pigeon 2.', lessons: [
{id: 'u6-talonfx', t: 'TalonFX temelleri', lv: 'B', dk: 8, b: () => `
<p class="lead">Phoenix 6, CTRE\'nin Java kütüphanesidir. Kraken motorları <code>TalonFX</code> sınıfıyla kontrol edilir: nesneyi oluştur, konfigüre et, bir <strong>control request</strong> gönder.</p>
<h2>En basit kullanım</h2>
${C(`
// 1) Nesne: CAN ID ile
TalonFX motor = new TalonFX(30);

// 2) Bir control request nesnesi (bir kez oluşturulur, tekrar tekrar kullanılır)
VoltageOut voltReq = new VoltageOut(0);

// 3) Komut gönder: motora 6 V uygula
motor.setControl(voltReq.withOutput(6.0));

// Durdur
motor.stopMotor();
`)}
<h2>Neden voltaj, neden yüzde değil?</h2>
<p><code>DutyCycleOut(0.5)</code> "akü voltajının yarısını ver" demektir. Akü 12,5 V iken 6,25 V, maç sonunda 11 V iken 5,5 V olur: aynı komut farklı hız verir. <code>VoltageOut(6.0)</code> ise akü ne olursa olsun 6 V uygular. Bu yüzden mekanizmalarda <strong>voltaj tabanlı kontrol</strong> daha tutarlıdır. Sürücü girişi (joystick) içinse DutyCycle da kullanılabilir.</p>
${N('info', 'Request nesnelerini yeniden kullan', '<p>Her döngüde <code>new VoltageOut(...)</code> oluşturmak yerine, nesneyi alan olarak bir kez oluşturup <code>withOutput(...)</code> ile güncelle. Bu hem çöp toplayıcıyı (garbage collector) rahatlatır hem de CTRE\'nin önerdiği yöntemdir.</p>')}
<h2>CAN hattı seçimi</h2>
<p>Cihazlar varsayılan CAN hattında oluşturulur. SystemCore\'da birden fazla CAN-FD hattı olduğu için, bir cihazın hangi hatta olduğunu kurucuda bir <code>CANBus</code> nesnesiyle belirtirsin:</p>
${C(`
// Örnek: swerve için ayrı bir hat (hat adları SystemCore yapılandırmasına göre değişir)
CANBus driveBus = new CANBus("...");
TalonFX frontLeftDrive = new TalonFX(1, driveBus);
`)}
${N('y27', 'Not', 'WPILib 2027\'de CAN cihaz sınıfları bir <code>CANPort</code> türü alacak şekilde değişti; CTRE\'nin Phoenix 6 2027 sürümü de SystemCore\'a göre güncelleniyor. Hat adlarını ve kurucu imzasını sezon başında CTRE dokümanından kontrol et.')}
${Q([
  {q: 'Akü voltajından bağımsız olarak motora hep aynı gerilimi uygulamak için hangi request kullanılır?', o: ['DutyCycleOut', 'VoltageOut', 'NeutralOut', 'Follower'], a: 1, e: 'VoltageOut, akü voltajı değişse bile hedef voltajı uygular (akü voltajını aşamaz tabii).'},
  {q: 'Control request nesnelerini neden her döngüde yeniden oluşturmayız?', o: ['Derlenmez', 'Gereksiz bellek tahsisi ve çöp toplama yükü olmasın diye', 'Motor reddeder', 'Daha yavaş döner'], a: 1, e: 'Bir kez oluşturup with... metotlarıyla güncellemek daha verimlidir.'}
])}
`},
{id: 'u6-config', t: 'Konfigürasyon: yön, nötr mod, akım limitleri, oranlar', lv: 'O', dk: 12, b: () => `
<p class="lead">Bir motoru doğru konfigüre etmek, mekanizmanın güvenli ve öngörülebilir çalışmasının yarısıdır. Phoenix 6\'da tüm ayarlar tek bir <code>TalonFXConfiguration</code> nesnesinde toplanır ve bir kez uygulanır.</p>
<h2>Tam bir elevator konfigürasyonu</h2>
${C(`
var cfg = new TalonFXConfiguration();

// Yön: pozitif voltaj verince elevator YUKARI gitmeli
cfg.MotorOutput.Inverted = InvertedValue.Clockwise_Positive;

// Nötr mod: motor komut almadığında fren mi, serbest mi?
cfg.MotorOutput.NeutralMode = NeutralModeValue.Brake;

// Akım limitleri
cfg.CurrentLimits.StatorCurrentLimit = 80;          // motor sargısındaki akım (tork)
cfg.CurrentLimits.StatorCurrentLimitEnable = true;
cfg.CurrentLimits.SupplyCurrentLimit = 40;          // aküden çekilen akım
cfg.CurrentLimits.SupplyCurrentLimitEnable = true;

// Oran: artık getPosition() motor turu değil, TAMBUR turu döndürür
cfg.Feedback.SensorToMechanismRatio = ElevatorConstants.GEAR_RATIO;

// Yazılımsal limitler (mekanizma turu cinsinden)
cfg.SoftwareLimitSwitch.ForwardSoftLimitEnable = true;
cfg.SoftwareLimitSwitch.ForwardSoftLimitThreshold = metersToRotations(ElevatorConstants.MAX_HEIGHT_M);
cfg.SoftwareLimitSwitch.ReverseSoftLimitEnable = true;
cfg.SoftwareLimitSwitch.ReverseSoftLimitThreshold = 0.0;

// Uygula (CAN hatası ihtimaline karşı birkaç kez dene)
StatusCode status = StatusCode.StatusCodeNotInitialized;
for (int i = 0; i < 5 && !status.isOK(); i++) {
  status = leader.getConfigurator().apply(cfg);
}
if (!status.isOK()) {
  DriverStation.reportError("Elevator config hatası: " + status, false);
}
`, 'Elevator.java kurucusu')}
<h2>Ayarların anlamı</h2>
${TERMS([
  ['Inverted', 'Motorun "pozitif" yönü. Kodda pozitif = mekanizmanın mantıklı pozitif yönü (yukarı, ileri, dışarı) olacak şekilde ayarla. Robotta ilk test: düşük voltaj ver, doğru yöne gidiyor mu?'],
  ['NeutralMode', 'Brake: motor kısa devre frenler, mekanizma yerinde kalmaya çalışır (elevator, arm, sürüş). Coast: serbest döner (flywheel, test sırasında elle itmek için).'],
  ['Stator akım limiti', 'Motorun ürettiği torku ve ısınmayı sınırlar. Sıkışan mekanizmayı ve tekerlek patinajını kontrol eder.'],
  ['Supply akım limiti', 'Aküden çekilen akımı sınırlar. Brownout ve sigorta atmasını önler.'],
  ['SensorToMechanismRatio', 'Motor içi enkoderin değerlerini mekanizma birimine çevirir. Ayarlandıktan sonra tüm konum/hız değerleri ve PID hedefleri mekanizma turu cinsindendir.'],
  ['Soft limit', 'Motorun belirli bir konumun ötesine gitmesini engeller. Elevator\'ı tavana çarpmaktan korur. Doğru çalışması için konumun doğru sıfırlanmış olması gerekir.']
])}
${N('warn', 'İlk test protokolü', '<ol style="margin:0;padding-left:20px"><li>Mekanizmayı elle orta konuma getir.</li><li>Çok düşük voltajla (1–2 V) kısa bir an sür.</li><li>Yön doğru mu? Değilse Inverted\'ı değiştir, kodda negatif işaretle düzeltme yapma.</li><li>Enkoder doğru yönde artıyor mu? (Phoenix 6\'da enkoder Inverted ayarını otomatik izler.)</li><li>10 cm hareket ettir; okunan değer 10 cm mi? Değilse oranı düzelt.</li><li>Ancak bundan sonra PID ve tam güç.</li></ol>')}
${FILL(`
var cfg = new TalonFXConfiguration();
cfg.MotorOutput.NeutralMode = NeutralModeValue.[[Brake]];
cfg.CurrentLimits.[[StatorCurrentLimit]] = 60;
cfg.CurrentLimits.StatorCurrentLimitEnable = [[true]];
cfg.Feedback.[[SensorToMechanismRatio]] = 25.0;   // 25:1 redüksiyon
arm.getConfigurator().[[apply]](cfg);`, 'Bir kol motorunu konfigüre et', 'Kol yerinde kalmalı; akım 60 A ile sınırlansın; konumlar kol turu cinsinden olsun.')}
${Q([
  {q: 'Bir elevator\'da hangi nötr mod seçilmelidir?', o: ['Coast', 'Brake', 'Fark etmez', 'Hiçbiri'], a: 1, e: 'Brake, komut olmadığında elevator\'ın düşmesini yavaşlatır. (Asıl tutma işi yine de kG feedforward\'ındadır.)'},
  {q: 'Motor yanlış yöne dönüyor. En doğru düzeltme nedir?', o: ['Kodda her yere eksi işareti koymak', 'MotorOutput.Inverted ayarını değiştirmek', 'Kabloları ters bağlamak', 'Mekaniği değiştirmek'], a: 1, e: 'Inverted ayarı hem çıkışı hem enkoder yönünü tutarlı şekilde çevirir; eksi işaretleri unutulmaya mahkûmdur.'},
  {q: 'SensorToMechanismRatio = 9 ayarlandı. Motor rotoru 18 tur dönünce getPosition() ne döndürür?', o: ['18', '2', '162', '0.5'], a: 1, e: '18 / 9 = 2 mekanizma turu.'},
  {q: 'Supply akım limiti öncelikle neyi önler?', o: ['Motorun yanlış yöne dönmesini', 'Aküden aşırı akım çekilip brownout/sigorta atmasını', 'Enkoder kaymasını', 'CAN hatalarını'], a: 1, e: 'Supply limiti aküden çekilen akımı sınırlar.'}
])}
`},
{id: 'u6-kontrol', t: "Control request'ler", lv: 'O', dk: 10, b: () => `
<p class="lead">Phoenix 6\'da motora ne yapacağını bir <strong>control request</strong> ile söylersin. Kapalı döngü request\'ler, PID hesaplamasını motorun içinde 1 kHz hızla yapar: SystemCore\'daki 50 Hz döngüden 20 kat hızlı.</p>
${T(['Request', 'Ne der?', 'Kullanım'], [
  ['<code>DutyCycleOut</code>', '"Akü voltajının %X\'ini ver"', 'Joystick ile doğrudan sürme'],
  ['<code>VoltageOut</code>', '"X volt uygula"', 'Intake, basit mekanizmalar, SysId'],
  ['<code>PositionVoltage</code>', '"Şu konuma git" (PID + FF, volt cinsinden)', 'Swerve steer, basit konum kontrolü'],
  ['<code>VelocityVoltage</code>', '"Şu hızda dön"', 'Shooter, swerve drive'],
  ['<code>MotionMagicVoltage</code>', '"Şu konuma, hız/ivme limitli profille git"', 'Elevator, arm (en yaygın)'],
  ['<code>TorqueCurrentFOC</code>', '"Şu kadar tork (akım) üret" (Pro)', 'İleri seviye: akım tabanlı kontrol'],
  ['<code>Follower</code>', '"Lider motoru takip et"', 'Aynı mekanizmayı süren ikinci motor'],
  ['<code>NeutralOut</code>', '"Nötr moda geç"', 'Durdurma']
])}
<h2>Kapalı döngü örneği</h2>
${C(`
public class Elevator extends SubsystemBase {
  private final TalonFX leader = new TalonFX(ElevatorConstants.LEADER_ID);
  private final TalonFX follower = new TalonFX(ElevatorConstants.FOLLOWER_ID);
  private final MotionMagicVoltage mmReq = new MotionMagicVoltage(0);

  public Elevator() {
    var cfg = new TalonFXConfiguration();
    // ... (yön, limitler, oran)
    cfg.Slot0.kP = 30;
    cfg.Slot0.kD = 0.5;
    cfg.Slot0.kG = 0.35;                                   // yerçekimi telafisi (V)
    cfg.Slot0.GravityType = GravityTypeValue.Elevator_Static;
    cfg.Slot0.kS = 0.12;
    cfg.Slot0.kV = 1.1;
    cfg.MotionMagic.MotionMagicCruiseVelocity = 4.0;       // tur/sn
    cfg.MotionMagic.MotionMagicAcceleration = 10.0;        // tur/sn²
    leader.getConfigurator().apply(cfg);

    // İkinci motor lideri takip eder
    // (Phoenix 6 sürümüne göre ikinci parametre: MotorAlignmentValue ya da "ters yön" boolean)
    follower.setControl(new Follower(ElevatorConstants.LEADER_ID, MotorAlignmentValue.Opposed));
  }

  public Command goTo(ElevatorLevel level) {
    double rot = metersToRotations(level.meters);
    return run(() -> leader.setControl(mmReq.withPosition(rot)))
        .until(() -> Math.abs(leader.getPosition().getValueAsDouble() - rot) < 0.02)
        .withName("Elevator → " + level);
  }
}
`)}
<h2>Slot\'lar</h2>
<p>Her TalonFX\'te üç PID ayar seti (Slot0, Slot1, Slot2) bulunur. Örneğin elevator boşken Slot0, ağır parça taşırken Slot1 kullanılabilir: <code>mmReq.withSlot(1)</code>.</p>
${N('tip', 'Neden kontrolü motorda yapıyoruz?', '<p>PID\'i motor kontrolcüsünde çalıştırmak: (1) 1 kHz döngü sayesinde daha kararlı kontrol, (2) CAN gecikmesinden etkilenmez, (3) SystemCore\'un işlemcisini serbest bırakır. WPILib\'in <code>PIDController</code> sınıfı ise birden fazla sensörü birleştiren ya da robot seviyesinde (ör. "hedefe dön") kontrol gereken durumlarda kullanılır.</p>')}
${Q([
  {q: 'Bir shooter\'ı 80 tur/sn\'de tutmak için hangi request uygundur?', o: ['PositionVoltage', 'VelocityVoltage', 'MotionMagicVoltage', 'Follower'], a: 1, e: 'Hız kontrolü için VelocityVoltage.'},
  {q: 'Elevator\'ı yumuşak, hız/ivme limitli şekilde bir yüksekliğe götürmek için?', o: ['DutyCycleOut', 'VoltageOut', 'MotionMagicVoltage', 'NeutralOut'], a: 2, e: 'Motion Magic, hedefe bir hareket profiliyle gider (Ünite 7).'},
  {q: 'TalonFX\'in içindeki PID döngüsü ne sıklıkla çalışır?', o: ['50 Hz', '1 kHz', '1 Hz', '20 Hz'], a: 1, e: 'Phoenix 6 kapalı döngü kontrolü cihaz içinde 1 kHz\'te çalıştırır.'}
])}
`},
{id: 'u6-sinyal', t: "Status signal'lar ve sensör okuma", lv: 'O', dk: 9, b: () => `
<p class="lead">Phoenix 6\'da cihazdan okunan her değer bir <strong>StatusSignal</strong>\'dır: değerin kendisi, birimi, zaman damgası ve durumuyla birlikte.</p>
${C(`
// Sinyalleri bir kez al ve sakla (her döngüde yeniden alma)
private final StatusSignal<Angle> position = leader.getPosition();
private final StatusSignal<AngularVelocity> velocity = leader.getVelocity();
private final StatusSignal<Current> statorCurrent = leader.getStatorCurrent();

@Override
public void periodic() {
  // Hepsini tek seferde, aynı anda güncelle
  BaseStatusSignal.refreshAll(position, velocity, statorCurrent);

  double rot = position.getValueAsDouble();        // ham double (mekanizma turu)
  Angle angle = position.getValue();               // birimli (Measure)
  double amps = statorCurrent.getValueAsDouble();
}
`)}
<h2>Önemli kavramlar</h2>
${TERMS([
  ['refreshAll', 'Birden fazla sinyali tek çağrıda günceller; sinyallerin zaman olarak birbirine yakın olmasını sağlar.'],
  ['Güncelleme frekansı', '<code>position.setUpdateFrequency(100)</code>: sinyalin CAN üzerinden ne sıklıkla gönderileceği (Hz). Odometri için yüksek, sıcaklık için düşük.'],
  ['optimizeBusUtilization()', 'Kullanmadığın sinyalleri kapatır, CAN hattının yükünü azaltır. Kullandıkların için frekansı açıkça ayarla.'],
  ['Gecikme telafisi', '<code>BaseStatusSignal.getLatencyCompensatedValue(position, velocity)</code>: konumu, okuma gecikmesine göre hızla düzeltir.'],
  ['Hata durumu', '<code>position.getStatus().isOK()</code>: cihaz bağlı ve veri geliyor mu? Bağlantı kopmasını algılamak için.']
])}
<h2>Diğer CTRE sensörleri</h2>
${TABS([
  ['CANcoder', C(`
CANcoder encoder = new CANcoder(3);
var ccCfg = new CANcoderConfiguration();
ccCfg.MagnetSensor.MagnetOffset = -0.137;   // tur: Tuner X ile ölçülür
encoder.getConfigurator().apply(ccCfg);

double angleRot = encoder.getAbsolutePosition().getValueAsDouble();

// TalonFX'e uzaktan sensör olarak bağla (FusedCANcoder için Pro gerekir)
cfg.Feedback.FeedbackRemoteSensorID = 3;
cfg.Feedback.FeedbackSensorSource = FeedbackSensorSourceValue.FusedCANcoder;
cfg.Feedback.RotorToSensorRatio = 25.0;     // motor : CANcoder
cfg.Feedback.SensorToMechanismRatio = 1.0;  // CANcoder : mekanizma
`)],
  ['Pigeon 2', C(`
Pigeon2 pigeon = new Pigeon2(13);

Rotation2d heading = pigeon.getRotation2d();          // robotun yönü
double yawDeg = pigeon.getYaw().getValueAsDouble();   // derece
pigeon.setYaw(0);                                     // sıfırla
`)],
  ['CANrange', C(`
CANrange range = new CANrange(31);

boolean detected = range.getIsDetected().getValue();     // bir nesne var mı?
double meters = range.getDistance().getValueAsDouble();  // mesafe
`)]
])}
${BUG(`
@Override
public void periodic() {
  double pos = leader.getPosition().getValueAsDouble();
  double vel = leader.getVelocity().getValueAsDouble();
  if (pos > 5.0) {
    leader.setControl(new VoltageOut(0));
  }
}`, 6, 'Her döngüde <code>new VoltageOut(0)</code> oluşturuluyor; ayrıca motor kontrolü periodic() içinde yapılıyor ve komutlarla çakışabilir. Request nesnesini alan olarak bir kez oluştur; konum limiti için soft limit kullan. (getPosition() çağrısının her döngüde yapılması da önerilmez: sinyali alan olarak sakla.)', 'Hatayı bul: bu periodic() kötü bir alışkanlık içeriyor')}
${Q([
  {q: 'Birden fazla sinyali aynı anda güncellemek için hangi metot kullanılır?', o: ['getValue()', 'BaseStatusSignal.refreshAll(...)', 'setUpdateFrequency()', 'apply()'], a: 1, e: 'refreshAll sinyalleri tek çağrıda günceller.'},
  {q: 'Bir sinyalin değerini birimli (Measure) olarak almak için?', o: ['getValueAsDouble()', 'getValue()', 'getUnits()', 'toString()'], a: 1, e: 'getValue() birimli değer (ör. Angle), getValueAsDouble() ham sayı döndürür.'}
])}
`}
]});
