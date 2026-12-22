import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { read, json, slug, title, coursePath, nav, sections, pilot, save, append } from './common.mjs';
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
  const research = join(folder, 'research');
  const home = nav(4) + ' / [Курс](../README.md)';
  append(join(research, 'README.md'), '\n[Продолжить пилот](progress.md) · [Отзывы](feedback/README.md) · [Эксперименты](experiments/README.md) · [Выводы](findings/README.md)\n\n[Общие правила](../../../research/README.md)');
  save(join(research,'progress.md'), '# Прохождение пилота\n\n' + home + ' / [Исследования](README.md)\n\nПилот не начат.', true);
  for (const [dir,label] of Object.entries({feedback:'Отзывы',experiments:'Эксперименты',findings:'Выводы'})) {
    save(join(research,dir,'README.md'), '# ' + label + '\n\n' + nav(5) +
      ' / [Исследования](../README.md)\n\n[Порядок обработки](../../../../workflows/review.md)', true);
  }
  save(join(folder, 'README.md'), lines.join('\n'), true);
  save(join(folder, 'review.json'), {schemaVersion:1, course:{revision:1, stage:'wip'}, lessons:{}}, true);
  group.courses.push(id);
  save(catalog, family);
  save(index, updated);
}
