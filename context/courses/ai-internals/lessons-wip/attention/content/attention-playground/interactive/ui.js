const get = id => document.getElementById(id);
const steps = [
  ['context-mixing','Смешивание','Что изменится при замене соседа?', 'Lerp от мыши к соседу. На правом конце весь вклад даёт сосед.'],
  ['softmax','Softmax','Сдвинь обе оценки одинаково. Изменится ли смесь?', 'Меняй разрыв между оценками. Общая прибавка при делении сокращается.'],
  ['query-key','Query и Key','Какую координату ключа читает запрос?', 'Сначала умножь соответствующие пары координат. Сложи оба произведения.'],
  ['value','Value','Можно ли изменить выход без изменения долей?', 'Доли уже вычислены. Новый V меняет только передаваемое содержимое.'],
  ['qkv-projections','Проекции','Измени одну координату входа мыши. Какие строки изменились?', 'Q = (b, a), K = (1.56a, b), V = (8a + 4b, 4b). Веса фиксированы, Bias нет.'],
  ['attention-scores','Оценки','Сравни две ячейки по разные стороны диагонали.', 'Строка указывает источник запроса, столбец указывает ключ.'],
  ['attention-matrix','Матрица','Проверь, где доли дают единицу.', 'У каждой позиции своя строка и свой бюджет в 100%.'],
  ['attention-scaling','Масштаб','Сравни доли до и после деления на √2.', 'Положительный делитель сохраняет порядок оценок и меняет их разность.'],
  ['causal-mask','Маска','Разреши первой позиции заглянуть вперёд. Что изменится?', 'Маска заменяет закрытую оценку на −∞ до Softmax.'],
  ['positional-encoding','Позиция','Что произойдёт при перестановке двух записей?', 'Здесь фиксируем доли мест и сравниваем с долями, которые перемещаются вместе с V.'],
  ['rope','RoPE','Что произойдёт с оценкой при шаге поворота 90°?', 'Позиция 0 остаётся неподвижной. На позиции 1 поворачиваются Q и K. V сохраняются.'],
  ['multi-head-attention','Головы','Что потеряем, усреднив выходы голов?', 'У головы B запрос противоположен A. У обеих V берём только первую координату.'],
  ['output-projection','Проекция выхода','Как изменится разность, если доли станут равными?', 'Два канала после склейки преобразуем в полусумму и разность.'],
  ['attention-playground','Вся цепочка','Сделай прогноз. Измени один параметр и найди первую изменившуюся таблицу.', 'Сверяй Q и K, затем оценки, маску, доли и V. В режиме двух голов запрос B равен −Q, у обеих голов V одномерны.']
];
const select = get('step');
steps.forEach(([id,name],i) => select.add(new Option('7.'+(i+1)+' · '+name,id)));
const requested = experiments.resolve(new URLSearchParams(location.search));
select.value = steps.some(([id]) => id === requested) ? requested : 'attention-playground';
// Calculation branches use the original operation numbers, even after reordering.
const operation = () => experiments.legacy.indexOf(select.value) + 1;
const val = id => Number(get(id)?.value ?? 0);
const on = id => !!get(id)?.checked;
const fmt = x => x === -Infinity ? '−∞' : String(Number(x.toFixed(3)));
const vec = row => '('+row.map(fmt).join('; ')+')';
function setup() {
  const n = operation();
  const [,name,prompt,help] = steps[select.selectedIndex];
  document.querySelector('h1').textContent = 'Attention · ' + name;
  get('prompt').textContent = prompt;
  get('help').textContent = help;
  const controls = [];
  function range(id,name,min,max,value,step=1) {
    controls.push('<label>'+name+' <output id="'+id+'Out" for="'+id+'"></output><input type="range" id="'+id+
      '" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>');
  }
  function box(id,name,checked=false) {
    controls.push('<label><input type="checkbox" id="'+id+'" '+(checked?'checked':'')+'> '+name+'</label>');
  }
  if (n===1) range('manual','Доля соседа, %',0,100,75);
  if (n===1 || n===3) box('field','Полевая вместо компьютерной');
  if (n===2) {
    range('left','Оценка соседа',-5,5,1.1,0.1);
    range('right','Оценка мыши',-5,5,0,0.1);
  }
  if (n===10) {
    box('swap','Поменять V местами');
    box('pos','Закрепить доли за местами');
  }
  if (n===4 || n===14) {
    range('v','V соседа · x',0,10,8);
    range('vy','V соседа · y',0,10,0);
  }
  if (n===3 || (n>=6 && n!==10)) {
    range('qx','Q мыши · x',-2,2,1,0.1);
    range('qy','Q мыши · y',-2,2,0,0.1);
  }
  if (n===5) {
    range('a','Вход мыши · a',0,2,0);
    range('b','Вход мыши · b',0,2,1);
  }
  if ([8,14].includes(n)) box('scale','Делить на √2',true);
  if ([9,14].includes(n)) box('mask','Закрыть будущее',true);
  if ([11,14].includes(n)) range('angle','Шаг RoPE, °',0,180,n===11?90:0,15);
  if (n===14) box('two','Две головы и выходная проекция');
  get('controls').innerHTML = controls.join('');
  get('help').parentElement.open = false;
  render();
}
function render() {
  const n = operation(), two = n===12 || n===13 || on('two');
  for (const input of document.querySelectorAll('input[type=range]')) get(input.id+'Out').textContent=input.value;
  const cards = [];
  function note(title,body) {cards.push('<article><b>'+title+'</b><p>'+body+'</p></article>')}
  function table(title,rows,labels=['1','2']) {
    cards.push('<article><b>'+title+'</b><table><thead><tr><th>Токен</th>'+
      labels.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map((row,i)=>'<tr><th>'+(i+1)+'</th>'+row.map(x=>'<td>'+fmt(x)+'</td>').join('')+'</tr>').join('')+
      '</tbody></table></article>');
  }
  const opts = {field:on('field'),angle:val('angle'),scale:!get('scale') || on('scale'),
    causal:get('mask') ? on('mask') : n>=9};
  if (get('vy')) get('vy').disabled=two;
  if (get('manual')) opts.manual = val('manual')/100;
  if (get('left')) opts.scores = [val('left'),val('right')];
  if (get('qx')) opts.query = [val('qx'),val('qy')];
  if (n===4) opts.manual = 0.75;
  if (get('v')) opts.neighbor = [val('v'),val('vy')];
  if (n===5) opts.inputs = [[1,0],[val('a'),val('b')]];
  const {a,b,k,v,concat,projected} = Attention.calculate(opts);
  let weights = a.weights[1], output = a.output[1];
  let labels = [opts.field?'Полевая':'Компьютерная','Мышь'];
  if (n===10) {
    const values = on('swap') ? [[4],[8]] : [[8],[4]];
    weights = on('swap') && !on('pos') ? [0.25,0.75] : [0.75,0.25];
    output = Attention.mix(values,weights);
    labels = values.map(([x])=>'V = '+x);
    note('Отдельный опыт','Оба источника доступны фиксированному запросу. Доли и числа здесь заданы вручную.');
  } else {
    if (n===5 || n===14) table(n===14?'Исходный X до правок Q и V':'Вход X',opts.inputs ?? [[1,0],[0,1]],['a','b']);
    if (n>=3 && n!==4) {
      table('Query'+(two?' A':''),a.q,['x','y']);
      table('Key',k,['x','y']);
      table('QKᵀ'+(two?' · A':''),a.raw);
    }
    if (n>=6) {
      table('Перед Softmax',a.logits);
      table('Доли по строкам',a.weights);
    } else if (n===4) note('Фиксированные доли','Сосед 75%, мышь 25%. Меняется только содержимое.');
    else if (n>=2) note('Перед Softmax · строка 2',vec(a.logits[1]));
    table('Value',two ? v.map(row=>[row[0]]) : v,two?['x']:['x','y']);
    if (two) {
      table('Query B',b.q,['x','y']);
      table('Доли головы B',b.weights);
      note('Склейка · строка 2',vec(concat));
      if (n!==12) note('Выход Wₒ','Полусумма и разность → '+vec(projected));
      output = n===12 ? concat : projected;
    } else if (n>=6) table('Выходы головы',a.output,['x','y']);
    else note('Вклады в строку 2',v.map((row,i)=>vec(row.map(x=>x*weights[i]))).join(' + '));
  }
  get('caption').textContent = n===10?'Доли двух мест':two?'Доли головы A · строка 2':'Что читает мышь · строка 2';
  get('bars').innerHTML=weights.map((w,i)=>'<div class="pair"><span>'+(i+1)+' · '+labels[i]+'</span><b>'+
    (w*100).toFixed(1)+'%</b></div><div class="track"><div style="width:'+100*w+'%"></div></div>').join('');
  get('answer').innerHTML=(two?(n===12?'После склейки':'После Wₒ'):'Взвешенная сумма')+'<strong>'+vec(output)+'</strong>';
  get('trace').innerHTML=cards.join('');
}
select.onchange = () => {
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('step');
    url.searchParams.set('experiment', select.value);
    history.replaceState(null, '', url);
  }
  setup();
};
get('controls').oninput=render;
get('reset').onclick=setup;
setup();
