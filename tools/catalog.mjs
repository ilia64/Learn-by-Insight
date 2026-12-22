import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const slug = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const read = file => JSON.parse(readFileSync(file, 'utf8'));

export function validateCatalog(families, courses, locales) {
  const familyIds = new Set(), primary = new Map();
  function check(item, seen) {
    assert.match(item.id, slug);
    assert(!seen.has(item.id), 'Duplicate ID: ' + item.id);
    seen.add(item.id);
    assert(item.title && Object.keys(item.title).length, 'Missing title: ' + item.id);
    for (const [locale, text] of Object.entries(item.title)) {
      assert(locales.has(locale) && typeof text === 'string' && text.trim(), 'Invalid title: ' + locale);
    }
  }
  for (const family of families) {
    assert.equal(family.schemaVersion, 1);
    check(family, familyIds);
    const groups = new Set();
    assert(Array.isArray(family.groups) && family.groups.length, family.id);
    for (const group of family.groups) {
      check(group, groups);
      const extra = group.related ?? [];
      assert(Array.isArray(group.courses) && Array.isArray(extra), group.id);
      const ids = [...group.courses, ...extra];
      assert.equal(ids.length, new Set(ids).size, 'Repeated card: ' + group.id);
      for (const id of ids) {
        assert.match(id, slug);
        assert(courses.has(id), 'Missing course: ' + id);
      }
      for (const id of group.courses) {
        assert(!primary.has(id), 'Multiple primary groups: ' + id);
        primary.set(id, family.id + '/' + group.id);
      }
    }
  }
  for (const id of courses) assert(primary.has(id), 'Unassigned course: ' + id);
  return primary;
}

// Only the caller knows which courses have a published version in this locale.
export function visibleCatalog(families, locale, available) {
  return families.flatMap(family => {
    if (!family.title[locale]) return [];
    const groups = family.groups.flatMap(group => {
      const courses = [...group.courses, ...(group.related ?? [])].filter(id => available.has(id));
      return courses.length && group.title[locale] ?
        [{id:group.id, title:group.title[locale], courses}] : [];
    });
    const unique = new Set(groups.flatMap(group => group.courses));
    return groups.length ? [{id:family.id, title:family.title[locale], groups, count:unique.size}] : [];
  });
}

export function readCatalog(root) {
  const dir = join(root, 'catalog');
  const families = readdirSync(dir).filter(name => name.endsWith('.json')).map(name => {
    const family = read(join(dir, name));
    assert.equal(name, family.id + '.json');
    return family;
  });
  const courses = new Set(readdirSync(join(root, 'context/courses'), {withFileTypes:true})
    .filter(entry => entry.isDirectory() && existsSync(join(entry.parentPath,entry.name,'README.md')))
    .map(entry => entry.name));
  const locales = new Set(read(join(root,'context/portal/locales.json')).map(item => item.tag));
  const primary = validateCatalog(families, courses, locales);
  for (const folder of readdirSync(join(root,'content'), {withFileTypes:true})) {
    if (!folder.isDirectory()) continue;
    const course = read(join(folder.parentPath,folder.name,'course.json'));
    assert(primary.has(course.id), 'Missing primary group: ' + course.id);
    if (course.domain) assert.equal(course.domain, primary.get(course.id).split('/')[0]);
  }
  return {families, primary};
}

if (import.meta.main) {
  const {families, primary} = readCatalog(fileURLToPath(new URL('../', import.meta.url)));
  console.log(families.length + ' families, ' + primary.size + ' courses (editorial)');
  for (const [id,path] of primary) console.log(path, '->', id);
}
