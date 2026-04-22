#!/usr/bin/env node

const { exec } = require('child_process');
const path = require('path');
const os = require('os');

// Ensure the server runs when this CLI command is executed
console.log('Starting SkillsSearch local engine...');

// Point to the server entry point
const serverPath = path.join(__dirname, '../server/index.js');

const child = exec(`node "${serverPath}"`, (error, stdout, stderr) => {
  if (error) {
    console.error(`Error starting server: ${error}`);
    return;
  }
});

child.stdout.on('data', (data) => {
  console.log(data);
  // Once the server says it's running, open the browser
  if (data.includes('running at')) {
    const url = 'http://localhost:12121';
    console.log(`Opening ${url} in your default browser...`);
    
    // Open browser command depending on OS
    const platform = os.platform();
    if (platform === 'win32') {
      exec(`start ${url}`);
    } else if (platform === 'darwin') {
      exec(`open ${url}`);
    } else {
      exec(`xdg-open ${url}`);
    }
  }
});

child.stderr.on('data', (data) => {
  console.error(data);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('Shutting down SkillsSearch...');
  child.kill();
  process.exit();
});
