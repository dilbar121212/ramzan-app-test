// Loads the prayer-time maths straight from index.html, so the app and the
// static city pages can never disagree.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
function balanced(src, marker, open, close) {
  const i = src.indexOf(marker);
  if (i < 0) throw new Error('marker not found: ' + marker);
  let d = 0;
  for (let j = src.indexOf(open, i); j < src.length; j++) {
    if (src[j] === open) d++;
    else if (src[j] === close && --d === 0) return src.slice(i, j + 1) + ';';
  }
  throw new Error('unbalanced: ' + marker);
}
const code =
  balanced(html, 'var METHODS', '{', '}') +
  balanced(html, 'var CITIES', '[', ']') +
  html.slice(html.indexOf('function dtr'), html.indexOf('function fmtTime')) +
  ';return {prayTimesFor, CITIES, METHODS};';
export const { prayTimesFor, CITIES, METHODS } = new Function(code)();
