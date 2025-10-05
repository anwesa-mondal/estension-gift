const fs = require('fs');
const { createCanvas } = require('canvas');

// Function to create a simple heart icon
function createHeartIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Pink gradient background
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, '#fce7f3');
  gradient.addColorStop(1, '#f9a8d4');
  
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  // Draw heart shape
  ctx.fillStyle = '#ec4899';
  ctx.font = `${Math.floor(size * 0.6)}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('❤️', size / 2, size / 2);

  return canvas.toBuffer('image/png');
}

// Create icons
const sizes = [16, 32, 48, 128];
const iconsDir = '../icons';

if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir);
}

sizes.forEach(size => {
  const iconBuffer = createHeartIcon(size);
  fs.writeFileSync(`${iconsDir}/icon${size}.png`, iconBuffer);
  console.log(`Created icon${size}.png`);
});

console.log('All icons created successfully!');