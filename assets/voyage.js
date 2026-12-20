// 镜头使用真实时间，倍速不压缩第一次升空和归航；跳过镜头不会再次结算工程。
let shot=null
function voyage(returning=false){startFilm(returning?'home':'orbit')}
function startFilm(kind,replay=false){
 if(!replay&&storage.read('motion')==='off')return
 shot={start:performance.now(),kind,note:-1}
 keys.clear();destination=null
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
const reels={
 factory:['工业纪元','沿海的炉火，第一次彻夜不熄'],
 orbit:['轨道纪元','飞越海岸，第一次望见母星'],
 home:['归航','循着三声灯号，回到弯月湾'],
 galaxy:['银河组网','二十三条航线，连成一片星海'],
 cosmos:['宇宙拓展','从弯月湾出发，驶向下一片银河']
}
function ramp(x){return Math.max(0,Math.min(1,x))}
function flare(x,y,r,color){
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'#fffad7');g.addColorStop(.28,color);g.addColorStop(1,'#ffe69500')
 ellipse(x,y,r,r,g)
}
function ignition(t){
 ctx.save()
 const z=1.48-.48*ramp(t/3)
 ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-W/2,-H/2)
 backdrop(ctx,5,W,H)
 ctx.fillStyle='#071339a6';ctx.fillRect(0,0,W,H)
 port(5,2,t)
 for(let i=0;i<5;i++){
  const x=410+i*202,y=422-55*Math.sin(.79*i),u=ramp((t-.24*i)*2)
  ctx.globalAlpha=.5+.5*u
  tile(i%2?3:4,x,y,136)
  ctx.globalAlpha=u
  flare(x,y-39,48+6*Math.sin(t*9+i),'#ffa527bd')
  for(let j=0;j<12;j++){
   const f=(t*.6+j/12)%1
   ctx.fillStyle=j%2?'#ffe9a6':'#ffae37'
   ctx.fillRect(x+22+f*55+14*Math.sin(j*17),y-111-f*131,5,5)
  }
  ctx.globalAlpha=1
 }
 ctx.restore()
}
function starWeb(t,cosmos){
 ctx.drawImage(pictures[art.indexOf('night')],0,0,W,H)
 ctx.save();ctx.translate(W/2,436);ctx.rotate(t*.04)
 const z=1+.9*(1-ramp(t/3));ctx.scale(z,z)
 for(let i=0;i<23;i++){
  const a=i*2.4,r=140+18*i,x=Math.cos(a)*r,y=Math.sin(a)*r*.61
  const u=ramp((t-i*.096)*2)
  if(!u)continue
  const x0=i<3?0:Math.cos(a-7.2)*(r-54),y0=i<3?0:Math.sin(a-7.2)*(r-54)*.61
  ctx.strokeStyle='#82dfec99';ctx.lineWidth=2
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x0+(x-x0)*u,y0+(y-y0)*u);ctx.stroke()
  if(cosmos)tile(11,x,y+29*u,65*u)
  else flare(x,y,17*u,i%3?'#7cefff':'#ffcb64')
 }
 if(cosmos)tile(11,0,100,240)
 else planet(0,0,155,8)
 ctx.restore()
 tile(12,190+t*282,672-t*89,90)
}
function liftoff(t,back){
 const u=back?4.6-t:t,fade=ramp((u-1.25)/1.5)
 ctx.drawImage(pictures[art.indexOf('night')],0,0,W,H)
 planet(790,500,360+520*(1-fade),8)
 ctx.globalAlpha=1-fade
 backdrop(ctx,back?0:5,W,H)
 ctx.fillStyle='rgba(13,28,84,'+(.22+.65*fade)+')'
 ctx.fillRect(0,0,W,H)
 if(!back){port(5,2,t);deck(1140,677,120)}
 ctx.globalAlpha=1
 if(back)flare(1284-500*fade,173+260*fade,80+25*Math.cos(t*6.91),'#ffce5488')
 else{
  ctx.translate(326*(1-fade),0)
  const y=628-53*u*u
  for(let i=0;i<42;i++){
   const v=(t*1.4+i/42)%1
   ctx.globalAlpha=(1-v)*.88
   ellipse(814+Math.sin(49*i)*v*86,y+55+v*210,6+32*v,8+26*v,i%2?'#f9bc7b':'#effafc')
  }
  ctx.globalAlpha=1
  flare(814,y+65,90,'#ff9727d0');rocket(y);ctx.translate(-326*(1-fade),0)
 }
}
function film(){
 const t=(performance.now()-shot.start)/1000
 if(t>=4.6){skipShot();return}
 const k=shot.kind,[title,line]=reels[k]
 const beat=Math.floor(t/.85)
 if(beat<3&&beat>shot.note){tone([440,554,659][beat],.5);shot.note=beat}
 ctx.save()
 if(k==='factory')ignition(t)
 else if(k==='galaxy'||k==='cosmos')starWeb(t,k==='cosmos')
 else liftoff(t,k==='home')
 const shade=ctx.createLinearGradient(0,616,0,H)
 shade.addColorStop(0,'#03122500');shade.addColorStop(1,'#031225fa')
 ctx.fillStyle=shade;ctx.fillRect(0,616,W,H-616)
 ctx.fillStyle='#031125';ctx.fillRect(0,0,W,42);ctx.fillRect(0,H-42,W,42)
 ctx.globalAlpha=ramp(t*2)*ramp((4.6-t)*2)
 ctx.textAlign='center';ctx.font='bold 52px sans-serif';ctx.fillStyle='#fff3cc';ctx.shadowColor='#000';ctx.shadowBlur=10
 ctx.fillText(title,W/2,792);skyText(W/2,844,line)
 ctx.restore()
}
