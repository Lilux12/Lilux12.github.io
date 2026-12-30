const notes=[
['Расписание под рукой','До звонка пара минут, нужно узнать кабинет. Поэтому в обзоре на первом месте стоят ближайший урок и время до него. Для домашки есть отдельный список с отметками о выполнении.','Самое интересное — переход между неделями. Если открыть прошлую неделю с пятницы и листать только вперёд, можно пропустить кабинет и имя учителя. Здесь важно учитывать, с какого дня начинается синхронизация.','Переключи день и отметь сделанное задание.'],
['История на телефоне','Для ежедневной сводки можно выбрать карточки шагов, расстояния и целей. Ночью интереснее другая картина — как менялась продолжительность сна за несколько дней.','Браслет передаёт записи по Bluetooth. Приложение хранит их локально, поэтому для просмотра истории не нужно заводить аккаунт LunarMod. Попробовать интерфейс можно и без браслета.','Выбери столбик, чтобы сравнить ночи.'],
['Шахматы на запястье','На узком экране восемь клеток в ряд оставляют мало места для пальца. Чем больше места занимает управление, тем меньше остаётся для доски.','После теста на Mi Band 11 стало понятно, что нужно поработать над скоростью и точностью нажатий. В этой миниатюре пробую один из вариантов — подсвечивать только доступные клетки.','Доведи коня до звезды. Ходи буквой Г по подсвеченным клеткам.'],
['Два устройства, одна оболочка','В одном случае это плата ESP32-P4 с сенсорным экраном, в другом — Samsung Galaxy Ace Duos. Разрешение, запуск системы и работа с устройствами у них различаются.','Интерфейс написан на C++ с LVGL. Для каждой платформы есть отдельный слой, который связывает общие экраны с системой. При старте можно следить за журналом загрузки.','Переключи платформу, чтобы сравнить экраны.']
];

let activeDemo,slide,steps,horse,metric=0,leafPage=0;
const cards=[];
function showcase(i,mode='story'){
 activeDemo=i;slide=i===1?6:0;horse=56;steps=0;metric=0;leafPage=0
 const [n,s,b,f,t,url]=projects[i],note=notes[i],box=$('detail');
 const story='<div class="explain"><p>'+b+'</p><h4>'+note[0]+'</h4><p>'+note[1]+'</p><h4>Как это устроено</h4><p>'+note[2]+'</p><div class="stack">'+tech(t)+'</div></div>'
 const demo='<div class="demo d'+i+'"><small>Интерактивный пример</small><p>'+note[3]+'</p><div id="sample"></div><small>Макет для портфолио · демоданные</small></div>'
 box.className=mode==='demo'?'demoFirst':''
 box.innerHTML='<div class="topline dialogHead"><small>'+s+'</small><button class="x" aria-label="Закрыть" onclick="this.closest(\'dialog\').close()">'+icon('cross')+'</button></div><h3 id="caseTitle">'+n+'</h3><div class="case">'+(mode==='demo'?demo+story:story+demo)+'</div><div class="topline">'+(url?'<a class="cta" target="_blank" rel="noopener" href="https://github.com/Lilux12/'+url+'">Код на GitHub '+icon('open')+'</a>':'<button class="cta" onclick="this.closest(\'dialog\').close();play()">Играть за Булика</button>')+'<button class="more" onclick="showcase('+(i+1)%4+',\''+mode+'\')">Дальше '+icon('arrow')+'</button></div>';
 if(!box.open)box.showModal();
 box.scrollTop=0;sample();box.querySelector('.x').focus({preventScroll:true})
}
const tasksDone=new Set(read('homework',[]));
function sample(){
 let out='',button=(name,i)=>'<button aria-pressed="'+(slide===i)+'" onclick="slide='+i+';sample()">'+name+'</button>';
 switch(activeDemo){
 case 0:{
 const days=[['Алгебра','История','Физика'],['Литература','Английский','Информатика'],['Биология','Геометрия','Физика'],['География','Алгебра','Музыка'],['Информатика','История','Биология']];
 out='<div class="switches">'+['Пн','Вт','Ср','Чт','Пт'].map(button).join('')+'</div>'+days[slide].map((n,i)=>'<div class="lesson">'+['08:30','09:25','10:20'][i]+' <b>'+n+'</b> '+(201+slide*8+i)+'</div>').join('')+'<label><input id="mark" type="checkbox" '+(tasksDone.has(slide)?'checked':'')+'> '+['Решить пример № 35','Прочитать рассказ','Зарисовать лист','Найти реку на карте','Написать цикл'][slide]+'</label><progress aria-label="Задания за неделю" max="5" value="'+tasksDone.size+'"></progress><small>Выполнено за неделю: '+tasksDone.size+' из 5</small>';break}
 case 1:{
 let values=metric?[3400,6300,8200,5600,7000,9200,4100]:[425,470,390,490,450,535,495],v=values[slide];
 let format=x=>metric?x.toLocaleString('ru')+' шагов':Math.floor(x/60)+' ч '+x%60+' мин'
 out='<div class="switches"><button aria-pressed="'+(!metric)+'" onclick="metric=0;sample()">Сон</button><button aria-pressed="'+!!metric+'" onclick="metric=1;sample()">Шаги</button></div><strong>'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][slide]+' · '+format(v)+'</strong><div class="bars">'+values.map((a,j)=>'<button aria-label="'+format(a)+'" style="height:'+(metric?a/67:a/4)+'px" aria-pressed="'+(j===slide)+'" onclick="slide='+j+';sample()">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][j]+'</button>').join('')+'</div><small>В среднем за день · '+format(Math.round(values.reduce((a,b)=>a+b)/7))+'</small>';break}
 case 2:{
 out='<div class="board">';for(let j=0;j<64;j++){let ok=horse!==7&&Math.abs((j%8-horse%8)*((j>>3)-(horse>>3)))===2;
 out+='<button aria-label="'+String.fromCharCode(97+j%8)+(8-(j>>3))+'" style="background:'+((j%8+(j>>3))%2?'#e1aa7a':'#fff4ce')+'" '+(ok?'onclick="horse='+j+';steps++;sample()"':'disabled')+'>'+(j===horse?'♞':j===7?'★':ok?'●':'')+'</button>'}
 out+='</div>'+(horse===7?'Получилось! ':'')+'Ходов: '+steps+' <button onclick="horse=56;steps=0;sample()">Заново</button>';break}
 case 3:{
 let face=leafPage===0?'<b>LeafOS</b><div>Заблокировано</div>':leafPage===1?'<b>Главная</b><div class="apps">✿ ◉ ▣</div>':'<b>Система</b><div>'+(slide?'Linux 2.6.35':'FreeRTOS')+'</div>';
 out='<div class="switches">'+['ESP32-P4','Samsung'].map(button).join('')+'</div><button class="leafphone" title="Переключить экран" onclick="leafPage=(leafPage+1)%3;sample()" style="width:'+(slide?137:122)+'px">'+face+'<small>'+(slide?'320 × 480':'480 × 800')+'</small></button><button class="leafnav" onclick="leafPage=(leafPage+1)%3;sample()">'+['Разблокировать','О системе','Заблокировать'][leafPage]+' →</button><small>'+(slide?'Linux 2.6.35 · Galaxy Ace Duos':'FreeRTOS · ESP-IDF')+'</small>';break}
 }
 const sampleBox=$('sample'),focused=sampleBox.contains(document.activeElement)?[...sampleBox.querySelectorAll('button,input')].indexOf(document.activeElement):-1;
 sampleBox.innerHTML=out
 if(focused!==-1)sampleBox.querySelectorAll('button,input')[focused]?.focus({preventScroll:true})
 if($('mark'))$('mark').onchange=e=>{e.target.checked?tasksDone.add(slide):tasksDone.delete(slide);save('homework',[...tasksDone]);sample()}
}
const topics=[
 ['Приложения','Мне нравится начинать с простой бытовой задачи. Например, как посмотреть расписание, когда в коридоре пропадает интернет? В «Дневнике+» для этого остаётся копия данных на телефоне.',0],
 ['Электроника','Особенно интересно заставить один интерфейс работать на разных устройствах. В LeafOS я разделяю код экранов и код, который общается с железом.',3],
 ['Игры и дизайн','Мне интересно, что меняется, если перенести привычную игру с большого монитора на браслет. В шахматах на маленьком экране даже выбор клетки превращается в отдельную задачу.',2]
];
function topic(i){
 let [name,body,n]=topics[i];$('story').innerHTML='<div class="switches">'+topics.map(([title],j)=>'<button aria-pressed="'+(i===j)+'" onclick="topic('+j+')">'+title+'</button>').join('')+'</div><div class="storyline"><div><h3>'+name+'</h3><p>'+body+'</p><button class="cta" onclick="showcase('+n+')">'+projects[n][0]+' →</button></div><canvas id="samplepic" data-device="'+n+'" width="280" height="144"></canvas></div>';device($('samplepic'),n)
}

function filterProjects(i){
 cards.forEach((card,j)=>{
   card.hidden=i===1?j>1:i===2?j<2:false
   if(!card.hidden&&!still)card.animate([{opacity:.5,transform:'scale(.98)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
 })
 Array.from($('filters').children).forEach((el,k)=>el.setAttribute('aria-pressed',i===k))
}
function tech(t){return t.split(' · ').map(x=>'<span>'+x+'</span>').join('')}
function component(i){
 const parts=[['CPU','Intel Xeon E5-1650 · 3,20 ГГц'],['GPU','NVIDIA GeForce GTX 1050 Ti'],['ОЗУ','32 ГБ оперативной памяти'],['Диски','SSD 120 ГБ + HDD 1 ТБ'],['ОС','Windows 11 Pro']]
 $('components').innerHTML=parts.map(([name],j)=>'<button aria-pressed="'+(j===i)+'" onclick="component('+j+')">'+name+'</button>').join('')
 $('spec').textContent=parts[i][1]
 if(!still)$('spec').animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],240)
}
function initShowcase(){
 $('detail').onclick=e=>{if(e.target===$('detail')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}}
 projects.forEach(([n,s,p,f,t],i)=>{
    let card=document.createElement('article')
    card.className='project'+(i>=2?' develop':'')
    card.innerHTML='<button aria-label="'+n+' — подробнее" class="art" onclick="showcase('+i+')"><canvas width="280" height="144" data-device="'+i+'"></canvas><span class="launch">'+icon('open')+'</span></button><div class="body"><div class="meta">'+s+'</div><h3>'+n+'</h3><p>'+p+'</p><div class="stack">'+tech(t)+'</div><div class="inline"><button class="cta" onclick="showcase('+i+',\'demo\')">'+icon('play')+' '+['Планер','Графики','Сыграть','Запустить'][i]+'</button><button class="more" onclick="showcase('+i+')">Подробнее '+icon('arrow')+'</button></div></div>'
    $('cards').append(card);cards.push(card)
    let btn=document.createElement('button')
    btn.innerHTML='<canvas width="25" height="25"></canvas><span>'+n+'<small>'+['1.5 · План дня и уроки','0.9.4 · Сборка для Android','Тестирование шахмат на браслете','0.1 · Рабочий стол и блокировка'][i]+'</small></span>'+icon('arrow')
    btn.onclick=()=>showcase(i)
    $('versions').append(btn);start(btn.firstChild);artIcon(i,12,12)
 })
 $('skills').innerHTML=['C++','Python','HTML','Node.js','JavaScript','CSS','Assembly'].map(v=>'<span>'+v+'</span>').join('')
 component(0);topic(0)
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('appear');observer.unobserve(e.target)}}));
 document.querySelectorAll('#folio .grid>*,#story,#faq details,.workshop').forEach(el=>observer.observe(el))
}

