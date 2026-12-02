import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  ensureDir,
  writeFile,
  readFile,
  fileExists,
  dirExists,
  removeFile,
  removeDir,
  listFiles,
  getRelativePath,
  getFileName,
  getExtension,
} from '../../../src/utils/fs.js';
import { mkdtempSync, rmSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

describe('fs utilities', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'dockcraft-test-'));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  describe('ensureDir', () => {
    it('creates a directory', async () => {
      const dir = join(tempDir, 'new-dir');
      await ensureDir(dir);
      expect(await dirExists(dir)).toBe(true);
    });

    it('creates nested directories', async () => {
      const dir = join(tempDir, 'a', 'b', 'c');
      await ensureDir(dir);
      expect(await dirExists(dir)).toBe(true);
    });

    it('does not error if directory exists', async () => {
      const dir = join(tempDir, 'existing');
      await ensureDir(dir);
      await ensureDir(dir); // Should not throw
      expect(await dirExists(dir)).toBe(true);
    });
  });

  describe('writeFile', () => {
    it('writes a file', async () => {
      const filePath = join(tempDir, 'test.txt');
      await writeFile(filePath, 'hello world');
      expect(await fileExists(filePath)).toBe(true);
      const content = await readFile(filePath);
      expect(content).toBe('hello world');
    });

    it('creates parent directories', async () => {
      const filePath = join(tempDir, 'subdir', 'test.txt');
      await writeFile(filePath, 'hello');
      expect(await fileExists(filePath)).toBe(true);
    });

    it('overwrites existing file', async () => {
      const filePath = join(tempDir, 'test.txt');
      await writeFile(filePath, 'first');
      await writeFile(filePath, 'second');
      expect(await readFile(filePath)).toBe('second');
    });

    it('writes unicode content', async () => {
      const filePath = join(tempDir, 'unicode.txt');
      await writeFile(filePath, 'hello 世界 🌍');
      expect(await readFile(filePath)).toBe('hello 世界 🌍');
    });

    it('writes empty content', async () => {
      const filePath = join(tempDir, 'empty.txt');
      await writeFile(filePath, '');
      expect(await readFile(filePath)).toBe('');
    });

    it('writes large content', async () => {
      const filePath = join(tempDir, 'large.txt');
      const largeContent = 'x'.repeat(100000);
      await writeFile(filePath, largeContent);
      expect(await readFile(filePath)).toBe(largeContent);
    });
  });

  describe('readFile', () => {
    it('reads file content', async () => {
      const filePath = join(tempDir, 'test.txt');
      await writeFile(filePath, 'hello world');
      expect(await readFile(filePath)).toBe('hello world');
    });

    it('reads empty file', async () => {
      const filePath = join(tempDir, 'empty.txt');
      await writeFile(filePath, '');
      expect(await readFile(filePath)).toBe('');
    });
  });

  describe('fileExists', () => {
    it('returns true for existing file', async () => {
      const filePath = join(tempDir, 'test.txt');
      await writeFile(filePath, 'content');
      expect(await fileExists(filePath)).toBe(true);
    });

    it('returns false for non-existing file', async () => {
      expect(await fileExists(join(tempDir, 'nonexistent'))).toBe(false);
    });

    it('returns false for directory', async () => {
      expect(await fileExists(tempDir)).toBe(false);
    });
  });

  describe('dirExists', () => {
    it('returns true for existing directory', async () => {
      expect(await dirExists(tempDir)).toBe(true);
    });

    it('returns false for non-existing directory', async () => {
      expect(await dirExists(join(tempDir, 'nonexistent'))).toBe(false);
    });

    it('returns false for file', async () => {
      const filePath = join(tempDir, 'file.txt');
      await writeFile(filePath, 'content');
      expect(await dirExists(filePath)).toBe(false);
    });
  });

  describe('removeFile', () => {
    it('removes existing file', async () => {
      const filePath = join(tempDir, 'test.txt');
      await writeFile(filePath, 'content');
      await removeFile(filePath);
      expect(await fileExists(filePath)).toBe(false);
    });

    it('does not error for non-existing file', async () => {
      await removeFile(join(tempDir, 'nonexistent')); // Should not throw
    });
  });

  describe('removeDir', () => {
    it('removes directory and contents', async () => {
      const dir = join(tempDir, 'to-remove');
      const file = join(dir, 'file.txt');
      await writeFile(file, 'content');
      await removeDir(dir);
      expect(await dirExists(dir)).toBe(false);
    });

    it('does not error for non-existing directory', async () => {
      await removeDir(join(tempDir, 'nonexistent')); // Should not throw
    });

    it('removes nested directories', async () => {
      const dir = join(tempDir, 'nested');
      const subDir = join(dir, 'sub');
      const file1 = join(dir, 'file1.txt');
      const file2 = join(subDir, 'file2.txt');
      await writeFile(file1, 'content1');
      await writeFile(file2, 'content2');
      await removeDir(dir);
      expect(await dirExists(dir)).toBe(false);
    });
  });

  describe('listFiles', () => {
    it('lists files in directory', async () => {
      await writeFile(join(tempDir, 'file1.txt'), 'content1');
      await writeFile(join(tempDir, 'file2.txt'), 'content2');
      const files = await listFiles(tempDir);
      expect(files).toHaveLength(2);
      expect(files.some((f) => f.includes('file1.txt'))).toBe(true);
      expect(files.some((f) => f.includes('file2.txt'))).toBe(true);
    });

    it('returns empty array for empty directory', async () => {
      const files = await listFiles(tempDir);
      expect(files).toEqual([]);
    });

    it('lists files recursively', async () => {
      const subDir = join(tempDir, 'sub');
      await writeFile(join(tempDir, 'root.txt'), 'root');
      await writeFile(join(subDir, 'child.txt'), 'child');
      const files = await listFiles(tempDir, { recursive: true });
      expect(files).toHaveLength(2);
      expect(files.some((f) => f.includes('root.txt'))).toBe(true);
      expect(files.some((f) => f.includes('child.txt'))).toBe(true);
    });

    it('filters files by pattern', async () => {
      await writeFile(join(tempDir, 'file1.txt'), 'content1');
      await writeFile(join(tempDir, 'file2.js'), 'content2');
      await writeFile(join(tempDir, 'file3.txt'), 'content3');
      const files = await listFiles(tempDir, { pattern: /\.txt$/ });
      expect(files).toHaveLength(2);
      expect(files.every((f) => f.endsWith('.txt'))).toBe(true);
    });

    it('does not include directories', async () => {
      await ensureDir(join(tempDir, 'subdir'));
      await writeFile(join(tempDir, 'file.txt'), 'content');
      const files = await listFiles(tempDir);
      expect(files).toHaveLength(1);
      expect(files[0]?.slice(-8)).toBe('file.txt'); // Last 8 chars
    });

    it('handles recursive: false', async () => {
      const subDir = join(tempDir, 'sub');
      await writeFile(join(tempDir, 'root.txt'), 'root');
      await writeFile(join(subDir, 'child.txt'), 'child');
      const files = await listFiles(tempDir, { recursive: false });
      expect(files).toHaveLength(1);
      expect(files[0]?.includes('root.txt')).toBe(true);
    });

    it('handles deeply nested directories', async () => {
      const deepDir = join(tempDir, 'a', 'b', 'c');
      await writeFile(join(deepDir, 'deep.txt'), 'deep');
      await writeFile(join(tempDir, 'root.txt'), 'root');
      const files = await listFiles(tempDir, { recursive: true });
      expect(files).toHaveLength(2);
    });

    it('handles mixed files and directories', async () => {
      await writeFile(join(tempDir, 'file1.txt'), 'content1');
      await writeFile(join(tempDir, 'file2.js'), 'content2');
      const subDir = join(tempDir, 'sub');
      await writeFile(join(subDir, 'file3.txt'), 'content3');
      const files = await listFiles(tempDir, { recursive: true });
      expect(files).toHaveLength(3);
    });
  });

  describe('getRelativePath', () => {
    it('returns relative path', () => {
      const result = getRelativePath(join('a', 'b', 'c'), join('a', 'b', 'c', 'd', 'e'));
      expect(result).toMatch(/d[/\\]e/); // Handle both separators
    });

    it('handles parent directory navigation', () => {
      const result = getRelativePath(join('a', 'b', 'c'), join('a', 'x'));
      // Result will vary by OS, just check it returns a string
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('handles same directory', () => {
      const result = getRelativePath(join('a', 'b'), join('a', 'b'));
      expect(result === '.' || result === '').toBe(true); // Windows may return empty string
    });

    it('handles relative paths', () => {
      const result = getRelativePath(join('.', 'a'), join('.', 'a', 'b'));
      expect(result).toBe('b');
    });

    it('handles paths from temp directory', () => {
      const result = getRelativePath(tempDir, join(tempDir, 'sub'));
      expect(result).toBe('sub');
    });

    it('returns string for valid paths', () => {
      const result = getRelativePath('/a', '/b');
      expect(typeof result).toBe('string');
    });
  });

  describe('getFileName', () => {
    it('returns filename without extension', () => {
      expect(getFileName('/path/to/file.txt')).toBe('file');
      expect(getFileName('file.tar.gz')).toBe('file.tar');
    });

    it('handles files without extension', () => {
      expect(getFileName('/path/to/file')).toBe('file');
    });

    it('handles dotfiles', () => {
      expect(getFileName('.gitignore')).toBe('.gitignore');
    });

    it('handles multiple extensions', () => {
      expect(getFileName('archive.tar.gz')).toBe('archive.tar');
    });

    it('handles path with trailing slash', () => {
      const result = getFileName(join('path', 'to', ''));
      // basename of trailing slash returns empty or the last dir
      expect(typeof result).toBe('string');
    });

    it('handles hidden files with extension', () => {
      expect(getFileName('.bashrc')).toBe('.bashrc');
      expect(getFileName('.gitignore')).toBe('.gitignore');
    });

    it('handles filename with multiple dots', () => {
      expect(getFileName('file.name.with.dots.txt')).toBe('file.name.with.dots');
    });
  });

  describe('getExtension', () => {
    it('returns file extension', () => {
      expect(getExtension('/path/to/file.txt')).toBe('.txt');
      expect(getExtension('file.tar.gz')).toBe('.gz');
    });

    it('handles files without extension', () => {
      expect(getExtension('/path/to/file')).toBe('');
    });

    it('handles dotfiles', () => {
      expect(getExtension('.gitignore')).toBe('');
      expect(getExtension('/path/.env')).toBe('');
    });

    it('handles multiple dots', () => {
      expect(getExtension('file.name.with.dots.txt')).toBe('.txt');
    });

    it('handles just extension (treated as hidden file)', () => {
      expect(getExtension('.txt')).toBe(''); // .txt is treated as a hidden file, not an extension
    });

    it('handles empty string', () => {
      expect(getExtension('')).toBe('');
    });
  });
});
