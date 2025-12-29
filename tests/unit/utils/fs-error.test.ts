import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { promises as fs } from 'fs';
import { join } from 'path';

// Import the actual module (not mocked)
import * as fsUtils from '../../../src/utils/fs.js';

describe('fs error handling', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('writeFile error cleanup (lines 39-43)', () => {
    it('cleans up temp file on write error', async () => {
      const mockError = new Error('EACCES: permission denied');
      const writeSpy = vi.spyOn(fs, 'writeFile').mockRejectedValue(mockError);
      const unlinkSpy = vi.spyOn(fs, 'unlink').mockResolvedValue();

      await expect(fsUtils.writeFile('/tmp/test.txt', 'content')).rejects.toThrow('EACCES');
      // Unlink should be called to clean up temp file
      expect(unlinkSpy).toHaveBeenCalled();

      writeSpy.mockRestore();
      unlinkSpy.mockRestore();
    });

    it('cleans up temp file on rename error', async () => {
      const mockError = new Error('EXDEV: cross-device link');
      const writeSpy = vi.spyOn(fs, 'writeFile').mockResolvedValue();
      const renameSpy = vi.spyOn(fs, 'rename').mockRejectedValue(mockError);
      const unlinkSpy = vi.spyOn(fs, 'unlink').mockResolvedValue();

      await expect(fsUtils.writeFile('/tmp/test.txt', 'content')).rejects.toThrow('EXDEV');
      // Unlink should be called to clean up temp file
      expect(unlinkSpy).toHaveBeenCalled();

      writeSpy.mockRestore();
      renameSpy.mockRestore();
      unlinkSpy.mockRestore();
    });

    it('continues even if unlink cleanup fails', async () => {
      const mockError = new Error('EACCES: permission denied');
      const writeSpy = vi.spyOn(fs, 'writeFile').mockRejectedValue(mockError);
      const unlinkSpy = vi.spyOn(fs, 'unlink').mockRejectedValue(new Error('cleanup failed'));

      // Should still throw the original error
      await expect(fsUtils.writeFile('/tmp/test.txt', 'content')).rejects.toThrow('EACCES');

      writeSpy.mockRestore();
      unlinkSpy.mockRestore();
    });
  });

  describe('removeFile error handling (lines 86-87)', () => {
    it('does not throw on ENOENT (file not found)', async () => {
      const enoentError = new Error('ENOENT: no such file') as any;
      enoentError.code = 'ENOENT';
      const unlinkSpy = vi.spyOn(fs, 'unlink').mockRejectedValue(enoentError);

      await expect(fsUtils.removeFile('/tmp/nonexistent.txt')).resolves.not.toThrow();

      unlinkSpy.mockRestore();
    });

    it('re-throws non-ENOENT errors', async () => {
      const epermError = new Error('EPERM: operation not permitted') as any;
      epermError.code = 'EPERM';
      const unlinkSpy = vi.spyOn(fs, 'unlink').mockRejectedValue(epermError);

      await expect(fsUtils.removeFile('/tmp/readonly.txt')).rejects.toThrow('EPERM');

      unlinkSpy.mockRestore();
    });
  });

  describe('removeDir error handling (line 99)', () => {
    it('ignores errors from fs.rm', async () => {
      const mockError = new Error('Some error');
      const rmSpy = vi.spyOn(fs, 'rm').mockRejectedValue(mockError);

      // Should not throw even if fs.rm fails
      await expect(fsUtils.removeDir('/tmp/some-dir')).resolves.not.toThrow();

      rmSpy.mockRestore();
    });

    it('handles successful removal', async () => {
      const rmSpy = vi.spyOn(fs, 'rm').mockResolvedValue();

      await expect(fsUtils.removeDir('/tmp/some-dir')).resolves.not.toThrow();
      expect(rmSpy).toHaveBeenCalledWith('/tmp/some-dir', {
        recursive: true,
        force: true,
      });

      rmSpy.mockRestore();
    });
  });

  describe('ensureDir error handling (lines 15-19)', () => {
    it('does not throw on EEXIST error', async () => {
      const eexistError = new Error('EEXIST: file exists') as any;
      eexistError.code = 'EEXIST';
      const mkdirSpy = vi.spyOn(fs, 'mkdir').mockRejectedValue(eexistError);
      const statSpy = vi.spyOn(fs, 'stat').mockResolvedValue({
        isDirectory: () => true,
      } as any);

      // After the first call, mkdir succeeds
      mkdirSpy.mockRejectedValueOnce(eexistError).mockResolvedValue();

      await expect(fsUtils.ensureDir('/tmp/test-dir')).resolves.not.toThrow();

      mkdirSpy.mockRestore();
      statSpy.mockRestore();
    });

    it('re-throws non-EEXIST errors', async () => {
      const epermError = new Error('EPERM: operation not permitted') as any;
      epermError.code = 'EPERM';
      const mkdirSpy = vi.spyOn(fs, 'mkdir').mockRejectedValue(epermError);

      await expect(fsUtils.ensureDir('/tmp/readonly-dir')).rejects.toThrow('EPERM');

      mkdirSpy.mockRestore();
    });
  });
});
