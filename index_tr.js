/************************************
 * STAR ATMAYI UNUTMA GÜZELLIK 💗💘 *
 ************************************/

const SteamUser = require('steam-user');
const SteamTotp = require('steam-totp');
const inquirer = require('inquirer');
const fs = require('fs');
const path = require('path');
const args = process.argv.slice(2);

const NON_INTERACTIVE = process.env.NON_INTERACTIVE === 'true' || args.includes('--non-interactive');

const STEAM_GUARD_CODE = process.env.STEAM_GUARD_CODE;

const CONFIG_PATH = path.join(__dirname, 'config.json');

const DEFAULT_CONFIG = {
  accounts: []
};

function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
    }
    return DEFAULT_CONFIG;
  } catch (error) {
    console.error('Yapılandırma dosyası yüklenirken hata oluştu:', error.message);
    return DEFAULT_CONFIG;
  }
}

function saveConfig(config) {
  try {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
    console.log('Yapılandırma başarıyla kaydedildi.');
  } catch (error) {
    console.error('Yapılandırma kaydedilirken hata oluştu:', error.message);
  }
}

async function addAccount() {
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'username',
      message: 'Steam kullanıcı adınızı girin:',
      validate: input => input.length > 0 ? true : 'Kullanıcı adı gereklidir.'
    },
    {
      type: 'password',
      name: 'password',
      message: 'Steam şifrenizi girin:',
      validate: input => input.length > 0 ? true : 'Şifre gereklidir.'
    },
    {
      type: 'input',
      name: 'sharedSecret',
      message: 'Steam Guard Shared Secret (isteğe bağlı, mobil kimlik doğrulama için):',
    },
    {
      type: 'input',
      name: 'games',
      message: 'Boost edilecek oyun ID\'lerini virgülle ayırarak girin (örn: 730,570):',
      default: '730,570',
      validate: input => {
        const gameIds = input.split(',').map(id => id.trim());
        return gameIds.length > 0 ? true : 'En az bir oyun ID\'si gereklidir.';
      }
    }
  ]);

  const config = loadConfig();
  
  const gameIds = answers.games.split(',')
    .map(id => id.trim())
    .filter(id => id.length > 0)
    .map(id => parseInt(id));

  config.accounts.push({
    username: answers.username,
    password: answers.password,
    sharedSecret: answers.sharedSecret || null,
    games: gameIds
  });

  saveConfig(config);
  console.log(`Hesap "${answers.username}" başarıyla eklendi.`);
}

async function removeAccount() {
  const config = loadConfig();
  
  if (config.accounts.length === 0) {
    console.log('Silinecek hesap bulunamadı.');
    return;
  }

  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'accountIndex',
      message: 'Silmek istediğiniz hesabı seçin:',
      choices: config.accounts.map((account, index) => ({
        name: `${account.username} (${account.games.length} oyun)`,
        value: index
      }))
    },
    {
      type: 'confirm',
      name: 'confirm',
      message: 'Bu hesabı silmek istediğinizden emin misiniz?',
      default: false
    }
  ]);

  if (answers.confirm) {
    const removedAccount = config.accounts.splice(answers.accountIndex, 1)[0];
    saveConfig(config);
    console.log(`Hesap "${removedAccount.username}" başarıyla silindi.`);
  }
}

async function askForSteamGuardCode(username) {
  if (NON_INTERACTIVE && STEAM_GUARD_CODE) {
    console.log(`${username} için Steam Guard kodu çevre değişkeninden alındı.`);
    return STEAM_GUARD_CODE;
  }
  
  const guardCodeArg = args.find(arg => arg.startsWith('--guard-code='));
  if (guardCodeArg) {
    const code = guardCodeArg.split('=')[1];
    console.log(`${username} için Steam Guard kodu komut satırı argümanından alındı.`);
    return code;
  }
  
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'code',
      message: `${username} için Steam Guard kodunu girin:`,
      validate: input => {
        if (input.length === 0) return 'Kod gereklidir.';
        if (input.length !== 5) return 'Steam Guard kodu 5 karakter olmalıdır.';
        return true;
      }
    }
  ]);
  return answers.code;
}

function boostAccount(account) {
  return new Promise(async (resolve, reject) => {
    const client = new SteamUser();
    
    client.on('steamGuard', async (domain, callback) => {
      console.log(`\n${account.username} için Steam Guard kodu gerekiyor.`);
      try {
        const code = await askForSteamGuardCode(account.username);
        callback(code);
      } catch (error) {
        console.error('Steam Guard kodu alınamadı:', error);
        reject(error);
      }
    });
    
    const logOnOptions = {
      accountName: account.username,
      password: account.password,
      twoFactorCode: account.sharedSecret ? SteamTotp.generateAuthCode(account.sharedSecret) : undefined
    };

    client.logOn(logOnOptions);

    client.on('loggedOn', () => {
      console.log(`\n${account.username} hesabına giriş yapıldı.`);
      
      client.setPersona(SteamUser.EPersonaState.Online);
      
      if (account.games && account.games.length > 0) {
        console.log(`${account.username} için ${account.games.length} oyun başlatılıyor...`);
        client.gamesPlayed(account.games);
      } else {
        console.log(`${account.username} için başlatılacak oyun bulunamadı.`);
      }
      
      resolve(client);
    });

    client.on('error', (err) => {
      console.error(`\n${account.username} hesabında hata:`, err.message);
      reject(err);
    });

    client.on('disconnected', (eresult, msg) => {
      console.log(`\n${account.username} hesabı bağlantısı kesildi: ${msg}`);
    });
  });
}

async function startBoosting() {
  const config = loadConfig();
  
  if (config.accounts.length === 0) {
    console.log('Boost edilecek hesap bulunamadı. Lütfen önce hesap ekleyin.');
    return;
  }

  console.log(`\n${config.accounts.length} hesap için boost başlatılıyor...`);
  
  const clients = [];
  
  for (const account of config.accounts) {
    try {
      console.log(`\n${account.username} hesabı için giriş yapılıyor...`);
      const client = await boostAccount(account);
      clients.push(client);
      console.log(`${account.username} için boost başlatıldı.`);
    } catch (error) {
      console.error(`${account.username} için boost başlatılamadı:`, error.message);
    }
  }

  if (clients.length > 0) {
    console.log('\n-----------------------------------------');
    console.log('Tüm hesaplar için boost işlemi başlatıldı.');
    console.log('Çıkmak için CTRL+C tuşlarına basın.');
    console.log('-----------------------------------------\n');
    
    if (!NON_INTERACTIVE) {
      await inquirer.prompt([
        {
          type: 'confirm',
          name: 'returnToMenu',
          message: 'Ana menüye dönmek için ENTER tuşuna basın',
          default: true
        }
      ]);
    } else {
      console.log('Non-interaktif modda çalışıyor. Program sonlandırılana kadar boost devam edecek.');
      
      await new Promise(() => {});
    }
  }

  process.on('SIGINT', () => {
    console.log('\nBoost işlemi durduruluyor...');
    
    for (const client of clients) {
      client.logOff();
    }
    
    console.log('Tüm hesaplar çıkış yaptı. Program sonlandırılıyor.');
    process.exit(0);
  });
}

async function mainMenu() {
  while (true) {
    const config = loadConfig();
    
    const answers = await inquirer.prompt([
      {
        type: 'list',
        name: 'action',
        message: 'Ne yapmak istiyorsunuz?',
        choices: [
          { name: `Hesap Ekle`, value: 'add' },
          { name: `Hesap Sil (${config.accounts.length} hesap mevcut)`, value: 'remove' },
          { name: `Boost Başlat (${config.accounts.length} hesap)`, value: 'boost' },
          { name: 'Çıkış', value: 'exit' }
        ]
      }
    ]);

    switch (answers.action) {
      case 'add':
        await addAccount();
        break;
      case 'remove':
        await removeAccount();
        break;
      case 'boost':
        await startBoosting();
        break;
      case 'exit':
        console.log('Program sonlandırılıyor...');
        return;
    }
  }
}

function parseArguments() {
  console.log('Steam Hour Booster - v1.0.0');
  console.log('----------------------------');

  if (NON_INTERACTIVE) {
    console.log('Non-interaktif mod aktif.');
    
    if (args.includes('--start-boost') || args.length === 1 && args[0] === '--non-interactive') {
      return startBoosting().catch(error => {
        console.error('Boost başlatılırken hata oluştu:', error);
        process.exit(1);
      });
    }
  }

  if (args.length === 0) {
    return mainMenu().catch(error => {
      console.error('Bir hata oluştu:', error);
      process.exit(1);
    });
  }

  switch (args[0]) {
    case '--add-account':
      return addAccount().catch(error => {
        console.error('Hesap eklenirken hata oluştu:', error);
        process.exit(1);
      });
    
    case '--remove-account':
      return removeAccount().catch(error => {
        console.error('Hesap silinirken hata oluştu:', error);
        process.exit(1);
      });
    
    case '--start-boost':
      return startBoosting().catch(error => {
        console.error('Boost başlatılırken hata oluştu:', error);
        process.exit(1);
      });
    
    case '--help':
    default:
      console.log('Kullanım:');
      console.log('  node index.js                  - Ana menüyü gösterir');
      console.log('  node index.js --add-account    - Yeni hesap ekler');
      console.log('  node index.js --remove-account - Hesap siler');
      console.log('  node index.js --start-boost    - Boost işlemini başlatır');
      console.log('  node index.js --non-interactive - Non-interaktif modda çalıştırır');
      console.log('  node index.js --guard-code=XXXXX - Steam Guard kodunu belirtir');
      console.log('  node index.js --help           - Bu yardım mesajını gösterir');
      process.exit(0);
  }
}

parseArguments();