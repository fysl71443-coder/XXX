#!/usr/bin/env node
/**
 * Run path traversal security tests
 */

const { execSync } = require('child_process');
const path = require('path');

console.log('Running path traversal security tests...\n');

try {
  // Run unit tests
  console.log('=== Running Unit Tests ===\n');
  execSync('node ' + path.join(__dirname, '__tests__', 'comprehensive_system_audit.test.cjs'), {
    stdio: 'inherit',
    cwd: __dirname
  });
  
  console.log('\n=== Running Integration Tests ===\n');
  execSync('node ' + path.join(__dirname, 'test-path-traversal-integration.cjs'), {
    stdio: 'inherit',
    cwd: __dirname
  });
  
  console.log('\n✅ All security tests passed!\n');
  process.exit(0);
} catch (error) {
  console.error('\n❌ Some tests failed\n');
  process.exit(1);
}
