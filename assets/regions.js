const regions=['森林岛','矿石岛','水晶岛','黄金岛','能源岛','工业港']
const gates=['','ship','crystal','golden','energy','industry']
const projects=[
 ['crystal','远航水晶岛',28800,16,'解锁晶簇与暴击','point'],
 ['cutter','晶石工坊',9600,11,'每秒加工 3 枚晶石','crystal'],
 ['prism','共鸣水晶',148000,16,'全岛 10% 三倍暴击','cutter'],
 ['golden','远航黄金岛',360000,17,'开采高价值金矿','prism'],
 ['mintCrew','淘金队',88000,11,'每秒筛出 4 枚金矿','golden'],
 ['mint','铸币厂',2100000,17,'所有岛屿售价 ×5','mintCrew'],
 ['energy','远航能源岛',18000000,18,'解锁能量晶核','mint'],
 ['crew','架设风机',4600000,21,'每秒凝聚 6 枚晶核','energy'],
 ['powerGrid','五岛通电',165000000,18,'所有自动单位 ×3','crew'],
 ['industry','建设工业港',1200000000,20,'启用机械生产','powerGrid'],
 ['factory','无人制造',6e10,20,'开启全球工业','industry'],
 ['launch','海岸发射场',6e13,22,'组装火箭','factory'],
 ['orbit','火箭升空',8e16,24,'进入母星轨道','launch'],
 ['shipyard','轨道船坞',8e21,23,'组建开拓舰队','orbit'],
 ['colony','建立殖民地',8e26,25,'选择目标星系','shipyard']
]
function nextProject(){
 const row=projects.find(([key,,,,,needs])=>!s[key]&&s[needs])
 if(!row)return spaceGoal()
 const [k,title,price,icon,desc]=row
 return {k,title,cost:Math.ceil(price/(mode==='demo'?8:1)),icon,desc}
}
function priceOf(i){
 return [2+2*s.value,24,120,1200,15000,240000][i]
}
function producers(i){
 return [s.workers,s.miner,s.cutter,s.mintCrew,s.crew,s.industry][i]||0
}
function backdrop(c,i,w,h){
 if(i<2){c.drawImage(pictures[i],0,0,w,h);return}
 const img=pictures[art.indexOf('biomes')],a=img.width/2,b=img.height/2
 c.drawImage(img,(i%2)*a+2,Math.floor((i-2)/2)*b+2,a-4,b-4,0,0,w,h)
}
function tile(i,x,y,size){
 const img=pictures[art.indexOf('industry')],w=img.width/4
 ctx.drawImage(img,i%4*w,Math.floor(i/4)*w,w,w,x-size/2,y-size*.91,size,size)
}
function chart(){
 const rows=regions.map((name,i)=>{
  const unlocked=!i||s[gates[i]]
  return ['<canvas width="220" height="124"></canvas>'+name+'<small>'+(unlocked?dockNames[portPhase(i)]+' +'+fmt(autoRate(i))+'/秒':'未开通')+'</small>',unlocked?()=>travel(i):null,s.island===i?'primary':'']
 })
 if(s.orbit)rows.push(['进入星图',viewSky,'primary'])
 show('群岛海图','<p>选择岛屿 · 自动收入 +'+totalDisplay()+'/秒</p>',[...rows,['返回',()=>{}]])
 modal.querySelectorAll('canvas').forEach((c,i)=>backdrop(c.getContext('2d'),i,c.width,c.height))
}
