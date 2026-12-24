# X-SHARC 6838 - 2027 robot kodu (sürüş temeli)

Java 25, WPILib 2027.1-1.0-beta, Commands v2, AdvantageKit 27.0.0-beta-1, Phoenix 6 27.0.0-beta-1.
AdvantageKit'in TalonFX swerve şablonundan başlatıldı, swerve değerleri FRC2025 deposundan alındı.

## Robotu ilk kez açmadan önce

1. `generated/TunerConstants.java` içindeki `kCANBus` değerini swerve'in bağlı olduğu hatta göre ayarla.
   Şu an `CAN_S0`; bu bir varsayım. 2025'te sürüş motorları roboRIO CAN hattındaydı.
2. Phoenix Tuner X ile bütün CTRE cihazlarını 2027 firmware'ine (27.0.X) güncelle ve CAN ID'lerini
   karşılaştır.
3. CANcoder offsetlerini yeniden ölç. Koddaki değerler 2025 robotundan; modül sökülüp takıldıysa yanlıştır.
4. Robotu takoza al, tekerlek yönlerini düşük hızda kontrol et.
5. `Constants.speedMultiplier` 0.5 (2025'teki gibi). Tam hız için 1.0 yap.

## Kumanda (port 0)

| Kontrol | İş |
| --- | --- |
| Sol çubuk | Saha yönüne göre sürüş |
| Sağ çubuk (yatay) | Dönüş |
| Start | Yönü sıfırla (önce robotu sürücüden uzağa baktır) |
| Alt tuş (A) | 0 dereceye kilitle |
| Sol tuş (X) | Tekerlekleri X yap |

## 2025'e göre bilmen gerekenler

- Saha orijini artık sahanın ortasında, +X mavi duvara bakıyor. 2025'teki saha konumları ve yollar
  doğrudan kullanılamaz.
- PathPlanner'ın WPILib 2027.1-1 ile uyumlu sürümü henüz yok, bu yüzden otonom boş. Çıkınca eklenecek.
- Asansör, outtake, LED ve görüntü işleme kodu taşınmadı.

## Komutlar

- `./gradlew build`: derle ve testleri çalıştır
- `./gradlew run`: simülasyon
- `./gradlew deploy`: robota yükle
