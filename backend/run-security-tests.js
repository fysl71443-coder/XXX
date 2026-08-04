#!/usr/bin/env node
/**
 * Test runner for backup-database security tests
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const testFile = join(__dirname, '__tests__', 'backup-database-security.test.js');

console.log('Running backup-database security tests...\n');

const proc = spawn('node', [testFile], {
  cwd: __dirname,
  stdio: 'inherit'
});

proc.on('close', (code) => {
  process.exit(code);
});
