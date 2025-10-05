# From Anwesa, With Love - Chrome Extension 💕

A loving Chrome extension that delivers motivational messages from Anwesa with a cute 3D anime character overlay. Features automatic notifications every 30 minutes and interactive character animations.

## ✨ Features

- 🎀 **3D Anime Character** - Interactive character that appears on web pages
- 💌 **AI-Powered Messages** - Personalized motivational messages using Groq AI
- ⏰ **Time-Based Expressions** - Character changes mood based on time of day
- 🔔 **Auto Notifications** - Loving messages every 30 minutes
- 💋 **Kiss Animations** - Click the character for special interactions
- 🌙 **Smart Modes** - Study mode, sleepy mode, and daytime expressions

## 📋 Prerequisites

- **Chrome Browser** (latest version recommended)
- **Node.js & npm** (for building the popup interface)
- **Groq API Key** (free from [console.groq.com](https://console.groq.com))

## 🚀 Installation Guide

### Step 1: Get the Code
```bash
git clone https://github.com/anwesa-mondal/estension-gift.git
cd estension-gift
```

### Step 2: Set Up API Key
1. **Get a Groq API Key:**
   - Visit [console.groq.com](https://console.groq.com)
   - Sign up/login and create a new API key
   
2. **Create config file:**
   ```bash
   # Copy the example file
   cp config.example.js config.js
   ```
   
3. **Add your API key to `config.js`:**
   ```javascript
   const CONFIG = {
     GROQ_API_KEY: "gsk_your-actual-groq-api-key-here"
   };
   ```
   ⚠️ **Never commit this file to git!**

### Step 3: Build the Popup Interface
```powershell
# Navigate to popup folder
cd popup

# Install dependencies
npm install

# Build the popup
npm run build

# Go back to root
cd ..
```

### Step 4: Install Extension in Chrome

#### Option A: Direct Installation (Recommended)
1. Open Chrome and go to `chrome://extensions/`
2. Turn ON **"Developer mode"** (toggle in top-right)
3. Click **"Load unpacked"**
4. Select the entire project folder
5. ✅ Extension should appear in your Chrome toolbar!

#### Option B: Create Distribution Package
If you want to share with others or create a clean package:

**Windows (PowerShell):**
```powershell
# Create release package
$pkg = "release_package"
Remove-Item -Recurse -Force $pkg -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Path $pkg

# Copy essential files
Copy-Item manifest.json $pkg
Copy-Item background.js $pkg
Copy-Item contentScript.js $pkg
Copy-Item config.js $pkg
Copy-Item icons $pkg -Recurse
Copy-Item character_animations $pkg -Recurse
Copy-Item popup\out $pkg\popup -Recurse

# Create ZIP for easy sharing
Compress-Archive -Path "$pkg\*" -DestinationPath "anwesa-extension.zip" -Force
```

**macOS/Linux:**
```bash
# Create release package
mkdir -p release_package
cp manifest.json background.js contentScript.js config.js release_package/
cp -r icons character_animations release_package/
cp -r popup/out release_package/popup

# Create ZIP
zip -r anwesa-extension.zip release_package/
```

## 🎯 How to Use

### Automatic Features
- **First notification:** Appears 5 seconds after installation
- **Regular notifications:** Every 30 minutes automatically
- **Character appears:** Automatically with each notification

### Manual Features
- **Click extension icon** in Chrome toolbar to open popup
- **Click heart button** in popup to get instant message
- **Click character** on webpage for special animations

### Character Behaviors
- **Daytime (7am-9pm):** Happy expressions, cycles through smile, shocked, sad, happy, normal
- **Study Hours:** Shows studying pose when you're likely working
- **Nighttime (10pm-6am):** Sleepy expression only
- **Click Interactions:** Different reactions based on current time/mood

## 🛠️ Troubleshooting

### Character Not Appearing?
- Make sure you're on a normal website (not chrome:// pages or PDFs)
- Check if extension has proper permissions
- Open DevTools (F12) and look for "Anwesa Character" logs in console

### No Notifications?
- Check Windows notification settings (Windows + I → System → Notifications)
- Ensure Chrome can show notifications (Chrome Settings → Privacy → Notifications)
- Check that your API key is valid in `config.js`

### "Receiving End Does Not Exist" Errors?
- Reload the extension in `chrome://extensions/`
- Make sure you're testing on regular webpages
- The extension auto-injects into new tabs

### Build Issues?
```bash
# Clean and rebuild popup
cd popup
rm -rf node_modules .next out
npm install
npm run build
```

## 📁 Files Structure

```
estension-gift/
├── manifest.json              # Extension configuration
├── background.js              # Service worker (API calls, notifications)
├── contentScript.js           # 3D character overlay system
├── config.js                  # API key (local only, not in git)
├── config.example.js          # Template for API key
├── icons/                     # Extension icons (16px, 32px, 48px, 128px)
├── character_animations/      # Character PNG files
├── popup/                     # Next.js popup interface
│   ├── out/                   # Built popup (static export)
│   ├── pages/                 # React pages
│   └── components/            # React components
└── README.md                  # This file
```

## 🔒 Security

- The `config.js` file is gitignored to keep your API key secure
- Never share your API key or commit it to version control
- Consider using environment variables for production deployments

## 🎨 Customization

### Changing Messages
Edit the prompts in `background.js` around lines 60 and 490:
```javascript
content: "Write a short motivational message in the style of a loving girlfriend..."
```

### Character Position
Modify character position in `contentScript.js` around line 112:
```javascript
bottom: 80px;  // Distance from bottom
left: 20px;    // Distance from left
```

### Character Size
Change character size in `contentScript.js` around line 123:
```javascript
width: 200px;   // Make bigger
height: 200px;  // Make bigger
```

## 📦 Distribution

To share the extension with others:
1. Follow the "Create Distribution Package" steps above
2. Share the `anwesa-extension.zip` file
3. Recipients can extract and use "Load unpacked" in Chrome
4. Make sure they have their own `config.js` with API key

## 🏪 Chrome Web Store Publishing

1. Increment version in `manifest.json`
2. Create distribution package with production API key
3. Create [Chrome Web Store Developer account](https://chrome.google.com/webstore/developer/dashboard)
4. Upload ZIP and fill store listing
5. Submit for review

## 💝 Made with Love

This extension was created as a gift from Anwesa to spread love and motivation. Feel free to customize it for your own loved ones!