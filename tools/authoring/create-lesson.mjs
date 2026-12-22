import assert from 'node:assert/strict';
import { existsSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { lessonTitle } from '../lesson-title.mjs';
import { read, json, slug, title, coursePath, nav, chapters, dirs, save, append } from './common.mjs';

export function createLesson(root, course, chapter, id, name, revise = false) {
  for (const key of [course, id]) slug(key);
  assert.match(chapter, /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/, 'Expected a kebab-case chapter ID');
  if (/^[a-z][a-z0-9-]*$/.test(chapter)) slug(chapter);
  name = lessonTitle('# ' + title(name), id);
  const base = coursePath(root, course);
  const reviewFile = join(base, 'review.json');
  const review = json(reviewFile);
  const wip = join(base, chapters);
  const dir = join(wip, chapter);
  const pkg = join(dir, 'content');
  const manifest = join(pkg, 'course.json');
  const existing = existsSync(dir);
  assert(existsSync(join(wip, 'README.md')), 'Missing WIP index');
  const data = existing ? json(manifest) :
    {schemaVersion:1, id:course, chapters:[{id:chapter, lessons:[]}]};
  assert(data.id === course && data.chapters.length === 1 && data.chapters[0].id === chapter);
  const filename = id + '.md';
  assert(!existsSync(join(pkg, id)), 'Existing lesson package: ' + id);
  const current = join(root, 'content', course, id, 'lesson.json');
  const previous = revise && existsSync(current) ? json(current) : null;
  if (revise) {
    assert(previous && previous.id === id, 'Missing active lesson');
    assert(json(join(root, 'content', course, 'course.json')).chapters.some(item =>
      item.id === chapter && item.lessons.includes(id)), 'Use the active chapter');
  } else {
    assert(!Object.hasOwn(review.lessons, id) && !existsSync(join(base, 'lessons', filename)) &&
      !existsSync(current), 'Existing lesson: ' + id);
  }
  assert(!dirs(wip).some(key => existsSync(join(wip,key,filename)) ||
    existsSync(join(wip,key,'content',id))), 'Existing lesson: ' + id);
  const head = nav(5) + ' / [Курс](../../README.md) / [Черновики](../README.md)';
  const toc = join(dir, 'README.md');
  const keys = join(dir, 'keys.md');
  if (!existing) {
    save(toc, '# ' + chapter + '\n\n' + head +
      '\n\n[Ключи](keys.md) · [Подсказки](hints.json) · [Источники](sources.md)\n\n| Урок | Результат |\n|---|---|', true);
    for (const [file, label] of [['keys.md','Ключи'], ['sources.md','Источники']]) {
      save(join(dir, file), '# ' + label + '\n\n' + head + ' / [Глава](README.md)', true);
    }
    save(join(dir, 'hints.json'), [], true);
    append(join(wip, 'README.md'), '\n- [' + chapter + '](' + chapter + '/README.md)');
  }
  const lines = read(toc).trimEnd().split(/\r?\n/);
  const last = lines.findLastIndex(line => /^\s*\|/.test(line));
  assert(last >= 0 && existsSync(keys), 'Missing chapter table or keys');
  lines.splice(last + 1, 0, '| [' + name + '](' + filename + ') | Уточнить |');
  const source = previous ? read(join(base, 'lessons', filename))
    .replace(/^# .+$/m, () => '# ' + name)
    .replace(/^\[Home\].*$/m, head + ' / [Оглавление](README.md)')
    .replace(/^.*\[Оглавление\]\(README\.md\).*$/gm, line => line.startsWith('[Home]') ? line : '[Оглавление](README.md)')
    .replace(/\]\((?!https?:|#|README\.md)([^)]+)\)/g, (link, href, offset, text) =>
      text.slice(0, offset).split('\n').at(-1).startsWith('[Home]') ? link : '](../../lessons/' + href + ')')
    : ['# ' + name, '', head + ' / [Оглавление](README.md)', '',
    '<a id="intro"></a>', '', '## Задача', '', '<!-- WIP: Сформулируй цель и предложи прогноз. -->', '',
    '<a id="example"></a>', '', '## Пример', '', '<!-- WIP: Покажи шаг и границу аналогии. -->', '',
    '<a id="practice"></a>', '', '## Проверь себя', '', '<!-- WIP: Новые данные и вопрос без ответа. -->',
    '', '[Оглавление](README.md)'].join('\n');
  save(join(dir, filename), source, true);
  if (previous) {
    cpSync(dirname(current), join(pkg, id), {recursive:true, errorOnExist:true, force:false});
    save(join(pkg, id, 'lesson.json'), {...previous, status:'preview', revision:previous.revision + 1});
  } else save(join(pkg, id, 'lesson.json'), {schemaVersion:1, id, revision:1, status:'preview',
    sourceLocale:'ru', sourceFile:filename, blocks:['intro','example','practice']}, true);
  data.chapters[0].lessons.push(id);
  save(manifest, data);
  save(toc, lines.join('\n'));
  append(keys, '\n### [' + name + '](' + filename + '#practice)\n\n<!-- WIP: Ответ, критерий и подсказка. -->');
  if (previous) {
    review.revisions ??= {};
    review.revisions[id] = {stage:'wip', baseRevision:previous.revision};
  } else review.lessons[id] = {stage:'wip'};
  save(reviewFile, review);
}
