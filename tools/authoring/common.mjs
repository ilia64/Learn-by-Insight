import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const read = file => readFileSync(file, 'utf8');
const json = file => JSON.parse(read(file));
const dirs = path => readdirSync(path, {withFileTypes:true}).filter(e => e.isDirectory()).map(e => e.name);
const coursePath = (root, id) => join(root, 'context/courses', id);
const chapters = 'lessons-wip';
const sections = {
  research:'Исследования курса', planning:'Программа', knowledge:'Источники и термины', practice:'Практика и ключи',
  lessons:'Основной маршрут', [chapters]:'Главы в разработке'
};
const pilot = root => json(join(root, 'context/workflows/pilot.json'));
const nav = depth => '[Home](' + '../'.repeat(depth) + 'README.md) / [AI Context](' +
  '../'.repeat(depth - 1) + 'INDEX.md)';
function slug(value) {
  assert.match(value, /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/, 'Expected an agreed kebab-case ID');
  assert(!/^(con|prn|aux|nul|com[1-9]|lpt[1-9]|index|readme|keys|sources)$/.test(value), 'Reserved ID: ' + value);
}
function title(value) {
  assert(typeof value === 'string' && value.trim() && !/[\r\n|\[\]]/.test(value), 'Expected a plain title');
  return value.trim();
}
function save(file, value, create = false) {
  mkdirSync(dirname(file), {recursive:true});
  const body = typeof value === 'string' ? value.trimEnd() : JSON.stringify(value, null, 2);
  writeFileSync(file, body + '\n', {flag:create ? 'wx' : 'w'});
}
function append(file, row) {
  save(file, read(file).trimEnd() + '\n' + row);
}

export {read, json, dirs, coursePath, chapters, sections, pilot, nav, slug, title, save, append};
