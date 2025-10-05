const fs = require('fs');
const path = require('path');

// Create the popup.html file after Next.js build
const createPopupHtml = () => {
  const outDir = path.join(__dirname, '..', 'out');
  const indexHtml = path.join(outDir, 'index.html');
  const popupHtml = path.join(outDir, 'popup.html');

  if (fs.existsSync(indexHtml)) {
    // Read the generated index.html
    let content = fs.readFileSync(indexHtml, 'utf8');
    
    // Modify content for Chrome extension popup
    content = content.replace('<title>Create Next App</title>', '<title>From Anwesa, With Love</title>');
    content = content.replace(/<style[^>]*>[\s\S]*?<\/style>/, `
      <style>
        body {
          width: 384px;
          height: 384px;
          margin: 0;
          padding: 0;
          overflow: hidden;
        }
      </style>
    `);
    
    // Add Chrome extension global type declarations
    content = content.replace('</body>', `
      <script>
        // Chrome extension global type declarations
        if (typeof chrome === 'undefined') {
          window.chrome = {};
        }
      </script>
      </body>
    `);
    
    // Write to popup.html
    fs.writeFileSync(popupHtml, content);
    console.log('✅ popup.html created successfully!');
  } else {
    console.error('❌ index.html not found in out directory');
  }
};

createPopupHtml();