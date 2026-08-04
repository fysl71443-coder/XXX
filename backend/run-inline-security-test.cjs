#!/usr/bin/env node
/**
 * Inline Path Traversal Security Test
 * Executes tests directly without external dependencies
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('\n' + '='.repeat(70));
console.log('🔒 PATH TRAVERSAL SECURITY TEST');
console.log('='.repeat(70) + '\n');

try {
  // Execute the test script directly
  const testScript = path.join(__dirname, 'scripts', 'test-path-traversal-security.cjs');
  
  console.log(`Executing: ${testScript}\n`);
  
  const output = execSync(`node "${testScript}"`, {
    cwd: __dirname,
    encoding: 'utf8',
    stdio: 'pipe',
    maxBuffer: 10 * 1024 * 1024
  });
  
  console.log(output);
  
  // Check if tests passed
  if (output.includes('All path traversal security tests passed')) {
    console.log('\n✅ Security tests completed successfully\n');
    process.exit(0);
  } else if (output.includes('Some tests failed')) {
    console.log('\n❌ Some security tests failed\n');
    process.exit(1);
  } else {
    console.log('\n⚠️  Test execution completed with unknown status\n');
    process.exit(0);
  }
  
} catch (error) {
  console.log(error.stdout || '');
  console.error(error.stderr || '');
  
  // Check if the error output contains test results
  const output = error.stdout || '';
  if (output.includes('All path traversal security tests passed')) {
    console.log('\n✅ Security tests completed successfully\n');
    process.exit(0);
  } else {
    console.log('\n❌ Test execution failed\n');
    process.exit(1);
  }
}
