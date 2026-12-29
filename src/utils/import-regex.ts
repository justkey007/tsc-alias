/**
 * @file
 * Regex patterns for matching ESM and CommonJS import/require statements.
 */

const anyQuote = `["']`;
const pathStringContent = `[^"'\r\n]+`;
const importString = `(?:${anyQuote}${pathStringContent}${anyQuote})`;

const comment = `\\/\\*(?:[^*]|\\*(?!\\/))*\\*\\/`;
// Everything before the path, a comment can have strings too, e.g. /* webpackChunkName: "name" */
const beforePath = `(?:[^"'/]|\\/(?!\\*)|${comment})*`;

const funcStyle = `(?:\\b(?:import|require)\\s*\\(\\s*(?:${comment}\\s*)*${importString}(?:\\s*,[\\s\\S]*?)?\\s*\\))`;
const globalStyle = `(?:\\bimport\\s+${importString})`;
const globalMinimizedStyle = `(?:\\bimport${importString})`;
const fromStyle = `(?:\\bfrom\\s+${importString})`;
const fromMinimizedStyle = `(?:\\bfrom${importString})`;
const moduleStyle = `(?:\\bmodule\\s+${importString})`;

const importRegexString = `(?:${[
  funcStyle,
  globalStyle,
  globalMinimizedStyle,
  fromStyle,
  fromMinimizedStyle,
  moduleStyle
].join('|')})`;

export function newStringRegex(): RegExp {
  return new RegExp(`(?<=^${beforePath})(?<pathWithQuotes>${anyQuote}(?<path>${pathStringContent})${anyQuote})`);
}

/**
 * Replaces the path of an import statement, but not the same text elsewhere in it.
 */
export function replaceImportPath(importStatement: string, path: string): string {
  const match = importStatement.match(newStringRegex());
  if (!match) return importStatement;
  const start = match.index! + 1;
  return importStatement.slice(0, start) + path + importStatement.slice(start + match.groups!.path.length);
}

export function newImportStatementRegex(flags = ''): RegExp {
  return new RegExp(importRegexString, flags);
}
