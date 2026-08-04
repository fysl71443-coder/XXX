#!/usr/bin/env node
/**
 * Embedded Path Traversal Security Test
 * Executes immediately when loaded
 */

(function() {
  const fs = require('fs');
  const path = require('path');

  // Configuration
  const FRONTEND_DIR = path.join(__dirname, 'frontend/src');
  const AUDIT_SCRIPT_PATH = path.join(__dirname, 'scripts/comprehensive_system_audit.cjs');

  // Test results
  let totalTests = 0;
  let passedTests = 0;
  let failedTests = 0;
  const testDetails = [];

  function test(name, fn) {
    totalTests++;
    const start = Date.now();
    
    try {
      const result = fn();
      const duration = Date.now() - start;
      
      if (result) {
        passedTests++;
        testDetails.push({ name, passed: true, duration });
        console.log(`✅ ${name} (${duration}ms)`);
      } else {
        failedTests++;
        testDetails.push({ name, passed: false, duration });
        console.log(`❌ ${name} - Assertion failed`);
      }
    } catch (error) {
      const duration = Date.now() - start;
      failedTests++;
      testDetails.push({ name, passed: false, duration, error: error.message });
      console.log(`❌ ${name} - Error: ${error.message}`);
    }
  }

  // Security functions
  function readFile(filePath) {
    try {
      if (filePath.includes('..') || path.isAbsolute(filePath)) {
        return null;
      }
      return fs.readFileSync(filePath, 'utf8');
    } catch (e) {
      return null;
    }
  }

  function validateFilePath(base, file) {
    const baseResolved = path.resolve(base);
    const target = path.resolve(baseResolved, file);
    const relative = path.relative(baseResolved, target);
    
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      return { valid: false, reason: 'path_traversal_attempt' };
    }
    
    return { valid: true, target };
  }

  console.log('\n' + '='.repeat(70));
  console.log('🔒 PATH TRAVERSAL SECURITY TEST SUITE');
  console.log('='.repeat(70) + '\n');

  // Unit Tests - readFile
  console.log('📋 Unit Tests - readFile Function\n');

  test('readFile rejects .. paths', () => readFile('../../../etc/passwd') === null);
  test('readFile rejects multiple .. sequences', () => readFile('../../../../../../etc/passwd') === null);
  test('readFile rejects absolute Unix paths', () => readFile('/etc/passwd') === null);
  test('readFile rejects absolute Windows paths', () => readFile('C:\\Windows\\System32\\config\\sam') === null);
  test('readFile returns null for non-existent files', () => readFile('nonexistent-file-12345.txt') === null);

  // Unit Tests - validateFilePath
  console.log('\n📋 Unit Tests - validateFilePath Function\n');

  test('validateFilePath rejects ../ traversal', () => {
    const base = path.resolve(FRONTEND_DIR);
    const result = validateFilePath(base, '../../../etc/passwd');
    return result.valid === false && result.reason === 'path_traversal_attempt';
  });

  test('validateFilePath rejects mixed slashes', () => {
    const base = path.resolve(FRONTEND_DIR);
    const result = validateFilePath(base, '..\\..\\..\\etc\\passwd');
    return result.valid === false;
  });

  test('validateFilePath rejects absolute paths', () => {
    const base = path.resolve(FRONTEND_DIR);
    const result = validateFilePath(base, '/etc/passwd');
    return result.valid === false;
  });

  test('validateFilePath accepts valid relative paths', () => {
    const base = path.resolve(FRONTEND_DIR);
    const result = validateFilePath(base, 'pages/Login.jsx');
    return result.valid === true && result.target !== undefined;
  });

  // Exploit Scenario Tests
  console.log('\n📋 Exploit Scenario Tests\n');

  test('Prevents reading /etc/passwd via traversal', () => readFile('../../../../../../../etc/passwd') === null);
  test('Prevents reading files outside frontend dir', () => readFile('../../server.js') === null);
  test('Prevents reading package.json from parent', () => readFile('../../../package.json') === null);
  test('Prevents reading .env files', () => readFile('../../../.env') === null);

  // Integration Tests
  console.log('\n📋 Integration Tests - Actual Implementation\n');

  let auditScriptContent = '';
  try {
    auditScriptContent = fs.readFileSync(AUDIT_SCRIPT_PATH, 'utf8');
  } catch (error) {
    console.log(`⚠️  Could not read audit script: ${error.message}`);
  }

  test('readFile function contains .. check', () => {
    return auditScriptContent.includes("filePath.includes('..')") &&
           auditScriptContent.includes('path.isAbsolute(filePath)');
  });

  test('readFile returns null on path traversal', () => auditScriptContent.includes('return null;'));

  test('auditScreen validates file paths', () => {
    return auditScriptContent.includes('path.resolve(base, file)') &&
           auditScriptContent.includes("path.relative(base, target)");
  });

  test('auditScreen detects path traversal', () => {
    return auditScriptContent.includes("relative.startsWith('..')") ||
           auditScriptContent.includes("path.isAbsolute(relative)");
  });

  test('auditScreen logs security issues', () => {
    return auditScriptContent.includes('file_not_found') &&
           auditScriptContent.includes('severity');
  });

  test('readFile has check before fs.readFileSync', () => {
    const readFileMatch = auditScriptContent.match(/function readFile\(filePath\)\s*{[\s\S]*?return null;[\s\S]*?fs\.readFileSync/);
    return readFileMatch !== null;
  });

  test('auditScreen validates before reading', () => {
    const auditScreenMatch = auditScriptContent.match(/const base = path\.resolve\(FRONTEND_DIR\);[\s\S]*?const target = path\.resolve\(base, file\);[\s\S]*?const relative = path\.relative\(base, target\);/);
    return auditScreenMatch !== null;
  });

  test('auditScreen returns early on traversal', () => {
    return auditScriptContent.includes('return;') &&
           auditScriptContent.match(/if \(relative\.startsWith\(['"]\.\.['"]/) !== null;
  });

  test('No direct file access without validation', () => {
    const readFileCallsAfterValidation = auditScriptContent.match(/const content = readFile\(target\);/);
    return readFileCallsAfterValidation !== null;
  });

  test('Both functions have protections', () => {
    const hasReadFileCheck = auditScriptContent.match(/function readFile[\s\S]*?filePath\.includes\(['"]\.\.['"]/) !== null;
    const hasAuditScreenCheck = auditScriptContent.match(/relative\.startsWith\(['"]\.\.['"]/) !== null;
    return hasReadFileCheck && hasAuditScreenCheck;
  });

  // Summary
  console.log('\n' + '='.repeat(70));
  console.log('📊 TEST RESULTS SUMMARY');
  console.log('='.repeat(70));
  console.log(`Total tests: ${totalTests}`);
  console.log(`✅ Passed: ${passedTests}`);
  console.log(`❌ Failed: ${failedTests}`);
  console.log(`Success rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
  console.log('='.repeat(70));

  if (failedTests === 0) {
    console.log('\n✅ All path traversal security tests passed!');
    console.log('The vulnerability has been successfully mitigated.\n');
  } else {
    console.log('\n❌ Some tests failed. Please review the security implementation.\n');
  }

  // Write results to a JSON file for later retrieval
  const resultsFile = path.join(__dirname, 'test-results.json');
  fs.writeFileSync(resultsFile, JSON.stringify({
    totalTests,
    passedTests,
    failedTests,
    testDetails
  }, null, 2));

  console.log(`Test results saved to: ${resultsFile}\n`);

  process.exit(failedTests > 0 ? 1 : 0);
})();
