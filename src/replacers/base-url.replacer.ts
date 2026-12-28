/**
 * @file
 *
 * The baseUrl replacer replaces the import statement
 * with the baseUrl + import statement location.
 */

import { dirname, isAbsolute, join, normalize, relative } from 'path';
import { isRootOrParentBaseUrl } from '../helpers/path-base-nested';
import { AliasReplacerArguments } from '../interfaces';
import { newStringRegex, replaceImportPath } from '../utils';
import { isImportablePath } from '../utils/path-validator';
import normalizePath = require('normalize-path');

/**
 * replaceBaseUrlImport replaces baseUrl-relative imports with relative file paths.
 * @param {AliasReplacerArguments} args replacer argument object.
 * @returns {string} modified import statement or original string.
 */
export default function replaceBaseUrlImport(args: AliasReplacerArguments): string {
  const { orig, file, config } = args;
  const requiredModule = orig.match(newStringRegex())?.groups?.path;
  config.output.debug('base-url replacer - requiredModule: ', requiredModule);
  config.output.assert(typeof requiredModule === 'string', `Unexpected import statement pattern ${orig}`);

  // Check if import is already resolved.
  if (requiredModule!.startsWith('.')) {
    config.output.debug('base-url replacer - already resolved');
    return orig;
  }

  try {
    require.resolve(requiredModule!, { paths: [dirname(file)] });
    return orig;
  } catch {}

  const basePath = findBaseUrlOutPath(requiredModule!, config);
  if (!basePath) {
    return orig;
  }

  let relativePath = normalizePath(relative(dirname(file), basePath));
  if (!relativePath.startsWith('.')) {
    relativePath = `./${relativePath}`;
  }
  config.output.debug('base-url replacer - relativePath: ', relativePath);

  const modulePath = normalizePath(`${relativePath}/${requiredModule}`);
  config.output.debug('base-url replacer - modulePath: ', modulePath);
  return replaceImportPath(orig, modulePath);
}

function findBaseUrlOutPath(requiredModule: string, config: AliasReplacerArguments['config']): string | undefined {
  const candidates = [config.outPath];
  const baseUrl = config.baseUrl;
  if (baseUrl && !isAbsolute(baseUrl) && !isRootOrParentBaseUrl(normalize(baseUrl))) {
    candidates.unshift(join(config.outPath, baseUrl));
  }
  return candidates.find((candidate) =>
    isImportablePath(join(candidate, requiredModule), config.pathCache.fileExtensions)
  );
}
