// =====================================================
// OUTPUT LOCATION
// =====================================================

import { isAbsolute, join, relative } from 'path';

function currentDir(): string {
  // The browser playground has no `process`; it only uses relative output dirs.
  return typeof process !== 'undefined' && typeof process.cwd === 'function' ? process.cwd() : '/';
}

/**
 * Path (with `/` separators) of the output directory relative to the project
 * root, i.e. the working directory, which holds package.json and is the
 * image build context: `'docker'` for `output.dir: './docker'`.
 *
 * Returns `undefined` when the output directory is the working directory
 * itself or lies outside it; it is then treated as the project root, as in
 * earlier versions (`build: .`).
 */
export function outputSubdir(dir: string | undefined): string | undefined {
  if (!dir) {
    return undefined;
  }
  const root = currentDir();
  const subdir = relative(root, isAbsolute(dir) ? dir : join(root, dir)).replace(/\\/g, '/');
  if (subdir === '' || subdir === '..' || subdir.startsWith('../') || isAbsolute(subdir)) {
    return undefined;
  }
  return subdir;
}

/**
 * Relative path from a subdirectory back to the project root (`'docker'` -> `'..'`)
 */
export function pathToRoot(subdir: string): string {
  return subdir
    .split('/')
    .map(() => '..')
    .join('/');
}
