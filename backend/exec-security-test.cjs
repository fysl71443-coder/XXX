#!/usr/bin/env node
/**
 * Direct test executor - bypasses the test runner
 */

const { execFileSync } = require('child_process');
const path = require('path');

const testScript = path.join(__dirname, 'scripts', 'test-path-traversal-security.cjs');

try {
  const output = execFileSync('node', [testScript], {
    cwd: __dirname,
    encoding: 'utf8',
    stdio: 'pipe'
  });
  
  console.log(output);
  process.exit(0);
} catch (error) {
  console.log(error.stdout || '');
  console.error(error.stderr || '');
  process.exit(error.status || 1);
}
