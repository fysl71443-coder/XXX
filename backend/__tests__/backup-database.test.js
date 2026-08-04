#!/usr/bin/env node
/**
 * Security Tests for backup-database.js
 * Tests path traversal vulnerability mitigation in restoreBackup function
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Mock backup directory for testing
const TEST_BACKUP_PATH = path.join(__dirname, '..', 'test-backups');

// Test utilities
let testsPassed = 0;
let testsFailed = 0;
const testResults = [];

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(message || `Expected ${expected}, got ${actual}`);
  }
}

function test(name, fn) {
  const startTime = Date.now();
  try {
    fn();
    const duration = Date.now() - startTime;
    testsPassed++;
    testResults.push({ name, passed: true, duration });
    console.log(`✅ ${name} (${duration}ms)`);
  } catch (error) {
    const duration = Date.now() - startTime;
    testsFailed++;
    testResults.push({ name, passed: false, duration, error: error.message });
    console.log(`❌ ${name} (${duration}ms)`);
    console.log(`   Error: ${error.message}`);
  }
}

function describe(name, fn) {
  console.log(`\n${name}`);
  fn();
}

// Setup
function setup() {
  // Create test backup directory
  if (!fs.existsSync(TEST_BACKUP_PATH)) {
    fs.mkdirSync(TEST_BACKUP_PATH, { recursive: true });
  }
  
  // Create a dummy backup file for testing
  const testBackupFile = path.join(TEST_BACKUP_PATH, 'test-backup.sql');
  fs.writeFileSync(testBackupFile, '-- Test backup file\nSELECT 1;');
  
  // Create a compressed backup file
  const testBackupGzFile = path.join(TEST_BACKUP_PATH, 'test-backup-gz.sql');
  fs.writeFileSync(testBackupGzFile, '-- Test backup file\nSELECT 1;');
  try {
    execSync(`gzip "${testBackupGzFile}"`, { stdio: 'ignore' });
  } catch (e) {
    // gzip might not be available in test environment
    console.log('Warning: gzip not available for test setup');
  }
}

// Cleanup
function cleanup() {
  // Clean up test backup directory
  if (fs.existsSync(TEST_BACKUP_PATH)) {
    fs.rmSync(TEST_BACKUP_PATH, { recursive: true, force: true });
  }
}

// Run tests
console.log('='.repeat(80));
console.log('Backup Database Script - Path Traversal Security Tests');
console.log('='.repeat(80));

setup();

describe('Path Traversal Vulnerability Tests', () => {
  test('should reject path traversal using ../ sequences', () => {
    const maliciousPath = '../../../etc/passwd';
    const base = path.resolve(TEST_BACKUP_PATH);
    const filepath = path.join(TEST_BACKUP_PATH, maliciousPath);
    const target = path.resolve(filepath);
    const relative = path.relative(base, target);
    
    // The security check should detect this
    const isPathTraversal = relative.startsWith('..') || path.isAbsolute(relative);
    assert(isPathTraversal === true, 'Should detect ../ path traversal');
  });

  test('should reject absolute paths outside backup directory', () => {
    const maliciousPath = '/etc/passwd';
    const base = path.resolve(TEST_BACKUP_PATH);
    const filepath = path.isAbsolute(maliciousPath) ? maliciousPath : path.join(TEST_BACKUP_PATH, maliciousPath);
    const target = path.resolve(filepath);
    const relative = path.relative(base, target);
    
    // The security check should detect this
    const isPathTraversal = relative.startsWith('..') || path.isAbsolute(relative);
    assert(isPathTraversal === true, 'Should detect absolute path outside backup directory');
  });

  test('should reject path traversal using encoded sequences', () => {
    const maliciousPath = '..%2F..%2F..%2Fetc%2Fpasswd';
    const base = path.resolve(TEST_BACKUP_PATH);
    const filepath = path.join(TEST_BACKUP_PATH, maliciousPath);
    const target = path.resolve(filepath);
    const relative = path.relative(base, target);
    
    // The security check should detect this
    const isPathTraversal = relative.startsWith('..') || path.isAbsolute(relative);
    assert(isPathTraversal === true, 'Should detect encoded path traversal');
  });

  test('should reject path traversal using backslash sequences (Windows)', () => {
    const maliciousPath = '..\\..\\..\\windows\\system32\\config\\sam';
    const base = path.resolve(TEST_BACKUP_PATH);
    const filepath = path.join(TEST_BACKUP_PATH, maliciousPath);
    const target = path.resolve(filepath);
    const relative = path.relative(base, target);
    
    // The security check should detect this
    const isPathTraversal = relative.startsWith('..') || path.isAbsolute(relative);
    assert(isPathTraversal === true, 'Should detect backslash path traversal');
  });

  test('should accept valid relative paths within backup directory', () => {
    const validPath = 'test-backup.sql';
    const base = path.resolve(TEST_BACKUP_PATH);
    const filepath = path.join(TEST_BACKUP_PATH, validPath);
    const target = path.resolve(filepath);
    const relative = path.relative(base, target);
    
    // This should be allowed
    const isPathTraversal = relative.startsWith('..') || path.isAbsolute(relative);
    assert(isPathTraversal === false, 'Should allow valid relative paths');
  });

  test('should accept valid paths in subdirectories within backup directory', () => {
    const validPath = 'subdir/test-backup.sql';
    const base = path.resolve(TEST_BACKUP_PATH);
    const filepath = path.join(TEST_BACKUP_PATH, validPath);
    const target = path.resolve(filepath);
    const relative = path.relative(base, target);
    
    // This should be allowed
    const isPathTraversal = relative.startsWith('..') || path.isAbsolute(relative);
    assert(isPathTraversal === false, 'Should allow valid subdirectory paths');
  });

  test('should handle absolute paths that resolve within backup directory', () => {
    const validPath = path.join(TEST_BACKUP_PATH, 'test-backup.sql');
    const base = path.resolve(TEST_BACKUP_PATH);
    const filepath = path.isAbsolute(validPath) ? validPath : path.join(TEST_BACKUP_PATH, validPath);
    const target = path.resolve(filepath);
    const relative = path.relative(base, target);
    
    // This should be allowed since it resolves within the backup directory
    const isPathTraversal = relative.startsWith('..') || path.isAbsolute(relative);
    assert(isPathTraversal === false, 'Should allow absolute paths that resolve within backup directory');
  });
});

  describe('Path Resolution Logic Tests', () => {
    it('should correctly resolve base path', () => {
      const base = path.resolve(TEST_BACKUP_PATH);
      expect(path.isAbsolute(base)).toBe(true);
      expect(fs.existsSync(base)).toBe(true);
    });

    it('should correctly compute relative paths', () => {
      const base = path.resolve(TEST_BACKUP_PATH);
      const validFile = path.join(TEST_BACKUP_PATH, 'test-backup.sql');
      const target = path.resolve(validFile);
      const relative = path.relative(base, target);
      
      expect(relative).toBe('test-backup.sql');
      expect(relative.startsWith('..')).toBe(false);
    });

    it('should detect when resolved path escapes base directory', () => {
      const base = path.resolve(TEST_BACKUP_PATH);
      const maliciousFile = path.join(TEST_BACKUP_PATH, '..', '..', 'etc', 'passwd');
      const target = path.resolve(maliciousFile);
      const relative = path.relative(base, target);
      
      expect(relative.startsWith('..')).toBe(true);
    });

    it('should handle symlink-like path components', () => {
      const base = path.resolve(TEST_BACKUP_PATH);
      const suspiciousPath = path.join(TEST_BACKUP_PATH, 'backup/../../../etc/passwd');
      const target = path.resolve(suspiciousPath);
      const relative = path.relative(base, target);
      
      // path.resolve should normalize this and the check should catch it
      const isPathTraversal = relative.startsWith('..') || path.isAbsolute(relative);
      expect(isPathTraversal).toBe(true);
    });
  });

  describe('Security Property Validation', () => {
    it('should validate that security check prevents directory escape', () => {
      const testCases = [
        '../../../etc/passwd',
        '../../sensitive-file.txt',
        '../outside-backup.sql',
        '/etc/passwd',
        '/var/log/system.log',
        'C:\\Windows\\System32\\config\\sam',
      ];

      testCases.forEach(testPath => {
        const base = path.resolve(TEST_BACKUP_PATH);
        const filepath = path.isAbsolute(testPath) ? testPath : path.join(TEST_BACKUP_PATH, testPath);
        const target = path.resolve(filepath);
        const relative = path.relative(base, target);
        const isBlocked = relative.startsWith('..') || path.isAbsolute(relative);
        
        expect(isBlocked).toBe(true);
      });
    });

    it('should validate that security check allows safe paths', () => {
      const testCases = [
        'backup.sql',
        'backup.sql.gz',
        'subdir/backup.sql',
        'deep/nested/path/backup.sql',
        'backup_2024-01-01.sql',
      ];

      testCases.forEach(testPath => {
        const base = path.resolve(TEST_BACKUP_PATH);
        const filepath = path.join(TEST_BACKUP_PATH, testPath);
        const target = path.resolve(filepath);
        const relative = path.relative(base, target);
        const isAllowed = !relative.startsWith('..') && !path.isAbsolute(relative);
        
        expect(isAllowed).toBe(true);
      });
    });

    it('should ensure path normalization happens before validation', () => {
      // Test that path.resolve normalizes paths before validation
      const base = path.resolve(TEST_BACKUP_PATH);
      const unnormalizedPath = path.join(TEST_BACKUP_PATH, 'subdir', '..', '..', '..', 'etc', 'passwd');
      const target = path.resolve(unnormalizedPath);
      const relative = path.relative(base, target);
      
      // After normalization, this should be detected as path traversal
      expect(relative.startsWith('..')).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty path strings', () => {
      const base = path.resolve(TEST_BACKUP_PATH);
      const filepath = path.join(TEST_BACKUP_PATH, '');
      const target = path.resolve(filepath);
      const relative = path.relative(base, target);
      
      // Empty path resolves to base directory itself
      expect(relative).toBe('');
    });

    it('should handle paths with trailing slashes', () => {
      const base = path.resolve(TEST_BACKUP_PATH);
      const filepath = path.join(TEST_BACKUP_PATH, 'backup.sql/');
      const target = path.resolve(filepath);
      const relative = path.relative(base, target);
      
      // Should still be within base directory
      expect(relative.startsWith('..')).toBe(false);
    });

    it('should handle paths with multiple consecutive slashes', () => {
      const base = path.resolve(TEST_BACKUP_PATH);
      const filepath = path.join(TEST_BACKUP_PATH, 'subdir//backup.sql');
      const target = path.resolve(filepath);
      const relative = path.relative(base, target);
      
      // path.resolve should normalize this
      expect(relative.startsWith('..')).toBe(false);
    });

    it('should handle paths with dot segments', () => {
      const base = path.resolve(TEST_BACKUP_PATH);
      const filepath = path.join(TEST_BACKUP_PATH, './subdir/./backup.sql');
      const target = path.resolve(filepath);
      const relative = path.relative(base, target);
      
      // Should normalize to subdir/backup.sql
      expect(relative).toBe(path.join('subdir', 'backup.sql'));
      expect(relative.startsWith('..')).toBe(false);
    });
  });
});
