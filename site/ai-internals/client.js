(() => {
  const $ = (s,root=document)=>root.querySelector(s);
  const all = (s,root=document)=>[...root.querySelectorAll(s)];
  const id = document.body.dataset.lesson;
  const key = unit=>'learn-by-insight:ai-internals:'+unit;
  function completed(unit) {
    try { return localStorage.getItem(key(unit))==='done'; } catch { return false; }
  }
  if (!id) {
    window.addEventListener('pageshow', event=>{ if(event.persisted) location.reload(); });
    const cards=all('[data-unit]');
    const open=cards.filter(card=>{
      if (!completed(card.dataset.unit)) return true;
      $('b',card).textContent='✓ Пройдено';
      return false;
    });
    $('#progress').textContent=`Пройдено ${cards.length-open.length} из ${cards.length}`;
    if (open.length !== cards.length) {
      $('.start').textContent=open.length?'Продолжить →':'Пройти ещё раз →';
      $('.start').href=(open[0]??cards[0]).href;
    }
    return;
  }
  const done=$('.done');
  function mark(value) {
    done.setAttribute('aria-pressed',String(value));
    done.textContent=value?'✓ Пройдено · отменить':'Отметить пройденным';
  }
  done.hidden=false;
  mark(completed(id));
  done.onclick=()=>{
    try {
      if(completed(id)) localStorage.removeItem(key(id));
      else localStorage.setItem(key(id),'done');
      mark(completed(id));
      $('.status').textContent=completed(id)?'Сохранено в этом браузере.':'Отметка снята.';
    } catch { $('.status').textContent='Хранилище браузера недоступно. Можно продолжать без сохранения.'; }
  };
  const term=$('.term'), trigger=$('button',term), tip=$('[role=tooltip]',term);
  let fixed=false;
  function reveal(visible) {
    tip.hidden=!visible;
    trigger.setAttribute('aria-expanded',String(visible));
    if (visible) {
      tip.style.left='0';
      const box=tip.getBoundingClientRect();
      tip.style.left=Math.min(0,innerWidth-box.right-20)+'px';
    }
  }
  term.onmouseenter=()=>reveal(true);
  term.onmouseleave=()=>{if(!fixed) reveal(false);};
  trigger.onfocus=()=>reveal(true);
  trigger.onclick=()=>{fixed=!fixed;reveal(fixed);};
  trigger.onblur=()=>{fixed=false;reveal(false);};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){fixed=false;reveal(false);}});
  const quizzes=all('.quiz');
  quizzes[1].hidden=true;
  quizzes.forEach((quiz,i)=>{
    const choices=$('.choices',quiz), hint=$('.hint',quiz), explanation=$('details',quiz);
    choices.hidden=false;
    const help=hint.textContent;
    hint.setAttribute('role','status');
    function next(){if(!i) quizzes[1].hidden=false;}
    explanation.ontoggle=()=>{if(explanation.open) next();};
    all('button',choices).forEach((btn,index)=>{
      btn.onclick=()=>{
        const ok=index===Number(choices.dataset.answer);
        for (const other of all('button',choices)) other.className='';
        btn.className=ok?'right':'wrong';
        hint.hidden=false;
        hint.textContent=ok?'Верно!':help+' Попробуй ещё раз.';
        if(ok) { explanation.open=true;next(); }
      };
    });
  });
  const experiment=$('.experiment');
  experiment.hidden=false;
  experiment.id='experiment';
  const jump=document.createElement('a');
  jump.textContent='Эксперимент';jump.href='#experiment';
  $('.sections').firstElementChild.after(jump);
  const controls=$('.controls'), result=$('.result');
  const range=(name,label,min,max,value)=>`<label>${label}<output for="${name}">${value}</output><input id="${name}" type="range" min="${min}" max="${max}" value="${value}"></label>`;
  const toggle=(label)=>`<label><input id="toggle" type="checkbox" checked> ${label}</label>`;
  const n=name=>Number($('#'+name).value);
  const on=()=>$('#toggle').checked;
  const many=(size,fn)=>Array.from({length:size},(_,i)=>fn(i)).join('');
  const metric=(label,value)=>`<div class="metric">${label}<b>${value}</b></div>`;
  const svg=(content,label)=>`<svg role="img" aria-label="${label}" viewBox="0 0 400 155">${content}</svg>`;
  const number=x=>x.toLocaleString('ru-RU');
  const words=['','Я','␠люблю','␠игры','␠Unreal','␠Engine','!','␠и','␠код','ить','␠на'];
  let seq;
  const food=[['Яблоко',100,65,80],['Груша',9875,75,85],['Шоколад',102,95,5]];
  const labs={
    request:[toggle('Включить историю переписки')+range('reply','Длина первого ответа',1,800,400),()=>{
      const input=50+(on()?5600+n('reply'):0);
      return `<div class="bubble">${on()?'Этот меч стоит 80 монет.':'История не передана'}</div><div class="bubble me">А со скидкой?</div><p>${on()?'Известны и товар, и цена.':'Какой товар имеет в виду игрок? Попробуй вернуть историю.'}</p>${metric('Второй вход',number(input)+' токенов')}<small>${on()?'5 600 + '+n('reply')+' + 50':'Только новая реплика'}</small>`;
    }],
    tokens:[`<p>Нажимай на фрагменты, чтобы дописать фразу. Лимит — 40 токенов.</p><div class="pieces">${words.slice(1).map((w,i)=>`<button data-token="${i+1}">${w}</button>`).join('')}<button data-token="0">← Удалить</button></div>`,
      ()=>`<strong>${seq.map(i=>words[i].replace('␠',' ')).join('')||'Выбери первый фрагмент'}</strong><p>ID · ${seq.join(' → ')||'—'}</p>${metric('Токенов',seq.length)}`],
    embedding:[`<label>Выбери строку по ID<select id="food">${food.map(([name,id],i)=>`<option value="${i}">${id} · ${name}</option>`).join('')}</select></label>`,()=>{
      const selected=n('food'), [name,key,x,y]=food[selected];
      return svg(`<path d="M25 8V130H392M25 ${130-y}H${25+3*x}V130" stroke="#90a5d0" stroke-dasharray="4 3" fill="none"/><text x="30" y="17">Сочность ↑</text><text x="271" y="150">Сладость →</text>`+
        food.map(([name,,x,y],i)=>`<circle cx="${25+x*3}" cy="${130-y}" r="${i===selected?7:4}" fill="${i===selected?'#ffac67':'#a2c6ff'}"/><text x="${25+x*3}" y="${130-y-10}" text-anchor="${i===0?'end':'start'}">${name}</text>`).join(''),name)+metric('ID '+key,'('+x+', '+y+')');
    }],
    neuron:[range('d','Расстояние в метрах',0,10,7)+toggle('Применить ReLU к каждому сигналу'),()=>{
      const d=n('d'), hot=3-d,cold=d-5,act=x=>on()?Math.max(0,x):x;
      return svg(`<path d="M25 112H375" stroke="#859abf"/><rect x="130" y="99" width="70" height="25" rx="8" fill="#6fe3c7"/><path d="M25 96Q-1 88 24 61Q25 72 29 70Q40 48 28 37Q64 72 41 92Z" fill="#ff9853"/><g transform="translate(${25+35*d} 61)" stroke="white" fill="#152541" stroke-width="4" stroke-linecap="round"><circle cy="-12" r="8"/><path d="M0 -3V21M-10 10L0 4 11 10M-9 37L0 21 9 37"/></g>${many(11,i=>`<text x="${25+35*i}" y="144" text-anchor="middle">${i}</text>`)}`,'Комфорт от трёх до пяти метров')+metric('Жара + холод',act(hot)+' + ('+act(cold)+') = '+(act(hot)+act(cold)))+(on()?'':'<p>Сырые сигналы гасят друг друга при любом расстоянии.</p>');
    }],
    weights:[range('temp','Температура T',0,30,15)+range('weight','Вес w',-3,2,-1)+range('bias','Смещение Bias',0,30,18),()=>{
      const w=n('weight'),t=n('temp'),b=n('bias'),v=Math.max(0,t*w+b);
      return `<div class="heat">${many(16,i=>`<i style="opacity:${i<v/6 ? .98 : .14}"></i>`)}</div>${metric('Мощность',v)}<p>max(0, ${w} × ${t} + ${b})</p>`;
    }],
    layers:[range('a','Входы',1,6,3)+range('b','Нейроны первого слоя',1,6,2)+range('c','Нейроны второго слоя',1,5,1)+toggle('Добавить Bias'),()=>{
      const a=n('a'),b=n('b'),c=n('c'),bias=Number(on()),y=(j,size)=>77+(j-(size-1)/2)*25;
      const lines=(x,u,v)=>many(u,j=>many(v,k=>`<path d="M${x} ${y(j,u)}L${x+150} ${y(k,v)}" stroke="#739bd4"/>`));
      return svg(lines(50,a,b)+lines(200,b,c)+[a,b,c].map((size,i)=>many(size,j=>`<circle cx="${50+i*150}" cy="${y(j,size)}" r="9" fill="${['#86c2ff','#ffbf80','#64e9c2'][i]}"/>`)).join(''),[a,b,c].join(' → '))+metric('Параметров в сети',(a+bias)*b+(b+bias)*c)+`<p>Первый слой · ${a*b} весов + ${b*bias} смещений<br>Второй слой · ${b*c} весов + ${c*bias} смещений</p>`;
    }]
  };
  const [inputs,render]=labs[id];
  function update() {
    all('input[type=range]',controls).forEach(input=>input.previousElementSibling.value=input.value);
    result.innerHTML=render();
  }
  function reset(){seq=[1,2,8,9];controls.innerHTML=inputs;update();}
  controls.oninput=update;
  controls.onclick=e=>{
    const token=e.target.dataset.token;
    if(token===undefined) return;
    if(token==='0') seq.pop(); else if(seq.length<40) seq.push(Number(token));
    update();
  };
  $('.reset').onclick=reset;
  reset();
})();
