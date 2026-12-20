// 仅供 --verify 在临时网站存储里运行。用真实输入与游戏时钟推进生产，不修改玩家存档。
(()=>{
 const check=(value,message)=>{if(!value)throw Error(message)}
 const click=selector=>{
  const button=document.querySelector(selector)
  check(button&&!button.disabled,selector)
  button.click()
 }
 function waitFor(condition,step=.05){
  for(let i=0;i<50000&&!condition();i++)tick(step)
  check(condition(),'进度未达标：'+currentGoal)
 }
 function unlock(k){
  const cost=actions().find(a=>a.k===k).cost
  waitFor(()=>s.gold>=cost)
  refresh();click('[data-key="'+k+'"]')
  if(k==='point')modal.close()
  if(k==='orbit'||k==='factory'){check(shot?.kind===k,'纪元镜头');draw();skipShot()}
  if(k==='colony')click('dialog button')
  check(s[k],k)
  draw()
 }
 function checkRates(){
  const old=s.gold
  s.x=166;s.y=402;s.space=true
  tick(60)
  check(Math.abs(s.gold-old-60*passive())<.01,'自动收入')
  s.x=465;s.y=492;s.space=false
 }
 check(pictures.every(i=>i.naturalWidth>0)&&time>0,'图集加载')
 draw();check(canvas.clientWidth>0&&canvas.clientHeight>0,'场景尺寸')
 const before=s.x
 window.dispatchEvent(new KeyboardEvent('keydown',{key:'d'}))
 tick(.05);keys.clear();save()
 check(s.x>before&&load().x===s.x,'键盘和读档')
 click('#pause');check(modal.open,'暂停');modal.close()
 click('#options');check(modal.innerText.includes('换装'),'设置');modal.close()
 wardrobe();check(modal.querySelectorAll('button:disabled').length===4,'衣橱门槛')
 modal.querySelectorAll('button')[1].click()
 check(hero===cast.keeper,'穿戴')
 wardrobe();click('dialog button')
 check(hero===cast.captain,'小船长')
 for(const k of ['power','haste','range','value','workers'])unlock(k)
 check(passive()===4,'第一人');checkRates()
 for(const k of ['workers','workers','eff','camp','light'])unlock(k)
 check(passive()===48,'营地');checkRates()
 for(const k of ['ship','miner','drill','point'])unlock(k)
 check(passive()===288,'跨岛翻倍')
 for(const [k] of projects)unlock(k)
 check(s.space&&available(cast.admiral),'星际开拓')
 check(!s.independent,'禁止提前远征')
 click('[data-key="authorize"]')
 waitFor(()=>s.independent)
 check(modal.open,'主线结尾')
 click('dialog button');check(!s.space&&s.island===0&&shot,'归航');skipShot()
 viewSky();s.autoFleet=true
 for(const [tier,kind] of [[23,'galaxy'],[56,'cosmos']]){
  waitFor(()=>s.tiers===tier,1)
  check(shot?.kind===kind,'星海镜头');shot.start-=2500;draw();skipShot()
 }
 waitFor(()=>s.tiers>325,1)
 check(s.cosmos&&s.galaxy&&earned()===9&&typeof s.gold==='bigint','大数扩张')
 draw();refresh();save()
 check(BigInt(load().gold)===s.gold,'大数读档')
 const cost=expansion().cost
 s.gold=cost-1n
 deploy();check(s.gold===cost-1n,'差一枚金币拒付')
 s.gold++;deploy();check(s.gold===0n,'精确付款')
 const baseFleet=fleetIncome()
 s.gold=10n**14n
 for(let k=0;k<6;k++){
  factory();click('dialog .network');modal.close()
  check(networkUnits()===6+k,'跨岛联建')
 }
 check(fleetIncome()*5n===baseFleet*11n,'远征加成精度')
 const now=Date.now(),balance=s.gold,rate=fleetRate()
 save(now-9*3600000)
 check(settleAway(now)===rate*28800n,'八小时封顶')
 settleAway(now)
 check(BigInt(load().gold)===balance+rate*28800n,'离线入账只算一次')
 delete s.savedAt
 check(!settleAway(now),'旧存档不追溯')
 return '全程通过 · '+totalDisplay()+'/秒'
})()
