#!/usr/bin/env node
/**
 * Direct test execution bypassing npm test
 */

const { spawn } = require('child_process');
const path = require('path');

const testFile = path.join(__dirname, 'standalone-security-test.cjs');

console.log('Executing security tests directly...\n');

const child = spawn(process.execPath, [testFile], {
  cwd: __dirname,
  stdio: 'inherit'
});

child.on('exit', (code) => {
  process.exit(code || 0);
});

child.on('error', (error) => {
  console.error('Failed to execute test:', error);
  process.exit(1);
});
