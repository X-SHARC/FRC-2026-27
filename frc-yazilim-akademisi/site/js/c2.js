/* Ünite 3–4: geliştirme ortamı, robot programının anatomisi */
FRC.unit({n: 3, t: 'Geliştirme ortamı', d: 'WPILib, VS Code, proje yapısı, deploy, Driver Station, Phoenix Tuner X ve Git ile takım çalışması.', lessons: [
{id: 'u3-kurulum', t: 'WPILib ve araçların kurulumu', lv: 'B', dk: 8, b: () => `
<p class="lead">FRC yazılımının temeli <strong>WPILib</strong>'dir: robotun donanımına erişmeni, robot döngüsünü yönetmeni ve kontrol algoritmalarını kullanmanı sağlayan resmi kütüphane ve araç takımı.</p>
<h2>WPILib nedir?</h2>
<p>WPILib (Worcester Polytechnic Institute Library) tek bir kütüphane değil, bir araç takımıdır:</p>
${TERMS([
  ['WPILib kütüphanesi', 'Java/C++/Python sınıfları: TimedRobot, komut tabanlı programlama, kinematik, PID, geometri, birimler, NetworkTables…'],
  ['WPILib VS Code', 'FRC eklentileriyle hazır gelen VS Code. Proje oluşturma, build, deploy ve simülasyon komutları içerir.'],
  ['GradleRIO', 'Kodunu derleyip robota gönderen build sistemi (Gradle tabanlı).'],
  ['Araçlar', 'Simülasyon GUI\'si, Glass, AdvantageScope, Elastic dashboard, SysId, Data Log Tool.']
])}
<h2>Kurulum adımları</h2>
${STEPS([
  ['WPILib Installer\'ı indir', 'GitHub\'daki <a href="https://github.com/wpilibsuite/allwpilib/releases" target="_blank" rel="noopener">wpilibsuite/allwpilib releases</a> sayfasından işletim sistemine uygun yükleyiciyi indir. Sezonun sürümünü (2027.x) seç.'],
  ['Yükleyiciyi çalıştır', '"Install for this User" ve "Download VS Code for this computer only" seçeneklerini kullan. Yükleyici JDK\'yı, VS Code\'u ve araçları birlikte kurar; ayrıca Java kurmana gerek yok.'],
  ['FRC Driver Station', 'Robotu enable/disable ettiğin, kumandaları bağladığın program. 2027\'de FIRST yeni, çok platformlu bir Driver Station yayımlıyor.'],
  ['Phoenix Tuner X', 'CTRE cihazlarının (TalonFX, CANcoder, Pigeon) firmware güncellemesi, ID ayarı ve test aracı. Uygulama mağazasından kurulur.'],
  ['Git', 'Kod geçmişi ve takım çalışması için. <a href="https://git-scm.com" target="_blank" rel="noopener">git-scm.com</a> ve bir GitHub hesabı.']
])}
${N('y27', '2027 değişiklikleri', '<ul><li>Java sürümü <strong>Java 25</strong>\'e çıktı (yükleyici içinde gelir).</li><li>Java paketleri <code>edu.wpi.first.*</code> yerine <code>org.wpilib.*</code> altına taşındı. VS Code\'daki proje içe aktarıcı (importer) eski kodu güncellemeye çalışır.</li><li>2026 projeleri, GradleRIO değişiklikleri yüzünden içe aktarıcıyla taşınmalı.</li><li>Windows 10 desteği sona erdi.</li></ul><p>WPILib 2027 şu anda alfa/beta sürecinde: son durumu <a href="https://docs.wpilib.org/en/latest/docs/yearly-overview/yearly-changelog.html" target="_blank" rel="noopener">yıllık değişiklik listesinden</a> takip et.</p>')}
<h2>Kurulum kontrol listesi</h2>
${CHECK('u3-kurulum', ['WPILib (sezon sürümü) kuruldu, WPILib VS Code açılıyor', 'Driver Station kuruldu, takım numarası girildi', 'Phoenix Tuner X kuruldu', 'Git kuruldu, GitHub hesabı açıldı ve takım organizasyonuna katılındı', 'Takımın robot kodu reposu bilgisayara klonlandı', 'Proje başarıyla build edildi (WPILib: Build Robot Code)'])}
${Q([
  {q: 'WPILib yükleyicisini kurduktan sonra ayrıca Java kurman gerekir mi?', o: ['Evet, Oracle\'dan', 'Hayır, yükleyici uygun JDK\'yı da kurar', 'Sadece Mac\'te', 'Sadece simülasyon için'], a: 1, e: 'WPILib yükleyicisi doğru sürüm JDK\'yı içerir; VS Code bu JDK\'yı kullanacak şekilde ayarlanır.'},
  {q: 'TalonFX\'lerin CAN ID\'lerini ve firmware\'ini hangi araçla ayarlarsın?', o: ['Driver Station', 'Phoenix Tuner X', 'Glass', 'Git'], a: 1, e: 'Phoenix Tuner X, CTRE cihazlarının yönetim aracıdır.'}
])}
`},
{id: 'u3-proje', t: 'İlk proje ve klasör yapısı', lv: 'B', dk: 9, b: () => `
<p class="lead">Yeni bir robot projesi oluşturalım ve her dosyanın ne işe yaradığını görelim.</p>
<h2>Proje oluşturma</h2>
${STEPS([
  ['Komut paletini aç', 'VS Code\'da <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> (Mac: <kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>) ya da sağ üstteki WPILib logosuna tıkla.'],
  ['WPILib: Create a new project', 'Template → Java → <strong>Command Robot</strong> seç. (Komut tabanlı şablon; bu müfredat bunu kullanır.)'],
  ['Bilgileri gir', 'Klasör, proje adı ve <strong>takım numarası</strong>. Takım numarası, kodun hangi robota gönderileceğini belirler.'],
  ['Vendordep ekle', 'Komut paleti → <strong>WPILib: Manage Vendor Libraries</strong> → Phoenix 6\'yı ekle (CTRE dokümanındaki güncel adresle ya da listeden).']
])}
${W('filetree', 'Proje dosya ağacı: dosyalara tıkla')}
<h2>Vendordep nedir?</h2>
<p>WPILib, motor üreticilerinin donanımını doğrudan desteklemez; her üretici kendi kütüphanesini yayımlar. Bu kütüphanelere <strong>vendor dependency (vendordep)</strong> denir ve <code>vendordeps/</code> klasöründe bir JSON dosyası olarak durur. Bu takım için gerekli olanlar:</p>
${T(['Vendordep', 'Ne için?'], [
  ['Phoenix 6 (CTRE)', 'TalonFX (Kraken), CANcoder, Pigeon 2, CANrange, swerve kütüphanesi'],
  ['PathplannerLib', 'Otonom yolları ve AutoBuilder'],
  ['PhotonLib ya da LimelightHelpers', 'Görü (vision) kameraları'],
  ['AdvantageKit (isteğe bağlı)', 'Gelişmiş loglama ve replay']
])}
${N('warn', 'Sık yapılan hata', 'Vendordep sürümü ile cihazların firmware sürümü uyumlu olmalı. Sezon başında hem vendordep\'i hem de tüm CTRE cihazlarının firmware\'ini güncelle; uyumsuzluk "cihaz bulunamadı" ya da garip davranışlara yol açar.')}
${C(`
{
  "fileName": "Phoenix6.json",
  "name": "CTRE-Phoenix (v6)",
  "version": "…",
  "mavenUrls": ["https://maven.ctr-electronics.com/release/"],
  "javaDependencies": [ … ]
}
`, {t: 'vendordeps/Phoenix6.json (kısaltılmış)', l: 'json'})}
${Q([
  {q: 'Kraken motorları kontrol edebilmek için projeye ne eklemelisin?', o: ['Hiçbir şey, WPILib içinde var', 'Phoenix 6 vendordep\'i', 'REVLib', 'Bir Python kütüphanesi'], a: 1, e: 'CTRE cihazları Phoenix 6 vendordep\'iyle kontrol edilir.'},
  {q: 'CAN ID\'leri, PID katsayıları ve dişli oranları hangi dosyada toplanmalıdır?', o: ['Main.java', 'Robot.java', 'Constants.java', 'build.gradle'], a: 2, e: 'Sabitleri tek bir yerde tutmak, değiştirmeyi ve hataları bulmayı kolaylaştırır.'},
  {q: 'Main.java\'yı ne sıklıkla değiştirirsin?', o: ['Her gün', 'Neredeyse hiç', 'Her maçtan önce', 'Her yeni subsystem\'de'], a: 1, e: 'Main.java sadece Robot sınıfını başlatır; dokunmaya gerek yoktur.'}
])}
`},
{id: 'u3-deploy', t: 'Build, deploy ve Driver Station', lv: 'B', dk: 9, b: () => `
<p class="lead">Kodu yazdın; şimdi derleyip robota göndermen ve robotu çalıştırman gerekiyor.</p>
<h2>Build ve deploy</h2>
${T(['İşlem', 'Nasıl?', 'Ne yapar?'], [
  ['Build', 'Komut paleti → <strong>WPILib: Build Robot Code</strong>', 'Kodu derler, hataları gösterir. Robota bağlı olmana gerek yok.'],
  ['Deploy', 'Komut paleti → <strong>WPILib: Deploy Robot Code</strong> (ya da <kbd>Shift</kbd>+<kbd>F5</kbd>)', 'Kodu derler ve robottaki kontrolcüye (SystemCore) gönderir, robot kodunu yeniden başlatır.'],
  ['Simulate', 'Komut paleti → <strong>WPILib: Simulate Robot Code</strong>', 'Kodu kendi bilgisayarında çalıştırır (Ünite 14).']
])}
${C(`
# Terminalden de yapılabilir (proje klasöründe):
./gradlew build      # derle
./gradlew deploy     # derle ve robota gönder
`, {l: 'sh'})}
<h2>Robota bağlanma yolları</h2>
${CARDS([
  ['USB', '<p>Bilgisayarı doğrudan kontrolcüye USB kabloyla bağla. Pitte en güvenilir yol.</p>'],
  ['Ethernet', '<p>Bilgisayarı radyoya ya da doğrudan kontrolcüye Ethernet ile bağla. Hızlı ve güvenilir.</p>'],
  ['Wi-Fi', '<p>Robot radyosunun ağına bağlan. Pratik sahasında robotu sürmek için. Yarışmada sahada kullanılamaz (pitte de kısıtlıdır).</p>']
])}
<h2>Driver Station</h2>
<p>Driver Station (DS), robotu yönettiğin programdır. Temel işlevleri:</p>
${TERMS([
  ['Mod seçimi', 'Teleop, Autonomous, Practice (maç simülasyonu), Utility/Test.'],
  ['Enable / Disable', 'Robotu çalıştırır ya da durdurur. Disable her zaman anında çalışır.'],
  ['Acil durdurma (E-Stop)', 'Robotu tamamen durdurur; tekrar çalıştırmak için robotun yeniden başlatılması gerekir. Tehlike anında kullan.'],
  ['Kumandalar (USB sekmesi)', 'Bağlı gamepad/joystick\'lerin sırası. Koddaki port numarası bu sıraya göredir (0, 1, 2…).'],
  ['Durum göstergeleri', 'Communications, Robot Code, Joysticks ışıkları. Hepsi yeşil olmalı.'],
  ['Log / Console', 'Robot kodunun yazdığı mesajlar ve hatalar.']
])}
${N('warn', 'Güvenlik', '<p>Enable etmeden önce "Robot enable ediliyor!" diye seslen ve robotun etrafında kimse olmadığından emin ol. Klavyede <kbd>Enter</kbd> = disable, <kbd>Space</kbd> = acil durdurma kısayollarıdır (klasik Driver Station). Yeni Driver Station\'da kısayolları kontrol et.</p>')}
<h2>Sık karşılaşılan sorunlar</h2>
${T(['Belirti', 'Olası sebep', 'Çözüm'], [
  ['"No Robot Code" (Robot Code kırmızı)', 'Kod çöktü ya da deploy edilmedi', 'DS konsolundaki hata mesajını oku; genelde başlangıçta fırlatılan bir exception (ör. NullPointerException).'],
  ['Communications kırmızı', 'Bilgisayar robota bağlı değil', 'Kablo/Wi-Fi bağlantısını ve takım numarasını kontrol et.'],
  ['Deploy "robot bulunamadı" diyor', 'Takım numarası yanlış ya da ağ yok', '.wpilib/wpilib_preferences.json\'daki takım numarasını kontrol et.'],
  ['Joystick çalışmıyor', 'USB sırası yanlış', 'DS\'nin USB sekmesinde kumandaları doğru sıraya sürükle.'],
  ['Robot enable olunca bir motor ters dönüyor', 'Motor yönü (inverted) ayarı', 'Ünite 6: MotorOutput.Inverted ayarı.']
])}
${Q([
  {q: 'DS\'de "Robot Code" ışığı kırmızı. İlk bakacağın yer neresidir?', o: ['Akü voltajı', 'DS konsolundaki hata mesajları', 'Radyo ışıkları', 'Motor kabloları'], a: 1, e: 'Robot Code kırmızıysa kod çalışmıyordur; konsoldaki stack trace genellikle sorunu tam satırıyla gösterir.'},
  {q: 'Kodda XboxController(1) kullandın ama kumanda tepki vermiyor. Ne kontrol edilmeli?', o: ['DS\'nin USB sekmesinde kumandanın 1 numaralı portta olup olmadığı', 'Motor firmware\'i', 'Gradle sürümü', 'Akü'], a: 0, e: 'Port numaraları DS\'nin USB sekmesindeki sıraya karşılık gelir.'}
])}
`},
{id: 'u3-tuner', t: 'Phoenix Tuner X ve CAN cihazları', lv: 'B', dk: 7, b: () => `
<p class="lead">Kod yazmadan önce her CTRE cihazının doğru ID\'ye, güncel firmware\'e sahip olduğunu ve çalıştığını Tuner X ile doğrularsın.</p>
<h2>Tuner X ile yapılanlar</h2>
${STEPS([
  ['Bağlan', 'Bilgisayar robota bağlıyken Tuner X\'i aç; robotun adresini (takım numarası) seç. CAN hattındaki tüm CTRE cihazları listelenir.'],
  ['Firmware güncelle', 'Her cihazı sezonun Phoenix 6 sürümüne uygun firmware\'e güncelle. Toplu güncelleme (batch) özelliği vardır.'],
  ['CAN ID ata', 'Yeni gelen cihazların hepsi ID 0 ile gelir. Her birine plana uygun benzersiz bir ID ver ve cihaza isim yaz (ör. "FL Drive").'],
  ['Blink ile doğrula', 'Bir cihazı seçip "Blink" dersen LED\'i yanıp söner: listedeki cihazın robotta hangisi olduğunu böyle bulursun.'],
  ['Self-test ve kontrol', 'Cihazın sensör değerlerini canlı görür, düşük güçle test edebilirsin. Motoru koddan önce Tuner\'da çevirerek yönünü ve mekanizmayı kontrol et.'],
  ['Plot', 'Konum, hız, akım gibi sinyalleri canlı grafikte izle. PID ayarlarken çok işe yarar.']
])}
${N('tip', 'ID planı yap', '<p>ID\'leri rastgele verme. Mantıklı bir plan, hata ayıklamayı çok kolaylaştırır. Örneğin: 1–12 swerve (her modül için drive, steer, CANcoder), 13 Pigeon, 20\'ler elevator, 30\'lar intake, 40\'lar shooter. Bu planı Constants.java\'da ve takım dokümanında tut.</p>')}
<h2>Phoenix Pro ve CANivore</h2>
${TERMS([
  ['Phoenix Pro', 'Ücretli lisans. FOC komütasyonu, zaman senkronizasyonu, gelişmiş sensör füzyonu gibi özellikleri açar. Swerve için önerilir ama zorunlu değil.'],
  ['CANivore', 'CTRE\'nin USB-CAN FD adaptörü. roboRIO\'da ikinci ve daha hızlı bir CAN hattı sağlamak için yaygındı. SystemCore\'da birden fazla CAN-FD hattı olduğu için 2027\'de rolü değişiyor; CTRE\'nin 2027 rehberine bak.']
])}
${Q([
  {q: 'Kutudan yeni çıkan bir TalonFX\'in CAN ID\'si nedir?', o: ['1', '0', '63', 'Rastgele'], a: 1, e: 'Yeni CTRE cihazları ID 0 ile gelir. Birden fazla yeni cihaz aynı anda takılırsa çakışma olur; teker teker ID ver.'},
  {q: 'Tuner X listesindeki bir cihazın robotta hangisi olduğunu nasıl bulursun?', o: ['Tahmin ederek', 'Blink ile LED\'ini yakıp söndürerek', 'Kabloları sökerek', 'Kod yazarak'], a: 1, e: 'Blink, seçili cihazın LED\'ini yakıp söndürür.'}
])}
`},
{id: 'u3-git', t: 'Git ve GitHub ile takım çalışması', lv: 'B', dk: 10, b: () => `
<p class="lead">Birden fazla kişi aynı robot kodunda çalışırken Git olmadan iş yapmak imkânsızdır. Git ayrıca "dün çalışıyordu, bugün neden çalışmıyor?" sorusunun cevabını verir.</p>
<h2>Temel kavramlar</h2>
${TERMS([
  ['Repository (repo)', 'Projenin tüm dosyaları ve tüm geçmişi.'],
  ['Commit', 'Değişikliklerin anlık görüntüsü ve açıklaması. "Elevator PID değerleri ayarlandı".'],
  ['Branch (dal)', 'Ana koddan ayrılmış paralel çalışma alanı. Yeni bir özellik için dal açılır.'],
  ['Merge', 'Bir dalı diğerine birleştirmek.'],
  ['Pull Request (PR)', 'GitHub\'da "dalımı ana koda eklemek istiyorum" isteği. Takım arkadaşları kodu inceler (code review).'],
  ['Push / Pull', 'Yerel commit\'leri GitHub\'a göndermek / GitHub\'daki değişiklikleri almak.']
])}
${FIG(`<svg viewBox="0 0 760 180" role="img" aria-label="Git dal akışı">
<rect width="760" height="180" rx="12" fill="#0f141b"/>
<line x1="40" y1="60" x2="720" y2="60" stroke="#3b8cff" stroke-width="4"/>
<text x="40" y="35" fill="#9cc4ff" font-family="Inter" font-size="13" font-weight="600">main (her zaman çalışan kod)</text>
<path d="M150 60 C 190 60, 190 130, 230 130 L 460 130 C 500 130, 500 60, 540 60" fill="none" stroke="#33d17a" stroke-width="4"/>
<text x="240" y="160" fill="#7fe8ac" font-family="Inter" font-size="13" font-weight="600">feature/elevator</text>
${[[40, 60, '#3b8cff'], [150, 60, '#3b8cff'], [300, 60, '#3b8cff'], [230, 130, '#33d17a'], [320, 130, '#33d17a'], [410, 130, '#33d17a'], [540, 60, '#ffb020'], [650, 60, '#3b8cff']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="9" fill="#0f141b" stroke="${c}" stroke-width="4"/>`).join('')}
<text x="540" y="95" text-anchor="middle" fill="#ffcd6b" font-family="Inter" font-size="12.5">PR onaylandı → merge</text>
</svg>`, 'Her yeni özellik kendi dalında geliştirilir, test edilir ve Pull Request ile main\'e birleştirilir.')}
<h2>Günlük komutlar</h2>
${C(`
git pull                          # en güncel kodu al
git checkout -b feature/elevator  # yeni dal aç
# ... kod yaz, test et ...
git status                        # neler değişti?
git add .                         # değişiklikleri hazırla
git commit -m "Elevator Motion Magic eklendi"
git push -u origin feature/elevator   # GitHub'a gönder, sonra PR aç
`, {l: 'sh'})}
${ORD(['git pull', 'git checkout -b feature/intake', 'git add .', 'git commit -m "Intake beam break eklendi"', 'git push -u origin feature/intake'], 'Yeni bir özellik için doğru komut sırasını kur', 'Önce güncel kodu al, dal aç, değişiklikleri hazırla, commit et ve gönder.')}
<h2>Takım kuralları</h2>
<ul>
  <li><strong>main her zaman çalışmalı.</strong> Yarışmada main\'den deploy edersin.</li>
  <li>Küçük, anlamlı commit\'ler yap; mesaj ne yapıldığını söylesin.</li>
  <li>Yarışmada her deploy\'dan önce commit et: hangi maçta hangi kodun çalıştığını bilmelisin.</li>
  <li>Takım arkadaşının kodunu PR\'da incele: bu hem hata yakalar hem öğretir.</li>
  <li><code>build/</code>, <code>.gradle/</code> gibi klasörler <code>.gitignore</code>\'da olmalı (WPILib şablonu bunu hazır getirir).</li>
</ul>
${N('tip', 'Yarışmada etiket (tag) kullan', '<p>Her yarışma için çalışan son sürüme bir etiket koy: <code>git tag regional-2027-final</code>. Bir sorun çıkarsa bu sürüme hemen dönebilirsin.</p>')}
${Q([
  {q: 'Yeni bir özellik geliştirmeye başlarken ne yapmalısın?', o: ['Doğrudan main\'de çalışmak', 'Yeni bir dal (branch) açmak', 'Repoyu silip yeniden klonlamak', 'Commit etmemek'], a: 1, e: 'Dal açmak main\'in her zaman çalışır kalmasını sağlar.'},
  {q: 'Yarışmada maçtan önce deploy ettin ama commit etmedin. Risk nedir?', o: ['Yok', 'Hangi kodun hangi maçta çalıştığını bilemezsin ve değişiklikler kaybolabilir', 'Robot daha yavaş olur', 'Deploy başarısız olur'], a: 1, e: 'Maç sonrası bir sorunu incelerken tam olarak hangi kodun çalıştığını bilmek hayati önem taşır.'}
])}
`}
]});

FRC.unit({n: 4, t: 'Robot programının anatomisi', d: '20 ms döngüsü, robot modları, Robot/RobotContainer yapısı, FRC için gereken Java ve birimler/geometri.', lessons: [
{id: 'u4-dongu', t: 'Robot programı nasıl çalışır: 20 ms döngüsü', lv: 'B', dk: 9, b: () => `
<p class="lead">Normal bir Java programı baştan sona çalışıp biter. Robot programı ise hiç bitmez: aynı kodu saniyede 50 kez, her 20 milisaniyede bir tekrar çalıştırır.</p>
<h2>Periyodik döngü</h2>
<p>WPILib\'in <code>TimedRobot</code> sınıfı, senin yerine sonsuz bir döngü çalıştırır. Her döngüde (her 20 ms\'de) önce <code>robotPeriodic()</code>, sonra robotun o anki moduna ait periyodik metot çağrılır:</p>
${W('loop', 'Robot döngüsü simülatörü: modu değiştir, döngüyü blokla')}
<p>Yukarıdaki simülatörde modu değiştirdiğinde, eski modun <code>Exit</code> ve yeni modun <code>Init</code> metodunun bir kez çağrıldığını görürsün.</p>
<h2>Altın kural: döngüyü asla bloklama</h2>
<p>Periyodik metotların her biri <strong>çok kısa sürede bitmeli</strong>. Eğer içine <code>Thread.sleep()</code> ya da uzun bir <code>while</code> döngüsü koyarsan, robotun tüm geri kalan işleri (sürüş, güvenlik, sensör okuma) bekler. Simülatörde "Thread.sleep(100)" kutusunu işaretleyip etkisini gör.</p>
${CARDS([
  ['<span class="con">Yanlış</span>', C(`
// Intake'i 2 saniye çalıştır
intake.set(0.8);
Thread.sleep(2000);   // robot 2 sn donar!
intake.set(0);
`)],
  ['<span class="pro">Doğru</span>', C(`
// Zamanı ölçen bir komut kullan
intake.runIntake()
      .withTimeout(2.0);
// Scheduler her döngüde kontrol eder,
// süre dolunca komutu bitirir.
`)]
])}
${N('warn', 'Watchdog uyarısı', '<p>Döngü 20 ms\'yi aşarsa konsolda <code>Loop time of 0.02s overrun</code> uyarısı görürsün. Bu uyarıyı ciddiye al: robot gecikmeli tepki veriyor demektir. Sebep genelde ağır hesaplama, gereksiz log ya da bloklayan bir çağrıdır.</p>')}
${BUG(`
public class Robot extends TimedRobot {
  @Override
  public void teleopPeriodic() {
    double speed = -controller.getLeftY();
    drive.set(speed);
    while (!elevator.atTop()) {
      elevator.set(0.5);
    }
    elevator.set(0);
  }
}`, 6, '<code>while</code> döngüsü, asansör tepeye ulaşana kadar teleopPeriodic\'in bitmesini engeller. Bu sürede sürüş kodu çalışmaz, robot kontrol edilemez. Bunun yerine her döngüde bir kez kontrol et (<code>if</code>) ya da bir komut kullan.')}
${Q([
  {q: 'TimedRobot periyodik metotları varsayılan olarak ne sıklıkla çağırır?', o: ['Her 1 ms', 'Her 20 ms (saniyede 50 kez)', 'Her saniye', 'Sadece bir kez'], a: 1, e: 'Varsayılan periyot 20 ms\'dir.'},
  {q: 'Periyodik bir metodun içinde Thread.sleep(500) kullanırsan ne olur?', o: ['Hiçbir şey', 'Robotun tüm döngüsü yarım saniye donar', 'Sadece o motor bekler', 'Kod derlenmez'], a: 1, e: 'Tüm robot kodu tek bir döngüde çalışır; uyumak her şeyi durdurur.'},
  {q: 'Bir mod değiştiğinde hangi metot sadece bir kez çağrılır?', o: ['teleopPeriodic()', 'teleopInit()', 'robotPeriodic()', 'Hiçbiri'], a: 1, e: 'Init metotları moda girişte bir kez, Periodic metotlar her döngüde çağrılır.'}
])}
`},
{id: 'u4-modlar', t: 'Robot modları ve TimedRobot', lv: 'B', dk: 8, b: () => `
<p class="lead">Robotun her modu için üç metot vardır: girişte <code>Init</code>, her döngüde <code>Periodic</code>, çıkışta <code>Exit</code>. Ayrıca her modda çalışan <code>robotPeriodic</code> vardır.</p>
${T(['Mod', 'Ne zaman?', 'Metotlar'], [
  ['Disabled', 'Robot açılınca, maç öncesi/sonrası, otonom ile teleop arasında', '<code>disabledInit</code>, <code>disabledPeriodic</code>, <code>disabledExit</code>'],
  ['Autonomous', 'Maçın başı', '<code>autonomousInit</code>, <code>autonomousPeriodic</code>, <code>autonomousExit</code>'],
  ['Teleop', 'Sürücü kontrolü', '<code>teleopInit</code>, <code>teleopPeriodic</code>, <code>teleopExit</code>'],
  ['Utility (eski adı Test)', 'Sadece pitte/pratikte: kalibrasyon, test rutinleri', 'Test/Utility metotları'],
  ['Her mod', 'Her döngüde, moddan bağımsız', '<code>robotPeriodic</code>']
])}
${N('y27', '2027 değişiklikleri', '<ul><li><code>robotInit()</code> kaldırıldı: başlangıç kodu artık <strong>Robot sınıfının kurucusuna (constructor)</strong> yazılıyor. (2025\'ten beri zaten önerilen yöntem buydu.)</li><li>"Test" modu <strong>"Utility"</strong> olarak yeniden adlandırıldı.</li><li><code>DriverStation</code> sınıfı daha küçük sınıflara (<code>MatchState</code>, <code>RobotState</code> gibi) bölündü.</li></ul>')}
<h2>Komut tabanlı bir Robot.java</h2>
<p>Komut tabanlı programlamada Robot.java çok sadedir; asıl iş RobotContainer ve subsystem\'lerdedir:</p>
${C(`
public class Robot extends TimedRobot {
  private final RobotContainer container;
  private Command autoCommand;

  public Robot() {
    // Başlangıç: robot açılınca bir kez çalışır (eski robotInit)
    container = new RobotContainer();
  }

  @Override
  public void robotPeriodic() {
    // Komut tabanlı programın kalbi: her 20 ms'de scheduler'ı çalıştır
    CommandScheduler.getInstance().run();
  }

  @Override
  public void autonomousInit() {
    autoCommand = container.getAutonomousCommand();
    if (autoCommand != null) {
      CommandScheduler.getInstance().schedule(autoCommand);
    }
  }

  @Override
  public void teleopInit() {
    // Otonom komutu teleop'ta çalışmaya devam etmesin
    if (autoCommand != null) {
      autoCommand.cancel();
    }
  }
}
`, 'Robot.java')}
${N('info', 'Neden schedule(...) böyle?', '2027\'de <code>Command.schedule()</code> kullanımdan kaldırılıyor (deprecated). Komutları <code>CommandScheduler.getInstance().schedule(cmd)</code> ile zamanlamak her sürümde çalışır.')}
${FILL(`
public class Robot extends TimedRobot {
  @Override
  public void [[robotPeriodic]]() {
    CommandScheduler.getInstance().[[run]]();
  }

  @Override
  public void [[teleopInit]]() {
    if (autoCommand != null) {
      autoCommand.[[cancel]]();
    }
  }
}`, 'Boşlukları doldur: Robot.java', 'Scheduler hangi metotta, hangi çağrıyla her döngüde çalışır? Teleop başlarken otonom komutu ne olmalı?')}
${Q([
  {q: '2027\'de robot açıldığında bir kez çalışacak kodu nereye yazarsın?', o: ['robotInit()', 'Robot sınıfının kurucusu', 'teleopPeriodic()', 'Main.java'], a: 1, e: 'robotInit kaldırıldı; kurucu (constructor) kullanılır.'},
  {q: 'Komut tabanlı bir projede CommandScheduler.getInstance().run() nereye yazılır?', o: ['teleopPeriodic', 'autonomousInit', 'robotPeriodic', 'disabledInit'], a: 2, e: 'Scheduler her modda çalışmalı; bu yüzden robotPeriodic\'e yazılır.'},
  {q: 'Disabled moddayken scheduler çalışır mı?', o: ['Hayır', 'Evet, robotPeriodic her modda çalışır; ama disabled\'da çalışmasına izin verilmeyen komutlar çalışmaz', 'Sadece otonomda', 'Sadece testte'], a: 1, e: 'Scheduler çalışır, ama komutlar varsayılan olarak disabled\'da çalışmaz (ignoringDisable(true) olanlar hariç). Motorlar zaten disabled iken çıkış veremez.'}
])}
`},
{id: 'u4-yapi', t: 'Main, Robot, RobotContainer, Constants', lv: 'B', dk: 8, b: () => `
<p class="lead">Komut tabanlı bir projede her dosyanın net bir sorumluluğu vardır. Bu düzen, 5 kişinin aynı kodda kaybolmadan çalışmasını sağlar.</p>
${FIG(`<svg viewBox="0 0 760 230" role="img" aria-label="Proje yapısı">
<rect width="760" height="230" rx="12" fill="#0f141b"/>
<defs><marker id="ar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#4a5668"/></marker></defs>
${[[30, 90, 'Main', 'başlatır'], [190, 90, 'Robot', 'mod geçişleri, scheduler'], [370, 90, 'RobotContainer', 'montaj yeri'], [590, 25, 'Subsystems', 'donanım'], [590, 95, 'Commands', 'davranışlar'], [590, 165, 'Kumandalar', 'butonlar → komutlar']].map(([x, y, t, s]) => `<g><rect x="${x}" y="${y}" width="${t === 'RobotContainer' ? 160 : 140}" height="54" rx="9" fill="#141a23" stroke="#2f3b4b" stroke-width="2"/><text x="${x + (t === 'RobotContainer' ? 80 : 70)}" y="${y + 24}" text-anchor="middle" fill="#e8edf4" font-family="Inter" font-weight="700" font-size="14">${t}</text><text x="${x + (t === 'RobotContainer' ? 80 : 70)}" y="${y + 42}" text-anchor="middle" fill="#7f8ca0" font-family="Inter" font-size="11.5">${s}</text></g>`).join('')}
<path d="M170 117h16M330 117h36" stroke="#4a5668" stroke-width="2.5" marker-end="url(#ar2)"/>
<path d="M530 117 C560 117,560 52,586 52M530 117h56M530 117 C560 117,560 192,586 192" fill="none" stroke="#4a5668" stroke-width="2.5" marker-end="url(#ar2)"/>
<rect x="370" y="175" width="160" height="40" rx="9" fill="rgba(255,176,32,.12)" stroke="#ffb020" stroke-width="1.5"/><text x="450" y="200" text-anchor="middle" fill="#ffcd6b" font-family="Inter" font-weight="600" font-size="13">Constants (herkes okur)</text>
</svg>`)}
<h2>RobotContainer</h2>
<p>RobotContainer, robotun tüm parçalarının bir araya getirildiği yerdir. Burada üç iş yapılır:</p>
${STEPS([
  ['Subsystem\'leri oluştur', 'Her mekanizma için bir nesne: drivetrain, intake, elevator…'],
  ['Kumandaları bağla', 'Hangi buton hangi komutu çalıştıracak? (configureBindings)'],
  ['Otonomu seç', 'Dashboard\'daki seçiciden hangi otonom rutini çalışacak? (getAutonomousCommand)']
])}
${C(`
public class RobotContainer {
  // 1) Subsystem'ler
  private final Intake intake = new Intake();
  private final Elevator elevator = new Elevator();

  // Kumandalar
  private final CommandXboxController driver = new CommandXboxController(0);
  private final CommandXboxController operator = new CommandXboxController(1);

  public RobotContainer() {
    configureBindings();
  }

  // 2) Butonları komutlara bağla
  private void configureBindings() {
    driver.rightTrigger().whileTrue(intake.intakeCommand());
    operator.y().onTrue(elevator.goTo(ElevatorConstants.L4_HEIGHT));
    operator.a().onTrue(elevator.goTo(ElevatorConstants.STOW_HEIGHT));
  }

  // 3) Otonom komutu
  public Command getAutonomousCommand() {
    return Commands.print("Henüz otonom yok");
  }
}
`, 'RobotContainer.java')}
<h2>Constants</h2>
<p>Koddaki "sihirli sayıları" (CAN ID\'leri, oranlar, limitler, PID değerleri) tek bir yerde toplarsın. İç içe statik sınıflar kullanmak düzeni korur:</p>
${C(`
public final class Constants {
  public static final class ElevatorConstants {
    public static final int LEADER_ID = 20;
    public static final int FOLLOWER_ID = 21;
    public static final double GEAR_RATIO = 9.0;          // motor : tambur
    public static final double DRUM_RADIUS_M = 0.0254;
    public static final double MAX_HEIGHT_M = 1.25;
    public static final double STOW_HEIGHT = 0.0;
    public static final double L4_HEIGHT = 1.20;
  }

  public static final class IntakeConstants {
    public static final int MOTOR_ID = 30;
    public static final double INTAKE_VOLTS = 8.0;
  }
}
`, 'Constants.java')}
${N('tip', 'Neden önemli?', 'Mekanik ekip dişli oranını değiştirdiğinde tek bir satırı değiştirirsin. Aynı sayı kodda beş yerde yazılıysa birini mutlaka unutursun.')}
${Q([
  {q: 'Bir butonun hangi komutu çalıştıracağı genellikle nerede tanımlanır?', o: ['Robot.java', 'RobotContainer.configureBindings()', 'Subsystem\'in içinde', 'Constants.java'], a: 1, e: 'Buton bağlamaları RobotContainer\'da, genellikle configureBindings metodunda yapılır.'},
  {q: 'Constants sınıfında değerler neden static final tanımlanır?', o: ['Daha hızlı çalıştığı için', 'Değişmeyen, nesne oluşturmadan erişilebilen sabitler olduğu için', 'Kural gereği', 'Gradle istediği için'], a: 1, e: 'static: ElevatorConstants.LEADER_ID ile her yerden erişilir. final: yanlışlıkla değiştirilemez.'}
])}
`},
{id: 'u4-java', t: 'FRC için Java: lambda, Supplier, enum, record', lv: 'B', dk: 12, b: () => `
<p class="lead">Java biliyorsun; ama FRC kodunda okul projelerinde pek görmediğin bazı özellikler çok sık kullanılır. Komut tabanlı programlama bunlar üzerine kuruludur.</p>
<h2>Lambda ifadeleri</h2>
<p>Lambda, "sonra çalıştırılacak küçük bir fonksiyon"dur. FRC\'de komutlar ve tetikleyiciler (trigger) lambda\'larla tanımlanır.</p>
${C(`
// Parametresiz, değer döndürmeyen (Runnable)
Runnable stop = () -> motor.stopMotor();

// Parametresiz, boolean döndüren (BooleanSupplier)
BooleanSupplier hasPiece = () -> beamBreak.get() == false;

// Parametresiz, double döndüren (DoubleSupplier)
DoubleSupplier forward = () -> -controller.getLeftY();

// Komut içinde kullanım:
Command run = Commands.run(() -> intake.setVoltage(8.0), intake);
`)}
<h2>Method reference (::)</h2>
<p>Zaten var olan bir metodu lambda gibi geçirmenin kısa yolu:</p>
${C(`
// Bu ikisi aynı şeydir:
Trigger t1 = new Trigger(() -> intake.hasPiece());
Trigger t2 = new Trigger(intake::hasPiece);
`)}
<h2>Neden Supplier? Değer değil, değeri soran fonksiyon</h2>
<p>Bu FRC\'nin en önemli Java kavramlarından biridir. Bir komuta joystick değerini <strong>değer olarak</strong> verirsen, komut oluşturulduğu andaki (muhtemelen 0) değeri sonsuza kadar kullanır. <strong>Supplier</strong> verirsen, komut her döngüde güncel değeri sorar.</p>
${CARDS([
  ['<span class="con">Yanlış</span>', C(`
// getLeftY() bir kez, RobotContainer
// oluşturulurken çağrılır: 0.0
drive.setDefaultCommand(
  drive.driveCmd(-ctrl.getLeftY())
);
`)],
  ['<span class="pro">Doğru</span>', C(`
// Lambda her döngüde yeniden çağrılır
drive.setDefaultCommand(
  drive.driveCmd(() -> -ctrl.getLeftY())
);
`)]
])}
${BUG(`
public Command driveCmd(double speed) {
  return run(() -> motor.set(speed));
}

// RobotContainer
drive.setDefaultCommand(drive.driveCmd(-driver.getLeftY()));`, 1, 'Metot <code>double</code> alıyor; bu yüzden joystick değeri sadece bir kez okunuyor ve robot hiç hareket etmiyor. Parametre <code>DoubleSupplier speed</code> olmalı ve içeride <code>speed.getAsDouble()</code> çağrılmalı.', 'Hatayı bul: robot joystick\'e tepki vermiyor')}
<h2>Enum: sabit seçenek listeleri</h2>
<p>Mekanizmanın belirli konumlarını ya da robotun durumlarını enum ile tanımlamak hataları önler:</p>
${C(`
public enum ElevatorLevel {
  STOW(0.0), L1(0.25), L2(0.55), L3(0.85), L4(1.20);

  public final double meters;
  ElevatorLevel(double meters) { this.meters = meters; }
}

// Kullanım
elevator.goTo(ElevatorLevel.L3);
`)}
<h2>Record: kısa veri sınıfları</h2>
${C(`
// Otomatik kurucu, getter, equals, toString
public record ShotSetpoint(double rpm, double hoodDegrees) {}

ShotSetpoint close = new ShotSetpoint(3000, 25);
double r = close.rpm();
`)}
<h2>static, final ve interface</h2>
${TERMS([
  ['final', 'Değişken bir kez atanır. Subsystem alanlarını (motorlar, sensörler) final yap: yanlışlıkla yeniden oluşturulmasınlar.'],
  ['static', 'Nesneye değil sınıfa aittir. Sabitler ve yardımcı metotlar için.'],
  ['interface', 'Bir sözleşme. AdvantageKit\'in IO katmanı (Ünite 13) gerçek donanım ve simülasyon için aynı arayüzü kullanır.'],
  ['Generic (<T>)', 'StatusSignal&lt;Angle&gt;, Measure&lt;Distance&gt; gibi tiplerde görürsün: "bu sinyal bir açı taşıyor".']
])}
${FILL(`
// Joystick değerini her döngüde okuyan bir komut
public Command driveCmd([[DoubleSupplier]] speed) {
  return run(() -> motor.set(speed.[[getAsDouble]]()));
}

// RobotContainer
drive.setDefaultCommand(drive.driveCmd([[() -> -driver.getLeftY()|() -> -driver.getLeftY()]]));
Trigger hasPiece = new Trigger(intake[[::]]hasPiece);`, 'Boşlukları doldur: Supplier ve lambda', 'DoubleSupplier\'ın değeri döndüren metodu getAsDouble(). Method reference için iki iki nokta kullanılır.')}
${Q([
  {q: 'Bir komuta joystick değerini neden DoubleSupplier olarak veririz?', o: ['Daha hızlı olduğu için', 'Komut her döngüde güncel değeri okuyabilsin diye', 'Java zorunlu kıldığı için', 'Bellek tasarrufu için'], a: 1, e: 'Supplier, değeri değil değeri üreten fonksiyonu taşır; her çağrıldığında güncel değeri döndürür.'},
  {q: '<code>intake::hasPiece</code> neyin kısaltmasıdır?', o: ['<code>() -> intake.hasPiece()</code>', '<code>intake.hasPiece</code> değişkeni', '<code>new Intake()</code>', 'Statik bir import'], a: 0, e: 'Method reference, aynı işi yapan bir lambdanın kısa yazımıdır.'}
])}
`},
{id: 'u4-birimler', t: 'Birimler, açılar ve geometri sınıfları', lv: 'O', dk: 11, b: () => `
<p class="lead">Robot kodundaki hataların şaşırtıcı bir kısmı birim karışıklığından çıkar: derece mi radyan mı, motor turu mu mekanizma turu mu, inç mi metre mi?</p>
<h2>Kural: her şey SI, açıklar net</h2>
${T(['Büyüklük', 'WPILib geneli', 'Phoenix 6 (CTRE)'], [
  ['Uzunluk', 'metre', '— (mekanizma turu, sen çevirirsin)'],
  ['Açı', 'radyan (Rotation2d ile derece de)', '<strong>tur (rotation)</strong>'],
  ['Hız', 'm/s, rad/s', 'tur/s (rps)'],
  ['Zaman', 'saniye', 'saniye'],
  ['Elektrik', 'volt, amper', 'volt, amper']
])}
${N('warn', 'Phoenix 6 tur kullanır', '<p>CTRE cihazları açıları <strong>tur (rotation)</strong> olarak verir: 1 tur = 360° = 2π radyan. Bir TalonFX\'in <code>getPosition()</code> değeri 0,25 ise mekanizma (oran ayarlandıysa) çeyrek tur dönmüştür.</p>')}
${W('units', 'Motor turu → mekanizma turu → derece / metre')}
<h2>WPILib Units kütüphanesi</h2>
<p>WPILib, birimleri tipe gömmek için bir <strong>Units</strong> kütüphanesi sunar. Böylece "bu double metre mi inç mi?" sorusu ortadan kalkar:</p>
${C(`
// import static ...units.Units.*;  (2027'de paket adı org.wpilib altına taşındı)
Distance height = Meters.of(1.2);
Angle armAngle = Degrees.of(90);
LinearVelocity maxSpeed = MetersPerSecond.of(4.5);
AngularVelocity flywheel = RotationsPerSecond.of(80);

double inches = height.in(Inches);        // 47.24
double rot = armAngle.in(Rotations);      // 0.25

// Phoenix 6 birimli değerleri doğrudan kabul eder:
motor.setControl(positionRequest.withPosition(Rotations.of(0.25)));
`)}
<h2>Geometri sınıfları</h2>
${TERMS([
  ['Translation2d', 'Bir (x, y) noktası ya da vektör, metre cinsinden.'],
  ['Rotation2d', 'Bir açı. <code>Rotation2d.fromDegrees(90)</code>, <code>getRadians()</code>. Açı toplama/çıkarma ve sarma işlerini doğru yapar.'],
  ['Pose2d', 'Konum + yön: robotun sahadaki duruşu. (x, y, θ).'],
  ['Transform2d', 'İki poz arasındaki fark: "1 m ileri, 30° sola dön".'],
  ['Pose3d / Rotation3d', 'Üç boyutlu karşılıkları: kameralar ve AprilTag\'ler için.']
])}
${C(`
Pose2d robot = new Pose2d(2.0, 3.0, Rotation2d.fromDegrees(45));

// Robotun 1 m önündeki nokta (robotun kendi yönünde)
Pose2d ahead = robot.transformBy(new Transform2d(1.0, 0.0, Rotation2d.kZero));

// Hedefe mesafe ve hedefe bakmak için gereken açı
Translation2d target = new Translation2d(4.6, 4.0);
double dist = robot.getTranslation().getDistance(target);
Rotation2d aim = target.minus(robot.getTranslation()).getAngle();
`)}
${N('y27', '2027: Rotation2d değişikliği', '<p>WPILib 2027\'de <code>Rotation2d</code>\'nin <code>getDegrees()</code>, <code>getRadians()</code> ve <code>getRotations()</code> metotları artık <strong>sarılmış (wrapped)</strong> açı döndürüyor: örneğin -180° ile 180° arası. Eski kodda 370° gibi değerlere güveniyorsan davranış sessizce değişebilir. Sürekli açı (ör. turret\'in toplam dönüşü) için motorun kendi konum değerini kullan.</p>')}
${Q([
  {q: 'Bir TalonFX getPosition() ile 2.0 döndürdü ve SensorToMechanismRatio ayarlanmamış. Bu ne demektir?', o: ['Mekanizma 2 tur döndü', 'Motor rotoru 2 tur döndü', '2 metre', '2 derece'], a: 1, e: 'Oran ayarlanmadıysa değer rotor turudur. Mekanizma turunu bulmak için dişli oranına bölmelisin (ya da oranı konfigürasyona yazmalısın).'},
  {q: '90 derece kaç turdur?', o: ['0.25', '0.5', '1.57', '90'], a: 0, e: '90 / 360 = 0.25 tur.'},
  {q: 'Robotun sahadaki konumunu ve yönünü birlikte tutan sınıf hangisidir?', o: ['Translation2d', 'Rotation2d', 'Pose2d', 'Transform2d'], a: 2, e: 'Pose2d = Translation2d (konum) + Rotation2d (yön).'}
])}
`}
]});
