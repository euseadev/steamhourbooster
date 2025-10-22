# Steam Hour Booster

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-14.x_or_higher-green" alt="Node.js">
  <img src="https://img.shields.io/badge/License-MIT-blue" alt="License">
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey" alt="Platform">
</p>

Steam Hour Booster is a Node.js application designed to automatically increase your game hours on Steam accounts. It supports multiple accounts and games simultaneously, can run in the background, and is easily manageable with PM2 in server environments.

## 🚀 Features

- ✅ Support for multiple Steam accounts
- ✅ Simultaneous hour boosting for multiple games
- ✅ Steam Guard mobile authentication support
- ✅ User-friendly command-line interface
- ✅ Background operation with PM2
- ✅ Non-interactive mode (for server environments)
- ✅ Easy usage with command-line arguments

## 📋 Requirements

- Node.js (14.x or higher)
- npm (comes with Node.js)
- Steam account

## 💻 Installation

1. Clone or download this repository:
```bash
git clone https://github.com/euseadev/steam-hour-booster.git
cd steam-hour-booster
```

2. Install the required packages:
```bash
npm install
```

3. (Optional) Install PM2:
```bash
npm install -g pm2
```

## 🎮 Usage

### Basic Usage

To start the application:
```bash
node index.js
```

This command opens the interactive menu with the following options:
- Add Account
- Remove Account
- Start Boost
- Exit

### Command Line Arguments

The application supports the following command-line arguments:

```bash
node index.js                  # Show main menu
node index.js --add-account    # Add a new account
node index.js --remove-account # Remove an account
node index.js --start-boost    # Start boosting process
node index.js --non-interactive # Run in non-interactive mode
node index.js --guard-code=XXXXX # Specify Steam Guard code
node index.js --help           # Show help message
```

### Adding an Account

1. Select "Add Account" from the main menu or use the `--add-account` argument
2. Enter your Steam username and password
3. (Optional) Enter your Steam Guard Shared Secret
4. Enter the game IDs you want to boost, separated by commas (e.g., 730,570)

### Starting Boost

1. Select "Start Boost" from the main menu or use the `--start-boost` argument
2. The application will automatically log in to all your added accounts and start the specified games
3. Press CTRL+C to stop the boosting process

## 🖥️ Running in Background with PM2

### On Windows

```bash
# With Steam Guard code
set STEAM_GUARD_CODE=XXXXX && pm2 start index.js -- --non-interactive --start-boost

# or with command line argument
pm2 start index.js -- --non-interactive --start-boost --guard-code=XXXXX
```

### On Linux/macOS

```bash
# With Steam Guard code
STEAM_GUARD_CODE=XXXXX pm2 start index.js -- --non-interactive --start-boost

# or with command line argument
pm2 start index.js -- --non-interactive --start-boost --guard-code=XXXXX
```

### With PM2 Ecosystem File

Create a PM2 ecosystem.config.js file:
```bash
pm2 ecosystem
```

Edit the ecosystem.config.js file:
```javascript
module.exports = {
  apps: [{
    name: "steam-booster",
    script: "index.js",
    args: "--non-interactive --start-boost --guard-code=XXXXX",
    watch: false,
    env: {
      "STEAM_GUARD_CODE": "XXXXX" // Optional, can be used instead of args
    }
  }]
};
```

And start it with:
```bash
pm2 start ecosystem.config.js
```

### PM2 Commands

```bash
pm2 status                # Show running applications
pm2 logs                  # Show log output
pm2 logs steam-booster    # Show logs for this application only
pm2 stop steam-booster    # Stop the application
pm2 restart steam-booster # Restart the application
pm2 delete steam-booster  # Remove the application from PM2
```

## 🔒 Security Notes

- Your account information is stored in the local config.json file
- Passwords are stored as plain text, so use in a secure environment
- Make sure you're not violating Steam's Terms of Service when using this application
- Keep your Shared Secret code secure

## ❓ Troubleshooting

- **Can't log in:** Check your account information
- **Steam Guard error:** Make sure you entered the correct Shared Secret code
- **Games won't start:** Ensure the game IDs are correct
- **Rate limit error:** Steam's rate limit duration usually varies from 30 minutes to a few hours. Wait for a while and try again
- **Steam Guard code not working with PM2:** Try using the command line argument (`--guard-code=XXXXX`)

## 📝 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please open an issue before submitting a pull request.

1. Fork the repository
2. Create a new branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📧 Contact

For questions or suggestions, please open an issue.

---

⭐ Don't forget to star this project if you liked it! ⭐