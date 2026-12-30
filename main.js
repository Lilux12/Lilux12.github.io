const projects=[
['Дневник+','Android · версия 1.5','Школьный планер с расписанием, домашними заданиями и оценками.','Я хотел быстро видеть следующий урок, кабинет и время до звонка. После синхронизации с «Дневником Нижегородской области» данные можно открыть без интернета. В деморежиме планер работает без учётной записи.','Kotlin · Jetpack Compose','dnevnik-plus'],
['LunarMod','Android · версия 0.9.4','Дневник активности и сна для браслетов Xiaomi и часов Redmi.','Приложение получает данные по Bluetooth и сохраняет историю на телефоне. Можно сравнивать сон за разные ночи и настраивать карточки активности. Для знакомства с интерфейсом есть деморежим без часов.','Kotlin · Bluetooth · Jetpack Compose','LunarMod'],
['Игры для Mi Band','В разработке · тестирование','Пробую уместить шахматную доску на экране браслета.','Как попасть пальцем на нужную клетку и сохранить плавность игры? На Mi Band 11 я тестирую управление и производительность. Следующий шаг — сделать нажатия точнее.','Mi Band 11 · RPK'],
['LeafOS','В разработке · версия 0.1','Мобильная оболочка для ESP32-P4 и Samsung Galaxy Ace Duos.','Один интерфейс для двух разных платформ. Внутри — экран загрузки с журналом событий, экран блокировки и рабочий стол. Системная часть разделена, а интерфейс общий.','C++20 · FreeRTOS · Linux · LVGL']
];
let view='home',lastDraw=-500,cheer=0,still=false;
function save(k,v){
  try{localStorage.setItem('tema.'+k,JSON.stringify(v));return true}catch{return false}
}
function read(k,d){try{return JSON.parse(localStorage.getItem('tema.'+k))??d}catch{return d}}
const icons={
 down:'M12 4v16m-7-7 7 7 7-7',arrow:'M3 12h17m-7-7 7 7-7 7',open:'M5 19 19 5M6 5h13v13',
 pad:'M7 6h10c3 0 4 3 5 10 0 4-3 5-6 0H8c-3 5-6 4-6 0 1-7 2-10 5-10ZM6 11h4m-2-2v4m7-1h.1m2-2h.1',
 pointer:'M3 3l7 18 2-8 8-2L3 3Zm10 11 6 6M16 3l-2 2m7 1-3 1',
 erase:'M3 14 14 3a2 2 0 0 1 3 0l4 4a2 2 0 0 1 0 3L11 20H7l-4-4a2 2 0 0 1 0-2Zm4-4 8 7m-5 3h11',
 undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',redo:'m15 5 6 6-6 6m6-6H10a6 6 0 0 0-6 6v2',
 trash:'M3 6h18M6 6l1 14h10l1-14M9 6V3h6v3m-5 4v6m4-6v6',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 cross:'M5 5l14 14M19 5 5 19',play:'M6 3l14 9-14 9Z',back:'M21 12H4m7-7-7 7 7 7',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 check:'M4 13l5 5L20 6'
};
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
function theme(dark){
 document.body.classList.toggle('dark',dark);$('theme').innerHTML=icon(dark?'sun':'moon');
 $('theme').setAttribute('aria-label',dark?'Светлая тема':'Тёмная тема')
 document.querySelector('meta[name=theme-color]').content=dark?'#191924':'#fff9ed'
 save('dark',dark);lastDraw=-500;
}
function motion(off){
 still=off;document.body.classList.toggle('still',off);$('motion').textContent=off?'Включить анимации':'Отключить анимации';$('motion').setAttribute('aria-pressed',String(!off));lastDraw=-500
 document.documentElement.style.scrollBehavior=off?'auto':''
}
const folioIds=['portfolio','projects','about','studio','story','faq']
function route(){
 const id=location.hash.slice(1)
 const v=id==='game'?'game':folioIds.includes(id)?'folio':'home'
 if($('detail').open)$('detail').close()
 if(view==='game'&&v!=='game')leaveGame()
 const old=view
 view=v
 $('game').hidden=v!=='game';$('choose').hidden=v!=='home';$('folio').hidden=v!=='folio';$('nav').hidden=v!=='folio'
 $('siteHead').hidden=v==='game'
 document.body.classList.toggle('playing',v==='game');document.body.classList.toggle('folio',v==='folio')
 document.title=v==='game'?'Булик и три маяка · Тёма':'Тёма — портфолио'
 if(old!==v||id==='portfolio')window.scrollTo({top:0,behavior:'instant'})
 if(v==='folio'&&id!=='portfolio')$(id).scrollIntoView({behavior:old===v&&!still?'smooth':'instant'})
 if(v==='game'&&old!=='game')enterGame()
 updateNav();lastDraw=-500
}
function go(hash){
 if(location.hash!=='#'+hash)history.pushState(null,'',hash?'#'+hash:location.pathname+location.search)
 route()
}
function portfolio(){go('portfolio')}
function home(){go('')}
function play(){go('game')}
function updateNav(){
 if(view!=='folio')return
 $('siteHead').classList.toggle('pinned',scrollY>35)
 let current=''
 for(const id of ['projects','about','studio','faq'])if($(id).getBoundingClientRect().top<innerHeight*.32)current=id
 if(Math.ceil(innerHeight+scrollY)>=document.documentElement.scrollHeight-4)current='faq'
 document.querySelectorAll('#nav a').forEach(el=>el.classList.toggle('active',el.hash==='#'+current))
}
const deskState={rain:0,water:0,mug:0,gaze:0,target:0,pet:0}
let wordTimer
function speak(msg){
 clearTimeout(wordTimer);$('bubble').textContent=msg;$('bubble').hidden=false
 wordTimer=setTimeout(()=>$('bubble').hidden=true,1900)
 lastDraw=-500
}
function hookDesk(){
 const zone=document.querySelector('.workspace')
 const spot=(id,fn)=>zone.querySelector('.'+id).onclick=fn
 spot('pat',()=>{cheer=performance.now()+1550;deskState.pet++;speak(['Мур-р-р!','Ещё за ушком!','Покажу тебе мой мир?','Мяу!'][((deskState.pet-1)%4)])})
 spot('flower',()=>{deskState.water=performance.now()+4300;speak('Смотри, расцвёл!')})
 spot('pc',()=>go('studio'))
 spot('mug',()=>{deskState.mug=performance.now()+4300;speak('Чай готов!')})
 spot('window',()=>{deskState.rain=(deskState.rain+1)%3;speak(['Небо прояснилось','Дождик!','Первый снег'][deskState.rain])})
 $('hotspots').onclick=()=>{let on=zone.classList.toggle('showspots');$('hotspots').setAttribute('aria-pressed',on);$('hotspots').innerHTML=icon('pointer')+(on?'Скрыть метки':'Что нажать?')}
 zone.onpointermove=e=>{let b=zone.getBoundingClientRect();deskState.target=Math.round(((e.clientX-b.left)/b.width-.5)*7)}
 zone.onpointerleave=()=>deskState.target=0
}
function frame(ms){
 requestAnimationFrame(frame);
 if(document.hidden)return
 if(view==='game'){tick(ms);return}
 if(ms-lastDraw<(still?400:55))return
 lastDraw=ms
 let t=still?0:ms*.001
 if(view==='home'){
   start($('day'));desk(t);dayLife(t)
   start($('night'));dusk(t);nightLife(t)
 }else{
   if(onScreen($('portrait'))){start($('portrait'));workspaceArt(t,ms)}
   if(onScreen($('setup'))){start($('setup'));setupArt(t)}
   document.querySelectorAll('canvas[data-device]').forEach(c=>{
     if(onScreen(c))device(c,+c.dataset.device,t)
   })
 }
}
function onScreen(el){
 let b=el.getBoundingClientRect()
 return b.width>0&&b.bottom>0&&b.top<innerHeight
}
function boot(){
 document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
 logo();let favicon=document.createElement('link');favicon.rel='icon';favicon.href=$('logo').toDataURL();document.head.append(favicon)
 theme(read('dark',false));motion(read('motionOff',matchMedia('(prefers-reduced-motion: reduce)').matches))
 $('theme').onclick=()=>theme(!document.body.classList.contains('dark'))
 $('motion').onclick=()=>{motion(!still);save('motionOff',still)}
 addEventListener('keydown',e=>{
   if(view==='home'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();document.querySelector(e.key==='ArrowLeft'?'.web':'.adventure').focus()}
   if(view==='folio'&&e.key==='Escape'&&!$('detail').open)home()
 })
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[href^="#"]')
   if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey)return
   if(folioIds.includes(a.hash.slice(1))){e.preventDefault();go(a.hash.slice(1))}
 })
 addEventListener('scroll',updateNav,{passive:true});addEventListener('popstate',route)
 history.scrollRestoration='manual'
 initShowcase();initStudio();hookDesk();initGame();route();requestAnimationFrame(frame)
}

