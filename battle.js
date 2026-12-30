// Three readable attack patterns, with a separate timing phase.
let battleTime=0,points=0,hp=0,inv=0,shots=[],count=0,aim=false,battleGoal=null,flash=0,miss=0,assisted=false
const phases=['Падающие ошибки','Стена с проходом','Веер кода']
function battle(easy=false){
 closePanel();room=3;screenMode='battle';points=0;assisted=easy
 hp=(state.boost?8:6)+(easy?3:0);flash=0;wave();sizeGame();syncHud(true)
}
function wave(){
 shots=[];inv=0;battleTime=0;count=.45
 hero.x=240;hero.y=183;aim=false;miss=0;battleGoal=null;direction='down';facing=1;keys={}
}
function cursorShift(){return Math.sin((battleTime-3.8)*(assisted?1.8:2.55)-1.57)}
function strike(){
 if(!aim||!panel.hidden)return
 if(Math.abs(cursorShift())<(assisted?.5:.31)){
  points++;blip(1.45);flash=.4
  if(points===3){
   state.won=true;miniMap=null;outside()
   return say('Код исправлен!','Баг рассыпался на пиксели. В замке осталась последняя задача. Запусти ядро LeafOS, чтобы вернуть свет во все четыре района.','Войти',()=>visit(3),'Позже',closePanel)
  }
  wave()
 }else{blip(.58);miss=.6}
}
function boss(){
 let x=240+Math.round(Math.sin(clock*2)*9),y=51+Math.round(Math.sin(clock*4)*2)
 ctx.save();ctx.translate(x,y)
 let a=flash>0?'#ffe9b7':'#fc527a',b='#92335e',s='#472245'
 glow(0,0,49,'#ff497542')
 for(let j of [-1,1]){
   const f=Math.round(Math.sin(clock*5+j)*3)
   line(12*j,-13,22*j,-24,a,2);r(22*j-1,-25,4,4,'#ffcb8b')
   for(let i=0;i<3;i++){
     let d=-9+i*9,k=d+(i-1)*7+f
     line(j*15,d,j*27,k,b,4);line(j*27,k,j*33,k+3,a,3)
     r(j*34,k+3,4,3,'#ffb897')
   }
 }
 softRect(-19,-18,40,37,8,ink);softRect(-17,-16,36,33,7,b)
 softRect(-16,-16,34,25,6,a);r(-12,10,26,4,'#743363')
 box(-15,-11,32,14,s,ink,2)
 r(-10,-7,7,5,'#fff4af');r(5,-7,7,5,'#fff4af')
 r(-9,-7,7,2,b);r(4,-7,7,2,b)
 for(let u=-6;u<8;u+=4)r(u,7,2,4,ink)
 if(clock%2>.64&&clock%2<.84){r(2,-14,23,2,'#93effa');r(-29,4,24,2,'#fe8dbe')}
 ctx.restore()
}
function burst(){
 let a=Math.random(),speed=assisted?.7:1
 if(points===0){count=.25;shots.push({x:110+a*260,y:95,vy:85*speed,vx:0})}
 if(points===1){
   count=.82;let gap=126+Math.random()*73
   for(let y=107;y<231;y+=14)if(Math.abs(y-gap)>29)shots.push({x:104,y,vy:0,vx:112*speed})
 }
 if(points===2){
   count=.63;let x=116+248*a,angle=Math.atan2(hero.y-95,hero.x-x)
   for(let offset of [-.47,0,.47])shots.push({x,y:95,vy:84*Math.sin(angle+offset)*speed,vx:84*Math.cos(angle+offset)*speed})
 }
}
function fight(dt){
 let fightTime=clock
 if(dt>0){battleTime+=dt;inv-=dt;count-=dt;flash-=dt;miss-=dt}
 grad(270,'#151326','#362448','#161431')
 for(let i=0;i<136;i++){let x=rnd(480),y=Math.floor((rnd(270)+fightTime*(4+i%7))%270);r(x,y,1+rnd(2),1,i%3?'#8f70b977':'#ffb2b455')}
 for(let a=0;a<2;a++)for(let j=0;j<12;j++){let x=a?430:43;let y=84+j*12;r(x+rnd(12),y,2+rnd(20),2,j%2?'#f978a255':'#6787ca66')}
 boss()
 label(420,21,'Патч '+points+'/3','#9ff8bf')
 for(let i=0;i<((state.boost?8:6)+(assisted?3:0));i++)heart(21+i*12,18,i<hp?'#ff6485':'#614a72')
 label(79,48,phases[points]||'', '#ffc279')
 box(94,87,292,151,inv>0?'#ff86a1':'#fff2c7','#16162c',3)
 for(let j=0;j<10;j++)r(100,92+j*14,280,1,'#ffffff08')
 for(let j=0;j<20;j++)r(102+j*14,91,1,140,'#ffffff08')
 if(battleTime<3.8){
   r(98,81,Math.round((1-battleTime/3.8)*284),3,'#81ecc8')
   let dx=axis('d','a'),dy=axis('s','w')
   if(battleGoal&&!(dx||dy)){dx=battleGoal.x-hero.x;dy=battleGoal.y-hero.y;if(Math.hypot(dx,dy)<4){battleGoal=null;dx=dy=0}}
   else if(dx||dy)battleGoal=null
   let d=Math.hypot(dx,dy)||1
   hero.x=clamp(hero.x+dx/d*dt*139,110,370);hero.y=clamp(hero.y+dy/d*dt*139,122,230)
   if(count<=0&&dt>0)burst()
   for(let b of shots){
     b.x+=b.vx*dt;b.y+=b.vy*dt
     if(b.y>230||b.y<93||b.x>378||b.x<102)continue
     let x=Math.round(b.x),y=Math.round(b.y)
     r(x-3,y-4,7,9,'#fe4a63');r(x-4,y-3,9,7,'#fe4a63');r(x,y-3,1,4,'#fff');r(x,y+2,1,1,'#fff')
     if(dt>0&&inv<=0&&Math.abs(b.x-hero.x)<11&&Math.abs(b.y-hero.y+14)<14){
       inv=.88;hp--;blip(.54)
       if(!hp){outside();say('Ещё попытка?','Маяки сохранены. Можно замедлить атаки и получить три дополнительных сердца.','Повторить',()=>battle(assisted),'Полегче',()=>battle(true),'Отойти',closePanel);return}
     }
   }
   if(inv>0)ctx.globalAlpha=.6
   cat(hero.x,hero.y,dx||dy)
   ctx.globalAlpha=1
   label(240,257,['Уходи от красных меток!','Ищи просвет в стене!','Меняй направление!'][points],'#ffe78e')
 }else{
   if(!aim){aim=true;blip(1.15)}
   cat(240,143)
   const w=assisted?60:37
   r(119,168,242,18,'#603c63');r(240-w,168,2*w,18,'#32bb86');r(239,168,2,18,'#97f4b6')
   r(238+Math.round(cursorShift()*120),162,5,30,'white')
   label(240,215,miss>0?'Чуть мимо! Ещё раз.':'Нажми E или коснись шкалы')
   label(240,257,'Попади в зелёную зону','#91ffc1')
 }
}

