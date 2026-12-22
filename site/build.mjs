import { renderCourse } from './ai-internals/course.mjs';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lessonTitle } from '../tools/lesson-title.mjs';
import { marked } from 'marked';
import { registry, redirectHtml, checkExperiment } from '../tools/links/registry.mjs';
import { checkAnchors } from '../tools/content.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = join(root, 'dist/pages');
const read = path => readFileSync(join(root,path),'utf8').replaceAll('\r\n','\n');
const {routes,config,items,redirects,sources,resolve} = registry(root);
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const href = (from,to) => (posix.relative(from,to) || '.') + '/';
const lab = config.lab.slice(1,-1);
const courses = config.courses;
const files = new Map();
const emit = (path, data) => {
  assert(!files.has(path) && !path.includes('..') && !path.startsWith('/'), path);
  files.set(path,data);
};
const bySource = new Map();
for (const course of courses) {
  course.items = course.ids.map(id => {
    const key = course.id + '/' + id;
    const path = resolve(key).slice(1,-1);
    const {source} = items.find(entry => entry.key === key);
    const text = read(source);
    const title = lessonTitle(text, source);
    const item = {path,source,title,text,id};
    bySource.set(source,item);
    return item;
  });
}

function page(path,title,body) {
  const home = href(path,'');
  const html = '<!doctype html><html lang="ru"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="robots" content="noindex"><title>' + esc(title) + ' · Learn by Insight</title>' +
    '<link rel="stylesheet" href="' + home + 'site.css"></head><body>' +
    '<header><a class="brand" href="' + home + '">Learn by Insight</a><a href="' + href(path,lab) +
    '">Лаборатория Attention ↗</a></header><main>' + body +
    '</main><footer><a href="' + home + '">Все курсы</a><span>Учебная демоверсия · ilia64</span></footer></body></html>';
  emit(posix.join(path,'index.html'), html);
  return html;
}

function lessonBody(item) {
  let text = item.text.replace(/^# .+\n+/,'').replace(/^\[Home\].*$/m,'')
    .replace(/\n---\s*\n+\[.*Оглавление.*$/s,'').trim();
  if (item.id === 'embedding') {
    const matrix = read('context/courses/ai-internals/lessons/examples/matrix.md')
      .split('## English')[0].split('\n').slice(6).join('\n');
    text = text.replace('](examples/matrix.md)','](#matrix)')
      .replace('[Qwen2.5-7B-Instruct](../knowledge/references.md)',
        '[Qwen2.5-7B-Instruct](' + sources['qwen-config'].url + ')');
    text += '\n\n<h2 id="matrix">Строки, столбцы и элементы матрицы</h2>\n\n' + matrix;
  }
  text = text.replace(/\]\(([^)#]+\.md)(#[^)]+)?\)/g, (_,file,anchor) => {
    const next = bySource.get(posix.join(posix.dirname(item.source),file));
    assert(next,'Non-public link: ' + file);
    return '](' + href(item.path,next.path) + (anchor || '') + ')';
  });
  return marked.parse(text).replaceAll('<table>', '<div class="scroll"><table>')
    .replaceAll('</table>','</table></div>');
}

page('', 'Бесплатные курсы', '<small>Доступно без регистрации</small><h1>Бесплатные курсы<br>с практикой</h1>' +
  '<p class="lead">Здесь авторы с помощью ИИ создают уроки на разные темы. Сейчас можно научиться писать промпты и разобраться, как работает нейросеть.</p><p><a href="https://github.com/ilia64/Learn-by-Insight#readme">Об идее проекта и создании курсов →</a></p>' +
  '<div class="cards">' + courses.map(c => '<a class="card" href="' + href('',c.path) + '"><small>' +
  (c.items.length + ' ' + ({one:'урок',few:'урока',many:'уроков'}[new Intl.PluralRules('ru').select(c.items.length)])) + '</small><h2>' + c.name + '</h2><p>' + c.note +
  '</p><b>К оглавлению →</b></a>').join('') + '</div>' +
  '<a class="card lab" href="' + href('',lab) + '?experiment=softmax"><small>Интерактивная лаборатория</small>' +
  '<h2>Механизм внимания и Softmax</h2><p>Измени оценку одного слова, чтобы «компьютерная» и «мышь» получили по 50% внимания.</p><b>Открыть симулятор →</b></a>');

for (const course of courses) {
  if (course.id === 'ai-internals') {
    renderCourse({course,href,lab,emit,read,lessonBody,esc,check:(path,html)=>checkAnchors(routes,path,html)});
    continue;
  }
  page(course.path,course.name,'<small>Оглавление курса</small><h1>' + course.name +
    '</h1><p class="lead">' + course.note + '</p><ol>' + course.items.map(item =>
      '<li><a href="' + href(course.path,item.path) + '">' + esc(item.title) + '</a></li>').join('') + '</ol>');
  for (const [i,item] of course.items.entries()) {
    const link = (to,label) => '<a href="' + href(item.path,to) + '">' + esc(label) + '</a>';
    const prev = course.items[i-1], next = course.items[i+1];
    const html = page(item.path,item.title,link(course.path,course.name) +
      '<small>Урок ' + (i+1) + ' из ' + course.items.length + '</small><h1>' + esc(item.title) +
      '</h1><article>' + lessonBody(item) + '</article><nav>' +
      (prev ? link(prev.path,'← ' + prev.title) : link(course.path,'← Оглавление')) +
      (next ? link(next.path,next.title + ' →') : link('','Все курсы →')) + '</nav>');
    checkAnchors(routes,'/' + item.path + '/',html);
  }
}

// Only these assets from the editorial laboratory are public.
const source = 'context/courses/ai-internals/lessons-wip/attention/content/attention-playground/interactive/';
for (const name of ['style.css','attention.js','experiments.js','ui.js']) emit(lab + '/' + name, read(source + name));
emit(lab + '/index.html', read(source + 'index.html')
  .replace('<head>','<head><meta name="robots" content="noindex">')
  .replace('<strong>AI на пальцах</strong>','<a style="color:inherit" href="' + href(lab,'') + '">← Все курсы</a>')
  .replace('Глава 07 / Attention','Демо · Attention'));
emit('site.css',read('site/site.css'));

for (const [old,redirect] of redirects) emit(old.slice(1) + 'index.html',redirectHtml(old,redirect));

// Verify links in the actual artifact, including deep links on project Pages.
for (const [path,html] of files) {
  if (!path.endsWith('.html')) continue;
  for (const [,value] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (value.startsWith('https://')) continue;
    assert(!value.startsWith('/') && !value.includes(':'),value);
    const [raw,fragment] = value.split('#');
    const url = raw.split('?')[0];
    const target = url ? posix.join(posix.dirname(path),url,url.endsWith('/') ? 'index.html' : '') : path;
    if (target === lab + '/index.html') checkExperiment(raw.split('?')[1]);
    assert(files.has(target), path + ' -> ' + value);
    if (fragment) assert(files.get(target).includes('id="' + fragment + '"'), value);
  }
}
mkdirSync(out,{recursive:true});
assert(!readdirSync(out).length,'Use an empty dist/pages directory');
for (const [path,data] of files) {
  mkdirSync(join(out,posix.dirname(path)),{recursive:true});
  writeFileSync(join(out,path),data,{flag:'wx'});
}
console.log('Pages:',bySource.size,'lessons, 1 laboratory,',files.size,'files');
