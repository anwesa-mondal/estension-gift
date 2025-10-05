# From Anwesa, With Love - Chrome Extension

A loving Chrome extension that shows motivational messages and a 3D anime character.

## Setup

1. Copy `config.example.js` to `config.js`
2. Add your Groq API key to `config.js`:
   ```javascript
   const CONFIG = {
     GROQ_API_KEY: "your-actual-groq-api-key-here"
   };
   ```
3. Load the extension in Chrome Developer Mode

## Files Structure

- `manifest.json` - Extension manifest
- `background.js` - Service worker with API calls
- `contentScript.js` - 3D character overlay
- `config.js` - API configuration (not in git)
- `popup/out/` - Extension popup UI
- `icons/` - Extension icons
- `character_animations/` - Character images

## Security

The `config.js` file is gitignored to keep your API key secure.