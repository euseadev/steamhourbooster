# Steam Hour Booster

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-14.x_or_higher-green" alt="Node.js">
  <img src="https://img.shields.io/badge/License-MIT-blue" alt="License">
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey" alt="Platform">
</p>

Steam Hour Booster, Steam hesaplarınızda oyun saatlerinizi otomatik olarak artırmak için geliştirilmiş bir Node.js uygulamasıdır. Birden fazla hesabı ve oyunu aynı anda destekler, arka planda çalışabilir ve sunucu ortamlarında PM2 ile kolayca yönetilebilir.

## 🚀 Özellikler

- ✅ Birden fazla Steam hesabı desteği
- ✅ Birden fazla oyun için eş zamanlı saat artırma
- ✅ Steam Guard mobil kimlik doğrulama desteği
- ✅ Kullanıcı dostu komut satırı arayüzü
- ✅ PM2 ile arka planda çalışabilme
- ✅ Non-interaktif mod (sunucu ortamları için)
- ✅ Komut satırı argümanları ile kolay kullanım

## 📋 Gereksinimler

- Node.js (14.x veya üzeri)
- npm (Node.js ile birlikte gelir)
- Steam hesabı

## 💻 Kurulum

1. Bu repoyu klonlayın veya indirin:
```bash
git clone https://github.com/euseadev/steam-hour-booster.git
cd steam-hour-booster
```

2. Gerekli paketleri yükleyin:
```bash
npm install
```

3. (İsteğe bağlı) PM2 yükleyin:
```bash
npm install -g pm2
```

## 🎮 Kullanım

### Temel Kullanım

Uygulamayı başlatmak için:
```bash
node index.js
```

Bu komut interaktif menüyü açar ve şu seçenekleri sunar:
- Hesap Ekle
- Hesap Sil
- Boost Başlat
- Çıkış

### Komut Satırı Argümanları

Uygulama aşağıdaki komut satırı argümanlarını destekler:

```bash
node index.js                  # Ana menüyü gösterir
node index.js --add-account    # Yeni hesap ekler
node index.js --remove-account # Hesap siler
node index.js --start-boost    # Boost işlemini başlatır
node index.js --non-interactive # Non-interaktif modda çalıştırır
node index.js --guard-code=XXXXX # Steam Guard kodunu belirtir
node index.js --help           # Yardım mesajını gösterir
```

### Hesap Ekleme

1. Ana menüden "Hesap Ekle" seçeneğini seçin veya `--add-account` argümanını kullanın
2. Steam kullanıcı adınızı ve şifrenizi girin
3. (İsteğe bağlı) Steam Guard Shared Secret kodunuzu girin
4. Boost etmek istediğiniz oyunların ID'lerini virgülle ayırarak girin (örn: 730,570)

### Boost Başlatma

1. Ana menüden "Boost Başlat" seçeneğini seçin veya `--start-boost` argümanını kullanın
2. Uygulama, eklediğiniz tüm hesaplar için otomatik olarak giriş yapacak ve belirtilen oyunları başlatacaktır
3. Boost işlemini durdurmak için CTRL+C tuşlarına basın

## 🖥️ PM2 ile Arka Planda Çalıştırma

### Windows'ta

```bash
# Steam Guard kodu ile
set STEAM_GUARD_CODE=XXXXX && pm2 start index.js -- --non-interactive --start-boost

# veya komut satırı argümanı ile
pm2 start index.js -- --non-interactive --start-boost --guard-code=XXXXX
```

### Linux/macOS'ta

```bash
# Steam Guard kodu ile
STEAM_GUARD_CODE=XXXXX pm2 start index.js -- --non-interactive --start-boost

# veya komut satırı argümanı ile
pm2 start index.js -- --non-interactive --start-boost --guard-code=XXXXX
```

### PM2 Ecosystem Dosyası ile

PM2 ecosystem.config.js dosyası oluşturun:
```bash
pm2 ecosystem
```

ecosystem.config.js dosyasını düzenleyin:
```javascript
module.exports = {
  apps: [{
    name: "steam-booster",
    script: "index.js",
    args: "--non-interactive --start-boost --guard-code=XXXXX",
    watch: false,
    env: {
      "STEAM_GUARD_CODE": "XXXXX" // İsteğe bağlı, args yerine kullanılabilir
    }
  }]
};
```

Ve şu şekilde başlatın:
```bash
pm2 start ecosystem.config.js
```

### PM2 Komutları

```bash
pm2 status                # Çalışan uygulamaları gösterir
pm2 logs                  # Log çıktılarını gösterir
pm2 logs steam-booster    # Sadece bu uygulamanın loglarını gösterir
pm2 stop steam-booster    # Uygulamayı durdurur
pm2 restart steam-booster # Uygulamayı yeniden başlatır
pm2 delete steam-booster  # Uygulamayı PM2'den kaldırır
```

## 🔒 Güvenlik Notları

- Hesap bilgileriniz yerel config.json dosyasında saklanır
- Şifreler açık metin olarak saklanır, bu nedenle güvenli bir ortamda kullanın
- Uygulamayı kullanırken Steam Kullanım Koşulları'nı ihlal etmediğinizden emin olun
- Shared Secret kodunuzu güvenli bir şekilde saklayın

## ❓ Sorun Giderme

- **Giriş yapılamıyorsa:** Hesap bilgilerinizi kontrol edin
- **Steam Guard hatası alıyorsanız:** Doğru Shared Secret kodunu girdiğinizden emin olun
- **Oyunlar başlatılamıyorsa:** Oyun ID'lerinin doğru olduğundan emin olun
- **Rate limit hatası alıyorsanız:** Steam'in rate limit süresi genellikle 30 dakika ile birkaç saat arasında değişir. Bir süre bekleyin ve tekrar deneyin
- **PM2 ile çalıştırırken Steam Guard kodu çalışmıyorsa:** Komut satırı argümanı (`--guard-code=XXXXX`) kullanmayı deneyin

## 🤝 Katkıda Bulunma

Katkılarınızı bekliyoruz! Lütfen bir pull request göndermeden önce bir issue açın.

1. Repoyu forklayın
2. Yeni bir branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'Add some amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Bir Pull Request açın

## 📧 İletişim

Sorularınız veya önerileriniz için bir issue açabilirsiniz.

---

⭐ Bu projeyi beğendiyseniz yıldız vermeyi unutmayın! ⭐