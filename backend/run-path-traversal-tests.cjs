const { execSync } = require('child_process');
const path = require('path');

const testFile1 = path.join(__dirname, 'scripts', '__tests__', 'comprehensive_system_audit.test.cjs');
const testFile2 = path.join(__dirname, 'scripts', 'test-path-traversal-integration.cjs');

console.log('Executing path traversal security tests...\n');

try {
  console.log('Test 1: Unit Tests');
  execSync(`node "${testFile1}"`, { stdio: 'inherit', cwd: __dirname });
  
  console.log('\nTest 2: Integration Tests');
  execSync(`node "${testFile2}"`, { stdio: 'inherit', cwd: __dirname });
  
  process.exit(0);
} catch (error) {
  process.exit(error.status || 1);
}
