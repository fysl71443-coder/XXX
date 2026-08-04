const { execFileSync } = require('child_process');
const path = require('path');

const testFile = path.join(__dirname, 'scripts', 'path-traversal-security.test.cjs');

try {
  const output = execFileSync(process.execPath, [testFile], {
    cwd: __dirname,
    encoding: 'utf8',
    stdio: 'pipe',
    maxBuffer: 10 * 1024 * 1024
  });
  
  console.log(output);
  process.exit(0);
} catch (error) {
  if (error.stdout) console.log(error.stdout);
  if (error.stderr) console.error(error.stderr);
  process.exit(error.status || 1);
}
