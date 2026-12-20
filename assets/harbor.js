// 直接读取现有进度。运输只表现自动生产，不参与收益结算。
function portPhase(i){
 if(!producers(i))return 0
 if(linked(i))return 4
 if(level(i,0)>=10||level(i,1)>=10||[s.light,s.point,s.golden,s.energy,s.industry,s.launch][i])return 3
 return [s.camp,s.drill,s.prism,s.mint,s.powerGrid,s.factory][i]?2:1
}
const dockNames=['未开工','工坊','货运线','机械港','联建港']
function deck(x,y,width){
 ctx.fillStyle='#312238';ctx.fillRect(x-width/2-4,y-22,width+8,48)
 for(let a=x-width/2;a<x+width/2;a+=12){
  ctx.fillStyle='#79402b';ctx.fillRect(a,y-8,11,30)
  ctx.fillStyle=a%24?'#d48b49':'#b96939';ctx.fillRect(a,y-18,11,28)
  ctx.fillStyle='#ffcc75';ctx.fillRect(a,y-18,11,3)
 }
 for(const u of [x-width/2,x+width/2-12]){
  ctx.fillStyle='#482437';ctx.fillRect(u,y+4,13,32)
  ctx.fillStyle='#ffc173';ctx.fillRect(u+2,y+5,9,6)
 }
}
function freight(t){return [848+286*t,785-108*t+21*Math.sin(Math.PI*t)]}
function port(i=s.island,phase=portPhase(i),clock=time){
 if(!phase)return
 ctx.save();ctx.imageSmoothingEnabled=false
 const sheet=pictures[art.indexOf('harbor')]
 if(phase>=2){
  for(let k=0;k<=36;k++){
   const [x,y]=freight(k/36)
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan((-108+66*Math.cos(Math.PI*k/36))/286))
   ctx.fillStyle='#44263a';ctx.fillRect(-6,-18,13,40)
   ctx.fillStyle='#ce8341';ctx.fillRect(-5,-15,9,31)
   for(const v of [-10,9]){
    ctx.fillStyle='#34334a';ctx.fillRect(-6,v,13,6)
    ctx.fillStyle='#add1ce';ctx.fillRect(-6,v,13,2)
   }
   ctx.restore()
  }
  for(let k=0;k<(phase===4?2:1);k++){
   const t=(1-Math.cos(clock*(phase===4?1.5:.85)+k*Math.PI))/2
   const [x,y]=freight(.12+.74*t)
   ctx.drawImage(sheet,33,0,20,13,x-30,y-33,60,39)
   if(i)tile([0,1,0,1,2,3][i],x,y-20,32)
  }
 }
 deck(813,790,144)
 if(i)tile([0,3,4,3,5,4][i],813,790,120)
 else ctx.drawImage(sheet,0,0,33,24,747,694,132,96)
 if(phase>=3){
  deck(1140,677,120);tile([4,4,3,4,7,6][i],1140,677,112)
  for(let j=0;j<5;j++){
   const u=(clock*.64+j/5)%1
   ctx.globalAlpha=.8*(1-u);ctx.fillStyle='#fff7df'
   ctx.fillRect(1148+u*42,581-u*66,8+u*11,8+u*11)
  }
  ctx.globalAlpha=1
 }
 if(phase===4){
  deck(1278,681,108);tile(7,1278,682,100)
  for(const x of [756,868,1093,1187,1320]){
   const y=x<900?782:667
   ctx.fillStyle='#302638';ctx.fillRect(x-4,y-24,8,36)
   ctx.shadowBlur=18;ctx.shadowColor='#ffd44e';ctx.fillStyle='#fff690';ctx.fillRect(x-6,y-30,12,14)
   ctx.shadowBlur=0
  }
 }
 ctx.restore()
}
