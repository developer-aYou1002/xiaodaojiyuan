'use strict'
const $=s=>document.querySelector(s), stage=$('#stage'),canvas=$('#scene'),ctx=canvas.getContext('2d'),modal=$('#modal')
const W=1672,H=941,fmt=formatAmount
function fit(){stage.style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/W,innerHeight/H)+')'}
fit()
window.onresize=fit
const art=[...new Set(['forest','mine','sprites','biomes','industry','harbor','night',...Object.values(cast).map(d=>d.file)])]
const pictures=art.map(name=>{let i=new Image();i.src=window.artData?.[name]||'assets/'+name+'.png';return i})
const atlasStyle=document.createElement('style')
document.head.append(atlasStyle)
for(const [selector,index] of [['.icon',2],['.world',4]]){
 const sheet=atlasStyle.sheet
 sheet.insertRule(selector+'{background-image:url("'+pictures[index].src+'")}',sheet.cssRules.length)
}
const storage={
 read(k){try{return localStorage.getItem('isle.v1.'+k)}catch{return null}},
 write(k,v){try{localStorage.setItem('isle.v1.'+k,v)}catch{$('#hint').textContent='浏览器禁止存档，本次进度只在当前窗口保留'}}
}
let mode=storage.read('mode')==='standard'?'standard':'demo',sound=storage.read('sound')!=='off',audio
let speed=1,time=0,zoom=1,keys=new Set(),destination=null,particles=[],face=1,moving=false
const fresh=()=>({gold:0,power:0,haste:0,range:0,value:0,workers:0,eff:0,camp:0,light:0,ship:0,miner:0,drill:0,point:0,island:0,x:465,y:492})
function load(){
 let data
 try{data=JSON.parse(storage.read(mode))}catch{}
 return Object.assign(fresh(),data)
}
let s=load();promote();zoom=s.zoom||1
function outfit(){
 const chosen=cast[s.costume||storage.read('costume')]
 return available(chosen)?chosen:cast.captain
}
let hero=outfit()
function save(now=Date.now()){
 if(sleeping)return
 s.savedAt=now;s.version=3;s.zoom=zoom;storage.write(mode,JSON.stringify(s,(_,v)=>typeof v==='bigint'?String(v):v))}
setInterval(save,2000)
function enableAudio(){
 if(sound&&window.AudioContext){audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}
}
document.addEventListener('pointerdown',enableAudio)
function tone(f,d=.08,vol=.035){
 if(!sound||!audio)return
 const osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 osc.type='triangle';osc.frequency.value=f;osc.connect(g);g.connect(audio.destination)
 g.gain.setValueAtTime(vol*volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 osc.start();osc.stop(t+d)
}
let notice
function toast(msg){
 $('#toast').textContent=msg;$('#toast').style.opacity=1
 clearTimeout(notice);notice=setTimeout(()=>$('#toast').style.opacity=0,2400)
}
const points=[
[440,288],[514,264],[598,265],[662,300],[751,248],[814,231],[922,226],[1006,263],[1106,286],[1170,325],
[190,380],[251,372],[339,366],[426,356],[491,335],[574,352],[625,384],[727,377],[781,357],[864,327],[965,358],[1060,382],
[173,458],[260,457],[326,430],[380,506],[521,485],[602,471],[706,450],[791,438],[885,436],[992,466],[1073,502],[1132,509],
[238,549],[321,594],[430,590],[505,591],[626,541],[743,556],[821,535],[886,539],[951,537],
[226,644],[294,654],[388,679],[496,680],[563,674],[679,627],[768,608],[848,650],[912,643],[580,758],[711,730],[786,706]]
const lands=regions.map((_,island)=>points.map(([x,y],i)=>({x,y,kind:island?8:[2,1,0,2,3,0,1][i%7],size:(island?64:92)+(i*23%31),hp:island?4:2,dead:0,hit:-10})))
const shore=[[155,379],[383,326],[459,231],[895,217],[1120,267],[1200,352],[1088,438],[1162,500],[950,600],[942,680],[654,793],[402,701],[186,663],[210,541],[146,453]]
function inside(x,y){
 let ok=false
 shore.forEach(([a,b],i)=>{
  const [c,d]=shore[(i+1)%shore.length]
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)ok=!ok
 })
 return ok
}
const dist=p=>Math.hypot(s.x-p.x,s.y-p.y)
const radius=()=>s.range?118:86
const bonus=()=>(2**ranks()[0])*(s.mint?5:1)
function autoRate(island){
 const units=[(1+s.eff)*(1+s.camp),1,3,4,6,10][island]
 return lineMultiplier(island,0)*lineMultiplier(island,1)*2.5**ranks()[1]*producers(island)*units*priceOf(island)*(1+s.drill)*bonus()*(s.powerGrid?3:1)*(s.prism?1.2:1)
}
const passive=()=>skyRate()+regions.reduce((n,_,i)=>n+autoRate(i),0)
const history=[]
function move(dt){
 let dx=+keys.has('d')-keys.has('a'),dy=+keys.has('s')-keys.has('w')
 if(dx||dy)destination=null
 if(destination){
  dx=destination.x-s.x;dy=destination.y-s.y
  if(Math.hypot(dx,dy)<4){destination=null;dx=dy=0}
 }
 const len=Math.hypot(dx,dy)
 moving=!!len
 if(!moving)return
 const step=Math.min(220*dt/speed,destination?len:Infinity)/len
 const x=s.x+dx*step,y=s.y+dy*step
 if(inside(x,s.y))s.x=x
 if(inside(s.x,y))s.y=y
 if(dx)face=Math.sign(dx)
 if(destination&&!inside(x,y))destination=null
}
function targets(){
 return lands[s.island].filter(t=>!t.dead&&dist(t)<=radius()).sort((a,b)=>Number(b===tide.target)-Number(a===tide.target)||dist(a)-dist(b)||a.hp-b.hp).slice(0,1+s.range)
}
function hit(t){
 t.hp-=1+s.power;t.hit=time
 const won=t.hp<=0
 const crit=s.prism&&Math.random()<.1
 particles.push({x:t.x,y:t.y-60,start:time,crit,n:won?4**ranks()[2]*lineMultiplier(s.island,0)*priceOf(s.island)*bonus()*(crit?3:1):0})
 if(!won)return
 const item=particles.at(-1)
 const n=item.n+=collectBeacon(t,item.n)
 s.gold+=s.independent?BigInt(Math.floor(n)):n;history.push({t:time,n})
 t.dead=1.95;t.hp=s.island?4:2
}
let cooldown=.65,attack=0,pending=[]
function tick(dt){
 s.played=(s.played||0)+dt;time+=dt;if(!s.space)move(dt)
 deposit(dt);automate(dt);stellarUpdate(dt)
 if(s.space)return
 for(const t of lands[s.island])t.dead=Math.max(0,t.dead-dt)
 beaconStep()
 cooldown=Math.max(0,cooldown-dt);attack=Math.max(0,attack-dt)
 if(pending.length&&attack<=.21){
  pending.forEach(hit);beaconStep()
  tone(pending.some(t=>t.dead)?760:170)
  pending=[]
 }
 if(!cooldown){
  const list=targets()
  if(list.length){
   face=Math.sign(list[0].x-s.x)||face;attack=.34
   cooldown=1/(1+s.haste);
   pending=list
  }
 }
 particles=particles.filter(p=>time-p.start<.86)
 while(history.length&&time-history[0].t>5)history.shift()
}
// 每个岛屿的自动收入由时间积分结算，工人动画不会重复发放金币。
const steps=[
 ['power','采集力量',30,12,'一斧倒树'],['haste','采集速度',90,13,'每秒 2 斧'],
 ['range','采集范围',240,14,'同时命中 2 棵'],['value','资源价值',640,15,'每棵 4 金币'],
 ['workers','招募工人',1200,11,'自动砍树'],['eff','工人效率',4200,13,'工人产量 ×2'],
 ['camp','扩建营地',7200,11,'工人产量 ×2'],['light','点亮灯塔',15360,10,'照亮海峡'],
 ['ship','渡船出海',26880,15,'前往矿石岛'],['miner','招募矿工',480,11,'自动 +24/秒'],
 ['drill','启动钻机',4320,8,'两岛自动 ×2'],['point','开拓传统',0,10,'全局售价 ×2']
]
function actions(){
 const result=[]
 for(const [k,name,base,icon,desc] of (s.space?[]:steps)){
  const done=k==='workers'?s.workers>=3:!!s[k]
  const cost=k==='workers'?[1200,1800,2880,0][s.workers]:base
  const title=k==='workers'?'工人 '+s.workers+'/3':name
  const allowed={power:true,haste:s.power,range:s.power,value:s.range,workers:s.range,eff:s.workers,camp:s.workers===3,light:s.camp,ship:s.light,miner:s.ship,drill:s.miner,point:s.drill}
  if(!allowed[k]||s.island!==+(k==='miner'||k==='drill'||k==='point'))continue
  if(done&&['camp','light','ship','eff'].includes(k))continue
  result.push({k,title,cost:Math.ceil(cost/(mode==='demo'?8:1)),icon,desc:k==='workers'?(done?'自动砍树':'招募工人'):desc,done})
 }
 const next=nextProject()
 if(next)result.push(next)
 return result
}
function travel(i){
 skipShot()
 if(i&&!s[gates[i]])return
 s.space=false
 if(i===s.island){zoom=1;save();return}
 startTide()
 s.island=i;s.x=465;s.y=492;zoom=1;particles=[];history.length=0
 attack=0;pending=[];cooldown=.5;destination=null;keys.clear();save()
 toast(i?'抵达'+regions[i]+' · 旧岛仍在生产':'欢迎回到弯月湾')
}
function buy(key){
 const a=actions().find(v=>v.k===key)
 if(!a||a.done)return
 if(key==='fleet')return deploy()
 if(key==='authorize'){
  s.authorize=+!s.authorize;save();refresh()
  return toast(s.authorize?'达到自给标准后自动出航':'已取消授权')
 }
 if(s.gold<a.cost)return toast('还差 '+fmt(Math.ceil(a.cost-Number(s.gold)))+' 金币 · '+a.desc)
 if(key==='colony')return newSector(a.cost)
 debit(a.cost);s[key]=(s[key]||0)+1;remember(key);if(key==='point')s.ranks=[1,0,0];save();tone(880,.2)
 toast(a.title.split(' ')[0]+' · '+a.desc)
 if(gates.includes(key))travel(gates.indexOf(key))
 if(key==='workers'&&s.workers===1)toast('第一位工人加入！停手也有收入了')
 if(key==='drill')toast('钻机启动 · 自动收入翻倍 · 蒸汽工程师已解锁')
 if(key==='point')finish()
 if(key==='factory')startFilm('factory')
 if(key==='orbit'){viewSky();voyage()}
 refresh()
}
function icon(n){
 return  '<i class="icon '+(n>=16?'world':'')+'" style="background-position:'+n%4*100/3+'% '+Math.floor(n%16/4)*100/3+'%"></i>'
}
let currentGoal='',lastRows='',lastGold=''
function refresh(){
 growthUI();tideUI()
 const list=actions(),next=nextProject()||list.find(a=>!a.done)
 const html=list.map(a=>{
  const ok=s.gold>=a.cost
  const price=a.k==='point'?'1 点':icon(10)+fmt(a.cost)
  return '<button data-key="'+a.k+'" class="'+(!a.done&&ok?'ready':'')+'" '+(a.done?'disabled':'')+'>'+icon(a.icon)+'<b>'+a.title+'<small>'+a.desc+'</small></b><em class="'+(a.done?'done':'')+'">'+(a.done?'✓':price)+'</em></button>'
 }).join('')
 if(lastRows!==html){$('#rows').innerHTML=html;lastRows=html}
 const amount=fmt(s.gold)
 if(lastGold!==amount){$('#gold').textContent=amount;lastGold=amount}
 const recent=history.reduce((sum,h)=>sum+h.n,0)/Math.min(5,Math.max(1,time))
 $('#rate').textContent='+'+totalDisplay(recent)+'/秒'
 $('#place').style.left=($('#wallet').offsetWidth+34)+'px'
 $('#wallet').title='工人自动 +'+totalDisplay()+'/秒 · 个人近 5 秒平均 +'+recent.toFixed(1)+'/秒'
 $('#place b').textContent=s.space?'星图':regions[s.island]
 const availableGold=next?.k==='authorize'?Math.min(s.gold,s.local):s.gold
 const pct=!next?.cost||availableGold>=next.cost?1:next.k==='fleet'?
  Number(availableGold*10000n/next.cost)/10000:Number(availableGold)/next.cost
 currentGoal=next?.k||'map'
 const gain=passive()+recent
 const eta=next?.cost&&pct<1&&gain>0&&!s.independent&&next.k!=='authorize'?Math.ceil((next.cost-s.gold)/gain):0
 $('#goalTitle').textContent=next?(next.k!=='authorize'&&pct>=1?'立即购买 · ':'')+next.title+(eta?' · 约 '+eta+' 秒':''):(s.point?'群岛海图':'海图 · 前往矿石岛')
 $('#cost').textContent=next?.cost?fmt(availableGold)+' / '+fmt(next.cost):next?'1 文明点':'查看海图'
 $('.track div').style.width=pct*100+'%'
 $('#goal').classList.toggle('ready',pct>=1)
 $('#hint').hidden=time>14||!!s.power
}
// 图集按单元裁切，脚底和树根作为绘制锚点。
function sprite(i,x,y,w,h=w){
 ctx.drawImage(pictures[2],i%4*313.5,Math.floor(i/4)*313.5,313.5,313.5,x-w/2,y-h*.91,w,h)
}
function ellipse(x,y,w,h,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,7);ctx.fill()
}
function resource(t){
 const {x,y,kind,size}=t
 if(t.dead){
  if(!s.island)sprite(9,x,y+2,38)
  if(t.dead>.25)return
 }
 const height=size*(t.dead?1-t.dead*4:1)
 ellipse(x-5,y,size*.33,size*.085,'#21321655')
 ctx.save()
 if(y>s.y&&Math.abs(x-s.x)<size*.41&&y-s.y<size*(s.island?.54:.78))ctx.globalAlpha=.44
 if(s.island>=2)tile(s.island-2,x,y,height)
 else sprite(kind,x+(time-t.hit<.14?Math.sin((time-t.hit)*60)*4:0),y+(kind===8?height*.11:0),height)
 ctx.restore()
 if(t.hp<(s.island?4:2)&&!t.dead){
  ctx.fillStyle='#10232e';ctx.fillRect(x-22,y+6,44,8)
  ctx.fillStyle='#ffcf53';ctx.fillRect(x-20,y+8,40*t.hp/(s.island?4:2),4)
 }
}
function actor(x,y,worker=0){
 const atk=worker?(time+worker*.25)%.92:attack
 const frame=atk>.34?4:atk>.21?6:atk>0?7:(!worker&&moving&&Math.sin(time*17)>0?5:4)

 ellipse(x,y,worker?17:21,6,'#12262b77')
 ctx.save();ctx.translate(x,y)
 ctx.scale(worker?(worker%2?1:-1):face,1)
 if(worker&&atk<.16){
  ctx.fillStyle=s.island?'#92eeff':'#ffda76'
  for(let j=1;j<4;j++)ctx.fillRect(29+atk*j*51,-18-j*atk*64,5,4)
 }
 drawCharacter(worker?cast.worker:hero,frame-4)
 ctx.restore()
}
function floatText(x,y,str){
 ctx.font='bold 24px Arial';ctx.lineWidth=5;ctx.lineJoin='round';ctx.strokeStyle='#3b210f';ctx.fillStyle='#ffe781'
 ctx.strokeText(str,x,y);ctx.fillText(str,x,y)
}
function effects(){
 for(const p of particles){
  const age=time-p.start
  ctx.save();ctx.globalAlpha=Math.min(1,(.86-age)*3)
  if(p.n&&numbers){
   sprite(10,p.x+19,p.y-age*60,30)
   floatText(p.x+34,p.y-age*60,(p.crit?'暴击 +':'+')+fmt(p.n))
  }
  for(let i=0;i<6;i++){
   ctx.fillStyle=s.island?'#88ecff':i%2?'#ffe3a4':'#a96327'
   if(age<.42)ctx.fillRect(p.x+(i-2.5)*age*51,p.y+37-age*(i%3+2)*55+660*age*age,7,5)
  }
  ctx.restore()
 }
}
function ambience(){
 for(let i=0;i<54;i++){
  const x=(i*313)%W,y=i*547%H
  if(x>1400||y>852||x<66||y>715&&x>1080){
   const r=Math.max(0,Math.sin(time*2.6+i))*5
   ctx.fillStyle='#ffffffbf';ctx.fillRect(x-r,y,2*r,2);ctx.fillRect(x,y-r,2,2*r)
  }
 }
 if(s.camp&&!s.island){
  for(let i=0;i<3;i++)sprite(15,330+i*22,330,32)
 }
 if([s.light,s.drill,s.prism,s.mint,s.powerGrid,s.launch][s.island]){
  const x=s.island?1265:1284,y=s.island?108:173
  const r=38+Math.sin(time*4)*10
  let g=ctx.createRadialGradient(x,y,2,x,y,r)
  g.addColorStop(0,'#fffec6');g.addColorStop(1,'#ffd33e00');ellipse(x,y,r,r,g)
 }
}
function camera(){
 return [Math.min(0,Math.max(W*(1-zoom),W/2-s.x*zoom)),Math.min(0,Math.max(H*(1-zoom),H/2-s.y*zoom))]
}
function draw(){
 if(shot)return film()
 if(s.space)return drawSky()
 ctx.save();ctx.translate(...camera());ctx.scale(zoom,zoom)
 backdrop(ctx,s.island,W,H)
 ambience();lightDetails();port();guide()
 if(destination)ellipse(destination.x,destination.y,10,5,'#ffffffa6')
 const objs=lands[s.island].slice()
 objs.push({x:s.x,y:s.y,person:0})
 const jobs=[[669,457],[464,362],[928,365]]
 jobs.slice(0,producers(s.island)).forEach(([x,y],i)=>objs.push({x,y,person:i+1}))
 objs.sort((a,b)=>a.y-b.y).forEach(o=>o.person===undefined?resource(o):actor(o.x,o.y,o.person))
 effects();drawTide();ctx.restore()
}
function show(title,text,buttons){
 keys.clear();destination=null
 modal.innerHTML='<h2>'+title+'</h2>'+text
 for(const [label,fn,cls=''] of buttons){
  const btn=document.createElement('button')
  btn.innerHTML=label;btn.className=cls;btn.disabled=!fn
  btn.onclick=()=>{modal.close();fn?.();refresh()}
  modal.append(btn)
 }
 if(!modal.open)modal.showModal()
}
function map(){
 if(s.point)return chart()
 const island=(i,label)=>'<img src="'+pictures[i].src+'">'+label+'<small>'+(i&&!s.ship?'建造渡船后开放':'自动 +'+autoRate(i)+'/秒')+'</small>'
 show('海峡两岸','<p>选择岛屿 · 离岛后工人继续采集</p>',[
  [island(0,'森林岛'),()=>travel(0),!s.island?'primary':''],
  [island(1,'矿石岛'),s.ship?()=>travel(1):null,s.island?'primary':''],
  ['返回',()=>{}]
 ])
}
function finish(){
 show('海峡两岸 · 开拓完成','<p>矿岛的灯光回应了弯月湾。<br>开拓传统生效，两岛售价翻倍。</p><p>森林岛 +'+autoRate(0)+'/秒　矿石岛 +'+autoRate(1)+'/秒</p>',[['回到森林岛',()=>travel(0),'primary'],['继续探索',()=>{}]])
}
function pause(){
 if(modal.open){modal.close();return}
 show('已暂停','<p>小岛纪元 · 海峡两岸</p><p>自动收益 +'+totalDisplay()+'/秒</p>',[['继续游戏',()=>{},'primary'],['查看海图',map],['设置',options]])
}
function options(){
 const other=mode==='demo'?'标准':'快速'
 show('小岛纪元 · 设置','<p>WASD / 方向键 / 点击地面移动，靠近资源自动采集<br>滚轮缩放，空格暂停，点击岛名查看海图</p><p>当前为'+(mode==='demo'?'快速试玩 · 价格约为标准的 1/8':'标准价格')+'<br>两种模式自动分别存档，离线按 1 倍自动生产，最多 8 小时。</p>',[
 ['航海日志',logbook],['操控与反馈',feedback],
 ['运镜 '+(storage.read('motion')==='off'?'关':'开'),()=>{storage.write('motion',storage.read('motion')==='off'?'on':'off');options()}],
 ['换装 · '+hero.name,wardrobe],
 ['音效 '+(sound?'开':'关'),()=>{sound=!sound;storage.write('sound',sound?'on':'off');enableAudio();options()}],
 ['切换到'+other,()=>{save();storage.write('mode',mode==='demo'?'standard':'demo');location.reload()}],
 ['重置当前进度',()=>show('重置此存档？','<p>当前模式的金币和升级将被清除。</p>',[['取消',options],['确认重置',()=>{s=fresh();zoom=1;save();location.reload()},'danger']]),'danger'],
 ['继续',()=>{},'primary']])
}
$('#tide').onclick=()=>{
 const t=tide.target
 if(t){destination={x:t.x,y:t.y};keys.clear()}
}
$('#skip').onclick=skipShot
$('#fleet').onclick=()=>{s.autoFleet=!s.autoFleet;save();refresh()}
$('#options').onclick=options;$('#pause').onclick=pause;$('#place').onclick=map
$('#rows').onclick=e=>{const key=e.target.closest('button')?.dataset.key;if(key)buy(key)}
$('#goal').onclick=()=>currentGoal==='map'?map():buy(currentGoal)
$('#speed').onclick=e=>{const remaining=(tide.deadline-time)/speed;speed=speed===4?1:speed*2;tide.deadline=time+remaining*speed;e.currentTarget.textContent=speed+'×'}
$('#fold').onclick=()=>{$('#rows').hidden=!$('#rows').hidden;$('#fold span').textContent=$('#rows').hidden?'⌄':'⌃'}
const arrows={arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s'}
function key(e){
 const k=e.key.toLowerCase()
 return arrows[k]||k
}
window.onkeydown=e=>{
 if(shot){e.preventDefault();skipShot();return}
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)pause();return}
 if(modal.open)return
 if(['w','a','s','d'].includes(key(e))){keys.add(key(e));e.preventDefault()}
 if(e.key==='Home'){travel(0);zoom=1}
}
window.onkeyup=e=>keys.delete(key(e))
window.onblur=()=>{keys.clear();save()}
canvas.onpointerdown=e=>{
 if(shot)return skipShot()
 if(s.space)return map()
 const rect=canvas.getBoundingClientRect(),[cx,cy]=camera()
 const x=((e.clientX-rect.left)*W/rect.width-cx)/zoom,y=((e.clientY-rect.top)*H/rect.height-cy)/zoom
 const target=lands[s.island].find(t=>!t.dead&&Math.abs(t.x-x)<36&&y<t.y&&t.y-y<t.size*.85)
 if(target){
  const offset=target.x>s.x?-42:42
  const tx=target.x+(inside(target.x+offset,target.y)?offset:-offset)
  destination={x:tx,y:target.y}
 }
 else if(inside(x,y))destination={x,y}
 else if(x>1080&&y>610&&y<765)map()
 else toast('点击岛内移动，点击左上角查看海图')
}
canvas.onwheel=e=>{e.preventDefault();zoom=Math.max(1,Math.min(2.4,zoom-Math.sign(e.deltaY)*.2))}
let previous,paint=0
function loop(t){
 if(sleeping){requestAnimationFrame(loop);return}
 reportAway()
 const dt=previous?Math.min(.25,(t-previous)/1000):0;previous=t
 if(!modal.open){
  let left=dt*speed
  while(left>0&&!modal.open&&!shot){const n=Math.min(left,.033);tick(n);left-=n}
  if(t-paint>100){refresh();paint=t}
  draw()
 }
 requestAnimationFrame(loop)
}
window.addEventListener("DOMContentLoaded",()=>Promise.all(pictures.map(p=>p.decode())).then(()=>{refresh();requestAnimationFrame(loop)}).catch(()=>toast('请将 assets 素材目录与游戏放在一起')))
