(() => {
  const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
  const palettes={red:['#c83448','#94263a','#e55559'],white:['#fff9ef','#e1dfd5','#d0cdc1'],multi:['#c83a48','#5484ad','#d5a849','#a8be98']};
  const titles={red:'Красный бархат',white:'Белая сказка',multi:'Семейный праздник'};
  const notes={
    fir:'Плотная крона и мягкий силуэт. Оставляй просветы, чтобы игрушки не спрятались.',
    spruce:'Слоистая классическая крона. Игрушки повторяют ритм ветвей.',
    pine:'Открытые ярусы и длинная хвоя. Примерь более редкую развеску.',
    artificial:'Расправь ветви перед украшением. У модели со встроенным светом сначала изучи инструкцию.'
  };
  const comments=[
    '«Звезду вижу. Маршрут пока не согласован».',
    '«Нижние ветви пустые. Наконец-то парковка».',
    '«В белом красиво. Но моя шерсть — бесплатный спецэффект».',
    '«Все шары круглые. Совпадение? Не думаю».',
    '«Коробку от игрушек оставьте. Это мой новогодний пентхаус».'
  ];
  let palette='red',shift=0,turn=0;
  let points=[],ornaments=new Map();
  const status=text=>$('#studio-status').textContent=text;
  function geometry(){
    const kind=$('#species').value;
    points=Array.from({length:60},(_,i)=>{
      const row=Math.floor(i/6),col=i%6;
      const y=170+row*34;
      const half=(y-80)*.44;
      const x=280+((col+.5)/6*2-1)*half;
      return {x:x+Math.sin(i*4.1)*8,y:y+Math.cos(i*3.1)*9};
    });
    $('#branch').innerHTML=points.map((_,i)=>'<option value="'+i+'">Место '+(i+1)+' · ярус '+(Math.floor(i/6)+1)+'</option>').join('');
    $('#species-note').textContent=notes[kind];
  }
  function distribute(){
    ornaments.clear();
    const available=points.map((p,i)=>i).filter(i=>!$('#cat-mode').checked||points[i].y<420);
    const ordered=available.map((i,j)=>({i,score:Math.sin((j+shift*31)*127.1)*43758.5%1})).sort((a,b)=>a.score-b.score);
    const max=Math.min(Number($('#density').value),available.length);
    ordered.slice(0,max).forEach(({i})=>ornaments.set(i,(i+shift)%palettes[palette].length));
    $('#density-value').value=ornaments.size;
    draw();
  }
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  function draw(){
    const kind=$('#species').value;
    const spread=kind==='pine' ? 1.1 : kind==='fir' ? .92 : 1;
    let branches='';
    for(let i=0;i<18;i++){
      const y=125+i*22,w=(y-76)*.45*spread;
      const end=y+55;
      const color=['#244e3b','#356149','#1e4534'][i%3];
      branches+='<path d="M280 '+y+'Q'+(280-w*.6)+' '+(y+32)+' '+(280-w)+' '+end+'M280 '+y+'Q'+(280+w*.6)+' '+(y+32)+' '+(280+w)+' '+end+'" stroke="'+color+'" stroke-width="'+(kind==='pine'?10:20)+'" stroke-linecap="round" fill="none"/>';
      for(let j=1;j<=10;j++){
        const d=w*j/10,yy=y+55*j/10;
        for(const s of [-1,1]){
          const x=280+s*d,needle=kind==='pine'?28:19;
          branches+='<path d="M'+x+' '+yy+'l'+s*needle+' -9M'+x+' '+yy+'l'+s*(needle-5)+' 10" stroke="'+(j%3?'#406e50':'#557c54')+'" stroke-width="2.8" stroke-linecap="round"/>';
        }
      }
    }
    const glitter=$('#lights').checked?many(58,i=>{
      const y=155+i*6.25,w=(y-80)*.42,x=280+Math.sin(i*.65)*w;
      return '<circle class="tree-light" cx="'+x+'" cy="'+y+'" r="3" fill="#ffdaa0" filter="url(#glow)" style="animation-delay:-'+i*.12+'s"/>';
    }):'';
    const balls=[...ornaments].map(([i,color])=>{
      const p=points[i],r=8+(i%3)*2.8,c=palettes[palette][color%palettes[palette].length];
      const shiny=$('#texture').value==='glossy'||($('#texture').value==='mixed'&&i%2===0);
      return '<g class="ornament" data-index="'+i+'"><path d="M'+p.x+' '+(p.y-r-8)+'v8" stroke="#ad9a63"/><circle cx="'+p.x+'" cy="'+p.y+'" r="'+r+'" fill="'+c+'" stroke="#ffffff25"/>'+(shiny?'<circle cx="'+(p.x-r*.32)+'" cy="'+(p.y-r*.35)+'" r="'+r*.22+'" fill="#fff" opacity=".8"/>':'')+'</g>';
    }).join('');
    const star=$('#star').checked?'<path d="M280 64l9 23 25 1-19 16 6 24-21-13-21 13 6-24-19-16 25-1Z" fill="#e8c67b" filter="url(#glow)"/>':'';
    $('#tree').innerHTML='<defs><filter id="glow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><ellipse cx="280" cy="593" rx="157" ry="27" fill="#ecddbc" opacity=".16"/><path d="M269 493h22v76h-22" fill="#6a4b31"/><path d="M260 565h40l15 36h-70Z" fill="#957f53"/>'+branches+star+glitter+balls+
    '<g fill="#c6a674"><rect x="113" y="552" width="57" height="44" rx="3"/><path d="M139 552v44M113 571h57" stroke="#9e3040" stroke-width="6"/><rect x="348" y="559" width="65" height="38" rx="3" fill="#b13a48"/><path d="M380 559v38M348 576h65" stroke="#d7bb7f" stroke-width="6"/></g>';
    $('#style-name').textContent=titles[palette];
    $('#density-value').value=ornaments.size;
    const moods={red:'✦ Один оттенок. Много маленьких радостей.',white:'✦ Как будто снег решил остаться дома.',multi:'✦ Здесь у каждой игрушки своя история.'};
    $('.scene-note').textContent=moods[palette];
    plan();
    const baubles=[...ornaments].map(([index,color])=>({index,color:palettes[palette][color%palettes[palette].length],r:8+(index%3)*2.8,shiny:$('#texture').value==='glossy'||($('#texture').value==='mixed'&&index%2===0)}));
    window.dispatchEvent(new CustomEvent('holiday:update',{detail:{balls:baubles,species:$('#species').value,lights:$('#lights').checked,star:$('#star').checked}}));
  }
  function plan(){
    const species=$('#species').selectedOptions[0].textContent.split(' — ')[0];
    $('#plan-title').textContent=titles[palette];
    $('#plan-text').textContent=species+'. '+ornaments.size+' украшений в эскизе. '+($('#lights').checked?'Тёплый свет. ':'Без гирлянды в эскизе. ')+($('#cat-mode').checked?'Низ кроны посвободнее.':'Равномерная развеска по всей кроне.');
    const base=species==='Искусственная'?'Совместимая устойчивая подставка.':'Подставка для срезанного дерева с водой, по высоте и диаметру ствола.';
    const searches=['подставка для живой елки резервуар',palette==='red'?'елочные шары красные матовые глянцевые':palette==='white'?'елочные шары белые перламутровые':'елочные игрушки разноцветные небьющиеся','мешок для утилизации живой елки'];
    const shopping=[base, 'Проверь имеющиеся игрушки. '+(palette==='red'?'Красные оттенки и две фактуры.':palette==='white'?'Белые и молочные оттенки разного размера.':'Повторяющиеся цвета и разные размеры.'),'Короткие надёжные крепления без доступных коту петель. Стекло и мелкие детали исключи из зоны доступа.',...($('#lights').checked?['Подходящая для помещения гирлянда, целые провода и безопасная розетка.']:[]),'Для срезанного дерева — прочный мешок по его размерам и план утилизации. Для искусственного — чехол для хранения.'];
    $('#shopping-list').innerHTML='<ul>'+shopping.map(s=>'<li>'+s+'</li>').join('')+'</ul><p class="note">Поисковые запросы. Наличие, комплектация и размеры зависят от продавца.</p><div class="search-links">'+searches.map((q,i)=>'<a href="https://www.ozon.ru/search/?text='+encodeURIComponent(q)+'">'+['Подставки','Игрушки','Мешки'][i]+' на Ozon ↗</a>').join('')+'</div>';
  }
  function setPalette(value){
    palette=value;
    all('[data-palette]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.palette===value)));
    draw();
  }
  function edit(index,remove){
    if($('#cat-mode').checked&&points[index].y>=420&&!remove){
      status('Лео одобряет свободный нижний ярус. Выбери место выше или отключи этот режим.');return;
    }
    if(remove)ornaments.delete(index);else ornaments.set(index,index%palettes[palette].length);
    draw();status(remove?'Шар снят. Иногда меньше — ровно столько, сколько нужно.':'Шар на месте. Посмотри, как он дружит с соседями.');
  }
  all('[data-preset]').forEach(b=>b.onclick=()=>{
    setPalette(b.dataset.preset);
    $('#texture').value='mixed';$('#density').value=b.dataset.preset==='white'?22:28;distribute();
    $('#studio').scrollIntoView({behavior:document.body.classList.contains('still')?'instant':'smooth'});
  });
  all('[data-palette]').forEach(b=>b.onclick=()=>setPalette(b.dataset.palette));
  $('#species').onchange=()=>{geometry();draw();};
  $('#density').oninput=distribute;
  for(const name of ['texture','lights','star'])$('#'+name).onchange=draw;
  $('#cat-mode').onchange=()=>{distribute();status($('#cat-mode').checked?'Низ кроны оставлен свободнее. Это снижает соблазн, но не гарантирует безопасность.':'Нижние ветви снова участвуют в композиции. Присматривай за Лео.');};
  $('#shuffle').onclick=()=>{shift++;distribute();status('Новая композиция. Те же цвета, другое настроение.');};
  $('#reset').onclick=()=>{$('#species').value='fir';$('#texture').value='mixed';$('#density').value=28;for(const name of ['lights','star','cat-mode'])$('#'+name).checked=true;palette='red';shift=0;geometry();setPalette('red');distribute();status('Начинаем с красного бархата.');};
  $('#hang').onclick=()=>edit(Number($('#branch').value),false);
  $('#remove').onclick=()=>edit(Number($('#branch').value),true);
  $('#tree').onclick=e=>{
    const ball=e.target.closest('[data-index]');
    if(ball){edit(Number(ball.dataset.index),true);return;}
    const matrix=$('#tree').getScreenCTM();if(!matrix)return;
    const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
    const index=points.reduce((best,p,i)=>Math.hypot(p.x-point.x,p.y-point.y)<Math.hypot(points[best].x-point.x,points[best].y-point.y)?i:best,0);
    if(Math.hypot(points[index].x-point.x,points[index].y-point.y)<45)edit(index,false);
  };
  function leo(){const text=comments[turn++%comments.length];$('#leo-quote').textContent=text;status('Лео '+text);return text;}
  $('#leo-comment').onclick=leo;
  $('#inspect').onclick=()=>{
    leo();$('.scene').classList.remove('inspect');requestAnimationFrame(()=>$('.scene').classList.add('inspect'));
  };
  all('[data-answer]').forEach(b=>b.onclick=()=>{
    all('[data-answer]').forEach(x=>x.classList.remove('right','wrong'));
    b.classList.add(b.dataset.answer==='right'?'right':'wrong');
    $('#quiz-status').textContent=b.dataset.answer==='right'?'Верно. Разный масштаб, поверхность и глубина дают объём даже одному цвету.':'Сначала сравни разные размеры и поверхности в конструкторе. Количество само по себе не создаёт объём.';
  });
  $('#print').onclick=()=>window.print();
  $('#complete').onclick=()=>{$('#completion').textContent='Композиция готова. Теперь твоя очередь принести этот свет домой. Лео обещал «только посмотреть».';
    $('#complete').textContent='✦ Праздник начинается';};
  const snow=$('.snow');
  snow.innerHTML=Array.from({length:26},(_,i)=>'<span class="flake" style="left:'+((i*37)%100)+'%;font-size:'+(8+i%9)+'px;animation-duration:'+(9+i%12)+'s;animation-delay:-'+(i*1.7)+'s">✦</span>').join('');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function motion(off){document.body.classList.toggle('still',off);snow.hidden=off;$('#motion').setAttribute('aria-pressed',String(off));$('#motion').textContent=off?'Анимация · выкл':'Анимация · вкл';}
  motion(quiet);
  $('#motion').onclick=()=>motion(!document.body.classList.contains('still'));
  window.addEventListener('holiday:ready',draw);
  window.addEventListener('holiday:remove',e=>edit(e.detail,true));
  window.addEventListener('holiday:hang',e=>edit(e.detail,false));
  geometry();distribute();
})();

