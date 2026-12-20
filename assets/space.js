// 母星收入包含已建群岛，外星收入单独核算，避免把进口资金计入自给条件。
const sectorNames=['晨星港','月桂湾']
function colonyRate(){
 if(!s.colony)return 0
 return 2e28*bonus()*networkUnits()/5*(s.independent?1e4:1)*(s.sector===1?1.5:1)
}
function skyRate(){
 const base=s.shipyard?2e23:s.orbit?2e18:s.launch?2e13:s.factory?2e10:0
 return base*bonus()*networkUnits()/5+colonyRate()
}
function spaceGoal(){
 if(s.independent)return expansion()
 if(!s.colony)return
 return {k:'authorize',title:s.authorize?'远征筹备中':'授权自主远征',desc:'只由当地生产供资',icon:28,cost:missionCost()}
}
function missionCost(){return (s.sector===1?2.4:1)*1.2e32/(mode==='demo'?8:1)}
function stellarUpdate(dt){
 if(!s.colony||s.independent)return
 s.local=(s.local||0)+dt*colonyRate()
 if(!s.authorize||Math.min(s.local,s.gold)<missionCost())return
 s.gold-=missionCost()
 s.independent=1;s.authorize=0;s.space=true
 promote();remember('independent');save();homecoming()
}
function homecoming(){
 tone(659,.5)
 show('来自深空的三次回信','<p>'+sectorNames[s.sector]+' 已用当地生产的物资造出新船。<br>从弯月湾出发的第一盏灯，有了自己的航线。</p><p>首位岛民 → 五岛通电 → 驶入星海 → 自主远征</p><small>已解锁自由扩张 · 存档保留</small>',[
 ['回到弯月湾',()=>{travel(0);zoom=1;voyage(true);toast('欢迎回家 · 你的舰队仍在远方航行')},'primary'],['继续远征',()=>{}],['航海日志',logbook]])
}
function newSector(cost){
 show('选择第一座外星港','<p>当地新增产值达到造船要求后，<br>舰队可按你的授权独立出发。建港费用 '+fmt(cost)+'</p>',[
 ['晨星港<small>航程短 · 建船成本最低</small>',()=>settle(0,cost)],
 ['月桂湾<small>收入 ×1.5 · 建船费用 ×2.4</small>',()=>settle(1,cost)],
 ['稍后决定',()=>{}]])
}
function settle(sector,cost){
 if(s.colony||s.gold<cost)return
 s.gold-=cost;s.sector=sector;s.colony=1;remember('colony');s.space=true;s.local=0
 save();toast('已建立'+sectorNames[sector]+' · 星际舰长已解锁')
}
function viewSky(){
 if(!s.orbit)return
 s.space=true;destination=null;pending=[];keys.clear();save()
}
function skyText(x,y,t){
 ctx.fillStyle='#ffe5ab';ctx.font='bold 24px sans-serif'
 ctx.textAlign='center';ctx.fillText(t,x,y)
}
function planet(x,y,size,id){
 const glow=ctx.createRadialGradient(x,y,0,x,y,size*.69)
 glow.addColorStop(0,'#6ce8ff88');glow.addColorStop(1,'#244bee00')
 ellipse(x,y,size*.7,size*.7,glow)
 tile(id,x,y+size*.41,size)
}
function drawSky(){
 ctx.save()
 ctx.drawImage(pictures[art.indexOf('night')],0,0,W,H)
 for(let i=0;i<88;i++){
  const phase=.5+Math.sin(i*63+time*2)*.5
  ellipse(31+i*479%1600,i*997%910,phase*2,phase*2,'#f8f5ff')
 }
 const angle=time*.23
 ctx.strokeStyle='#97d9ff77';ctx.lineWidth=2;ctx.setLineDash([8,9])
 ctx.beginPath();ctx.ellipse(452,470,318,161,-.26,0,7);ctx.stroke()
 planet(452,470,326,8)
 skyText(452,737,'母星 · 弯月湾')
 if(s.shipyard)tile(7,452+313*Math.cos(angle),515+155*Math.sin(angle)-80*Math.cos(angle),104)
 planet(1120,397,195,9)
 skyText(1120,552,s.colony?sectorNames[s.sector]:'待开拓星系')
 if(s.colony){
  const t=(time*.085)%1
  ctx.beginPath();ctx.moveTo(619,447);ctx.lineTo(1024,395);ctx.stroke()
  tile(12,614+t*410,469-t*52,92)
  skyText(1120,590,'当地 +'+fmt(colonyRate())+'/秒')
  if(!s.independent)skyText(1120,632,'独立造船 '+Math.min(100,Math.floor(100*s.local/missionCost()))+'%')
 }
 skyText(790,195,networkLabel())
 skyText(790,145,s.independent?'自主航行 · 星海纪元':s.colony?'星际纪元':'轨道纪元')
 if(s.independent)constellation()
 ctx.restore()
}
