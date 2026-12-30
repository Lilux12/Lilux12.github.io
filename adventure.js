// Quest, conversations and activity screens
const pixels={
 back:['...w.......','..ww.......','.ww........','wwwwwwwwww.','.ww......w.','..ww.....w.','...w.....w.','.........w.','......wwww.'],
 book:['..yyyyyyyy.','.ypppppppy.','yppppppppy.','yppwwwpppy.','yppppppppy.','yppwwwpppy.','yppppppppy.','yppppppppy.','ywwwwwwwwy.','.yyyyyyyyy.'],
 bag:['....yyy....','...y...y...','..ooooooo..','.oyyyyyyyo.','.oyoooooyo.','ooyyyyyyyoo','ooy.....yoo','ooyyyyyyyoo','ooyyyoyyyoo','.ooooooooo.'],
 map:['.ggg...yyy.','gwwwgyyywwy','gwbbgywwbby','gwbbgywbbwy','gwwogybowwy','gwwbgywwwgy','gwbwgygggyy','gggggywwwwy','....yyyyyy.'],
 speaker:['.....w..w..','....ww...w.','...www.w..w','.wwwww..w.w','.wwwww..w.w','.wwwww..w.w','...www.w..w','....ww...w.','.....w..w..'],
 muted:['....w......','...ww......','..www.r...r','wwwww..r.r.','wwwww...r..','wwwww..r.r.','..www.r...r','...ww......','....w......'],
 pause:['.www...www.','.www...www.','.www...www.','.www...www.','.www...www.','.www...www.','.www...www.','.www...www.','.www...www.'],
 gem:['.....w.....','....wyy....','...wyyyo...','..wyyyooo..','.wyyyyoooo.','..yyyoooo..','...yyooo...','....yoo....','.....o.....'],
 star:['.....y.....','....yyy....','....yyy....','yyyyyyyyyyy','.wyyyyyyyo.','..yyyyyoo..','..yyyooyo..','.yyo...yyo.','.y.......o.'],
 fox:['oo.......oo','oyo.....oyo','ooooooooooo','oowooooowoo','o.xwwwwwx.o','owwwxxxwwwo','.wwwwxwwww.','..wwwwwww..','...ggggg...'],
 bug:['.r.......r.','..r.....r..','..rrrrrrr..','rrr..r..rrr','..rrrrrrr..','rrr..r..rrr','..rrrrrrr..','..r.....r..','.r.......r.'],
 leaf:['.....gggggg','..ggggggggg','.ggggggwwgg','ggggggwwggg','gggggwwgggg','.gggwwgggg.','..gwwggg...','..ww.......','.ww........'],
}
function pix(id){
 let colors={w:'#fff5d5',g:'#69e6ab',r:'#ff6273',p:'#8d7ce2',b:'#69baf4',y:'#ffdf77',o:'#ed874f',x:'#201832'}
 let rows=pixels[id]||pixels.gem,paths=''
 for(let i=0;i<rows.length;i++)for(let j=0;j<rows[i].length;j++){
   let c=colors[rows[i][j]];if(c)paths+='<path d="M'+j+' '+i+'h1v1h-1z" fill="'+c+'"/>'
 }
 return '<svg aria-hidden="true" class="pixel" viewBox="0 0 11 9" shape-rendering="crispEdges">'+paths+'</svg>'
}
let panelId=0,timers=[],activeButton=0
function later(delay,fn){
 const id=panelId
 timers.push(setTimeout(()=>{if(!panel.hidden&&id===panelId&&view==='game')fn()},delay))
}
function clearTimers(){panelId++;timers.forEach(clearTimeout);timers=[]}
function closePanel(){
 clearTimers();panel.hidden=true;$('veil').hidden=true
 panel.innerHTML='';panel.className='';stopMoving()
 $('world').classList.remove('hasPanel');$('console').classList.remove('modal')
 if(screenMode==='battle')music.volume=.25
 if(view==='game')syncHud(true)
}
function say(title,body,...buttons){
 stopMoving();clearTimers();activeButton=0;hoverId=null
 $('notification').hidden=true
 $('veil').hidden=false;panel.hidden=false;panel.className=''
 $('world').classList.add('hasPanel');$('console').classList.add('modal')
 let avatar=title.includes('Финик')?'fox':title.includes('Замок')||title.includes('Баг')?'bug':title.includes('Рюкзак')?'bag':title.includes('Карта')?'map':title.includes('LeafOS')?'leaf':title.includes('Журнал')?'book':'star'
 panel.innerHTML='<div class="pTitle"><h3 id="panelTitle">'+pix(avatar)+title+'</h3><button class="dismiss" aria-label="Закрыть" onclick="closePanel()">×</button></div><div class="pText">'+body+'</div><div class="answers"></div>'
 if(!buttons.length)buttons=['Дальше',closePanel]
 for(let i=0;i<buttons.length;i+=2){
    let b=document.createElement('button');b.textContent=buttons[i]
    b.onclick=()=>{blip();buttons[i+1]()}
    panel.lastChild.append(b)
 }
 panel.scrollTop=0;panel.tabIndex=-1;panel.focus({preventScroll:true})
 if(!still)panel.animate([{opacity:.68,translate:'0 7px'},{opacity:1,translate:'0 0'}],100)
 syncHud(true)
}
function available(){
 return Array.from(panel.querySelectorAll('button:not(:disabled)')).filter(b=>b.offsetWidth>0)
}
function trapPanelTab(e){
 let arr=available();e.preventDefault()
 let i=arr.indexOf(document.activeElement)
 arr[(i+(e.shiftKey?-1:1)+arr.length)%arr.length]?.focus()
}
function moveFocus(k){
 let arr=available().filter(b=>!b.classList.contains('dismiss'))
 let i=arr.indexOf(document.activeElement),reverse=k==='a'||k==='w'
 if(!arr.length)return
 arr[i===-1?0:(i+(reverse?-1:1)+arr.length)%arr.length].focus()
}
function activateFocused(){
 const focused=panel.contains(document.activeElement)&&document.activeElement.tagName==='BUTTON'?document.activeElement:null
 const first=panel.querySelector('.answers button')
 if(first?.disabled&&!focused)return
 ;(focused||panel.querySelector('.puzzle button:enabled')||first)?.click()
}
function intro(){
 say('Финик · хранитель маяков','Булик, баг погасил три маяка! Реши задачи в школе, обсерватории и игротеке, чтобы открыть замок. Начни со школы под часами.','В путь',closePanel,'Как играть?',controls)
 panel.className='dialogue'
}
function controls(){
 say('Как играть','<b>Идти.</b> Нажми на место или используй стрелки и WASD. Shift ускоряет бег.<br><br><b>Действие.</b> Нажми на предмет, и Булик сам подойдёт. Вблизи работает E.<br><br><b>К цели.</b> Кнопка внизу ведёт к текущей задаче. Карта M переносит к домам, J открывает журнал, B — рюкзак.','Понятно',closePanel)
}
function task(){
 if(screenMode==='battle')return aim?'Попади в зелёную часть шкалы.':'Уклоняйся от красных ошибок.'
 if(screenMode==='room'){
   if(state.seen.includes(room))return state.final?'Финал пройден. Можно искать секреты.':'К выходу или к сундуку у левой стены.'
   return ['Верни уроки в расписание на доске.','Повтори сигнал на лунной панели.','Проведи коня к звезде за два хода.','Запусти ядро LeafOS на пульте.'][room]
 }
 if(state.final)return 'Маяки горят! Исследуй мир в своём темпе.'
 const o=objectiveTarget()
 return ['Зажги маяк в школе под часами.','Включи маяк в обсерватории.','Зажги маяк в лесной игротеке.',state.won?'Зайди в замок и запусти LeafOS.':'Победи баг у ворот замка.','Вернись к Финику в деревню.'][o[3]]
}
function pauseGame(){
 if(view!=='game')return
 if(!panel.hidden)closePanel()
 if(screenMode==='battle'){
   music.volume=.09
   return say('Пауза','Исправлено ошибок: '+points+' из 3. Маяки останутся зажжёнными, даже если ты покинешь арену.','Продолжить',closePanel,'К воротам',outside,'Режимы',()=>{outside();home()})
 }
 say('Булик и три маяка',task()+'<br><br>Прогресс сохраняется в этом браузере.','Продолжить',closePanel,'Управление',controls,'Открыть сайт',portfolio,'Начать заново',restartPrompt)
}
function restartPrompt(){
 say('Новое приключение','Сбросить сюжет, достижения и находки на этом устройстве? Значок из мастерской сохранится.','Оставить как есть',closePanel,'Сбросить прогресс',()=>{
  state=emptyState();state.introSeen=true;miniMap=null;teleport(326,258);intro()
 })
}
function journal(){
 if(screenMode==='battle')return
 const main=['Расписание школы','Связь с браслетом','Шахматная задача','Победа над багом','Запуск LeafOS']
 const values=[0,1,2].map(n=>state.seen.includes(n)).concat(state.won,state.final)
 const rows=main.map((v,i)=>'<div class="line '+(values[i]?'complete':'')+'">'+(values[i]?'✓':'·')+' '+v+'</div>').join('')
 say('Журнал Булика','<p class="prompt">'+task()+'</p>'+rows+'<p>Сундуки, рыбалка и осколки — по желанию.</p>','Закрыть',closePanel,'Достижения',achievements,'Карта',atlas)
}
function achievements(){
 const list=[
   ['Хранитель маяков',beacons()===3,'Реши три задачи.'],
   ['Отладчик',state.won,'Победи баг.'],
   ['Ловкие лапы',state.paws,'Сыграй на автомате или у Мха.'],
   ['Рыболов',state.fish,'Поймай карася.'],
   ['Звездочёт',state.star,'Найди искру в лесу.'],
   ['Изумрудный плащ',state.costume,'Разбуди цветок в замке.'],
   ['Коллекционер',state.chests.length===4,'Открой четыре сундука.'],
   ['Звёздный след',state.trail,'Собери восемь осколков.'],
   ['Добрый сосед',state.helped.includes('delivery'),'Доставь посылку из пекарни.']
 ]
 say('Достижения · '+list.filter(v=>v[1]).length+'/'+list.length,list.map(([n,v,h])=>'<div class="line '+(v?'complete':'')+'">'+(v?'✓ ':'· ')+n+(v?'':'<small>'+h+'</small>')+'</div>').join(''),'Назад',journal,'Закрыть',closePanel)
}
function atlas(){
 if(screenMode==='battle')return
 const list=regions.map((name,i)=>'<button data-region="'+i+'" class="'+(state.seen.includes(i)?'done':'')+'">'+(i+1)+' · '+name+'<small>'+homeNames[i]+' '+(state.seen.includes(i)?'✓':'→')+'</small></button>').join('')
 say('Карта мира','<div class="worldMap"><canvas width="360" height="240" id="mini" aria-label="Карта четырёх районов"></canvas><div class="jumpList">'+list+'</div></div><small>Красная точка — ты. Выбери район для быстрого перехода.</small>','Закрыть',closePanel)
 panel.className='atlas'
 drawAtlas()
 document.querySelectorAll('[data-region]').forEach(b=>b.onclick=()=>travel(Number(b.dataset.region)))
 $('mini').onclick=e=>{
   let b=e.target.getBoundingClientRect()
   travel(+(e.clientX>b.left+b.width/2)+2*(e.clientY>b.top+b.height/2))
 }
}
function backpack(){
 if(screenMode==='battle')return
 let list=names.map((n,j)=>'<div class="line '+(state.chests.includes(j)?'complete':'')+'">'+(state.chests.includes(j)?'✓ '+n:'Сундук · '+homeNames[j])+'</div>').join('')
 let info=state.trail?'Звёздный след открыт.':state.boost?'Оберег даёт два дополнительных сердца.':'Четыре осколка у алтаря дают два сердца. Восемь открывают звёздный след.'
 const wear=state.costume?[state.wear?'Снять плащ':'Надеть плащ',()=>{state.wear=!state.wear;commit();closePanel()}]:[]
 say('Рюкзак','<div class="loot"><canvas id="pin" width="12" height="12"></canvas><div>Осколки '+state.found.length+'/8 · Сундуки '+state.chests.length+'/4<br>Караси: '+state.fish+(state.star?' · Искра леса':'')+'</div></div>'+list+'<p>'+info+'</p>'+(state.helped.includes('parcel')&&!state.helped.includes('delivery')?'<p>Булочка для Люми. Ищи её на юго-востоке леса.</p>':''),'Закрыть',closePanel,...wear,'Подсказки',treasureHelp,'Мастерская',()=>go('studio'))
 drawBadge($('pin').getContext('2d'),badge||templatePixels(0))
}
function treasureHelp(){
 say('Где искать?',regions.map((s,i)=>s+' · '+[i*2,i*2+1].filter(j=>state.found.includes(j)).length+'/2').join('<br>')+
 '<br><br>Золотые ромбы лежат на земле. Для особого костюма найди белую искру на юго-западе леса и отнеси её цветку в замке.','Назад',backpack,'Карта',atlas)
}
function showRoomHelp(){
 say(interiors[room],'В центре — задание. Слева лежит подсказка, а справа можно прочитать о проекте. Сундук внизу слева откроется после решения.','К заданию',()=>{closePanel();approach(furniture()[1],true)},'На улицу',outside,'Закрыть',closePanel)
}
function gate(){
 if(beacons()<3)return say('Замок закрыт','Светятся маяки: '+beacons()+'/3. Чтобы открыть ворота, реши оставшиеся задачи.<br><br>'+task(),'Карта',atlas,'Выйти',closePanel)
 say('Баг у ворот','Три волны. Уклоняйся от красных ошибок. После каждой волны нажми E или «Ударить», когда полоска окажется в зелёной зоне.','Начать бой',battle,'Отойти',closePanel)
}
function talkFinik(){
 if(state.seen.includes(3))return finale()
 say('Финик','Баг прячется у ворот замка. Пока маяки не горят, нам туда не попасть. <br><br>'+task(),'Вперёд',closePanel,'Карта',atlas,'Как играть?',controls)
}
function talkLumi(){
 if(state.helped.includes('parcel')&&!state.helped.includes('delivery')){
   unlock('helped','delivery')
   return say('Люми · добрый сосед','«Спасибо за тёплую булочку! Я поделюсь светом». Теперь в лесу рядом с Буликом летает светлячок.','Дальше',closePanel)
 }
 say('Люми · лесной дух','Искра спит в кольце кустов в юго-западном углу леса. Принеси её к цветку в замке, и он сошьёт тебе плащ.','Спасибо',closePanel,'Где искать?',treasureHelp)
}
function magicFlower(){
 if(!state.star)return say('Спящий цветок','«Принеси мне белую искру из дальнего нижнего левого угла леса…»')
 if(state.costume)return backpack()
 state.costume=state.wear=true;commit()
 say('Секрет найден!','Цветок рассыпался на сотни зелёных пикселей. Теперь у Булика изумрудный плащ и корона. Костюм можно менять в рюкзаке.','Примерить',closePanel)
}
function finale(){
 state.final=true;commit();blip(1.65)
 say('Булик и три маяка','<div class="ending">'+pix('gem')+pix('gem')+pix('gem')+'</div>LeafOS снова работает. Свет прошёл от замка к лесу, через город и до самых окон школы.<br><br>Финик машет тебе с крыльца. «Спасибо, Булик! Теперь домой можно идти даже ночью».','Исследовать мир',closePanel,'Достижения',achievements,'На сайт',portfolio)
}
function encounter(i){
 if(i>=30&&i<38){
   if(!state.found.includes(i-30))state.found.push(i-30)
   state.trail=state.found.length===8;commit();blip(1.7)
   notify(state.trail?'Все восемь осколков! Открыт звёздный след.':state.found.length===4?'4/8 · Обменяй свет на оберег у алтаря.':'Осколок света · '+state.found.length+'/8')
   return
 }
 if(i===20||i===26)return fish()
 if(i===21||i===25)return memoryGame(true)
 if(i===22)return say('Грибник Мох','Моего коня не проведёшь. Сможешь взять звезду за два хода?','Сыграть',()=>knight(true),'Пока',closePanel)
 if(i===23){
   if(state.found.length>=4){state.boost=true;commit();return say('Оберег алтаря','Четыре луча сошлись над камнем. Теперь у тебя восемь сердец в бою.','Забрать',closePanel)}
   return say('Алтарь света','В камне четыре углубления в форме ромбов. Найди ещё '+(4-state.found.length)+'.','Рюкзак',backpack,'Позже',closePanel)
 }
 if(i===24)return say('Почта Булика','На открытке знакомый чёрный котик с красным шарфом. «Почини школьный маяк, и в деревне снова зазвонит колокол!»','К школе',()=>{closePanel();approach(places[0],true)},'Потом',closePanel)
 if(i===27)return say('Дракон Глитч',state.won?'Я сохранил копию арены. Хочешь потренироваться?':'У багов есть слабое место. Уклоняйся, пока не появится шкала. Подожди, когда бегунок окажется посередине.',...(state.won?['Повторить бой',battle,'Назад',closePanel]:['Понял',closePanel]))
 if(i===40)return say('Мельница','С высоты видно все три маяка. Крылья шелестят, у пруда плавают утки.','Посмотреть карту',atlas,'Выйти',closePanel)
 if(i===41)return say('Фруктовая лавка','На прилавке яблоки и сливы. Утята у пруда любят кусочки яблок.','Отправиться к пруду',()=>{closePanel();approach(landmarks[0],true)},'Отойти',closePanel)
 if(i===42)return say('Лунный фонтан','Вода блестит, как экран браслета. Здесь можно настроить свой значок на флаге.','В мастерскую',()=>go('studio'),'Остаться',closePanel)
 if(i===43)return memoryGame(true,undefined,true)
 if(i===44)return say('У костра','Сюжет можно продолжить позже. Проверь карту, чтобы выбрать ближайшую цель.','Карта',atlas,'Дальше',closePanel)
 if(i===45){
   if(state.helped.includes('delivery'))return say('Пекарня','«Люми уже прислала благодарность! Смотри, светлячок всё ещё с тобой».')
   if(state.helped.includes('parcel'))return say('Пекарня','«Булочка в рюкзаке. Люми ждёт у кольца камней на юго-востоке леса».')
   return say('Пекарня','«Булик, отнесёшь булочку Люми в лес? Она ждёт у кольца камней, к юго-востоку от игротеки».','Взять булочку',()=>{unlock('helped','parcel');closePanel();notify('Булочка в рюкзаке · Найди Люми в лесу')},'Не сейчас',closePanel)
 }
 if(i===46)return say('Кафе у станции','За окном стучит трамвай, в чашке остывает чай. На салфетке нарисован конь. Сыграем?','Сыграть',()=>knight(true),'Уйти',closePanel)
 if(i===47)return say('Звездочёт','«Смотри под ноги. Осколки упавшей звезды разбросаны по всему свету. Собери их, и за тобой потянется золотой хвост».','Осколки',treasureHelp,'Пока',closePanel)
 if(i===10){
   let [n,s,b,f,t]=projects[room]
   return say(n,s+'<br><br>'+b+' '+f+'<br><br>'+t,'Закрыть',closePanel,'Демо на сайте',()=>{let index=room;portfolio();showcase(index,'demo')})
 }
 if(i===12){unlock('clues',room);return say(clues[room],hints[room],'К заданию',()=>{closePanel();approach(furniture()[1],true)},'Отойти',closePanel)}
 if(i===14)return say(['Учитель Филин','Инженер Луна','Шахматист Лис'][room],['Баг перепутал уроки. Первая физика, последняя история. Литература должна быть раньше алгебры.','Приёмник потерял связь с часами. Повтори четыре сигнала на панели в центре, чтобы восстановить синхронизацию.','Однажды на этом браслете я сыграл партию в поезде. Попробуй добраться до звезды на шахматной доске!'][room])
 if(i===13){
   if(!state.games.includes(room))return say('Замок на сундуке','На крышке мигает надпись «'+relics[room]+'». Сначала запусти центральный пульт.','К заданию',()=>{closePanel();approach(furniture()[1],true)},'Потом',closePanel)
   unlock('chests',room)
   return say(names[room],'Предмет в рюкзаке. '+['Ключ открывает дневник даже без сети.','Диод мигает в такт шагам.','У коня под копытом выгравировано «Г».','В кристалле отражаются две разные платформы.'][room]+(state.chests.length===4?'<br>Достижение «Коллекционер»!':''),'Закрыть',closePanel,'Рюкзак',backpack)
 }
 if(i===11){
    if(room===1)return memoryGame(false)
    if(room===2)return knight(false)
    if(room===3)return circuit()
    return sequence([])
 }
}
function solved(practice){
 if(practice){state.paws=true;commit();return say('Получилось!','Достижение «Ловкие лапы». Теперь попробуй ту же задачу в доме проекта.','Продолжить',closePanel)}
 const replay=state.seen.includes(room)
 unlock('games',room);unlock('seen',room);miniMap=null
 blip(1.65)
 if(room===3)return finale()
 let hint=beacons()===3?'Три маяка зажглись. Пора к воротам замка.':['Школьный колокол зазвонил. Свет добрался до реки.','Связь восстановлена! На часах появился зелёный огонёк.','Конь взял звезду, и лесные светлячки проснулись.'][room]
 say(replay?'Задача решена!':'Маяк зажжён · '+beacons()+'/3',hint+'<br><br>Сундук слева теперь открыт. Справа можно почитать о проекте.','На улицу',outside,'Осмотреть дом',closePanel,'О проекте',()=>encounter(10))
}
function sequence(order){
 const items=['Физика','Литература','Алгебра','История']
 if(order.length===4)return solved(false)
 const buttons=[2,0,3,1].filter(i=>!order.includes(i)).flatMap(i=>[items[i],()=>i===order.length?sequence([...order,i]):say('Проверь порядок',hints[0]+' Правильные уроки остались на месте.','Продолжить',()=>sequence(order),'Позже',closePanel)])
 say('Уроки · Дневник+',hints[0]+'<div class="slots">'+items.map((_,i)=>'<span class="'+(i<order.length?'lit':'')+'">'+(items[order[i]]||i+1)+'</span>').join('')+'</div>',...buttons,'Отойти',closePanel)
}
function circuit(values=[0,1,0],steps=0){
 if(values.every(Boolean))return solved(false)
 const s=values.map((v,i)=>'<span class="'+(v?'lit':'')+'">'+(v?'Вкл':'Выкл')+'</span>').join('')
 const toggle=i=>circuit(values.map((v,k)=>Math.abs(i-k)<=1?1-v:v),steps+1)
 say('Ядро LeafOS','Включи три секции. Каждая кнопка меняет свою секцию и соседние.<div class="slots">'+s+'</div>'+(steps>3?'Подсказка: начни заново и нажми две крайние кнопки.':''),'Левая',()=>toggle(0),'Средняя',()=>toggle(1),'Правая',()=>toggle(2),'Сначала',()=>circuit())
}
function memoryGame(practice,pattern=Array.from({length:4},()=>Math.floor(Math.random()*3)),shrooms=false){
 const names=shrooms?['Алый','Синий','Мятный']:['Луна','Луч','Звезда'];let step=0
 say(shrooms?'Звонкие грибы':'Связь · LunarMod','Запомни четыре вспышки. Затем повтори их.<br><b id="beat">Слушай…</b>',...names.flatMap((n,i)=>[n,()=>{
   if(i!==pattern[step])return say('Сигнал потерян','Последовательность была такой: '+pattern.map(i=>names[i]).join(' → '),'Повторить',()=>memoryGame(practice,pattern,shrooms),'Закрыть',closePanel)
   if(++step===4)return solved(practice)
   $('beat').textContent='Верно! '+step+'/4';blip(.75+.4*i)
 }]),'Ещё раз',()=>memoryGame(practice,pattern,shrooms),'Назад',closePanel)
 let row=[...panel.querySelectorAll('.answers button')].slice(0,3)
 row.forEach((b,j)=>{b.disabled=true;b.classList.add('tone');b.style.setProperty('--tone',['#fb9991','#87ccff','#87f7b7'][j])})
 pattern.forEach((v,k)=>later(430+k*840,()=>{
   $('beat').textContent=(k+1)+' · '+names[v];row[v].classList.add('pulse');blip(.75+.4*v)
   later(520,()=>row[v].classList.remove('pulse'))
 }))
 later(3700,()=>{$('beat').textContent='Твой ход!';row.forEach(b=>b.disabled=false)})
}
function knight(practice,at=20,moves=0){
 if(at===2)return solved(practice)
 say('Конь и звезда','Доберись до звезды за два хода буквой Г. Выбери подсвеченную клетку.<div class="puzzle"></div>','Подсказка',()=>say('Подсказка',hints[2],'Продолжить',()=>knight(practice)),'Сначала',()=>knight(practice),'Отойти',closePanel)
 const grid=panel.querySelector('.puzzle')
 for(let j=0;j<25;j++){
  const b=document.createElement('button')
  b.innerHTML=j===at?'К':j===2?pix('star'):''
  b.disabled=Math.abs((j%5-at%5)*((j/5|0)-(at/5|0)))!==2
  b.setAttribute('aria-label','АБВГД'[j%5]+(5-(j/5|0)))
  if(!b.disabled&&j!==2)b.textContent='·'
  b.onclick=()=>{blip();if(moves&&j!==2)return say('Ещё чуть-чуть','Звезда в двух ходах от старта. Попробуй другой путь.','Сначала',()=>knight(practice),'Позже',closePanel);knight(practice,j,moves+1)};grid.append(b)
 }
}
function fish(){
 let start=performance.now()+900+Math.random()*1800
 say('Рыбалка','Когда поплавок нырнёт, жми «Тянуть» или E.<div class="water"><i></i><b id="bob">Ждём…</b></div>','Тянуть',()=>{
   let time=performance.now()-start,ok=time>=0&&time<1300
   if(ok){state.fish++;commit()}
   say(ok?'Золотой карась!':'Рыба ускользнула',ok?'Булик отпустил карася обратно. Удачных поклёвок: '+state.fish:time<0?'Слишком рано. Дождись всплеска.':'Попробуй среагировать быстрее.','Ещё раз',fish,'Уйти',closePanel)
 },'Уйти',closePanel)
 later(start-performance.now(),()=>{
   $('bob').textContent='Всплеск! Тяни!';$('bob').parentElement.classList.add('splash');blip(1.6);later(1300,()=>$('bob').textContent='Уплыла…')
 })
}

