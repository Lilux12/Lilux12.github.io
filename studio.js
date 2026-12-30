// 12 × 12 badge editor. The saved design is only shared with the local game.
const paintColors=['','#282031','#fffbed','#f97867','#ffbd5b','#ffd95f','#54cb89','#6de9e5','#70b8ff','#7665de','#f49ddb','#99634b']
const paintNames=['Ластик','Тёмный','Молочный','Коралловый','Оранжевый','Жёлтый','Зелёный','Мятный','Голубой','Фиолетовый','Розовый','Коричневый']
const stamps=[
 ['Булик','............','.11......11.','.1a111111a1.','.1111111111.','111111111111','112211112211','112111112111','11111aa11111','.1111111111.','..33333333..','...33..33...','............'],
 ['Сердце','............','............','..333..333..','.3223333333.','.3233333333.','.3333333333.','..33333333..','...333333...','....3333....','.....33.....','............','............'],
 ['Лист','............','........666.','.....666676.','....6666776.','...66667766.','..666677666.','..66677666..','..6677666...','...77.......','..77........','.77.........','............'],
 ['Звезда','............','.....55.....','.....55.....','....5555....','.5555255555.','..55555555..','...555555...','...555555...','..555..555..','..55....55..','............','............']
]
function templatePixels(i){return stamps[i].slice(1).join('').split('').map(v=>parseInt(v,16)||0)}
function validateBadge(arr){return Array.isArray(arr)&&arr.length===144&&arr.every(v=>Number.isInteger(v)&&v>=0&&v<paintColors.length)}
let badge=read('badge',null)
if(!validateBadge(badge))badge=null
function drawBadge(context,data,x=0,y=0,z=1){
 data.forEach((v,i)=>{if(v){context.fillStyle=paintColors[v];context.fillRect(x+(i%12)*z,y+Math.floor(i/12)*z,z,z)}})
}
function initStudio(){
 const editor=$('editor'),pen=editor.getContext('2d')
 let pixels=read('badgeDraft',badge||templatePixels(0))
 if(!validateBadge(pixels))pixels=templatePixels(0)
 let color=3,eraser=false,before=null,last=null,history=[],redo=[],keyCursor=-1
 function status(){
   $('undo').disabled=!history.length;$('redo').disabled=!redo.length
   $('applyBadge').disabled=$('download').disabled=!pixels.some(Boolean)
   $('eraser').setAttribute('aria-pressed',String(eraser))
   Array.from($('palette').children).forEach((el,i)=>el.setAttribute('aria-pressed',String(!eraser&&i+1===color)))
 }
 function render(){
    pen.clearRect(0,0,336,336)
    for(let i=0;i<144;i++){pen.fillStyle=((i%12+Math.floor(i/12))%2?'#f0e9fa':'#fffaf7');pen.fillRect((i%12)*28,(i/12|0)*28,28,28)}
    drawBadge(pen,pixels,0,0,28)
    pen.fillStyle='#32253a15'
    for(let j=0;j<12;j++){pen.fillRect(28*j,0,1,336);pen.fillRect(0,28*j,336,1)}
    if(keyCursor>=0){pen.strokeStyle='#2378ff';pen.lineWidth=3;pen.strokeRect(keyCursor%12*28+2,(keyCursor/12|0)*28+2,24,24)}
    status()
 }
 function remember(){
   if(before&&before.some((v,i)=>v!==pixels[i])){
     history.push(before);if(history.length>60)history.shift();redo=[];$('savedBadge').textContent=''
   }
   before=last=null;save('badgeDraft',pixels);render()
 }
 function replace(data){before=[...pixels];pixels=[...data];remember()}
 function point(e){let rect=editor.getBoundingClientRect();return [Math.floor((e.clientX-rect.left)*12/rect.width),Math.floor((e.clientY-rect.top)*12/rect.height)]}
 function draw(e){
   if(!before)return
   const [x,y]=point(e);if(x<0||x>11||y<0||y>11){last=null;return}
   const [a,b]=last||[x,y],n=Math.max(1,Math.abs(a-x),Math.abs(b-y))
   for(let q=0;q<=n;q++)pixels[Math.round(a+(x-a)*q/n)+12*Math.round(b+(y-b)*q/n)]=eraser||e.buttons===2?0:color
   last=[x,y];render()
 }
 editor.oncontextmenu=e=>e.preventDefault()
 editor.onpointerdown=e=>{if(!e.isPrimary)return;editor.setPointerCapture(e.pointerId);keyCursor=-1;before=[...pixels];last=null;draw(e)}
 editor.onpointermove=e=>{if(editor.hasPointerCapture(e.pointerId))draw(e)}
 editor.onlostpointercapture=remember
 editor.onkeydown=e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click();return}
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Enter','Delete','Backspace'].includes(e.key))return
    e.preventDefault();if(keyCursor<0)keyCursor=0
    if(e.key.startsWith('Arrow'))keyCursor=Math.min(143,Math.max(0,keyCursor+({ArrowUp:-12,ArrowDown:12,ArrowLeft:-1,ArrowRight:1})[e.key]))
    else{before=[...pixels];pixels[keyCursor]=eraser||e.key==='Delete'||e.key==='Backspace'?0:color;remember()}
    render()
 }
 editor.onblur=()=>{keyCursor=-1;render()}
 for(let j=1;j<paintColors.length;j++){
    const btn=document.createElement('button');btn.style.backgroundColor=paintColors[j];btn.title=paintNames[j];btn.setAttribute('aria-label',paintNames[j])
    btn.onclick=()=>{color=j;eraser=false;status()};$('palette').append(btn)
 }
 stamps.forEach(([n],j)=>{
    let b=document.createElement('button'),c=document.createElement('canvas');c.width=c.height=12
    b.append(c);drawBadge(c.getContext('2d'),templatePixels(j));b.title=n;b.setAttribute('aria-label','Шаблон «'+n+'»');b.onclick=()=>replace(templatePixels(j));$('templates').append(b)
 })
 $('eraser').onclick=()=>{eraser=!eraser;status()}
 $('clear').onclick=()=>replace(Array(144).fill(0))
 for(let k of ['undo','redo'])$(k).onclick=()=>{let from=k==='undo'?history:redo,to=k==='undo'?redo:history;if(!from.length)return;to.push([...pixels]);pixels=from.pop();$('savedBadge').textContent='';remember()}
 $('download').onclick=()=>{
    const el=document.createElement('canvas');el.width=el.height=768;drawBadge(el.getContext('2d'),pixels,0,0,64)
    const link=document.createElement('a');link.download='bulik-badge.png';link.href=el.toDataURL();link.click()
 }
 $('applyBadge').onclick=()=>{
   badge=[...pixels];miniMap=null;let saved=save('badge',badge)
   $('savedBadge').textContent=saved?'Сохранено на этом устройстве':'До закрытия вкладки';play()
   notify('Значок на флаге у школы и в рюкзаке')
 }
 render()
}

