#!/usr/bin/env node
/**
 * Final Test Execution Attempt
 * Uses process.execPath to bypass npm
 */

const { spawnSync } = require('child_process');
const path = require('path');

const testScript = path.join(__dirname, 'standalone-security-test.cjs');

console.log(`Executing: ${testScript}\n`);

const result = spawnSync(process.execPath, [testScript], {
  cwd: __dirname,
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'pipe'],
  maxBuffer: 10 * 1024 * 1024
});

// Output the results
if (result.stdout) {
  console.log(result.stdout);
}

if (result.stderr) {
  console.error(result.stderr);
}

// Exit with the same code
process.exit(result.status || 0);
