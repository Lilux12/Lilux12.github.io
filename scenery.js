// Pixel landscape: static terrain, depth-sorted sprites and live elements.
const WORLD_W=1440,WORLD_H=960
const regions=['Солнечная деревня','Ночной город','Волшебный лес','Замок сбоев']
const regionColors=['#ffda88','#9dc6ff','#80efbc','#f9a2c3']
const places=[
 [242,218,'Дневник+',0],[1176,218,'LunarMod',1],[242,706,'Игры для Mi Band',2],[1176,706,'Замок',3],
 [386,244,'Финик',4],[548,818,'Люми',5],[620,220,'Карта',6],[96,862,'Искра леса',7]
]
const landmarks=[
 [425,308,'Пруд',20],[908,211,'Автомат',21],[473,678,'Грибник Мох',22],[1004,846,'Алтарь',23],
 [158,298,'Почта',24],[1326,394,'Антенна',25],[360,855,'Колодец',26],[1296,642,'Дракон Глитч',27],
 [527,177,'Мельница',40],[380,376,'Фруктовая лавка',41],[1030,358,'Фонтан',42],[500,892,'Звонкие грибы',43],
 [873,636,'Костёр',44],[104,173,'Пекарня',45],[832,350,'Кафе',46],[1398,892,'Звездочёт',47]
]
const petals=[[103,82],[595,400],[996,151],[1370,441],[113,612],[636,879],[831,797],[1276,877]]
const homeNames=['Школа','Обсерватория','Игротека','Замок']
const mapObjects=places.concat(landmarks,petals.map(([x,y],j)=>[x,y,'Осколок света',30+j]))
function zone(x,y){return +(x>=720)+2*(y>=480)}
function activeObjects(){
 return mapObjects.filter(([, , ,i])=>!(i===7&&state.star||i>=30&&i<38&&state.found.includes(i-30)))
}
const field=document.createElement('canvas'),sprites=[],elements=[],solids=[]
let mapBuilt=false
const rand=(l,h)=>l+rnd(h-l+1)
function surface(w,h,draw){
 const buffer=document.createElement('canvas');buffer.width=w;buffer.height=h
 const old=ctx;ctx=buffer.getContext('2d');ctx.imageSmoothingEnabled=false;draw();ctx=old
 return buffer
}
function solid(x,y,w,h){solids.push([Math.round(x),Math.round(y),Math.round(w),Math.round(h)])}
function layer(x,y,w,h,draw,depth=0){
 const pic=surface(w,h,()=>{ctx.translate(Math.floor(w/2),h-1);draw()})
 sprites.push({x,y,w,h,depth:y+depth,draw:()=>ctx.drawImage(pic,x-Math.floor(w/2),y-h+1)})
}
function dynamic(x,y,w,h,draw,depth=0){
 sprites.push({x,y,w,h,depth:y+depth,draw:()=>{ctx.save();ctx.translate(x,y);draw();ctx.restore()}})
}
function groundFX(x,y,draw){elements.push({x,y,draw})}
function shadow(x,y,w,h){oval(x+3,y+1,w,h,'#15143035');oval(x,y,w*.76|0,Math.max(1,h-2),'#14172c25')}
function tri(x,y,w,h,c){for(let j=0;j<h;j++){let v=Math.floor(j*w/h);r(x-v,y+j,2*v+1,1,c)}}
function glow(x,y,radius,c){
 const g=ctx.createRadialGradient(x,y,0,x,y,radius);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00')
 r(x-radius,y-radius,radius*2,radius*2,g)
}
const land=[
 ['#86c761','#81c05c','#9bd570','#67ae57','#bbe275','#508d52'],
 ['#504e84','#484876','#55598e','#424374','#7178ae','#303462'],
 ['#358b71','#32836c','#409979','#2d735f','#6dc581','#235665'],
 ['#706096','#68588d','#786899','#584f83','#9b7cb5','#403c72']
]
const foliage=[
 ['#234f49','#277453','#349157','#54b456','#80cf54','#badd67','#f1ef91'],
 ['#302646','#4b3766','#734278','#b75d97','#dc78a0','#f799ad','#ffcdac'],
 ['#12394b','#145061','#15685f','#278867','#3eaf79','#6acb8b','#9ce6a0'],
 ['#241f49','#36305d','#4d3e87','#654f99','#8a61b4','#b678cb','#ee99dc'],
 ['#342442','#894063','#bc6176','#da7676','#f38c72','#ffb76d','#ffe799']
]
function colors(z){return foliage[z]}
function tuft(x,y,z,type){
 const c=land[z]
 if(z%2){
   r(x,y,rand(2,7),1,c[3]);if(type<3)r(x+1,y-1,2,1,c[4])
 }else{
   r(x-1,y,4,1,c[3]);r(x-2,y-2,1,2,c[3]);r(x,y-3,1,3,c[3]);r(x+2,y-1,1,1,c[3])
   if(type<3){r(x,y-4,1,2,c[4]);r(x+2,y-2,1,2,c[4])}
 }
}
function blossom(x,y,z){
 const c=[['#fff9be','#ffd15d','#fda197','#fff8e0'],['#e187dd','#82d1f6','#8b8afb','#e67eb0'],['#62eed3','#90e482','#ffc776','#e899ff'],['#ee86be','#a592ff','#ffb099','#da83ed']][z]
 r(x,y,1,4,land[z][5]);r(x-2,y+2,2,1,land[z][4]);r(x+1,y+1,2,1,land[z][5])
 star(x,y-1,1,c[rnd(4)]);r(x,y-1,1,1,rnd(2)?'#ffe87a':'#fffde4')
}
function fieldPatch(x,y,w,h,z,count){
 for(let a=0;a<count;a++){let angle=rnd(620)*.01,d=Math.sqrt(rnd(100)*.01),b=x+Math.round(Math.cos(angle)*d*w),c=y+Math.round(Math.sin(angle)*d*h)
 if(a%4===0)blossom(b,c,z);else tuft(b,c,z,a%7)}
}
function leafClump(x,y,w,h,p,base=0){
 const c=colors(p)
 oval(x,y+1,w+1,h,c[0]);oval(x,y,w,h,c[1+base]);oval(x-1,y-2,w-1,h-1,c[2+base])
 let n=2+base
 for(let a=0;a<15;a++){
    let u=x+rand(-w+3,w-3),v=y+rand(-h+2,1)
    if((u-x)**2*h*h+(v-y)**2*w*w>w*w*h*h)continue
    let index=Math.min(6,n+(v<y-h/2?2:1)+(rnd(3)===0?1:0))
    r(u-2,v,5,2,c[index]);r(u-1,v-1,3,1,c[index]);r(u+3,v+2,2,1,c[index-1])
 }
 for(let a=0;a<6;a++)r(x+rand(-w+2,w-3),y+rand(2,h-1),3,1,c[1])
}
function shrub(x,y,p=0){
 shadow(x,y,14,4)
 layer(x,y,40,22,()=>{leafClump(-8,-5,7,5,p);leafClump(6,-6,9,6,p);leafClump(0,-10,8,7,p,1)})
}
function tree(x,y,p=0,large=false){
 const w=large?40:28,h=large?84:62
 shadow(x,y,w,8);solid(x-6,y-6,13,9)
 layer(x,y,w*2+14,h+14,()=>{
   const base=large?-47:-34
   for(let j=0;j<7;j++){
     let u=rand(-15,12);line(0,-11,u,-2,colors(p)[0],2);line(0,-11,u,-4,'#80514b')
   }
   for(let j=0;j<-base;j++){
     let v=Math.floor(Math.sin(j*.1)*2),w=j<8?9-(j>>1):5
     r(v-w,-j-2,2*w,1,'#482b38');r(v-w+2,-j-2,w+2,1,'#855446');r(v-w+2,-j-2,2,1,j>16?'#664540':'#b87850')
   }
   for(let j of [-1,1]){line(0,-11,j*17,-28,'#432f40',4);line(1,-12,1+j*17,-29,'#90584a',2)}
   oval(0,base,w-5,h/3|0,colors(p)[0])
   for(let j=-1;j<2;j++)leafClump(j*(w-13),base+9+Math.abs(j)*2,13,10,p)
   for(let j=-1;j<2;j++)leafClump(j*(w-15),base-3,15,12,p,1)
   leafClump(-5,base-15,14,11,p,1);leafClump(7,base-13,12,10,p,1)
   if(large){leafClump(-7,base-24,16,12,p,1);leafClump(-22,base-14,12,10,p,1)}
   for(let j=0;j<14;j++){
     let a=rand(-w+7,w-7),b=rand(base-10,base+13)
     if(!p&&j%3===0){r(a,b,4,3,'#932e47');r(a,b-1,3,3,'#ff6944');r(a,b-1,1,1,'#ffe9a8');r(a+2,b-2,1,1,'#4e4e25')}
     if(p===2&&j%3===0){r(a,b,1,14,colors(p)[1]);r(a-1,b+9,3,4,'#3a976f');r(a-1,b+14,2,2,'#83ec95')}
     if(p===1||p===4)star(a,b,1,'#ffe1a3')
   }
 })
}
function fir(x,y,h,p){
 const c=colors(p);let w=Math.floor(.32*h)
 shadow(x,y,w,5);solid(x-4,y-8,8,10)
 layer(x,y,w*2+10,h+8,()=>{
  r(-4,-25,8,25,c[0]);r(-2,-24,3,23,'#785253')
  for(let n=0;n<4;n++){
    let a=w-Math.floor(n*w/6),b=-9-n*(h-18)/5|0
    tri(0,b-a*2,a+2,a*2,c[0]);tri(0,b-a*2,a,a*2-3,c[2])
    for(let i=0;i<2*a-4;i++){let b1=b-a*2+i;r(-(i>>1),b1,Math.max(1,(i>>1)+rnd(4)-2),1,c[n===3?4:3]);if(i%4===0)r(-(i>>1),b1,3,1,c[5])}
  }
 })
}
function fence(x,y,num,p=0){
 const edge=p?'#322348':'#623b39',light=p?'#aba0d3':'#ffce87',middle=p?'#655994':'#bc7347'
 for(let i=0;i<num-1;i++){
   r(x+i*15,y-11,16,11,'#1a243a14')
   for(let a of [-4,-11]){r(x+i*15,y+a,16,4,edge);r(x+i*15,y+a,16,3,middle);r(x+i*15,y+a,16,1,light)}
 }
 for(let i=0;i<num;i++){let a=x+i*15;box(a-3,y-16,7,17,edge,middle);r(a-2,y-15,5,2,light);r(a-2,y-12,1,12,light);r(a,y-10,1,1,edge)}
 solid(x-2,y-4,(num-1)*15+5,6)
}
function path(x0,y0,x1,y1,w,z){
 const rim=['#9d9a51','#373163','#246866','#403268'][z],color=['#edbd79','#7673a7','#a99369','#8779a7'][z],light=['#fdd291','#938cc3','#c1af74','#9c8abe'][z]
 let hor=x1!==x0,n=hor?x1-x0:y1-y0
 for(let k=0;k<n;k++){
   let x=x0+(hor?k:0),y=y0+(hor?0:k),a=w+rand(0,2),b=w+rand(0,2)
   let track=(offset,size,col)=>hor?r(x,y+offset,1,size,col):r(x+offset,y,size,1,col)
   track(-a-3,b+a+6,rim);track(-a-1,a+b+2,color)
   if(k%3===0){let s=rand(-w,w);r(x+(hor?0:s),y+(hor?s:0),rand(1,4),rnd(2)+1,rnd(2)?light:'#49263722')}
   if(z%2===1&&k%14===0){track(-a,b+a,'#2c234932');if(k%28===0)track(-a,4,'#f1bc72')}
 }
}
function riverEdge(y){return 717+Math.round(Math.sin(y*.022)*12+Math.sin(y*.056)*4)}
function river(){
 for(let y=0;y<WORLD_H;y++){
   let x=riverEdge(y),a=30+rnd(2)
   r(x-a-5,y,2*a+9,1,'#213e55');r(x-a-3,y,2*a+6,1,'#73aba4');r(x-a,y,2*a,1,'#399acf')
   r(x-a+3,y,2*a-6,1,'#3985ba');r(x-a+9,y,2*a-19,1,'#3675aa')
   if(rnd(4)===1)r(x+rand(-24,17),y,rnd(6)+1,1,'#71c6d9')
   solid(x-31,y,62,1)
 }
 for(let y of [254,742]){
   r(657,y-18,126,40,'#1d274955');r(660,y-18,120,34,'#5d3941')
   for(let j=0;j<119;j+=7){r(661+j,y-17,6,33,j%2?'#e4a95c':'#d18a4a');r(662+j,y-14,1,23,'#f8bc73');r(665+j,y-12,1,10,'#9b5c3c')}
   for(let z of [-19,15]){
     r(657,y+z,126,5,'#4e3947');r(657,y+z,126,3,'#c27549');r(658,y+z,125,1,'#ffdb98')
     for(let q=0;q<5;q++){let a=659+q*30;box(a-3,y+z-5,8,12,'#60363b','#a15c44');r(a-2,y+z-4,6,3,'#ffc075')}
   }
 }
}
function pool(x,y,w,h,z=0){
 const f=z===0?['#216667','#589f63','#b4d866','#aff2d5','#56c4cb','#349ec7','#2f87bb']:['#222844','#24616e','#49a78f','#7ee5c9','#299baf','#29749f','#275c94']
 for(let j=0;j<7;j++)oval(x,y,w+6-j*3,h+5-j*2,f[j])
 for(let i=0;i<110;i++){
   let t=rand(0,628)*.01,v=rand(15,96)*.01,u=Math.cos(t)*w*v,a=Math.sin(t)*h*v
   r(x+u,y+a,rnd(4)+1,1,f[3]+'88')
 }
 for(let n=0;n<10;n++){
   let t=n*.78,px=x+Math.cos(t)*w*.68,py=y+Math.sin(t)*h*.7
   oval(px,py+1,5,3,'#196463');oval(px,py,5,3,'#76c663');r(px-3,py-2,5,1,'#c8db6e');r(px+1,py,4,1,f[5])
   if(n%3===0)star(px,py-3,2,'#ffd3c6')
 }
 for(let j=-h;j<=h;j++){let a=Math.round(w*Math.sqrt(1-(j/h)**2));solid(x-a,y+j,2*a,1)}
 groundFX(x,y,()=>{
  let t=clock*1.1,x1=x+Math.round(Math.cos(t*.58)*w*.4),y1=y+Math.round(Math.sin(t*.8)*h*.36)
  for(let i=0;i<12;i++){
    let a=x+Math.sin(i*2.7+t*.7)*w*.67,b=y+Math.cos(i*3.1)*h*.52;r(a,b,5,1,'#e1fff6aa')
  }
  ctx.save();ctx.translate(x1,y1);if(Math.sin(t*.58)>0)ctx.scale(-1,1)
  for(let j=0;j<3;j++){
    let a=-16*j,b=Math.round(Math.sin(t+j)*2)
    if(Math.abs(x1-x)+Math.abs(a)>w-5)continue
    r(a-7,b+2,12,1,'#c3f6e5');oval(a,b,5,3,j?'#f8c657':'#fff8dd');r(a+1,b-6,5,6,j?'#ffe787':'#fff8df');r(a+4,b-5,1,1,ink);r(a+6,b-4,3,2,'#f0803e')
    r(a-3,b-1,5,2,j?'#ffd880':'#debba3')
  }
  ctx.restore()
 })
}

function windowPane(x,y,w,h,z,lit=true){
 const p=[
 ['#623743','#a75641','#f59643','#ffdf77','#fff5b0','#ffbe76'],
 ['#23203d','#493b68','#584e99','#5bcddd','#a6faff','#9777dd'],
 ['#3d323b','#693737','#d57137','#ffcc5e','#f3ff98','#c2884d'],
 ['#201b42','#514060','#b14374','#fa5682','#ffb686','#985284']
 ][z]
 box(x-1,y-2,w+2,h+4,p[0],p[1])
 box(x,y,w,h,p[0],lit?p[2]:'#413c5f')
 if(lit){
    r(x+2,y+2,w-4,h-6,p[3]);r(x+3,y+3,w-6,Math.floor(h*.38),p[4])
    for(let i=0;i<3;i++)line(x+3+i,y+8,x+6+i,y+5,'#fff8ce99')
 }
 r(x+(w>>1),y,2,h,p[1]);r(x,y+(h>>1),w,2,p[1])
 r(x-3,y+h,6+w,4,p[0]);r(x-2,y+h,4+w,2,p[5])
}
function roofTiles(x,y,w,h,p){
 const [edge,rim,shade,base,hi]=p
 for(let j=0;j<h;j++){let v=Math.floor(j*.65)
  r(x-v-2,y+j,w+v*2+4,1,edge);r(x-v,y+j,w+v*2,1,j<2?hi:j%6===0?shade:base)
  if(j%6===1)r(x-v,y+j,w+v*2,1,rim)
  for(let k=x-(v>>3)*8+(Math.floor(j/6)%2)*4;k<x+w+v-2;k+=8)r(k,y+j,1,1,shade)
  if(j%6===3)for(let k=0;k<8;k++)r(x+rand(2,w-5),y+j,rand(1,4),1,hi)
 }
 let q=Math.floor(h*.65)
 r(x-q-2,y+h,w+q*2+4,5,edge);r(x-q,y+h,w+q*2,2,rim)
 for(let j=0;j<w+q*2-3;j+=6)r(x-q+j,y+h+2,4,2,shade)
}
function door(x,y,z){
 const edge=['#572f35','#1a2037','#493235','#1c193a'][z],mid=['#a25b3d','#474483','#78453c','#514470'][z],light=['#f3c379','#6bfaf3','#85db8e','#f396cd'][z]
 oval(x,y-22,14,13,edge);r(x-14,y-22,29,22,edge)
 oval(x,y-22,11,10,mid);r(x-11,y-22,23,22,mid)
 for(let j=-9;j<=10;j+=4)r(x+j,y-21,1,21,edge+'99')
 box(x-7,y-25,15,10,edge,light,2);r(x-1,y-24,2,7,edge);r(x-6,y-21,12,1,edge)
 r(x+5,y-10,4,4,edge);r(x+5,y-10,3,2,'#ffec93')
 for(let j=0;j<3;j++){r(x-16-j*2,y+3*j,33+j*4,4,edge);r(x-15-j*2,y+3*j,31+j*4,2,j?'#c1988b':'#e2c6a5')}
}
function school(){
 const e='#523044',m='#aa5848',base='#ffcd89'
 box(-67,-54,135,55,e,base,2)
 r(-64,-50,129,12,'#dc895c')
 for(let j=0;j<53;j++){
  let a=rnd(30)-15,b=rand(-36,-9);r(a,b,5,2,'#ebac6c')
 }
 for(let a of [-65,-23,18,60]){box(a,-50,6,49,e,m);r(a+1,-48,1,46,'#ff995d')}
 for(let a of [-62,-18,23]){r(a,-5,37,5,e);r(a,-5,37,2,m)}
 for(let j of [-1,1]){
   let a=42*j;windowPane(a-10,-33,21,20,0)
   box(a-14,-10,28,8,e,'#bc6746')
   for(let b=0;b<8;b++){let x=a-12+b*3;oval(x,-11,2,3,'#4e914c');star(x,-13+rnd(3),1,b%3?'#fff5b9':'#ff7979')}
 }
 box(35,-90,14,26,e,'#bc6049',2);box(32,-92,20,7,e,'#ea8e5c');r(35,-91,14,2,'#623b42')
 for(let j=0;j<4;j++)r(36,-84+5*j,6,2,'#ffac72')
 roofTiles(-55,-78,110,33,[e,'#ffac60','#ad4050','#e76144','#ff9965'])
 // Bell tower and its little blue pennant
 box(-14,-101,29,32,e,'#f8d393',2);box(-8,-98,17,19,e,'#7d4343',2)
 oval(0,-89,5,6,'#ffc056');r(-7,-86,15,3,'#ffdf67');r(-1,-96,3,4,'#ffeb99');r(-1,-83,3,2,'#ffd262')
 tri(0,-117,21,20,e);tri(0,-114,17,16,'#3c7199');tri(0,-113,11,14,'#5aa2bf')
 r(-20,-99,41,3,e);r(-16,-99,33,1,'#93d3cb')
 tri(0,-81,35,39,e);tri(0,-78,31,34,'#f78446');tri(0,-74,26,32,e);tri(0,-70,24,28,'#ffd89c')
 line(-30,-44,-1,-78,'#ffd081',2);line(0,-78,29,-44,'#ffd081',2)
 oval(0,-49,12,12,e);oval(0,-49,10,10,'#c6753d');oval(0,-49,8,8,'#fff7ca')
 r(-1,-55,2,7,e);line(0,-49,5,-46,e,1);r(-1,-50,3,3,'#ba5840')
 door(0,0,0)
}
function observatory(){
 let e='#201d45'
 box(-77,-41,155,42,e,'#6a68ab',2)
 for(let j of [-1,1]){
   let a=j*54;box(a-22,-55,44,55,e,'#3a3969',2)
   for(let k=0;k<3;k++)windowPane(a-18+k*13,-34,10,24,1)
   box(a-25,-58,50,12,e,'#8e7fd3',2);r(a-22,-55,44,2,'#5be7ff')
   r(a-19,-44,38,3,'#cd6bb0');r(a-21,-4,42,2,'#9979d1')
   for(let j2=0;j2<7;j2++)r(a-18+j2*5,-40,2,2,'#dbc2ff')
 }
 box(-38,-81,76,82,e,'#49477a',2)
 oval(0,-78,40,38,e);oval(0,-78,38,36,'#5c578d');oval(-3,-79,34,34,'#9689e3');oval(-6,-83,28,29,'#adb5f6')
 for(let j=0;j<34;j++){let d=Math.round(24*Math.sqrt(1-(j/34)**2));r(-d,-78-j,2,1,'#6972bb');r(d,-78-j,2,1,'#6972bb')}
 line(6,-80,47,-113,e,13);line(8,-79,48,-111,'#707dbf',9);line(9,-80,48,-112,'#cdd1fc',4)
 line(44,-116,58,-102,e,5);line(45,-115,58,-102,'#6decff',3)
 box(-46,-79,92,19,e,'#5765aa',2);r(-43,-75,86,3,'#61edfe')
 for(let a=-40;a<=40;a+=7)r(a,-70,4,4,'#242554')
 for(let j of [-1,1]){box(j*25-5,-59,11,54,e,'#6c73b7');r(j*25,-56,2,49,'#6eebfa')}
 oval(0,-49,14,14,e);oval(0,-49,10,10,'#8bf7ff');oval(4,-53,9,9,e);star(6,-52,3,'#ffcf6d')
 door(0,0,1)
}
function forestHouse(){
 const e='#382639'
 for(let i=0;i<4;i++){let x=(i-2)*30;line(x,-49,x+(i<2?-25:36),-5,e,10)}
 for(let j=0;j<64;j++){
   let w=53+Math.floor(Math.pow(1-j/64,3)*18)
   r(-w,-j,w*2,1,e);r(-w+3,-j,w*2-6,1,'#975339')
   for(let k=-48;k<53;k+=11)r(k+Math.sin(k+j*.1)*3,-j,5,1,'#773c39')
 }
 for(let j of [-1,1]){windowPane(37*j-10,-31,20,18,2);r(37*j-14,-37,28,4,'#539861')}
 for(let j=0;j<18;j++)leafClump(rand(-65,65),-61-rnd(36),17,14,2,1)
 for(let a of [-55,42]){tri(a,-107,17,46,e);tri(a,-103,14,40,'#b74558');oval(a,-70,19,6,'#f5a46f')}
 roofTiles(-52,-68,105,24,[e,'#8fd772','#276253','#34986e','#bbec75'])
 for(let j=-6;j<=6;j++){let x=j*10;leafClump(x,-42+rnd(4),7,5,2);r(x,-42,2,rnd(15)+5,'#357151');star(x,-39,1,'#ffd47d')}
 box(-18,-65,36,29,e,'#f4af64',2)
 for(let j=0;j<20;j++){let x=j%5,y=j/5|0;r(-15+x*6,-62+y*6,6,6,(x+y)%2?'#773951':'#ffebac')}
 door(0,0,2)
}
function fortress(){
 const e='#231d42'
 box(-76,-63,152,64,e,'#5b5487',3)
 for(let q=0;q<7;q++)for(let j=0;j<11;j++)r(-72+j*13+q%2*4,-58+q*8,12,7,j%2?'#766395':'#6a5f8e')
 for(let j of [-1,1,0]){
   let x=j*58,y=j?-81:-96,w=j?18:27
   box(x-w,y,w*2,95+(y===-81?-14:0),e,'#70659c',2)
   r(x-w+2,y+3,4,-y-5,'#9684bb');r(x+w-9,y+3,6,-y-5,'#504375')
   box(x-w-3,y-10,w*2+6,14,e,'#8775a9',2)
   for(let a=x-w-3;a<x+w;a+=10)box(a,y-16,8,13,e,'#8073a3')
   if(j){
     tri(x,y-51,21,39,e);tri(x,y-47,17,34,'#663465');tri(x-2,y-46,11,32,'#bc4467')
     windowPane(x-6,y+12,12,22,3);r(x-9,y+42,19,28,'#963655');tri(x,y+68,9,6,'#b74674');star(x,y+54,5,'#ffd58c')
   }else{
     oval(x,-70,20,20,e);oval(x,-70,16,16,'#825891');oval(x,-70,14,14,'#312a5f')
     for(let k=0;k<8;k++)star(Math.cos(k*.785)*11,-70+Math.sin(k*.785)*11,1,'#ecd196')
   }
 }
 oval(0,-26,22,22,e);r(-22,-25,44,25,e);oval(0,-26,19,19,'#9581b1');r(-19,-25,38,25,'#9581b1')
 door(0,0,3)
}
function building(x,y,i){
 seed=412+i;shadow(x,y,91,14)
 solid(x-(i?77:67),y-70,i?154:134,74)
 layer(x,y+10,192,159,()=>{ctx.translate(0,-10);[school,observatory,forestHouse,fortress][i]()},-7)
 dynamic(x,y,196,157,()=>{
   const lit=state.seen.includes(i)
   const phase=clock*3
   if(i===0){
     for(let j=0;j<5;j++){
       let a=(clock*.32+j/5)%1
       oval(42+Math.sin(phase*.4+a*5)*5,-94-Math.floor(a*35),3+Math.floor(a*5),2+Math.floor(a*5),'#fff7d866')
     }
     r(0,-132,2,17,'#51313c')
     for(let j=2;j<19;j++)r(j,-132+Math.sin(phase+j*.3)*1.5,1,8,lit?'#85ffbd':'#f55c46')
   }
   if(i===1){glow(0,-50,30,'#56eafa55');star(58,-110,Math.round(3+Math.sin(phase)),'#afffee')}
   if(i===2){for(let j=0;j<6;j++){let a=phase*.6+j;star(Math.sin(a)*67,-70+Math.cos(a*2.7)*22,1,'#e1ffaf')}}
   if(i===3){
     if(!state.won)for(let j=0;j<10;j++){let p=Math.floor(clock*8+j);let x=((p*47+j*13)%127)-64;r(x,-22-((p*7+j*3)%68),6+p%13,2,j%2?'#fe72b9':'#49e7de')}
     star(0,-70,5+Math.round(Math.sin(phase)),state.won?'#76ffce':'#ff678e')
     glow(0,-70,25,state.won?'#55ffc870':'#ff456577')
   }
   if(lit){glow(0,-20,42,'#ffe89855');star(0,-20,4,'#fffab7')}
 },4)
}
function flag(x,y){
 shadow(x,y,8,2);solid(x-1,y-2,3,3)
 dynamic(x,y,72,48,()=>{
   r(-2,-39,4,40,'#553141');r(-1,-39,2,40,'#c47948');oval(0,-40,3,3,'#773a34');oval(0,-41,2,2,'#ffdf5d')
   const data=badge||templatePixels(0)
   for(let j=0;j<30;j++){
     let h=-36+Math.round(Math.sin(j*.2-clock*2))
     r(2+j,h,1,29,'#754648');r(2+j,h+1,1,26,'#fff2c6')
     if(j>=3&&j<27)for(let k=0;k<12;k++){
       let v=data[k*12+Math.floor((j-3)/2)];if(v)r(2+j,h+2+k*2,1,2,paintColors[v])
     }
   }
 })
}
function mill(x,y){
 shadow(x,y,35,9);solid(x-25,y-42,50,45)
 layer(x,y+2,85,110,()=>{
   for(let j=0;j<70;j++){
     let w=15+Math.floor(j*.18);r(-w,j-71,w*2,1,'#654139');r(-w+2,j-71,w*2-4,1,j%9?'#f7d097':'#dfaa70')
   }
   tri(0,-101,27,42,'#6c3943');tri(0,-97,22,37,'#e45e45');tri(-3,-95,13,34,'#fa8651')
   windowPane(-8,-35,16,21,0);r(-30,-6,60,6,'#8a5244')
 })
 dynamic(x,y,123,128,()=>{
   for(let j=0;j<4;j++){
     const a=clock*.6+j*Math.PI/2,dx=Math.sin(a),dy=Math.cos(a)
     for(let i=0;i<49;i++){
       let u=dx*i,v=-64+dy*i
       if(i>10)line(u,v,u+dy*10,v-dx*10,i%8?'#fff1c8':'#b36a4a',2)
       r(u-1,v-1,3,3,'#804539')
     }
   }
   oval(0,-64,6,6,'#65364c');oval(0,-64,4,4,'#ffb765')
 },4)
}
function shop(x,y,z){
 let neon=z===1
 const e=neon?'#211a3a':'#693749'
 shadow(x,y,39,7);solid(x-30,y-25,60,27)
 layer(x,y+3,90,81,()=>{
   box(-30,-43,60,41,e,neon?'#474579':'#ffbb77',2)
   box(-25,-38,50,23,e,neon?'#211e48':'#a56749',2)
   for(let j=0;j<9;j++){
      let a=-36+j*8;let c=j%2?(neon?'#81dfed':'#fff4c4'):(neon?'#636de1':'#ee6757')
      r(a,-52,8,14,e);r(a,-51,7,11,c);oval(a+3,-41,3,3,c)
   }
   box(-34,-17,68,14,e,neon?'#925ace':'#d18b4d',2)
   for(let j=-21;j<24;j+=9){r(j,-15,2,10,e);oval(j,-21,5,4,['#fd6c43','#ffce46','#91d154'][rnd(3)])}
   if(neon){r(-29,-13,58,2,'#f7a7ef');r(-23,-33,46,3,'#74f3fc');r(-14,-27,28,2,'#fa79c9')}
 })
}

function lantern(x,y,z){
 let c=['#ffda78','#72e9ff','#a9fb93','#ff89a1'][z],e='#302642'
 shadow(x,y,6,3)
 dynamic(x,y,56,66,()=>{
   r(-2,-30,5,30,e);r(-1,-30,1,29,'#896987');r(-4,-7,9,7,e)
   box(-6,-42,13,16,e,c,2);r(-2,-39,4,9,'#fff8bc')
   tri(0,-51,9,10,e);r(-8,-43,17,2,e);r(-1,-51,3,3,c)
   glow(0,-35,19+Math.sin(clock*4),c+'88')
 })
}
function mushroom(x,y,variant=0){
 const color=['#dd5161','#7964dc','#2c9fa7'][variant]
 shadow(x,y,14,4)
 layer(x,y,52,52,()=>{
   box(-6,-22,13,22,'#363248','#ffc8ad',2);r(-3,-16,3,13,'#fff2bb')
   oval(0,-22,18,6,'#332846');oval(0,-23,16,5,'#ffb37d')
   for(let j=0;j<20;j++){let w=Math.floor(Math.sqrt(400-j*j));r(-w,-25-j,w*2,1,'#2d2845');r(-w+2,-25-j,w*2-4,1,color)}
   oval(-7,-36,4,3,'#ffdeb4');oval(8,-33,3,3,'#ffbfb6');r(-14,-30,4,2,'#fffacd')
 })
}
function bench(x,y,z=0){
 shadow(x,y,19,4);let c=z?'#938ac4':'#e49051'
 for(let i of [-14,12])r(x+i,y-15,4,16,'#412c46')
 for(let j of [-15,-10,-5])box(x-19,y+j,38,5,'#56364c',c)
}
function neonBlock(x,y,w,h){
 let col=['#363960','#282956','#37346b'][rnd(3)],accent=['#8c81ef','#f576cc','#4ce0e7','#f6af75'][rnd(4)]
 shadow(x,y,w>>1,6)
 solid(x-w/2,y-18,w,23)
 layer(x,y,w+14,h+24,()=>{
   let a=-(w>>1);box(a,-h,w,h,'#201e47',col,2)
   r(a+3,-h+4,4,h-6,'#4e4b85')
   for(let j=10;j<h-10;j+=10)for(let k=9;k<w-7;k+=8){r(a+k,j-h,5,7,'#191a43');r(a+k,j-h,4,5,rnd(4)?'#57539a':accent)}
   box(a-3,-h-4,w+6,10,'#24244c','#7264ac',2);r(a,-h,w,2,accent);r(a+7,-h-19,2,14,'#383258');star(a+8,-h-20,2,'#ff83bf')
 })
}
function city(){
 for(let x=753;x<1430;x+=43){let h=rand(65,118);neonBlock(x,rand(76,104),38,h)}
 for(let j=0;j<12;j++){if(j===7||j===8||j===11)continue;neonBlock(793+j*49,rand(443,462),43,rand(33,68))}
 for(let a of [824,965,1366])neonBlock(a,184,51,60)
 for(let j=0;j<8;j++){
    r(753,278+j*3,685,1,j===2||j===6?'#9983d3':'#342f66')
 }
 groundFX(1050,262,()=>{
   let x=Math.floor(755+clock*35%736)
   if(x>775&&x<1450){
     box(x-35,260,76,29,'#202047','#6261ae',2)
     r(x-32,263,71,3,'#f878ba');r(x-32,282,71,3,'#58dee9')
     for(let i=0;i<6;i++)box(x-30+i*11,268,10,11,'#211943',i===5?'#ffcd79':'#75d9ef')
     r(x+37,281,3,3,'#fff898')
   }
 })
 let x=908,y=211;shadow(x,y,26,6);solid(x-19,y-32,38,34)
 dynamic(x,y,70,94,()=>{
    box(-23,-58,46,57,'#1c1e3e','#a1508e',2)
    box(-19,-50,38,30,'#282444','#312547',2)
    for(let i=0;i<6;i++)star(rand(-14,14),rand(-46,-27),0,'#ffd3cb')
    label(0,-31,'GO',Math.sin(clock*3)>0?'#99ffff':'#ffb0dd')
    box(-26,-20,52,8,ink,'#6be8ff')
    r(-14,-25,2,9,ink);oval(-13,-25,3,3,'#fb6977')
    r(6,-22,7,3,'#ffaf56');r(-5,-9,10,3,ink)
    glow(0,-36,30,'#d065e344')
 })
 shop(832,350,1)
 x=1326;y=394;solid(x-13,y-12,26,14)
 layer(x,y,89,109,()=>{
   for(let j of [-1,1])line(0,-81,j*19,-4,'#1e193c',5)
   for(let j=0;j<7;j++){let a=5+j*2;r(-a,-63+j*9,a*2,2,'#abb5eb');line(-a,-63+j*9,a+1,-54+j*9,'#b68cca')}
   box(-22,-7,47,7,ink,'#8565bf')
 })
 dynamic(x,y,81,120,()=>{star(2,-83,Math.round(4+Math.sin(clock*4)),'#ff5984');glow(2,-83,17,'#ff86b8aa')},5)
 x=1030;y=358;shadow(x,y,39,12);solid(x-32,y-17,64,28)
 dynamic(x,y,104,89,()=>{
    oval(0,-5,40,17,'#302d63');oval(0,-9,39,15,'#bbb0f7');oval(0,-10,36,13,'#636cb9');oval(0,-10,32,12,'#43bbde')
    box(-6,-40,12,30,ink,'#b6baff');oval(0,-36,18,5,'#778ee2');oval(0,-38,17,3,'#68eded')
    for(let i of [-1,1])for(let n=0;n<27;n++){r(n*i,-39+n*(n-10)*.06,2,2,'#78fff4');if((n+Math.floor(clock*17))%7===0)r(n*i,-37+n*(n-10)*.06,1,1,'#fff')}
    star(0,-54,8,'#fff084');glow(0,-53,33,'#8bd5ff77')
 },5)
 for(let x of [902,970,1088,1244,1370]){bench(x,331,1);fieldPatch(x,341,26,5,1,24)}
}
function village(){
 pool(500,305,65,35)
 for(let j=0;j<6;j++){let x=418+j*6;box(x,292,7,23,'#78513d','#e4a95b');r(x+1,295,4,2,'#ffdf95')}
 for(let a of [418,449])for(let b of [291,313])box(a,b,4,6,'#512c41','#d59c55')
 for(let j=0;j<3;j++){
   let x=157+j*47;box(x,360,41,52,'#967041','#b87641',2)
   for(let a=0;a<3;a++)for(let b=0;b<4;b++){
     let u=x+9+a*11,v=368+b*12
     oval(u,v,5,4,'#6e5635');oval(u,v-3,4,3,['#ffab3d','#cb4f53','#6fbe54'][j]);r(u-1,v-8,3,3,'#448448')
   }
 }
 fence(151,420,11);fence(123,218,4);fence(335,213,5);fence(456,354,8)
 flag(316,219);mill(527,177);shop(380,376,0);shop(104,173,0)
 bench(356,306);bench(170,330)
 for(let x of [100,123,332])fieldPatch(x,318,24,9,0,43)
 box(156,278,5,19,'#723643','#cf8c57')
 box(147,272,23,17,'#682c45','#f4675a',2)
 box(151,276,15,9,'#a3434d','#fff8cd');line(152,277,158,281,'#e48564');line(158,281,164,277,'#e48564')
 for(let j=0;j<5;j++){
   let x=321+j*10;blossom(x,219+rnd(7),0);blossom(x+2,222+rnd(5),0)
 }
}
function forest(){
 pool(545,579,73,34,2)
 for(let j=0;j<17;j++){
    let x=rand(408,570),y=rand(694,718);r(x,y,3,6,'#ffc980');oval(x+1,y-1,4,3,j%2?'#f46580':'#9664d2');r(x,y-2,2,2,'#ffdffd')
 }
 for(let [x,y] of [[137,661],[168,700],[349,686],[454,577],[395,816],[608,846],[186,867],[90,757]])mushroom(x,y,rnd(3))
 for(let j=0;j<3;j++)mushroom(461+j*35,885+8*(j%2),j)
 let x=360,y=855;shadow(x,y,23,8);solid(x-15,y-11,30,15)
 layer(x,y,63,64,()=>{
    box(-18,-19,36,19,'#323354','#8787a3');oval(0,-19,20,7,'#aeb1b9');oval(0,-19,16,5,'#204e7c')
    for(let a of [-16,14])r(a,-42,3,24,'#704349')
    r(0,-40,1,25,'#ffc18a');roofTiles(-14,-53,28,12,['#3b2841','#f68885','#76325d','#b9466d','#ee7b6f'])
 })
 fence(316,698,6,1);fence(65,713,5,1)
 for(let k=0;k<8;k++){let a=k*.8;shrub(96+Math.round(Math.cos(a)*31),862+Math.round(Math.sin(a)*25),2)}
 for(let j=0;j<7;j++){let a=j*.92;oval(548+Math.cos(a)*24,815+Math.sin(a)*17,6,3,'#3f596b');oval(548+Math.cos(a)*24,814+Math.sin(a)*17,4,3,'#74aeab')}
}
function flame(x,y,blue=false){
 const cols=blue?['#795de7','#70ceff','#bdefff']:['#fa5172','#ff9953','#ffef72']
 for(let j=0;j<3;j++){
   let h=11+3*Math.sin(clock*8+x+j)-j*3
   for(let a=0;a<h;a++){
     const w=Math.round((h-a)*.44);r(x-w+Math.sin(clock*7+a)*a*.18,y-a,w*2+1,1,cols[j])
   }
 }
 glow(x,y,24,cols[0]+'69')
 for(let k=0;k<3;k++)r(x+Math.sin(clock+k*2)*4,y-(clock*15+7*k)%23,1,1,cols[2])
}
function keep(){
 for(let y of [568,906]){
  for(let i=0;i<16;i++){
    let a=782+i*41
    if(i===5||i===9||i===10||i===12||i===14)continue
    box(a,y-28,42,33,'#382951','#605684',2)
    for(let j=0;j<3;j++)box(a+j*15,y-33,11,14,'#392c50','#786597')
    for(let j=0;j<3;j++)r(a+2,y-17+j*7,39,1,'#443562')
    if(i%2===0)windowPane(a+16,y-20,8,14,3)
    solid(a,y-10,42,10)
  }
 }
 for(let j of [-1,1]){
    let x=1176+j*104
    for(let y of [685,785,851]){
      shadow(x,y,18,5);solid(x-9,y-12,18,15)
      layer(x,y,45,71,()=>{
       box(-8,-39,16,38,'#352844','#9480b7',2);r(-4,-37,3,33,'#baa4d6')
       for(let b of [-44,-9])box(-13,b,26,9,ink,'#76568c')
       r(-10,-47,20,6,'#382130')
      })
      dynamic(x,y,70,95,()=>flame(0,-46,state.won),3)
    }
 }
 for(let [x,y] of [[873,636],[1004,846]]){
  shadow(x,y,24,6)
  if(x===873){
    for(let j=0;j<8;j++)oval(x+Math.cos(j*.8)*13,y+Math.sin(j*.8)*6,5,3,'#332748')
    dynamic(x,y,48,57,()=>flame(0,-5))
  }else{
    for(let j=0;j<3;j++)box(x-26+j*4,y-8*j,52-j*8,9,ink,['#61577a','#86699c','#af8bc7'][j])
    solid(x-20,y-12,40,16)
    dynamic(x,y,95,80,()=>{let c=state.boost?'#74fdc5':'#ffda77';star(0,-36+Math.sin(clock*2)*3,10,c);glow(0,-36,28,c+'66')})
  }
 }
}

function buildField(){
 if(mapBuilt)return
 const prevCtx=ctx
 field.width=WORLD_W;field.height=WORLD_H;start(field)
 for(let z=0;z<4;z++){
   const x=z%2*720,y=z<2?0:480,tones=land[z]
   r(x,y,720,480,tones[0])
   for(let j=0;j<175;j++){
     let a=x+rnd(720),b=y+rnd(480),t=tones[1+rnd(2)]
     for(let k=0;k<6;k++)oval(a+rand(-23,23),b+rand(-10,10),rand(7,28),rand(4,16),t)
   }
   for(let i=0;i<2600;i++)tuft(x+rnd(720),y+rnd(480),z,i%5)
   for(let j=0;j<55;j++)fieldPatch(x+rand(20,700),y+rand(5,475),rnd(19)+8,rnd(8)+5,z,16)
 }
 // Irregular border of the southern woods
 for(let x=0;x<1440;x++){
   let y=470+Math.sin(x*.042)*11+rnd(4)
   r(x,y,1,508-y,x<720?'#307460':'#514c7d')
   r(x,y-3,1,5,x<720?'#508652':'#393953')
 }
 for(let z=0;z<4;z++){
   let x=z%2*720,y=z>1?488:0,mx=places[z][0]
   path(x+24,y+254,x+719,y+254,17,z)
   path(mx,y?480:202,mx,y?772:481,16,z)
   path(mx-20,y+216,mx+20,y+216,12,z)
   path(x+65,y+199,x+65,y+335,7,z)
 }
 path(346,254,346,390,9,0);path(347,314,437,314,8,0)
 path(450,199,450,255,9,0);path(450,199,525,199,9,0)
 path(106,187,106,253,9,0)
 path(907,213,907,364,11,1);path(830,365,1363,365,11,1)
 path(475,685,475,743,7,2);path(473,743,473,841,8,2);path(300,839,545,839,7,2)
 path(1004,744,1004,853,8,3);path(877,650,877,744,8,3)
 path(1300,652,1300,742,8,3)
 river()
 for(let j=0;j<135;j++){
   let x=rnd(1440),y=rand(45,946),z=zone(x,y)
   if(Math.abs(x-720)<52||Math.abs(x-242)<37||Math.abs(x-1176)<37||Math.abs(y-254)<36||Math.abs(y-742)<36||mapObjects.some(([u,v,,i])=>Math.abs(x-u)<(i<4?110:48)&&Math.abs(y-v)<(i<4?104:34)))continue
   if(z===1&&x<1350)continue
   shrub(x,y,z===1?3:z)
 }
 // Dense groves are limited to borders so the roads stay clear.
 for(let j=0;j<84;j++){
   let x=9+j*17
   if(Math.abs(x-720)<54)continue
   if(x<720){
     tree(x,45+rnd(26),j%5===0?1:0,true)
     if(Math.abs(x-242)>35)fir(x,475+rnd(24),rand(41,68),2)
     tree(x,983+rnd(16),2,true)
   }else fir(x,967+rnd(19),rand(42,72),3)
 }
 for(let y=34;y<960;y+=25){
   let p=zone(12,y)
   tree(rnd(22)-4,y,p,true)
   fir(1441,y,rand(49,87),3)
   if(Math.abs(y-254)>66&&Math.abs(y-742)>66&&Math.abs(y-220)>34){
     tree(653+rnd(14),y,p,!!(y%3));shrub(765,y,3)
   }
 }
 for(let [x,y,p] of [
   [63,131,0],[86,111,0],[163,117,1],[147,160,0],[53,199,0],[56,227,0],[145,198,0],
   [314,117,0],[359,130,0],[415,106,1],[394,198,0],[598,167,1],[635,115,0],[572,226,0],
   [62,365,0],[121,359,1],[213,348,0],[300,358,0],[441,412,0],[498,403,0],[563,371,1],
   [78,436,0],[331,440,0],[545,453,0],[607,337,0],[366,111,0],[445,137,0],
   [75,573,2],[60,602,2],[165,620,2],[183,598,2],[329,550,2],[344,607,2],[422,649,2],[615,603,2],
   [64,720,2],[401,710,2],[462,635,2],[126,799,2],[285,839,2],[385,795,2],[513,793,2],[593,694,2],
   [193,899,2],[615,928,2],[387,925,2],[620,823,2],[62,949,2],[227,922,2],
   [778,218,3],[778,390,3],[940,424,3],[1274,208,3],[1274,354,3],[1405,349,3],
   [902,588,4],[942,650,3],[1393,706,4],[1024,631,3],[1360,848,4],[901,863,3],[1242,839,4]
 ])tree(x,y,p,true)
 for(let z=0;z<4;z++){
   let [x,y]=places[z]
   for(let j of [-1,1]){fieldPatch(x+j*60,y+10,29,7,z,32);lantern(x+j*(z===0?114:89),y+14,z)}
   building(x,y,z)
 }
 village();city();forest();keep()
 for(let x of [44,440,633,794,953,1352,1415])for(let y of [230,718])lantern(x,y,zone(x,y))
 for(let i=0;i<6;i++)fieldPatch(454+i*24,367,12,8,0,16)
 box(617,193,6,27,'#56364c','#cf8c57');box(599,190,43,20,'#673846','#d58954',2)
 r(603,194,35,12,'#ffc980');line(607,202,617,197,'#6e803c',2);line(617,197,625,201,'#6e803c',2);star(630,197,3,'#da554a')
 for(let z of [0,1,2,3]){const x=z%2*720,y=(z>1?480:0)
  for(let i=0;i<30;i++){const a=x+rnd(720),b=y+rnd(480);glow(a,b,rand(22,70),['#ffe57826','#606afa25','#2cd4b61a','#ff589921'][z])}}
 for(let x=0;x<1440;x+=16){r(x,0,16,6,'#1d224466');r(x,956,16,4,'#1d224466')}
 sprites.sort((a,b)=>a.depth-b.depth)
 ctx=prevCtx
 mapBuilt=true
}
function drawAnimal(x,y,type,wait=false){
 ctx.save();ctx.translate(Math.round(x),Math.round(y+Math.sin(clock*2.7+x)*1.4))
 const hue=['#f5893e','#99f7c7','#fa7f87','#ad83e5','#f8ca62','#e1b688','#76bed7'][type]
 const p={c:hue,l:'#ffefc3',x:'#281c32',p:'#dc6554',m:'#5a4668',w:'#fdfff7',v:'#9ee170'}
 oval(0,0,12,3,'#20153155')
 if(type===0||type===5){
  sprite(-10,-24,[
  '.xx.....xx.','.xcx...xcx.','.xccxxxccx.','.xcccccccx.','xcccccccccx','xclxllxlccx','xllxllxlllx','.xllxxlllx.','..xlllllx..','..xpppppx..','..xclllcx..','..xx...xx..'],p,2)
  r(10,-10,5,7,hue);r(13,-13,4,5,'#fff5ce')
 }else if(type===1){
  for(let j of [-1,1]){oval(j*11,-14+Math.round(Math.sin(clock*8)*3),6,4,'#bfffff');oval(j*9,-9,4,3,'#8bdbff')}
  oval(0,-13,9,10,ink);oval(0,-13,8,9,hue);star(0,-25,4,'#ffec99');glow(0,-12,21,'#89ffde66')
 }else if(type===2){
  oval(0,-9,10,10,ink);oval(0,-9,9,9,p.l);oval(0,-18,15,7,ink);oval(0,-18,14,6,hue);r(-7,-22,5,3,p.l);r(4,-18,4,3,p.l)
 }else if(type===3){
  for(let a of [-1,1]){tri(a*13,-22,7,15,ink);tri(a*13,-20,5,11,'#cc65ac');r(a*7-1,-23,4,9,p.l)}
  oval(0,-10,10,11,ink);oval(0,-10,9,10,hue);oval(0,-3,6,4,p.l)
 }else{
  oval(0,-10,11,12,ink);oval(0,-10,10,11,hue);oval(-4,-13,5,6,p.l);oval(4,-13,5,6,p.l);r(-8,-21,16,2,p.x);r(-2,-8,4,2,p.p)
 }
 if(type!==0&&type!==5)for(let a of [-1,1]){r(a*4-1,-14,3,5,ink);r(a*4,-14,1,1,'white')}
 if(wait)star(0,-33,3,'#ffe97b')
 ctx.restore()
}
let direction='down',facing=1
function cat(x,y,move=false,wear=state.wear){
 let step=move?Math.sin(clock*(keys.run?24:16)):0
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(facing,1)
 oval(0,0,13,3,'#13153665');oval(0,0,8,2,'#19142b44')
 for(let i=0;i<9;i++){
   let h=-6-i*.65+Math.sin(i*.45+clock*4)*1.7
   r(-8-i,h,4,5,ink);r(-7-i,h+1,2,2,i>6?'#956350':'#59434b')
 }
 for(let a of [-1,1]){let y=step*a*2;r(a*4-2,y-6,5,7,ink);r(a*4-1,y-2,3,2,'#6e5456')}
 ctx.translate(0,Math.round(move?-Math.abs(step)*2:Math.sin(clock*2.5)*.8))
 softRect(-7,-14,15,12,4,ink);r(-4,-11,9,8,'#46303b')
 if(wear){r(-8,-11,17,9,'#166258');r(-7,-10,15,7,'#15966c');r(-7,-4,15,2,'#ffe97a')}
 const scarf=wear?'#42e4ae':'#ff623e'
 for(let i=0;i<9;i++)r(-6-i,-13+Math.sin(i*.6+clock*5)*1.5,2,4,scarf)
 r(-9,-14,19,5,ink);r(-8,-14,17,4,scarf);r(-8,-10,17,1,wear?'#297b68':'#a72f46')
 let front=direction!=='up',a=direction==='side'?2:0
 sprite(-11,-31,[
 '..xxx.............xxx..','..xcbx...........xbcx..','..xbpbxxx.....xxxbpbx..','..xbppbxxxxxxxbppbbbx..','..xbbbbbbbbbbbbbbbbbx..',
 '.xbbbbbbbbbhhbbbbbbbbx.','.xbbbbbbbbbbbbbbbbbbbx.','xbbbbbbbbbbbbbbbbbbbbbx',
 'xbbbbbbbbbbbbbbbbbbbbbx','xbbbbbbbbbbbbbbbbbbbbbx','xbbbbbbbbbbbbbbbbbbbbbx','xbbbbbbbbbbbbbbbbbbbbbx','xbbbbbbbbbbbbbbbbbbbbbx',
 '.xbbbbbbbbbbbbbbbbbbbx.','..xbbbbbbbbbbbbbbbbbx..','...xxxxxxxxxxxxxxxxx...'
 ],{x:'#17131e',b:'#372833',h:'#694343',c:'#8e5e56',p:'#ac6461'})
 if(front){
   for(let j of [-1,1]){
     let x=j*5+a,w=3
     if(clock%4<3.86||move){oval(x,-21,w,3,'#bc996f');oval(x,-22,w,3,'#0f0d18');r(x-2,-24,2,2,'#fff');r(x+1,-21,1,1,'#f8ecb8')}
     else r(x-2,-21,5,1,ink)
     r(j*8-1+a,-18,2,1,'#d78479')
   }
   r(a-1,-20,3,1,'#ec9890');r(a,-19,1,2,'#301728');r(a-2,-18,2,1,ink);r(a+1,-18,2,1,ink)
 }else{r(-6,-18,12,1,'#47313a');r(0,-17,4,1,'#46333a')}
 if(wear){r(-6,-31,13,5,'#ac6934');r(-6,-31,13,3,'#ffe379');for(let j of [-1,0,1])r(-1+j*5,-34,3,4,'#ffe17b');r(-1,-30,3,2,'#e25357')}
 ctx.restore()
}
function glint(x,y,c='#fff1a1',big=0){
  let a=y+Math.round(Math.sin(clock*3+x)*2)
  glow(x,a,12+big,c+'66');star(x,a,3+big,'#754046');star(x,a,2+big,c);r(x,a,1,1,'white')
}
function diamond(x,y){
 let h=y+Math.round(Math.sin(clock*3+x)*2)
 shadow(x,y+5,7,2);glow(x,h-7,18,'#ffdb4f88')
 for(let j=-7;j<=7;j++){let w=5-Math.floor(Math.abs(j)*.68);r(x-w-1,h+j-7,2*w+3,1,'#a65242');r(x-w,h+j-7,2*w+1,1,'#ffa32e');r(x-w,h+j-7,w,1,'#ffe565')}
 star(x-2,h-9,2,'#fffddd')
}

function drawTerrain(camX,camY,w,h,overview=false){
 const x1=camX+w,y1=camY+h
 ctx.save();ctx.translate(-camX,-camY)
 ctx.drawImage(field,camX,camY,w,h,camX,camY,w,h)
 if(camX<780&&x1>660){
   for(let j=0;j<90;j++){let y=Math.floor((j*37+clock*12)%960);if(y<camY||y>y1||Math.abs(y-254)<22||Math.abs(y-742)<22)continue
     r(riverEdge(y)+Math.sin(j*17)*20,y,5,1,'#a0e9fb')
   }
 }
 for(let a of elements)if(Math.abs(a.x-camX-w/2)<w/2+450&&Math.abs(a.y-camY-h/2)<h/2+90)a.draw()
 if(!overview)drawRoute()
 let painted=false
 for(let obj of sprites){
   if(obj.x+obj.w/2<camX||obj.y<camY||obj.x-obj.w/2>x1||obj.y-obj.h>y1)continue
   if(!overview&&!painted&&obj.depth>hero.y){
     cat(hero.x,hero.y,walking);painted=true
   }
   if(!overview&&Math.abs(obj.x-hero.x)<obj.w*.43&&hero.y<obj.y-4&&hero.y>obj.y-obj.h+5)ctx.globalAlpha=.58
   obj.draw();ctx.globalAlpha=1
 }
 if(!overview&&!painted)cat(hero.x,hero.y,walking)
 for(const [x,y,,i] of activeObjects()){
   if(x<camX-50||x>x1+50||y<camY-20||y>y1+58)continue
   if(i>=30&&i<38)diamond(x,y)
   if(i===7)glint(x,y-8,'#fffa8a',5)
   const npc=({4:0,5:1,22:2,27:3,47:4})[i]
   if(npc!==undefined)drawAnimal(x,y,npc)
   if(!overview&&i!==7&&i>=20&&(i<30||i>=40))glint(x+13,y-22,'#fff0a1',0)
 }
 if(!overview){
  seed=1851
  for(let i=0;i<380;i++){
   let x=rnd(WORLD_W),y=rnd(WORLD_H)
   if(x<camX-22||x>x1+22||y<camY-20||y>y1+20)continue
   let z=zone(x,y),phase=i+clock
   x+=Math.sin(phase*.84)*12;y+=Math.sin(phase*1.7)*6
   if(z===0){
    if(i%4===0){
     let a=Math.floor(2+Math.cos(phase*8)*1.5)
     r(x-a,y-1,a*2+1,2,i%8?'#fffad1':'#ffb749');r(x,y-1,1,3,'#43304a')
    }else if(i%4===1)r(x,y,2,1,'#fff9bbaa')
   }else if(z===1){r(x,y,1,4,'#adb9ff4f')}
   else if(Math.sin(phase)>-.5){let c=z===2?'#ceff85':'#ffc288';glow(x,y,6,c+'47');star(x,y,i%3?0:1,c)}
  }
  if(state.trail)for(let j=0;j<7;j++)star(hero.x+Math.sin(clock*4+j)*16,hero.y-5-(j*5+clock*20)%32,1,'#ffec69')
  if(state.helped.includes('delivery')&&zone(hero.x,hero.y)===2)glint(hero.x+Math.cos(clock*2)*22,hero.y-29+Math.sin(clock*3)*6,'#a4ff9a')
 }
 ctx.restore()
}
let miniMap=null
function drawAtlas(){
 const c=$('mini');if(!c)return
 const dest=ctx
 const old=seed
 if(!miniMap){
   const full=surface(WORLD_W,WORLD_H,()=>drawTerrain(0,0,WORLD_W,WORLD_H,true))
   miniMap=surface(360,240,()=>ctx.drawImage(full,0,0,360,240))
 }
 start(c);ctx.drawImage(miniMap,0,0)
 let pos=screenMode==='room'?places[room]:[hero.x,hero.y]
 for(let j=0;j<4;j++){
   let x=places[j][0]/4,y=places[j][1]/4
   oval(x,y-9,11,11,ink);oval(x,y-9,9,9,state.seen.includes(j)?'#7ef3b6':'#ffdf84')
   label(x,y-5,String(j+1),ink)
 }
 let x=pos[0]/4,y=pos[1]/4
 oval(Math.round(x),Math.round(y),5,5,'#fffaf4');oval(Math.round(x),Math.round(y),3,3,'#ed4b54')
 ctx=dest;seed=old
}
function drawWorld(){
 let w=map.width,h=map.height
 let x=clamp(Math.round(hero.x-w*.5),0,WORLD_W-w),y=clamp(Math.round(hero.y-h*.691),0,WORLD_H-h)
 if(camSnap||Math.abs(x-camX)>w*.5||Math.abs(y-camY)>h*.5){camX=x;camY=y;camSnap=false}
 else{
  let approach=(a,b)=>a+Math.sign(b-a)*Math.ceil(Math.abs(b-a)*Math.min(1,frameDt*14))
  camX=clamp(approach(camX,x),0,WORLD_W-w);camY=clamp(approach(camY,y),0,WORLD_H-h)
 }
 drawTerrain(camX,camY,w,h)
 for(let j=0;j<4;j++){
   let [x,y,n]=places[j];x-=camX;y-=camY
   if(x<-10||x>w+10||y<0||y>h+50)continue
   tag(clamp(x,65,w-65),Math.max(17,y-(j===0?142:147)),j===3&&state.won?'LeafOS':n,state.seen.includes(j)?'#90f3c1':'#fff9de')
 }
 for(let j of [4,5]){
   let [x,y,n]=places[j]
   if(Math.hypot(x-hero.x,y-hero.y)<164)tag(x-camX,y-camY-33,n,'#ffeda1')
 }
 markTarget(camX,camY)
}

