// The same save works with the original portfolio. Only the new positions use a separate field.
const map=$('map'),panel=$('panel'),music=new Audio('forest.wav'),fx=new Audio('spark.wav')
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
const hero={x:326,y:258}
let screenMode='world',keys={},room=0,near=null,prev=0,clock=0,frameDt=0,walking=false
let camX=0,camY=0,camSnap=true,sound=read('audio',true)
const emptyState=()=>({seen:[],won:false,costume:false,wear:false,final:false,star:false,found:[],clues:[],chests:[],games:[],visited:[],fish:0,helped:[],paws:false,boost:false,trail:false})
let state={...emptyState(),...read('journey2',{})}
const beacons=()=>[0,1,2].filter(i=>state.seen.includes(i)).length
function unlock(key,i){
 if(!state[key].includes(i))state[key].push(i)
 commit()
}
function commit(){
 if(screenMode==='room')state.position={room,x:hero.x,y:hero.y}
 else if(screenMode==='world')state.position={x:hero.x,y:hero.y}
 save('journey2',state)
}
function restore(){
 let last=state.position;if(!last||!Number.isFinite(last.x)||!Number.isFinite(last.y))return
 if(Number.isInteger(last.room)&&last.room>=0&&last.room<4&&(last.room!==3||state.won)){
   room=last.room;screenMode='room'
   hero.x=clamp(last.x,43,437);hero.y=clamp(last.y,110,239)
 }else if(isFree(last.x,last.y)){hero.x=last.x;hero.y=last.y}
}
music.loop=true;music.volume=.25;fx.volume=.32
function audioMode(){
 if(sound&&view==='game'&&!document.hidden)music.play().catch(()=>{})
 else music.pause()
 $('sound').innerHTML=pix(sound?'speaker':'muted')
 $('sound').setAttribute('aria-pressed',String(sound));$('sound').title=sound?'Выключить звук':'Включить звук'
}
function blip(rate=1){
 if(!sound||view!=='game'||document.hidden)return
 fx.currentTime=0;fx.playbackRate=rate;fx.preservesPitch=false;fx.play().catch(()=>{})
}
let noteTimer,saveTimer,gameInit=false
function notify(msg){
 const el=$('notification');clearTimeout(noteTimer)
 el.hidden=false;el.textContent=msg;noteTimer=setTimeout(()=>el.hidden=true,2300)
}
function enterGame(){
 keys={};prev=0;audioMode()
 if(!gameInit){
    buildField();buildNavigation();restore();gameInit=true
 }
 camSnap=true
 if(!state.introSeen&&!state.seen.length){
   state.introSeen=true;commit();intro()
 }else if(screenMode==='battle')pauseGame()
 sizeGame();syncHud(true)
}
function leaveGame(){
 if(!gameInit)return
 commit();stopMoving();music.pause();fx.pause()
 if(screenMode!=='battle')closePanel()
 $('notification').hidden=true
}
function teleport(x,y,mode='world'){
 stopMoving();near=null;hero.x=x;hero.y=y;screenMode=mode;camSnap=true;direction='down';facing=1;hoverId=null
 closePanel();sizeGame();syncHud(true);commit()
 if(!still)map.animate([{opacity:.55},{opacity:1}],{duration:270})
}
function visit(i){
 room=i
 if(!state.visited.includes(i))state.visited.push(i)
 teleport(240,185,'room');blip(1.3)
}
function outside(){
 const [x,y]=places[room];teleport(x,y+30)
}
function travel(i){
 let [x,y]=places[i]
 teleport(x,y+31);blip(1.35)
}
function label(x,y,s,c='#fff6d5',size=8,center=true){
 ctx.font=size+'px P, monospace';ctx.textAlign=center?'center':'left';ctx.fillStyle=c
 ctx.fillText(s,Math.round(x),Math.round(y))
}
function tag(x,y,s,c){
 ctx.font='8px P, monospace'
 let w=Math.ceil(ctx.measureText(s).width)+14
 r(x-w/2,y-11,w,15,'#211d36ed');r(x-w/2+2,y-13,w-4,19,'#211d36ed')
 label(x,y,s,c)
}
function objectName(o){return o[3]===3&&state.won?'LeafOS':o[2]}
function interact(target=near){
 if(!panel.hidden){activateFocused();return}
 if(screenMode==='battle'){strike();return}
 if(!target){if(screenMode==='room')showRoomHelp();else journal();return}
 stopMoving();blip();let i=target[3]
 if(i<3||i===3&&state.won)return visit(i)
 if(i===3)return gate()
 if(i===4)return talkFinik()
 if(i===5)return talkLumi()
 if(i===6)return atlas()
 if(i===7){state.star=true;commit();return say('Искра леса','Искра переливается, как утренняя роса. В замке её ждёт сонный цветок.','В рюкзак',closePanel)}
 if(i===8)return outside()
 if(i===9)return magicFlower()
 encounter(i)
}
// Grid navigation. The collision mask uses the footprint at a character's feet.
const cell=4,cols=WORLD_W/cell,rows=WORLD_H/cell,total=cols*rows
const mask=new Uint8Array(total),pathPrev=new Int32Array(total),walkQueue=new Int32Array(total)
let routePoints=[],targetId=null,autoRun=false,hoverId=null,trailDust=[],lastDust=0
function cellIndex(x,y){return Math.floor(y/cell)*cols+Math.floor(x/cell)}
function fromCell(idx){return {x:(idx%cols)*cell+2,y:Math.floor(idx/cols)*cell+2}}
function buildNavigation(){
 function set(x,y,w,h,n){
   let a=clamp(Math.floor(x/cell),0,cols-1),b=clamp(Math.ceil((x+w)/cell),0,cols)
   for(let j=clamp(Math.floor(y/cell),0,rows-1);j<Math.min(rows,Math.ceil((y+h)/cell));j++)mask.fill(n,j*cols+a,j*cols+b)
 }
 for(let [x,y,w,h] of solids)set(x-4,y-2,w+8,h+4,1)
 for(let y of [254,742])set(651,y-12,137,24,0)
 set(0,0,WORLD_W,32,1);set(0,WORLD_H-14,WORLD_W,14,1);set(0,0,14,WORLD_H,1);set(WORLD_W-14,0,14,WORLD_H,1)
}
function isFree(x,y){return x>=0&&y>=0&&x<WORLD_W&&y<WORLD_H&&!mask[cellIndex(x,y)]}
function clearLine(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)/1.7)
 for(let j=1;j<=n;j++)if(!isFree(a.x+dx*j/n,a.y+dy*j/n))return false
 return true
}
function findPath(actor,end){
 const begin=cellIndex(actor.x,actor.y),goal=cellIndex(end.x,end.y)
 if(isFree(end.x,end.y)&&clearLine(actor,end))return [end]
 pathPrev.fill(-1);pathPrev[begin]=begin;walkQueue[0]=begin
 let first=0,last=1,best=begin,d2=Infinity
 while(first<last){
    const c=walkQueue[first++]
    if(c===goal){best=c;break}
    const dx=c%cols-goal%cols,dy=(c/cols|0)-(goal/cols|0),sq=dx*dx+dy*dy
    if(sq<d2){best=c;d2=sq}
    for(let d of [1,-1,cols,-cols]){
      let k=c+d
      if(mask[k]||pathPrev[k]!==-1)continue
      pathPrev[k]=c;walkQueue[last++]=k
    }
 }
 let raw=[]
 for(let i=best;i!==begin;i=pathPrev[i])raw.push(fromCell(i))
 const points=[]
 let a=actor
 while(raw.length){
    let j=raw.length-1
    while(j>0&&clearLine(a,raw[j-1]))j--
    a=raw[j];points.push(a);raw.length=j
 }
 return points
}
function stopMoving(){keys={};walking=false;routePoints=[];targetId=null;autoRun=false}
function plot(x,y,id=null,fast=false){
 if(screenMode==='battle')return
 stopMoving();hoverId=null;targetId=id;autoRun=fast
 if(screenMode==='world'){
   const dest={x:clamp(x,16,WORLD_W-16),y:clamp(y,34,WORLD_H-15)}
   routePoints=findPath(hero,dest)
 }else{
   routePoints=[{x:clamp(x,43,437),y:clamp(y,110,237)}]
 }
 if(!routePoints.length)routePoints.push({x:hero.x,y:hero.y})
}
function approach(o,fast=false){
 if(!o)return
 if(Math.hypot(o[0]-hero.x,o[1]-hero.y)<(screenMode==='world'?38:31))return interact(o)
 let offset=o[3]===8?0:o[3]===20?0:o[3]<4?18:13
 plot(o[0],o[1]+offset,o[3],fast)
}
const axis=(a,b)=>Number(!!keys[a])-Number(!!keys[b])
function walk(dt){
 let dx=axis('d','a'),dy=axis('s','w'),arrive=null
 const interior=screenMode==='room'
 const targets=interior?furniture():activeObjects()
 const speed=(autoRun||keys.run?181:interior?112:123)*dt
 if(!panel.hidden){dx=dy=0}
 else if(routePoints.length){
   const dest=routePoints[0];dx=dest.x-hero.x;dy=dest.y-hero.y
   if(Math.hypot(dx,dy)<=speed+.1){
      hero.x=dest.x;hero.y=dest.y;routePoints.shift()
      if(!routePoints.length){arrive=targetId;stopMoving()}
      dx=dy=0
   }
 }
 let d=Math.hypot(dx,dy);walking=d>0||routePoints.length>0
 if(d){
   let nx=hero.x+dx/d*speed,ny=hero.y+dy/d*speed
   direction=Math.abs(dx)>Math.abs(dy)?'side':dy<0?'up':'down'
   if(Math.abs(dx)>.01)facing=dx<0?-1:1
   if(interior){hero.x=clamp(nx,43,437);hero.y=clamp(ny,110,239)}
   else if(routePoints.length){hero.x=nx;hero.y=ny}
   else{
     if(isFree(nx,hero.y))hero.x=nx
     if(isFree(hero.x,ny))hero.y=ny
   }
   if(!interior&&clock-lastDust>.098){
     lastDust=clock;trailDust.push({x:hero.x,y:hero.y,t:clock})
   }
 }
 near=null
 let best=interior?31:38
 for(const o of targets){
   const d=Math.hypot(o[0]-hero.x,o[1]-hero.y)
   if(d<best){near=o;best=d}
 }
 if(arrive!=null){
    const item=targets.find(a=>a[3]===arrive)
    if(item&&Math.hypot(item[0]-hero.x,item[1]-hero.y)<42)interact(item)
    else notify('Подойди чуть ближе')
 }
 if(frameDt>0&&walking&&clock-saveTimer>1){saveTimer=clock;commit()}
}
function drawRoute(){
 for(let n of trailDust){
   let t=clock-n.t
   if(!still&&t<.42)r(n.x+Math.sin(n.t*7)*4,n.y-6*t,2,2,state.trail?'#fff39a':'#fff3bb99')
 }
 trailDust=trailDust.filter(p=>clock-p.t<.43)
 if(!routePoints.length)return
 let a=hero
 for(let b of routePoints){
   const d=Math.hypot(b.x-a.x,b.y-a.y)
   for(let i=5;i<d;i+=10){
    let x=a.x+(b.x-a.x)*i/d,y=a.y+(b.y-a.y)*i/d
    r(x-1,y-1,4,4,'#35283277');r(x,y,2,2,'#fffada')
   }
   a=b
 }
 for(let i of [-1,1])line(a.x+i*5,a.y-7,a.x,a.y-2,'#fff9cf',2)
}
function objectiveTarget(){
 if(screenMode==='battle')return null
 if(screenMode==='room')return furniture().find(o=>o[3]===(!state.seen.includes(room)?11:8))
 if(state.final)return null
 let i=zone(hero.x,hero.y)
 if(i<3&&!state.seen.includes(i))return places[i]
 let next=[0,1,2,3].find(k=>!state.seen.includes(k))
 return places[next??4]
}
function markTarget(cx,cy){
 let o=objectiveTarget()
 if(hoverId!==null){let hover=(screenMode==='room'?furniture():activeObjects()).find(v=>v[3]===hoverId);if(hover&&hover!==near)tag(clamp(hover[0]-cx,76,map.width-76),clamp(hover[1]-cy+18,18,map.height-8),objectName(hover))}
 if(!o||near&&near[3]===o[3])return
 let x=o[0]-cx,y=o[1]-cy-(o[3]===8?14:33),w=map.width,h=map.height
 const c='#ffec84',a=still?0:Math.round(Math.sin(clock*4)*2)
 if(x<12||x>w-12||y<17||y>h-14){
   let dx=x-w/2,dy=y-h/2,scale=Math.max(Math.abs(dx)/(w/2-18),Math.abs(dy)/(h/2-18))
   let u=w/2+dx/scale,v=h/2+dy/scale
   oval(u,v,10,10,ink)
   const angle=Math.atan2(dy,dx)
   for(let j of [-1,1])line(u+Math.cos(angle)*4,v+Math.sin(angle)*4,u+Math.cos(angle+2.25*j)*6,v+Math.sin(angle+2.25*j)*6,c,2)
 }else{
    y+=a
    for(let j of [-1,1]){
     line(x+j*6-1,y-7,x-1,y-1,ink,4);line(x+j*5,y-6,x,y-1,c,2)
    }
 }
}
function helpLine(small){
 if(screenMode==='battle')return small?'Стрелки для движения, E для удара':'Движение — WASD или стрелки · E / пробел — удар · Esc — пауза'
 return small?'Коснись предмета или подойди и нажми E':'WASD / стрелки — идти · Shift — бег · E — действие · M — карта · Esc — назад'
}
let mobileWorld=false,uiSignature=''
function sizeGame(){
 const mobile=innerWidth<720&&innerHeight>innerWidth
 mobileWorld=mobile&&screenMode==='world'
 let w=mobileWorld?320:480,h=mobileWorld?332:270
 if(map.width!==w||map.height!==h){map.width=w;map.height=h;camSnap=true}
 $('console').classList.toggle('indoors',screenMode==='room')
 $('console').classList.toggle('fighting',screenMode==='battle')
 $('help').textContent=helpLine(mobile)
}
function syncHud(force=false){
 const here=zone(hero.x,hero.y)
 let o=objectiveTarget(),battleOn=screenMode==='battle'
 let region=screenMode==='world'?regions[here]:battleOn?'Баг 0xB0':interiors[room]
 const key=[region,state.final,state.won,state.seen.join('.'),near?.[3],routePoints.length>0,aim,panel.hidden,o?.[3],!!badge].join('/')
 if(!force&&uiSignature===key)return
 uiSignature=key
 $('where').textContent=region
 for(let id of ['log','atlas','bag'])$(id).disabled=battleOn
 $('beacons').classList.toggle('allDone',beacons()===3)
 $('context').hidden=battleOn||!near||!panel.hidden||routePoints.length>0
 if(!$('context').hidden)$('context').innerHTML='<b>E</b> '+(near[3]<4?'Войти · ':'')+objectName(near)
 $('beacons').innerHTML=[0,1,2].map((j)=>'<i class="'+(state.seen.includes(j)?'on':'')+'">'+pix('gem')+'</i>').join('')+'<span>'+beacons()+'/3</span>'
 $('objective').textContent=task()
 let a=$('navigate')
 a.textContent=battleOn?(aim?'Ударить':'Пауза'):!o?'Карта':routePoints.length?'Стоп':o===near||o[3]===near?.[3]?o[3]===8?'Выйти':o[3]<4?'Войти':'Открыть':'К цели →'
 a.onclick=()=>{
  if(!panel.hidden)return
  if(battleOn)return aim?strike():pauseGame()
  if(routePoints.length)return stopMoving()
  if(!o)return atlas()
  approach(o,true)
 }
}
function tick(ms){
 frameDt=prev?Math.min(.045,(ms-prev)/1000):0;prev=ms
 clock+=frameDt
 if(screenMode!=='battle')walk(frameDt)
 start(map)
 if(screenMode==='battle')fight(panel.hidden?frameDt:0)
 else if(screenMode==='room')decoratedRoom()
 else drawWorld()
 syncHud()
}
function projectPoint(e){
 const b=map.getBoundingClientRect()
 return {x:(e.clientX-b.left)*map.width/b.width+(screenMode==='world'?camX:0),y:(e.clientY-b.top)*map.height/b.height+(screenMode==='world'?camY:0)}
}
function hit(x,y){
 let world=screenMode==='world',items=world?activeObjects():furniture()
 let best=null,dist=Infinity
 for(let obj of items){
   let [a,b,,i]=obj
   let w=i<4?78:i===11?56:i===20?22:i===40?42:i===13||i===8?29:i===41||i===45||i===46?32:21
   let h=i<4?148:i===11?90:i===40||i===25?97:i===13?36:i===8?14:i===12||i===10?64:i===21||i===41||i===45||i===46?62:36
   if(Math.abs(x-a)<w&&y>b-h&&y<=b+15){
     const d=Math.hypot(x-a,y-b+h/3)
     if(d<dist){dist=d;best=obj}
   }
   if(i===20&&((x-500)/65)**2+((y-305)/35)**2<1)return obj
 }
 return best
}
function press(k){
 if(view!=='game')return
 if(!panel.hidden){
    if(k==='escape'||k==='j'||k==='m'||k==='b')return closePanel()
    if(k==='e')activateFocused()
    if(['w','a','s','d'].includes(k))moveFocus(k)
    return
 }
 if(k==='escape'){if(screenMode==='room')outside();else pauseGame();return}
 if(k==='m'&&screenMode!=='battle')return atlas()
 if(k==='j'&&screenMode!=='battle')return journal()
 if(k==='b'&&screenMode!=='battle')return backpack()
 if(k==='e')return interact()
 routePoints=[];targetId=null;autoRun=false;keys[k]=true
}
const keyMap={ArrowUp:'w',KeyW:'w',ArrowDown:'s',KeyS:'s',ArrowLeft:'a',KeyA:'a',ArrowRight:'d',KeyD:'d',Space:'e',Enter:'e',KeyE:'e',Escape:'escape',KeyJ:'j',ShiftLeft:'run',ShiftRight:'run',KeyM:'m',KeyB:'b'}
function initGame(){
 document.querySelectorAll('[data-pix]').forEach(el=>el.innerHTML=pix(el.dataset.pix))
 $('sound').onclick=()=>{sound=!sound;save('audio',sound);audioMode();if(sound)blip()}
 $('pause').onclick=pauseGame
 $('context').onclick=()=>interact()
 $('veil').onclick=e=>{if(e.target===$('veil'))closePanel()}
 addEventListener('keydown',e=>{
   if(view!=='game'||e.ctrlKey||e.altKey||e.metaKey)return
   if(!panel.hidden&&e.code==='Tab')return trapPanelTab(e)
   let k=keyMap[e.code];if(!k)return
   if(['Enter','Space'].includes(e.code)&&document.activeElement?.matches('#game button:focus-visible')&&!e.repeat&&(!panel.hidden||document.activeElement.closest('.hud')))return
   e.preventDefault();if(!e.repeat)press(k)
 })
 addEventListener('keyup',e=>keys[keyMap[e.code]]=false)
 addEventListener('resize',()=>{if(view==='game'){sizeGame();syncHud(true)}})
 addEventListener('blur',()=>{keys={};if(view==='game'&&screenMode==='battle'&&panel.hidden)pauseGame()})
 document.addEventListener('visibilitychange',()=>{
   prev=0
   if(view!=='game')return
   if(document.hidden){commit();keys={};if(screenMode==='battle'&&panel.hidden)pauseGame()}
   audioMode()
 })
 addEventListener('pagehide',()=>{if(view==='game')commit()})
 for(let b of document.querySelectorAll('.touch button')){
   const k=b.dataset.k
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(k)}
   b.onlostpointercapture=()=>keys[k]=false
   b.onclick=e=>{if(e.detail===0)press(k)}
 }
 map.onpointermove=e=>{
   if(!panel.hidden)return
   const {x,y}=projectPoint(e)
   if(screenMode==='battle'){if(e.buttons&& !aim)battleGoal={x,y};return}
   hoverId=hit(x,y)?.[3]??null
   map.style.cursor=hoverId===null?'crosshair':'pointer'
 }
 map.onpointerleave=()=>hoverId=null
 map.onpointerdown=e=>{
   if(!panel.hidden||!e.isPrimary||e.button!==0)return
   let {x,y}=projectPoint(e)
   if(screenMode==='battle'){
     if(aim)return strike()
     map.setPointerCapture(e.pointerId);battleGoal={x,y};return
   }
   const o=hit(x,y)
   if(o)return approach(o)
   plot(x,y)
 }
}

