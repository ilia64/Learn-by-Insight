import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { read, json, slug, title, coursePath, nav, sections, pilot, save } from './common.mjs';
import { addRow } from './catalog.mjs';

export function createCourse(root, id, groupPath, name) {
  slug(id);
  name = title(name);
  const [familyId, groupId, ...rest] = groupPath.split('/');
  slug(familyId);
  slug(groupId);
  assert(!rest.length, 'Expected family/group');
  const folder = coursePath(root, id);
  const catalog = join(root, 'catalog', familyId + '.json');
  const family = json(catalog);
  const group = family.groups.find(item => item.id === groupId);
  assert(group, 'Unknown group: ' + groupPath);
  const index = join(root, 'README.md');
  const text = read(index);
  assert(!Object.hasOwn(pilot(root), id) && !existsSync(folder) && !existsSync(join(root, 'content', id)) &&
    !text.includes('context/courses/' + id + '/') && !group.courses.includes(id), 'Existing course: ' + id);
  const row = '| `' + id + '` | [' + name + '](context/courses/' + id + '/README.md) | Уточнить | В разработке |';
  const updated = addRow(text, row);
  const lines = ['# ' + name, '', nav(3), '', '## Для кого и зачем', '',
    '<!-- WIP: Укажи аудиторию, наблюдаемый результат и исходную задачу. -->', '',
    '[Этап проверки](review.json)', ''];
  for (const [dir, label] of Object.entries(sections)) {
    lines.push('- [' + label + '](' + dir + '/README.md)');
    save(join(folder, dir, 'README.md'), '# ' + label + '\n\n' + nav(4) +
      ' / [' + name + '](../README.md)\n', true);
  }
  save(join(folder, 'README.md'), lines.join('\n'), true);
  save(join(folder, 'review.json'), {schemaVersion:1, course:{revision:1, stage:'wip'}, lessons:{}}, true);
  group.courses.push(id);
  save(catalog, family);
  save(index, updated);
}
