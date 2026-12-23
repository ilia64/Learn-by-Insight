import assert from 'node:assert/strict';
import {art,tower} from './art.mjs';

const meta = {
  request:['Собери диалог торговца и посчитай, сколько текста получает модель.', 'История диалога','контекст','Информация, которую модель может использовать при текущем вызове.'],
  tokens:['Сложи фразу из кусочков и проверь, куда исчезают пробелы.', 'Конструктор фразы','токен','Единица последовательности. В нашем примере это кусочек текста из словаря.'],
  embedding:['Найди яблоко на карте и выбери строку по её номеру.', 'Карта векторов','вектором','Набор чисел в определённом порядке. Смена порядка может изменить смысл.'],
  neuron:['Передвинь героя у костра и проверь, как работает активация.', 'У костра','ReLU','Функция, которая пропускает положительные числа и возвращает ноль для остальных.'],
  weights:['Настрой обогреватель и найди температуру выключения.', 'Настройки нейрона','Bias','Число, которое прибавляется к взвешенной сумме до активации.'],
  layers:['Перестрой сеть и посчитай её связи, выходы и параметры.', 'Конструктор сети','полносвязном слое','В таком слое каждый нейрон получает все числа предыдущего слоя.']
};
const num = i => String(i+1).padStart(2,'0');
export function renderCourse({course,href,lab,emit,read,lessonBody,esc,check}) {
  const {path,items} = course;
  const tasks = JSON.parse(read('context/courses/ai-internals/practice/interactive.json'));
  for (const asset of ['style.css','client.js']) emit(path+'/'+asset,read('site/ai-internals/'+asset));
  const link = (from,to,label,cls='') => `<a class="${cls}" href="${href(from,to)}">${label}</a>`;
  const labLink = from => link(from,lab,'Лаборатория <span>↗</span>','lab-link');
  function page(from,title,body,id='') {
    const base=href(from,path);
    const html=`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#10182b"><meta name="robots" content="noindex"><title>${esc(title)} · Learn by Insight</title><link rel="stylesheet" href="${base}style.css"><script defer src="${base}client.js"></script></head>
    <body data-lesson="${id}"><a href="#main" class="skip">К содержанию</a>
    <header><div class="wrap bar">${link(from,'','<i aria-hidden="true">✳</i> Learn by Insight','brand')}
    <nav>${link(from,id?path:'',id?'Оглавление':'Все курсы')}${labLink(from)}</nav></div></header>
    <main id="main">${body}</main>
    <footer class="wrap">${link(from,'','← Все курсы')}<span>Learn by Insight</span></footer></body></html>`;
    emit(from+'/index.html',html);
    if(id) check('/'+from+'/',html);
  }
  const cards = items.map(({path:to,id,title},i)=>link(path,to,
    `<div class="illustration">${art(id)}<small>${num(i)}</small></div><div class="cardbody"><h3>${esc(title)}</h3><p>${meta[id][0]}</p><b>К уроку →</b></div>`,'card '+id).replace('<a ',`<a data-unit="${id}" `)).join('');
  page(path,course.name,`<div class="night"><div class="wrap hero"><div><div class="tag">Интерактивный курс</div>
    <h1>Как устроен<br>искусственный<br><em>интеллект</em></h1>
    <p>Пройди путь от первой реплики до работающей нейросети. Меняй числа и сразу наблюдай результат.</p>
    <div class="actions">${link(path,items[0].path,'Начать курс →','primary start')}<a href="#program">${items.length} уроков ↓</a></div></div>
    <div class="machine">${tower()}</div></div></div>
    <section class="wrap program" id="program"><div class="heading"><h2>Программа курса</h2><span id="progress"></span></div>
    <div class="cards">${cards}</div></section>
    <div class="wrap more"><div><small>За пределами курса</small><h2>Механизм внимания</h2><p>Узнай, как соседи меняют значение слова «мышь».</p></div>${labLink(path)}</div>`);
  for (const [i,item] of items.entries()) {
    const {id,path:from,title}=item;
    const [,label,term,definition]=meta[id];
    let html=lessonBody(item);
    const marker='<!-- experiment -->';
    assert(html.includes(marker) && html.includes('<a id="practice"></a>'),id);
    html=html.replace(new RegExp('<strong>('+term+')</strong>','i'),
      `<span class="term"><button type="button" aria-expanded="false" aria-describedby="definition">$1</button><span role="tooltip" id="definition" hidden>${definition}</span></span>`);
    assert(html.includes('id="definition"'),id);
    html=html.replace(marker,`<section class="experiment" hidden><div class="heading"><small>Попробуй сам</small><button class="reset">Сбросить ↺</button></div><h2>${label}</h2><div class="controls"></div><div class="result" aria-live="polite"></div></section>`);
    let count=0;
    html=html.replace(/<p><strong>(Проверка|Новая задача)\.<\/strong> ([\s\S]*?)<\/p>/g,(_,name,question)=>{
      const [options,correct,hint,why]=tasks[id][count++];
      assert(options[correct] && new Set(options).size===options.length,id);
      return `<section class="quiz"><small>${name} · ${count} / 2</small><h3>${question}</h3>
      <div class="choices" hidden data-answer="${correct}">${options.map(o=>`<button>${esc(o)}</button>`).join('')}</div>
      <div class="hint" hidden>${hint}</div><details><summary>Показать разбор</summary>${why}</details></section>`;
    });
    assert.equal(count,2,id);
    const next=items[i+1];
    page(from,title,`<div class="night"><div class="wrap lessonhero ${id}"><div>
      <small>Урок ${num(i)} / ${num(items.length-1)} · Основы ИИ</small><h1>${esc(title)}</h1></div>${art(id)}</div></div>
      <div class="wrap reader"><aside><small>На этой странице</small><nav class="sections"><a href="#intro">Начало урока</a><a href="#practice">Практика</a></nav>
      <small>Маршрут курса</small>${items.map((u,j)=>link(from,u.path,`<span>${num(j)}</span> ${esc(u.title)}`,i===j?'current':'')).join('')}</aside>
      <article>${html}<div class="finish"><small>${next?'Дальше по курсу':'Финал курса'}</small><h2>${next?esc(next.title):'Пора исследовать Attention'}</h2>
      <button class="done" hidden aria-pressed="false">Отметить пройденным</button>${link(from,next?.path??lab,next?'Далее →':'В лабораторию →','primary')}<p class="status" role="status"></p></div>
      <details class="feedback"><summary>Оставить отзыв об уроке</summary>
      <p>Что получилось сделать самостоятельно? Где пришлось угадывать?</p>
      <p>Можно ответить автору лично или оставить публичный отзыв на GitHub. Не указывай личные данные.</p>
      <a href="https://github.com/ilia64/Learn-by-Insight/issues/new?title=${encodeURIComponent('Отзыв об уроке «'+title+'»')}&amp;body=${encodeURIComponent('Урок ai-internals/'+id+'\n\nСамостоятельно получилось…\nЗатруднение возникло…')}">Открыть форму GitHub ↗</a></details>
      ${link(from,items[i-1]?.path??path,i?'← Предыдущий урок':'← Оглавление')}</article></div>`,id);
  }
}
