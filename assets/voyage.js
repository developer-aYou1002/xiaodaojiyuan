// 镜头使用真实时间，倍速不压缩第一次升空和归航；跳过镜头不会再次结算工程。
let shot=null
function voyage(returning=false){
 if(storage.read('motion')==='off')return
 shot={start:performance.now(),returning,note:-1}
 stage.classList.add('filming')
}
function skipShot(){
 shot=null
 stage.classList.remove('filming')
}
function rocket(y){
 ctx.save()
 ctx.translate(814,y)
 const plume=42+Math.sin(performance.now()/45)*8
 ellipse(0,48,20,plume,'#fd851e')
 ellipse(0,37,11,plume*.8,'#ffefae')
 ctx.fillStyle='#eef6ff'
 ctx.fillRect(-15,-35,30,70)
 ctx.fillStyle='#b62e26'
 for(let i=0;i<6;i++){
  ctx.fillRect(-15+2*i,-40-5*i,30-4*i,5)
  ctx.fillRect(-19-i*2,7+i*5,38+i*4,5)
 }
 ellipse(0,-15,10,10,'#143858');ellipse(0,-15,6,6,'#50d3fe')
 ctx.restore()
}
function film(){
 const elapsed=(performance.now()-shot.start)/1000
 if(elapsed>=4.6){skipShot();return}
 const back=shot.returning,u=back?4.6-elapsed:elapsed
 ctx.save()
 ctx.drawImage(pictures[art.indexOf('night')],0,0,W,H)
 const fade=Math.max(0,Math.min(1,(u-1.25)/1.5))
 planet(790,500,360+520*(1-fade),8)
 ctx.globalAlpha=1-fade
 backdrop(ctx,back?0:5,W,H)
 ctx.fillStyle='rgba(13,28,84,'+(.22+.65*fade)+')'
 ctx.fillRect(0,0,W,H)
 ctx.globalAlpha=1
 if(back){
  const n=Math.floor(elapsed*1.1)
  if(n<3&&n>shot.note){tone([440,554,659][n],.5);shot.note=n}
  const x=1284-500*fade,y=173+260*fade
  const pulse=80+25*Math.cos(elapsed*6.91)
  const halo=ctx.createRadialGradient(x,y,0,x,y,pulse)
  halo.addColorStop(0,'#ffffdd');halo.addColorStop(1,'#ffce5400')
  ellipse(x,y,pulse,pulse,halo)
 }else rocket(760-52*u*u)
 skyText(W/2,836,back?'循着三声灯号，回到弯月湾':'飞越海岸，第一次望见母星')
 ctx.restore()
}
function lightDetails(){
 if(s.island===5){
  for(let i=0;i<4;i++)tile(i%2?4:5,398+i*207,286,104)
 }
 if(!s.island&&s.light){
  ctx.save();ctx.translate(1284,173);ctx.rotate(Math.sin(time*.5)*.6)
  const glow=ctx.createLinearGradient(0,0,-480,0)
  glow.addColorStop(0,'#fffac4c0');glow.addColorStop(1,'#ffffb200')
  ctx.fillStyle=glow;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-480,-80);ctx.lineTo(-480,80);ctx.fill()
  ctx.restore()
 }
 if(s.island===4&&s.crew)tile(5,901,359,123)
}
