// =====================================================
// FILE SYSTEM UTILITIES
// =====================================================

import { promises as fs } from 'fs';
import { join, dirname, basename, extname, relative } from 'path';
import { FileWriteError } from '../types.js';

/**
 * Ensure a directory exists, create if missing
 */
export async function ensureDir(path: string): Promise<void> {
  try {
    await fs.mkdir(path, { recursive: true });
  } catch (error) {
    const err = error as { code?: string };
    if (err.code !== 'EEXIST') {
      throw error;
    }
  }
}

/**
 * Write a file atomically (write to temp, then rename).
 * Rejects with a FileWriteError (its `cause` is the file system error).
 */
export async function writeFile(filePath: string, content: string, mode?: number): Promise<void> {
  try {
    await writeFileAtomic(filePath, content, mode);
  } catch (error) {
    throw new FileWriteError(filePath, 'FILE_WRITE_ERROR', error);
  }
}

async function writeFileAtomic(
  filePath: string,
  content: string,
  mode: number | undefined
): Promise<void> {
  const dir = dirname(filePath);
  await ensureDir(dir);

  // Unique temp name so concurrent writers of the same file cannot collide
  const suffix = `${process.pid}.${Date.now().toString(36)}.${Math.random().toString(36).slice(2)}`;
  const tempPath = join(dir, `.${basename(filePath)}.${suffix}.tmp`);

  try {
    await fs.writeFile(tempPath, content, { encoding: 'utf8', mode });
    if (mode !== undefined) {
      // writeFile's mode is filtered by the umask; set it explicitly
      await fs.chmod(tempPath, mode);
    }
    await fs.rename(tempPath, filePath);
  } catch (error) {
    // Clean up temp file on error
    await fs.unlink(tempPath).catch(() => {
      // the temp file may not exist; the original error is what matters
    });
    throw error;
  }
}

/**
 * Read a file's content
 */
export async function readFile(filePath: string): Promise<string> {
  return await fs.readFile(filePath, 'utf8');
}

/**
 * Check if a file exists (returns false for directories)
 */
export async function fileExists(filePath: string): Promise<boolean> {
  try {
    const stat = await fs.stat(filePath);
    return stat.isFile();
  } catch {
    return false;
  }
}

/**
 * Check if a directory exists
 */
export async function dirExists(dirPath: string): Promise<boolean> {
  try {
    const stat = await fs.stat(dirPath);
    return stat.isDirectory();
  } catch {
    return false;
  }
}

/**
 * Delete a file if it exists
 */
export async function removeFile(filePath: string): Promise<void> {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    const err = error as { code?: string };
    if (err.code !== 'ENOENT') {
      throw error;
    }
  }
}

/**
 * Delete a directory and all contents
 */
export async function removeDir(dirPath: string): Promise<void> {
  try {
    await fs.rm(dirPath, { recursive: true, force: true });
  } catch {
    // Ignore errors
  }
}

/**
 * List files in a directory
 */
export async function listFiles(
  dirPath: string,
  options?: { recursive?: boolean; pattern?: RegExp }
): Promise<string[]> {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  const result: string[] = [];

  for (const entry of entries) {
    const fullPath = join(dirPath, entry.name);

    if (entry.isDirectory() && options?.recursive !== false) {
      const subFiles = await listFiles(fullPath, options);
      result.push(...subFiles);
    } else if (entry.isFile()) {
      if (!options?.pattern || options.pattern.test(entry.name)) {
        result.push(fullPath);
      }
    }
  }

  return result;
}

/**
 * Get relative path from base to target
 */
export function getRelativePath(from: string, to: string): string {
  return relative(from, to);
}

/**
 * Get file extension
 */
export function getExtension(filePath: string): string {
  return extname(filePath);
}

/**
 * Get file name without extension
 */
export function getFileName(filePath: string): string {
  const base = basename(filePath);
  const ext = extname(filePath);
  return ext ? base.slice(0, -ext.length) : base;
}
