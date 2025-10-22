/************************************
 * DON'T FORGET TO STAR BEAUTIFUL 💗💘 *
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
    console.error('Error loading configuration file:', error.message);
    return DEFAULT_CONFIG;
  }
}

function saveConfig(config) {
  try {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
    console.log('Configuration saved successfully.');
  } catch (error) {
    console.error('Error saving configuration:', error.message);
  }
}

async function addAccount() {
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'username',
      message: 'Enter your Steam username:',
      validate: input => input.length > 0 ? true : 'Username is required.'
    },
    {
      type: 'password',
      name: 'password',
      message: 'Enter your Steam password:',
      validate: input => input.length > 0 ? true : 'Password is required.'
    },
    {
      type: 'input',
      name: 'sharedSecret',
      message: 'Steam Guard Shared Secret (optional, for mobile authentication):',
    },
    {
      type: 'input',
      name: 'games',
      message: 'Enter game IDs to boost separated by commas (e.g., 730,570):',
      default: '730,570',
      validate: input => {
        const gameIds = input.split(',').map(id => id.trim());
        return gameIds.length > 0 ? true : 'At least one game ID is required.';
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
  console.log(`Account "${answers.username}" added successfully.`);
}

async function removeAccount() {
  const config = loadConfig();
  
  if (config.accounts.length === 0) {
    console.log('No accounts found to delete.');
    return;
  }

  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'accountIndex',
      message: 'Select the account you want to delete:',
      choices: config.accounts.map((account, index) => ({
        name: `${account.username} (${account.games.length} games)`,
        value: index
      }))
    },
    {
      type: 'confirm',
      name: 'confirm',
      message: 'Are you sure you want to delete this account?',
      default: false
    }
  ]);

  if (answers.confirm) {
    const removedAccount = config.accounts.splice(answers.accountIndex, 1)[0];
    saveConfig(config);
    console.log(`Account "${removedAccount.username}" deleted successfully.`);
  }
}

async function askForSteamGuardCode(username) {
  if (NON_INTERACTIVE && STEAM_GUARD_CODE) {
    console.log(`Steam Guard code for ${username} retrieved from environment variable.`);
    return STEAM_GUARD_CODE;
  }
  
  const guardCodeArg = args.find(arg => arg.startsWith('--guard-code='));
  if (guardCodeArg) {
    const code = guardCodeArg.split('=')[1];
    console.log(`Steam Guard code for ${username} retrieved from command line argument.`);
    return code;
  }
  
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'code',
      message: `Enter Steam Guard code for ${username}:`,
      validate: input => {
        if (input.length === 0) return 'Code is required.';
        if (input.length !== 5) return 'Steam Guard code must be 5 characters.';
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
      console.log(`\nSteam Guard code required for ${account.username}.`);
      try {
        const code = await askForSteamGuardCode(account.username);
        callback(code);
      } catch (error) {
        console.error('Could not get Steam Guard code:', error);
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
      console.log(`\nLogged in to account ${account.username}.`);
      
      client.setPersona(SteamUser.EPersonaState.Online);
      
      if (account.games && account.games.length > 0) {
        console.log(`Starting ${account.games.length} games for ${account.username}...`);
        client.gamesPlayed(account.games);
      } else {
        console.log(`No games found to start for ${account.username}.`);
      }
      
      resolve(client);
    });

    client.on('error', (err) => {
      console.error(`\nError in account ${account.username}:`, err.message);
      reject(err);
    });

    client.on('disconnected', (eresult, msg) => {
      console.log(`\nAccount ${account.username} disconnected: ${msg}`);
    });
  });
}

async function startBoosting() {
  const config = loadConfig();
  
  if (config.accounts.length === 0) {
    console.log('No accounts found to boost. Please add an account first.');
    return;
  }

  console.log(`\nStarting boost for ${config.accounts.length} accounts...`);
  
  const clients = [];
  
  for (const account of config.accounts) {
    try {
      console.log(`\nLogging in for account ${account.username}...`);
      const client = await boostAccount(account);
      clients.push(client);
      console.log(`Boost started for ${account.username}.`);
    } catch (error) {
      console.error(`Could not start boost for ${account.username}:`, error.message);
    }
  }

  if (clients.length > 0) {
    console.log('\n-----------------------------------------');
    console.log('Boost process started for all accounts.');
    console.log('Press CTRL+C to exit.');
    console.log('-----------------------------------------\n');
    
    if (!NON_INTERACTIVE) {
      await inquirer.prompt([
        {
          type: 'confirm',
          name: 'returnToMenu',
          message: 'Press ENTER to return to the main menu',
          default: true
        }
      ]);
    } else {
      console.log('Running in non-interactive mode. Boost will continue until the program is terminated.');
      
      await new Promise(() => {});
    }
  }

  process.on('SIGINT', () => {
    console.log('\nStopping boost process...');
    
    for (const client of clients) {
      client.logOff();
    }
    
    console.log('All accounts logged out. Terminating program.');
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
        message: 'What would you like to do?',
        choices: [
          { name: `Add Account`, value: 'add' },
          { name: `Remove Account (${config.accounts.length} accounts available)`, value: 'remove' },
          { name: `Start Boost (${config.accounts.length} accounts)`, value: 'boost' },
          { name: 'Exit', value: 'exit' }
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
        console.log('Terminating program...');
        return;
    }
  }
}

function parseArguments() {
  console.log('Steam Hour Booster - v1.0.0');
  console.log('----------------------------');

  if (NON_INTERACTIVE) {
    console.log('Non-interactive mode active.');
    
    if (args.includes('--start-boost') || args.length === 1 && args[0] === '--non-interactive') {
      return startBoosting().catch(error => {
        console.error('Error starting boost:', error);
        process.exit(1);
      });
    }
  }

  if (args.length === 0) {
    return mainMenu().catch(error => {
      console.error('An error occurred:', error);
      process.exit(1);
    });
  }

  switch (args[0]) {
    case '--add-account':
      return addAccount().catch(error => {
        console.error('Error adding account:', error);
        process.exit(1);
      });
    
    case '--remove-account':
      return removeAccount().catch(error => {
        console.error('Error removing account:', error);
        process.exit(1);
      });
    
    case '--start-boost':
      return startBoosting().catch(error => {
        console.error('Error starting boost:', error);
        process.exit(1);
      });
    
    case '--help':
    default:
      console.log('Usage:');
      console.log('  node index.js                  - Show main menu');
      console.log('  node index.js --add-account    - Add a new account');
      console.log('  node index.js --remove-account - Remove an account');
      console.log('  node index.js --start-boost    - Start boosting process');
      console.log('  node index.js --non-interactive - Run in non-interactive mode');
      console.log('  node index.js --guard-code=XXXXX - Specify Steam Guard code');
      console.log('  node index.js --help           - Show this help message');
      process.exit(0);
  }
}

parseArguments();