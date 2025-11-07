// test-paths.js
const path = require('path');
const fs = require('fs');

console.log('Current directory:', __dirname);
console.log('Looking for User.js at:', path.join(__dirname, 'src/models/User.js'));

// Check if file exists
const userPath = path.join(__dirname, 'src/models/User.js');
if (fs.existsSync(userPath)) {
  console.log('✅ User.js exists');
} else {
  console.log('❌ User.js does NOT exist');
}

// List all files in models directory
const modelsPath = path.join(__dirname, 'src/models');
if (fs.existsSync(modelsPath)) {
  console.log('\nFiles in models directory:');
  fs.readdirSync(modelsPath).forEach(file => {
    console.log('  -', file);
  });
} else {
  console.log('❌ Models directory does NOT exist');
}