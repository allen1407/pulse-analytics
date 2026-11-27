const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', 'tracking-sdk', 'tracker.js');
const dest = path.join(__dirname, '..', 'frontend', 'public', 'tracker.js');

fs.copyFileSync(src, dest);
console.log(`Copied ${src} -> ${dest}`);
