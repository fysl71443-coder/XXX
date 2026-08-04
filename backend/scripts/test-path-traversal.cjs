#!/usr/bin/env node
/**
 * Test runner for path traversal security tests
 */

const { spawn } = require('child_process');
const path = require('path');

const testFile = path.join(__dirname, '__tests__', 'comprehensive_system_audit.test.cjs');

console.log('Running path traversal security tests...\n');

const child = spawn('node', [testFile], {
  stdio: 'inherit',
  cwd: __dirname
});

child.on('exit', (code) => {
  process.exit(code);
});
