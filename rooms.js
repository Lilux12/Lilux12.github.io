const interiors=['Класс расписаний','Станция связи','Лесная игротека','Сердце LeafOS']
const relics=['Расписание','Память сигнала','Ход конём','Включение ядра']
const clues=['Записка на полях','Заметки инженера','Потёртый свиток','Схема питания']
const hints=['Первой идёт физика, а история — последней. Литература должна быть перед алгеброй.','У каждого сигнала свой цвет и звук. Следи за тремя лампочками. Повтор можно запросить в любой момент.','Конь шагает на две клетки по прямой и на одну вбок. Первый ход — на одну клетку вправо и на две вверх.','Включена только средняя секция. Нажми сначала левую кнопку, затем правую.']
const names=['Чернильный ключ','Лунный диод','Янтарный конь','Кристалл ядра']
const roomPalette=[
 ['#512e3a','#955241','#bb7549','#f3ac63','#ffe495','#a94242','#ffd381'],
 ['#161d3f','#302c62','#464477','#706ab8','#9aceff','#2e3379','#6be8f9'],
 ['#192949','#3a4955','#79494a','#b47652','#fed58c','#176458','#8cf9b6'],
 ['#241e3e','#43346a','#594780','#8270ac','#bca2e8','#5a2d62','#f7a5ef']
]
function furniture(){return [
 [240,234,'Выход',8],[240,108,relics[room],11],[96,112,clues[room],12],
 [384,112,'О проекте',10],[82,194,'Сундук',13],[395,190,room===3?'Цветок':['Филин','Луна','Лис'][room],room===3?9:14]
]}
function itemRow(x,y,w,bg,lit){
 box(x,y,w,12,ink,bg,2);r(x+3,y+2,w-6,2,lit)
}
function bookcase(x,y,z,wide=34){
 let [e,s,m,hi,lt,rug,ac]=roomPalette[z]
 box(x,y,wide,85,e,m,2)
 for(let i=0;i<4;i++){
   let b=y+22+i*19;box(x+3,b-18,wide-6,18,e,s)
   for(let j=0;j<wide-10;j+=5){
     let h=8+rnd(7),a=x+5+j,c=['#fbc264','#e67569','#7cc292','#a889d5','#4aa2bb'][rnd(5)]
     if(z%2===0){r(a,b-h-2,4,h,c);r(a,b-6,4,1,lt)}
     else{r(a,b-15,4,12,e);r(a+1,b-14,2,7,hi);r(a+1,b-6,2,2,rnd(2)?ac:lt)}
   }
   r(x+1,b,wide-2,2,hi)
 }
 itemRow(x-3,y-3,wide+6,m,hi)
}
function wallWindow(x,z){
 let [e,s,m,hi,lt,rug,ac]=roomPalette[z]
 let y=53
 oval(x,y,26,28,e);oval(x,y,23,25,hi);oval(x,y,20,23,e)
 r(x-26,y,53,37,e);r(x-23,y,47,37,hi);r(x-20,y,41,37,e)
 oval(x,y,18,21,z%2?'#232950':'#74cec6');r(x-18,y,37,35,z%2?'#232950':'#74cec6')
 oval(x+7,y-7,7,7,z===3?'#bb89f4':'#fff4bf')
 for(let a=-12;a<17;a+=8)pine(x+a,87,rand(18,30),s,z%2?m:'#39967b')
 r(x-1,y-22,3,56,e);r(x-18,56,37,3,e);r(x-27,86,55,6,e);r(x-26,87,53,3,lt)
}
function pot(x,y,z){
 let [e,s,m,hi,lt,rug,ac]=roomPalette[z]
 shadow(x,y,14,4);box(x-10,y-16,21,17,e,m,2);box(x-13,y-21,27,7,e,hi,2);r(x-6,y-12,3,9,lt)
 for(let j=-2;j<3;j++){
   let a=x+j*6,b=y-31-rnd(9)
   line(x,y-20,a,b,'#165142',2);oval(a,b,5,8,'#11464d');oval(a,b-2,4,6,z%2?'#725aac':'#4daa6e')
   r(a-1,b-4,2,4,z%2?'#c188d2':'#9ddb7b')
 }
}
function roomBase(z){
 const [e,s,m,hi,lt,rug,ac]=roomPalette[z]
 r(0,0,480,270,e);r(0,0,480,106,z===0?'#f7bd78':z===1?'#262653':z===2?'#2a5a54':'#565084')
 for(let j=0;j<10;j++)for(let k=-1;k<16;k++){
   let x=k*32+j%2*16,y=j*11
   r(x,y,31,10,'#00000012');r(x+2,y,27,1,'#ffffff0d')
 }
 r(0,9,480,7,e);r(0,10,480,2,hi)
 r(0,101,480,169,s)
 for(let y=107;y<269;y+=13)for(let k=-1;k<11;k++){
   let x=k*48+(y%3)*16
   r(x,y,47,12,m);r(x,y,47,1,hi+'77')
   r(x+rand(1,20),y+rand(3,10),rnd(16)+3,1,s+'60')
   if(z===1){r(x+6,y+5,9,1,lt+'66');r(x+15,y+6,3,2,hi)}
 }
 r(0,101,480,11,e+'60')
 for(let x of [0,452]){box(x,0,28,270,e,m,2);r(x+5,0,3,270,hi);bookcase(x,40,z,28);bookcase(x,164,z,28)}
 // Woven and circuit-board floor motifs
 box(139,122,202,104,e,rug,3);box(144,127,192,94,ac,rug,2)
 for(let j=0;j<20;j++)for(let b of [132,215])star(154+j*9,b,2,ac)
 for(let a=0;a<15;a++){r(135,125+a*7,4,3,ac);r(341,125+a*7,4,3,ac)}
 if(z===2){
   for(let j=0;j<60;j++){let x=j%10,y=j/10|0;r(180+x*12,138+y*12,12,12,(x+y)%2?'#2f8570':'#b6cb92')}
 }else{
   for(let j of [-1,1])for(let a of [-1,1]){
    for(let i=0;i<2;i++)line(240+j*(41-i*6),175,240,175+(31-i*6)*a,ac)
    if(z===1||z===3){line(240+j*86,175+a*18,240+j*61,175+a*18,ac);line(240+j*61,175+a*18,240+j*49,175,ac);oval(240+j*49,175,3,3,ac)}
   }
 }
 bookcase(130,20,z,35);bookcase(315,20,z,35)
 for(let x of [64,416])wallWindow(x,z)
 for(let x of [96,384]){
   shadow(x,106,38,7);box(x-30,84,60,24,e,m,2);itemRow(x-35,80,70,hi,lt)
   for(let j=-1;j<=1;j++){box(x+j*17-8,92,16,13,e,hi);r(x+j*17-2,96,4,3,e)}
   if(x===96){
      for(let j=0;j<3;j++){r(x-21+j*3,75-j*4,24,5,e);r(x-20+j*3,76-j*4,22,3,j%2?'#8f5ada':ac)}
      box(x-8,64,26,20,e,'#fff6bd',2);r(x+4,65,1,17,'#b36352')
      for(let n=0;n<3;n++)for(let j of [0,12])r(x-5+j,69+n*4,7,1,m)
   }else{
      box(x-7,69,15,12,e,s,2);box(x-19,49,38,28,e,hi,2);r(x-16,52,32,20,'#203853')
      artIcon(z,x,63)
   }
 }
 // Lamps, curtains, terminals.
 for(let a of [-1,1]){
   let x=240+a*62
   r(x-1,0,3,33,e);oval(x,35,7,7,lt);tri(x,23,13,14,e);tri(x,26,10,10,hi);r(x-12,34,25,2,e);glow(x,39,26,ac+'73')
 }
 shadow(240,103,63,7);box(184,84,112,21,e,m,2);itemRow(179,79,122,hi,lt)
 for(let x of [197,240,283])box(x-8,92,16,10,e,s)
 if(z===0){
   box(189,19,102,61,e,hi,2);box(194,24,92,51,e,'#22584b',2)
   label(240,39,'УРОКИ','#fff6bd');r(202,42,76,1,'#a8d8a6')
   for(let j=0;j<4;j++){r(202,46+6*j,4,3,ac);r(210,46+6*j,rand(12,37),2,'#b5ebd7');r(263,46+6*j,13,2,'#ffdea8')}
   box(271,72,10,4,e,lt)
   for(let x of [43,406]){box(x,123,30,18,e,hi);r(x+3,126,24,3,lt);r(x+11,131,8,2,e)}
 }else if(z===1){
   for(let x of [202,279]){box(x-11,28,22,49,e,hi,2);box(x-9,30,18,43,e,'#16244c');for(let j=0;j<8;j++)r(x-6,35+4*j,rnd(8)+4,2,j%2?ac:'#cf93ff')}
   box(211,16,58,60,e,hi,2);box(214,19,52,54,e,'#111a3d',2)
   for(let a=0;a<40;a++)r(218+rnd(44),23+rnd(41),1,1,'#fff')
   oval(240,43,16,16,'#a8f4fd');oval(247,40,14,16,'#181b40')
   for(let j of [44,409]){box(j,119,28,33,ink,hi,2);for(let n=0;n<3;n++)r(j+4,126+6*n,20,3,s)}
 }else if(z===2){
   box(204,14,72,66,e,'#f1b16e',2)
   for(let j=0;j<64;j++){let x=j%8,y=j/8|0;r(212+x*7,19+y*7,7,7,(x+y)%2?e:'#fff7c0')}
   label(224,63,'К','#e7494f');star(250,30,4,'#f39533')
   for(let a of [55,193,288,407])for(let j=-1;j<2;j++){let x=a+j*10
     let h=rand(16,53);r(x,0,2,h,'#4ba36a')
     for(let k=0;k<h;k+=5)oval(x+(k%2?2:-2),k,3,2,k%2?'#4baf70':'#81c263')
     star(x,h,2,'#ffcd79')
   }
 }else{
    oval(240,53,37,37,e);oval(240,53,34,34,hi);oval(240,53,31,31,'#213d54')
    for(let i=0;i<16;i++)star(240+26*Math.cos(i*.393),53+26*Math.sin(i*.393),1,ac)
    stamp(220,31,25,25,40,40,()=>artIcon(3,12,12))
    for(let x of [54,426]){box(x-9,119,19,25,e,hi);itemRow(x-15,117,30,m,hi)}
 }
 pot(55,229,z);pot(425,229,z)
 for(let x of [153,323]){box(x-23,230,46,16,e,s);r(x-20,232,40,4,hi);r(x-20,238,40,3,m)}
 r(0,250,480,20,'#19172e')
 r(209,232,62,18,ink);for(let y of [236,242,248])r(210,y,60,4,hi)
}
const roomCache=[]
function decoratedRoom(){
 const z=room
 if(!roomCache[z])roomCache[z]=surface(480,270,()=>roomBase(z))
 ctx.drawImage(roomCache[z],0,0)
 let c=roomPalette[z][6],done=state.games.includes(z)
 drawRoute()
 for(let x of [197,240,283]){r(x-4,95,8,3,done?'#71ffab':c);glow(x,96,10,done?'#8bffab6a':c+'66')}
 if(z===1){for(let j=0;j<3;j++){let a=clock*1.6+j*2;star(240+Math.cos(a)*21,44+Math.sin(a)*16,2,c)}}
 if(z===3)for(let x of [54,426])flame(x,116,true)
 shadow(82,195,21,5)
 box(62,171,40,25,ink,'#9b5539',2);box(64,178,36,7,ink,'#ffd265');r(78,180,8,7,'#f6ba50')
 if(state.chests.includes(z)){box(62,160,40,16,ink,'#f5b652',2);r(65,174,34,8,'#382039')}
 else if(done)glint(82,170,'#ffe774',2)
 if(z===3){r(394,168,3,22,'#69df9d');oval(389,181,6,3,'#4bc194');oval(400,176,6,3,'#80eaa8');for(let k=0;k<6;k++)oval(395+Math.cos(k*1.047)*7,165+Math.sin(k*1.047)*7,5,5,'#ff96cd');star(395,165,5,'#ffe995');glow(395,166,22,'#ff9ace88')}
 else drawAnimal(395,190,[4,1,5][room])
 cat(hero.x,hero.y,walking)
 for(let [x,y,,id] of furniture())if(id!==8)glint(x+10,y-7,c)
 tag(240,261,'Выход')
 markTarget(0,0)
}

