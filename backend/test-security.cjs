const { spawnSync } = require('child_process');
const path = require('path');

const testFile = path.join(__dirname, 'scripts', 'test-path-traversal-security.cjs');

console.log('Running path traversal security tests...\n');

const result = spawnSync('node', [testFile], {
  cwd: __dirname,
  stdio: 'inherit',
  encoding: 'utf8'
});

process.exit(result.status || 0);
