const $=id=>document.getElementById(id),ink='#1b1726';
let ctx,seed;
function start(canvas){ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;seed=711}
function rnd(n){seed=(seed*16807)%2147483647;return Math.floor(seed*n/2147483647)}
function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function oval(x,y,w,h,c){for(let j=-h;j<=h;j++){let a=Math.round(w*Math.sqrt(1-j*j/(h*h)));r(x-a,y+j,2*a+1,1,c)}}
function line(x,y,a,b,c,s=1){let l=Math.max(1,Math.abs(a-x),Math.abs(b-y));for(let i=0;i<=l;i++)r(x+(a-x)*i/l,y+(b-y)*i/l,s,s,c)}
function star(x,y,n,c){r(x-n,y,n*2+1,1,c);r(x,y-n,1,n*2+1,c);if(n>3)r(x-1,y-1,3,3,c)}
function grad(h,...colors){let g=ctx.createLinearGradient(0,0,0,h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));r(0,0,480,h,g)}
function pine(x,y,h,a,b){r(x-1,y-h,3,h,a);for(let i=0;i<h-4;i++){let w=Math.floor((i%Math.ceil(h/4))*.35+i*.19);r(x-w,y-h+i,2*w+1,1,a);r(x-w,y-h+i,w,1,b)}}
function face(x,y,blink=false,gaze=0){
 const fur='#352b32',light='#534043',deep='#241e29';
 for(let j=0;j<2;j++){ctx.save();ctx.translate(x,y);if(j)ctx.scale(-1,1);
 for(let i=0;i<24;i++){let a=-32-Math.min(2,i>>2),w=6+Math.round(i*1.12);r(a,i,w,1,ink);if(i>2)r(a+2,i,w-5,1,light);if(i>6)r(a+5,i,w-12,1,'#d98179')}
 ctx.restore()}
 for(let i=0;i<47;i++){let w=[13,19,23,26,28,30][i]||Math.round(36*Math.sqrt(1-Math.pow((i-19)/28,4)));let yy=y+9+i;r(x-w,yy,2*w+1,1,ink);if(i>1&&i<45)r(x-w+2,yy,2*w-3,1,i<5?light:i>40?deep:fur)}
 for(let j of [-1,1]){
 let a=x+16*j+gaze,b=y+33;
 if(!blink){oval(a,b,10,11,deep);oval(a,b,9,10,'#b4b1a3');oval(a,b-1,9,9,'#100e18');r(a-6,b-7,5,5,'#fffdf3');r(a-4,b-8,3,1,'#fffdf3');r(a+3,b+3,2,2,'#fff');r(a-3,b+8,7,1,'#f4ebc9')}
 else r(a-7,b,14,2,ink)
 r(x+j*27-3,y+42,6,2,'#c7736f');r(x+j*16-3,y+18,6,2,light)
 for(let k=0;k<2;k++)line(x+j*30,y+38+k*4,x+j*40,y+35+k*9,ink)
 }
 r(x-2,y+39,5,2,'#ec9a90');r(x,y+41,1,2,ink);r(x-4,y+43,4,1,ink);r(x+1,y+43,4,1,ink)
 r(x-4,y+13,3,4,light);r(x+2,y+13,3,3,light)
}
function logo(){start($('logo'));stamp(0,0,84,70,38,32,()=>face(42,7))}
function cloud(x,y){for(let i=0;i<5;i++){oval(x+i*8,y,11,5+[0,4,9,5,0][i],'#fff9e6')}r(x-15,y,63,5,'#fff9e6');r(x-10,y+5,51,2,'#cae9ed');r(x+14,y+9,34,2,'#fff9e6')}
function desk(t){
 grad(102,'#79c9fd','#b4eaff','#fdf7cf');
 for(let i=0;i<6;i++)cloud(((i*61+Math.floor(t*2))%335)-56,[29,67,13,51,30,62][i]);
 for(let i=0;i<75;i++){let x=rnd(255),y=78+rnd(22);oval(x,y,13,10,i<32?'#83d9bf':i<50?'#6ac6ac':'#48aa95')}
 for(let x of [25,208]){r(x,0,6,91,'#fcfff2');r(x+6,0,2,91,'#96c5cf')}
 r(0,86,240,8,'#fff9df');r(0,90,240,4,'#e1ac84');r(0,94,240,34,'#ab6356');r(0,96,240,32,'#f4ad76');r(0,96,240,3,'#ffdea0')
 for(let i=0;i<85;i++)r(rnd(240),100+rnd(28),rnd(20),1,i%2?'#e59265':'#ffd08d')
 // books and leafy plant
 oval(18,108,31,4,'#c57859')
 for(let i=0;i<3;i++){let x=-4+rnd(7),y=102-i*8;r(x,y,43,9,'#492d39');r(x,y+1,41,7,['#739fcc','#eb7656','#72bf96'][i]);r(x,y+2,37,4,'#fff0c1')}
 for(let i=0;i<9;i++){let x=rnd(47),y=39+rnd(22);line(18,78,x,y,'#216267',2);oval(x,y,6,9,'#216267');oval(x,y-1,5,7,i%2?'#46b583':'#80d47a');r(x-3,y-4,2,4,'#bce775')}
 r(3,68,31,18,'#643943');r(5,68,27,16,'#ed8758');r(0,65,37,7,'#643943');r(2,66,33,4,'#ffc177');r(8,73,3,9,'#ffb770')
 // cat
 oval(115,91,36,23,ink);oval(115,90,33,21,'#302733')
 face(115,22,t%4>3.83)
 // laptop lid
 oval(122,118,62,5,'#ba735e')
 for(let i=0;i<38;i++){let x=69+(i>>2);r(x,78+i,92,1,ink);if(i>1)r(x+2,78+i,88,1,i===2?'#fff5ee':i<34?'#acb8d7':'#828aa9');if(i>2&&i<36)r(x+4,78+i,2,1,'#dbe7fd')}
 r(76,115,106,6,ink);r(78,116,102,3,'#e6e5ec');r(97,116,38,2,'#8791af')
 oval(119,100,6,4,'#fffcee');for(let i=0;i<4;i++)oval(111+i*5,94-Math.min(i,3-i)*3,1,2,'#fffcee')
 // coffee mug
 oval(204,114,21,4,'#c47858');oval(218,102,9,9,'#492637');oval(218,102,7,7,'#fff5d5');oval(218,102,4,4,'#f4ae75')
 r(188,89,29,25,ink);r(190,91,25,21,'#fff6d7');r(211,91,4,21,'#f2c99e');r(191,91,23,2,'#914733')
 heart(202,102,'#f2704c');for(let i=0;i<15;i++){r(198+Math.sin((i+t*5)/3)*2,84-i,2,1,'#fff8de');r(206+Math.sin((i+t*5)/3)*2,84-i,1,1,'white')}
 for(let [x,y] of [[56,47],[176,28],[65,14],[188,58]])star(x,y,4+Math.round(Math.sin(x+t*3)),'#fffced')
}
function heart(x,y,c){r(x-4,y-2,9,3,c);r(x-3,y-3,3,1,c);r(x+1,y-3,3,1,c);for(let j=1;j<=4;j++)r(x-4+j,y+j,9-2*j,1,c)}
function dusk(t){
 grad(106,'#292657','#5550a0','#b17bd5','#ffb3a5')
 for(let i=0;i<86;i++){let x=rnd(240),y=rnd(70);star(x,y,i%9?0:Math.round(2+Math.sin(i+t*2)),i%2?'#fff7dd':'#b4c6ff')}
 for(let i=0;i<3;i++)oval(183,32,25-i*3,25-i*3,['#fae2ff14','#ffe6f525','#fff3c9'][i])
 for(let [x,y] of [[175,24],[187,43],[194,27]])oval(x,y,3,2,'#ffe5b7')
 for(let i=0;i<24;i++)r(rnd(240),44+rnd(29),rnd(42),1+rnd(2),'#fbb2de6b')
 for(let j=0;j<3;j++)for(let x=0;x<240;x++){let y=73+j*10+Math.sin(x*.06+j*4)*10+Math.sin(x*.14+j)*5+rnd(2);r(x,y,1,50,['#8260ae','#514486','#333264'][j])}
 for(let i=0;i<3;i++){let x=40+i*15,y=[51,36,55][i];r(x-6,y,13,42,'#37305d');r(x-5,y,4,38,'#544281');for(let j=0;j<16;j++)r(x-(j>>1),y-16+j,1+2*(j>>1),1,'#2d2850');r(x,y-23,1,9,ink);r(x+1,y-23,7,4,'#ff9078');for(let k=0;k<3;k++)r(x+2,y+4+k*9,2,4,'#ffd392')}
 for(let i=0;i<34;i++)pine(rnd(240),104,14+rnd(22),'#25284e','#353569')
 for(let x of [0,14,30,215,230,240])pine(x,112,54+rnd(42),'#191d38','#222345')
 r(0,102,240,26,'#1f203a');for(let i=0;i<240;i++){let x=rnd(240),y=98+rnd(28);r(x,y,1+rnd(6),1+rnd(3),['#48417b','#2d315b','#7466a7'][i%3])}
 oval(117,119,51,5,ink)
 // blowing scarf
 for(let x=0;x<62;x++){let y=78+Math.sin(t*3-x*.12)*4+x*.22;r(113-x,y,1,14,'#932e4a');r(113-x,y,1,9,'#fc5a3e');r(113-x,y,1,2,'#ffa674')}
 oval(114,98,28,22,ink);oval(114,97,25,21,'#382c3a')
 for(let x of [96,132]){oval(x,115,11,6,ink);oval(x,114,9,5,'#493843')}
 face(114,23,t%4>3.84)
 oval(114,80,30,7,ink);oval(114,80,28,6,'#c43842');r(87,76,54,6,'#f7543e');r(91,76,46,2,'#ffaf62');oval(91,81,7,6,'#e44538')
 // sword
 line(141,104,181,64,ink,9);line(153,93,183,63,'#7e94cf',6);line(153,93,184,62,'#d0f7ff',3);line(150,87,166,103,ink,5);line(151,88,167,104,'#ffbb51',3);oval(144,105,6,6,ink);oval(144,104,5,4,'#554048')
 star(184,63,5,'#fffddf')
 for(let i=0;i<36;i++){let x=rnd(240),y=79+rnd(49);if(x<77||x>165)star(x,y+Math.round(Math.sin(t*2+i)*2),i%4?0:1,'#ffdb79')}
}

// Reusable pixel shapes. All paths snap to the virtual pixel grid.
function box(x,y,w,h,edge,fill,weight=1){
 r(x,y,w,h,edge);r(x+weight,y+weight,w-2*weight,h-2*weight,fill)
}
function softRect(x,y,w,h,d,c){
 r(x+d,y,w-d*2,h,c);r(x,y+d,w,h-2*d,c);
 for(let a=1;a<d;a++){
  let b=d-Math.round(Math.sqrt(d*d-(a-d)**2))
  r(x+b,y+a,w-2*b,1,c);r(x+b,y+h-1-a,w-2*b,1,c)
 }
}
function sprite(x,y,rows,palette,scale=1){
 rows.forEach((row,j)=>{for(let a=0;a<row.length;a++)if(palette[row[a]])r(x+a*scale,y+j*scale,scale,scale,palette[row[a]])})
}
function dayLife(t){
 for(let j=0;j<3;j++){
  const x=(t*12+16*j+13)%250-10,y=16+Math.sin(j*3+t)*4
  if(x>76&&x<151)continue
  let d=Math.round(2*Math.sin(t*5+j))
  line(x-4,y-d,x,y,'#486792');line(x,y,x+4,y-d,'#486792')
 }
}
function nightLife(t){
 let k=(t+2)%7
 if(k<1.6){
    let x=143-k*63,y=8+k*22
    for(let i=0;i<5;i++)line(x+i*5,y-i*2,x+i*5+4,y-i*2-2,['#ffe3bd','#f2d5ec','#c298d8','#9c76cd','#9a7dda66'][i])
    star(x,y,2,'#fffada')
 }
 for(let i=0;i<3;i++){let x=40+i*15,y=[51,36,55][i];r(x+2,y+5+9*(i%3),2,3,(Math.floor(t*1.6)+i)%4?'#fff5b2':'#c48477')}
}
function workspaceArt(t,ms){
 const d=deskState,dark=document.body.classList.contains('dark'),night=dark||d.rain===2,rain=d.rain===1
 const wall=dark?'#4c436e':'#f6b889',trim=dark?'#9373a5':'#ffd797',wood=dark?'#744864':'#c67556',edge='#4a2d41',cream='#fff0c1'
 r(0,0,300,222,wall)
 for(let x=3;x<300;x+=9)r(x,0,2,163,'#411d3712')
 // Window, old town rooftops and shifting weather.
 box(63,-6,177,157,edge,trim,3)
 ctx.save();ctx.beginPath();ctx.rect(70,0,163,143);ctx.clip()
 grad(141,...(night?['#322455','#6452a2','#ffaea5']:rain?['#6f92b4','#b1d1e4','#d1e7d8']:['#63bff6','#9fddfb','#ffedb9']))
 if(night){
   oval(189,30,18,18,'#fffbc522');oval(189,30,13,13,'#fff6bd');oval(194,26,11,11,'#51438a')
   for(let i=0;i<47;i++)star(71+rnd(160),4+rnd(74),i%9?0:1+Math.round(Math.sin(t*2+i)),'#fff0bf')
 }else{
   if(!rain){oval(112,29,25,25,'#ffffcd33');oval(112,29,18,18,'#fff5a6');oval(112,29,15,15,'#fffad1')}
   ctx.globalAlpha=rain?.4:.9
   for(let j=0;j<5;j++)cloud((Math.floor(t*3)+j*62)%290-33,28+(j*17)%40)
   ctx.globalAlpha=1
 }
 for(let i=0;i<15;i++){
   let x=58+i*14,h=16+rnd(32)
   r(x,115-h,14,50,night?'#403766':'#6aaaca')
   r(x+4,111-h,6,6,night?'#57457e':'#7fbcd7')
   for(let j=0;j<5;j++)r(x+2+j%2*6,117-h+Math.floor(j/2)*7,3,4,night&&rnd(2)?'#ffd672':'#3e5e9655')
 }
 for(let i=0;i<38;i++)oval(63+rnd(173),104+rnd(26),13,14,night?i%2?'#383b62':'#292e50':i%2?'#4cb198':'#79c697')
 if(d.rain)for(let k=0;k<76;k++){
   let x=73+(rnd(156)+Math.sin(k+t)*3),y=(rnd(140)+t*(rain?88:13))%140
   rain?line(x,y,x-2,y+6,'#fff9eb99'):r(x,y,2,2,cream)
 }
 ctx.restore()
 for(let x of [70,134,224]){r(x,0,7,143,trim);r(x+6,0,2,143,'#936351')}
 r(70,56,162,5,trim);r(70,61,162,2,'#9b6161')
 box(58,133,187,13,edge,trim,2)
 // Shelves and postcards.
 for(let x of [0,240])for(let y of [59,121]){
   box(x,y,63,8,edge,wood,1);r(x,y+1,60,2,trim)
 }
 for(let j=0;j<2;j++)for(let i=0;i<6;i++){
   let h=16+rnd(21),x=(j?249:2)+i*8,y=(j?121:59)-h
   box(x,y,8,h,edge,['#54b2a1','#f2795e','#6d79bc','#ffc27e','#91c89b'][i%5])
   r(x+2,y+4,4,2,cream);r(x+2,y+h-6,4,1,edge)
 }
 box(9,74,40,38,edge,cream,2);r(13,78,32,28,'#6466ad');oval(34,87,6,6,'#ffdea6');pine(20,105,19,ink,'#37355b');pine(29,106,14,ink,'#37355b')
 r(19,72,17,5,'#ffdda0')
 box(252,24,33,34,edge,'#fff0c9',2);heart(268,41,'#f57868')
 for(let j=0;j<5;j++){
   let x=253+j*10
   r(x,0,2,8+rnd(15),'#265152');oval(x+2,6+rnd(17),4,4,j%2?'#43967c':'#70bd73')
 }
 // String lights
 for(let x=0;x<300;x++){let y=6+Math.sin(x*.024)*8;r(x,y,1,1,ink);if(x%24===7){r(x-1,y,3,4,edge);oval(x,y+5,6,6,'#ffe69040');oval(x,y+5,2,3,Math.sin(t*2+x)>.75?'#fffefa':'#ffe6a1')}}
 r(0,149,300,73,edge);r(0,152,300,70,dark?'#a4626a':'#eea172')
 r(0,152,300,3,trim)
 for(let k=0;k<122;k++)r(rnd(300),156+rnd(65),rnd(24)+1,1,k%2?'#ffc78d66':'#993e411e')
 // Cat chair and swaying tail.
 softRect(95,102,111,86,17,edge);softRect(98,105,105,80,16,'#58a495')
 for(let i=0;i<34;i++){let x=183+i,y=151-i*.3-Math.sin(i*.065+t*2)*i*.25;r(x,y,6,9,ink);r(x,y+1,5,6,'#49333b')}
 oval(150,144,43,32,ink);oval(150,144,40,30,'#322634')
 d.gaze+=((still?0:d.target)-d.gaze)*.25
 stamp(99,72+Math.sin(t*2)*1.3,84,57,102,69,()=>face(42,0,t%5>4.8||ms<cheer-750,Math.round(d.gaze)))
 // Terracotta and tulips.
 oval(37,185,31,5,'#773c463d')
 box(17,154,39,31,edge,'#dc644a',2);box(12,150,49,10,edge,'#f79759',2);r(22,162,4,20,'#ffb867');r(28,162,2,20,'#ffb867')
 for(let i=0;i<7;i++){
   let x=10+i*9,y=117+(i%3)*7+Math.sin(t*1.5+i)*2
   line(33,149,x,y,'#18584b',2);oval(x,y,7,10,'#20574b');oval(x,y-1,6,8,i%2?'#61b88c':'#93cd73');line(x,y-5,x+1,y+5,'#407c63')
   if(ms<d.water&&i%2===0){oval(x,y-7,5,5,'#ff856a');star(x,y-7,3,'#ffeb87')}
 }
 if(ms>d.water-4200&&ms<d.water-3200)for(let k=0;k<12;k++)r(13+rnd(40),90+((t*42+k*11)%37),2,4,'#bdf7ff')
 // Teacup and notebook
 oval(256,185,26,5,'#71304a44');oval(266,166,10,10,edge);oval(266,166,8,8,cream);oval(266,166,5,5,wood)
 box(226,148,37,35,edge,cream,2);r(257,150,4,31,'#ebc792');r(230,150,29,3,'#8e4a3c');heart(244,166,'#ee6d4c')
 for(let k=0;k<3;k++)for(let j=0;j<(ms<d.mug?33:15);j++)r(236+k*8+Math.sin(j*.3+k+t*4)*2,143-j,2,1,ms<d.mug?'#fffceb':'#fff9dbaa')
 box(25,198,66,33,edge,'#fef5cc',2);r(57,200,2,22,'#cd9085');for(let i=0;i<4;i++){r(32,204+i*4,20,1,'#9686ad');r(65,204+i*4,18,1,'#9686ad')}
 line(14,206,39,217,edge,4);line(14,206,39,217,'#ffb546',2)
 oval(152,188,78,7,'#71304a4f')
 for(let i=0;i<55;i++){let x=85+Math.floor(i*.18);r(x,132+i,119,1,ink);if(i>2)r(x+3,132+i,113,1,i<6?'#f4ebec':i<50?'#acb7da':'#888cbb');if(i>4&&i<52)r(x+5,132+i,2,1,'#dbe6ff')}
 box(93,185,130,8,ink,'#e1dded',2);r(113,187,41,2,'#8a85ac')
 oval(149,164,9,6,'#fffced');for(let k=0;k<4;k++)oval(139+k*7,156-Math.min(k,3-k)*4,2,3,'#fffced')
 if(ms<cheer)for(let i=0;i<6;i++)heart(86+i*24,47+(i*9+(cheer-ms)/28)%35,i%2?'#ff5257':'#ffc95c')
 if(dark)r(0,0,300,222,'#46367d20')
}

const deviceColors=[
 ['#afdffe','#82bafa','#2374dc','#18498f','#eef9ff'],
 ['#cec3ff','#aaa1ee','#5847b4','#31265b','#fff7cc'],
 ['#ffd0a2','#ffae79','#dd6347','#823848','#fffae4'],
 ['#aee6c1','#72ceae','#237860','#20434e','#ebffdd']
]
function artIcon(i,x,y){
 const c=deviceColors[i]
 softRect(x-12,y-12,25,25,5,c[2])
 if(i===0){
   box(x-8,y-7,17,15,c[3],c[4]);r(x-7,y-6,15,3,'#ffb05c')
   for(let j=0;j<2;j++){r(x-5+j*9,y-9,2,4,c[3]);r(x-5+j*5,y,2,2,c[2]);r(x-5+j*5,y+4,2,2,c[2])}
   r(x+4,y,2,2,c[2])
 }else if(i===1){
   oval(x,y,8,8,c[4]);oval(x+3,y-3,7,7,c[2]);star(x+4,y-4,2,'#ffd56b')
 }else if(i===2){
   softRect(x-9,y-5,19,12,3,ink);star(x-4,y,3,'#fffbed');r(x+3,y+1,2,2,'#ff7b5f');r(x+6,y-2,2,2,'#ffcc6d')
 }else{
   for(let j=0;j<14;j++){let w=Math.ceil(6*Math.sin(j/14*Math.PI));r(x+4-j*.6-w,y-7+j,2*w+1,1,'#c7fc8c')}
   line(x-6,y+8,x+4,y-4,c[2])
 }
}
function setupArt(t){
 let dark=document.body.classList.contains('dark')
 r(0,77,240,2,dark?'#ad9cdf':'#9888ce')
 box(7,12,50,65,ink,'#464065',2);box(12,16,30,55,ink,'#292844',2);r(48,18,3,3,'#91fbe9')
 for(let j of [31,56]){
   oval(26,j,10,10,'#b08afa');oval(26,j,8,8,'#5d67a9')
   for(let a=0;a<5;a++)line(26,j,26+Math.sin(t*4+a*1.26)*7,j+Math.cos(t*4+a*1.26)*7,'#8eede2',2)
   oval(26,j,2,2,'#fff')
 }
 r(46,27,6,2,ink);r(46,30,6,2,ink)
 box(70,3,119,60,ink,'#232544',3);r(120,63,18,6,ink);r(110,69,38,3,ink)
 for(let j=0;j<3;j++)r(77+j*5,10,3,3,['#ff8b89','#ffdf81','#88e0b0'][j])
 r(76,17,27,39,'#383655')
 for(let j=0;j<8;j++){
    r(80,19+j*4,8+rnd(11),1,'#a8a1fa')
    r(109,19+j*5,2,2,'#908bb8')
    let x=115+rnd(3)*4,y=19+j*5,w=8+rnd(23)
    r(x,y,w,2,['#7adfca','#bd94ff','#ffb18e'][j%3]);if(j!==7)r(x+w+3,y,10+rnd(16),2,'#efebff');else if(t%1<.52)r(x+w+2,y,2,3,'#fff')
 }
 box(88,71,81,8,ink,'#8d88c8',1);for(let i=0;i<18;i++)r(91+4*i,72,3,3,i%4?'#ebdfff':'#9beecf')
 oval(182,75,7,3,ink);oval(182,74,6,3,'#8d88c8')
 box(205,55,25,22,ink,'#f89369',2)
 for(let i=0;i<5;i++){let x=198+9*i,y=33+Math.sin(t+i)*2+(i%3)*6;line(215,55,x,y,'#235553',2);oval(x,y,5,8,ink);oval(x,y,4,7,i%2?'#50b88a':'#83d591')}
}
function device(c,i,t=0){
 start(c)
 let [sky,base,accent,deep,paper]=deviceColors[i]
 ctx.save();ctx.scale(c.width/280,c.height/144)
 grad(144,sky,base)
 for(let j=0;j<5;j++)oval(141,77,122-j*19,110-j*16,j%2?'#FFFFFF18':'#FFFFFF24')
 for(let j=0;j<25;j++){let x=rnd(280);if(Math.abs(x-140)>70)star(x,rnd(144)+Math.sin(t+j)*2,1+rnd(3),j%3?'#fff9e6':'#29155b40')}
 let y=Math.round(Math.sin(t*1.5+i)*2)
 ctx.translate(0,y)
 if(i===0||i===3){
  softRect(98,11,86,163,14,'#140d3333')
  softRect(95,7,86,166,14,ink);softRect(97,9,82,163,12,'#666078');softRect(98,10,80,162,12,ink)
  softRect(100,12,76,160,11,i?deep:'#f5f7ff');softRect(130,14,16,4,2,ink)
  if(!i){
    softRect(105,23,66,34,6,'#76a8fb')
    r(110,28,21,3,deep);r(110,34,34,2,deep)
    for(let j=0;j<7;j++){softRect(107+j*9,42,7,10,2,j===2?ink:'#eaf4ff');r(110+j*9,46,2,2,j===2?'white':'#1c355e')}
    for(let j=0;j<4;j++){
      let a=61+j*20
      softRect(105,a,66,17,4,['#dbeaff','#ffdfbd','#c7f5de','#e4d7ff'][j])
      r(109,a+4,3,9,['#549bfb','#e87e54','#4ab791','#8a81db'][j]);r(116,a+5,23+j*3,2,'#344166');r(116,a+10,16,2,'#a494ac')
      if(((Math.floor(t)+j)%6)<3){line(161,a+9,163,a+11,deep);line(163,a+11,167,a+6,deep)}
    }
  }else{
    for(let j=0;j<6;j++)oval(138,68,31-j*5,36-j*5,'#8ce7c515')
    for(let a=0;a<46;a++){let w=18*Math.sin(a*Math.PI/46);r(155-a*.78-w,41+a,2*w+1,1,a%6?'#bbef77':'#a2e584')}
    line(116,93,154,47,'#358565',2)
    for(let j=0;j<4;j++)softRect(105+j*17,110,14,14,4,['#7dc5fa','#fb9c6f','#fbdf83','#87eec2'][j])
    r(129,132,18,2,'#e1ffed')
  }
 }else{
   r(114,-8,53,165,deep);r(119,-8,43,165,ink)
   for(let j=0;j<21;j++)r(123,j*8-4,34,3,'#413950')
   softRect(103,14,77,120,31,deep);softRect(103,11,74,120,31,ink);softRect(105,13,70,116,29,'#494459');softRect(107,15,66,112,27,'#19182d')
   if(i===1){
     for(let j=0;j<3;j++){let color=['#f18ab1','#89ecce','#ffcc7b'][j]
       for(let a=0;a<6.28;a+=.037)r(138+Math.sin(a)*(22-6*j),58-Math.cos(a)*(22-6*j),4,4,a<4.2-j*.81+Math.sin(t*.8+j)*1.3?color:'#353752')
     }
     heart(140,59,'#ff7d9e')
     for(let a=0;a<13;a++)r(121+a*3,102,2,-Math.round(9+Math.sin(t*2+a)*5),'#aea4f6')
   }else{
     for(let j=0;j<64;j++){
       let x=j%8,z=j>>3
       r(112+x*7,42+z*7,7,7,(x+z)%2?'#a96350':'#ffe6b4')
       if(z<2||z>5){
         if(j===57)continue
         r(114+x*7,44+z*7,3,3,z<2?ink:'#fffdf8');r(113+x*7,47+z*7,5,1,z<2?ink:'#fff')
       }
     }
     let step=[57,42,36,19,36,42][Math.floor(t*1.3)%6]
     r(112+step%8*7,42+(step>>3)*7,7,7,'#51bf90');star(115+step%8*7,45+(step>>3)*7,2,'#fff')
     for(let j=0;j<3;j++)r(127+j*10,107,6,3,j?paper:'#fa8a69')
   }
 }
 stamp(45,29+Math.sin(t*1.3)*5,25,25,37,37,()=>artIcon(i,12,12))
 let u=218,v=Math.round(99+Math.cos(t*1.4)*4)
 if(i===1){
    oval(u,v,17,17,paper);oval(u+7,v-5,15,15,sky);star(u+12,v-8,4,paper)
 }else if(i===2){
    softRect(u-20,v-12,40,26,8,deep);star(u-10,v,6,paper);r(u+6,v+1,5,5,'#ffa583');r(u+12,v-6,5,5,'#ffc980')
 }else if(i===3){
    box(u-15,v-15,31,30,deep,accent,2);box(u-9,v-9,19,18,ink,'#29546a',1)
    for(let j=-2;j<3;j++)for(let k of [-1,1]){r(u-1+j*5,v+k*17-2,3,5,paper);r(u+k*17-2,v+j*5-1,5,3,paper)}
    r(u-6,v-6,3,3,paper)
 }else{
    oval(u,v,17,17,deep);oval(u,v-2,16,16,'#48bd8a')
    line(u-9,v-3,u-3,v+3,paper,4);line(u-3,v+3,u+7,v-8,paper,4)
 }
 ctx.restore()
}

const stampCache=new Map()
function stamp(x,y,w,h,W,H,render){
 const dest=ctx,k=w+'-'+h
 if(!stampCache.has(k)){
   const layer=document.createElement('canvas');layer.width=w;layer.height=h;stampCache.set(k,layer)
 }
 const layer=stampCache.get(k);ctx=layer.getContext('2d');ctx.clearRect(0,0,w,h);render()
 ctx=dest;ctx.drawImage(layer,Math.round(x),Math.round(y),W,H)
}
