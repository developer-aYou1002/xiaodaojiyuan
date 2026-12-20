// 首批地标各记一次，点数由存档事实推导，读档和撤销天赋都不会重复领奖。
function earned(){
 return ['point','prism','mint','powerGrid','orbit','colony','independent','galaxy','cosmos'].filter(k=>s[k]).length
}
function ranks(){
 if(!s.ranks)s.ranks=[s.point?1:0,0,0]
 return s.ranks
}
function spare(){return earned()-ranks().reduce((a,b)=>a+b,0)}
function talents(){
 const branch=['开拓传统 · 售价 ×2','无人工坊 · 自动 ×2.5','拓荒者 · 个人 ×4']
 const cards=branch.map((name,i)=>[name+'<small>'+ranks()[i]+' / 3</small>',spare()&&ranks()[i]<3?()=>{
  ranks()[i]++;save();talents()
 }:null])
 show('文明传承 · 剩余 '+spare()+' 点','<p>每级独立相乘，重新分配不影响已建地标。<br>当前自动收入 +'+totalDisplay()+'/秒</p>',[...cards,
 ['免费重分配',()=>{s.ranks=[0,0,0];save();talents()}],['返回',()=>{},'primary']])
}
const basePrices=[10000,20000,64000,760000,13000000,360000000]
const lineNames=['加工价值','自动效率']
function level(i,j){return s.lines?.[i*2+j]||0}
function scale(n){
 return 1.1**n*(n>=10?2:1)*(n>=25?3:1)*(n>=50?5:1)
}
function lineMultiplier(i,j){return scale(level(i,j))}
function unitPrice(i,n){return Math.ceil(basePrices[i]*1.18**n/(mode==='demo'?8:1))}
function quote(i,j,count){
 const n=level(i,j)
 let total=0,qty=0
 for(;qty<count&&qty+n<50;qty++){
  const next=unitPrice(i,n+qty)
  if(count===50&&total+next>s.gold)break
  total+=next
 }
 return {i,j,total,qty,factor:scale(n+qty)/scale(n)}
}
function spendLine(q){
 if(!q.qty||q.total>s.gold||!producers(q.i))return
 debit(q.total);s.lines??={}
 s.lines[q.i*2+q.j]=level(q.i,q.j)+q.qty
}
function lineGain(q){return autoRate(q.i)*(q.factor-1)}
function bestLine(budget){
 let best=null
 for(const [i] of regions.entries()){
  if(!producers(i))continue
  for(let j=0;j<2;j++){
   const q=quote(i,j,1)
   if(!q.qty||q.total>budget)continue
   q.roi=lineGain(q)/q.total
   if(!best||best.roi<q.roi)best=q
  }
 }
 return best
}
function payback(q){
 const seconds=Math.ceil(q.total/lineGain(q))
 return seconds<60?seconds+' 秒':seconds<3600?Math.ceil(seconds/60)+' 分':fmt(Math.ceil(seconds/3600))+' 小时'
}
let batch=1
function factory(i=s.island){
 const best=bestLine(s.gold)
 const tabs=regions.flatMap((name,k)=>producers(k)||k===i?[[name,()=>factory(k),k===i?'port selected':'port']]:[])
 const buttons=lineNames.map((name,j)=>{
  const n=level(i,j),target=[10,25,50].find(x=>x>n)
  const title=name+' Lv.'+n
  if(!target)return [title+'<small>已达上限</small>',null,'line']
  if(!producers(i))return [title+'<small>请先招募当地工人</small>',null,'line']
  const q=quote(i,j,batch==='节点'?target-n:batch)
  const offer=q.qty?q:quote(i,j,1)
  const label=title+' → '+(n+offer.qty)+'<small>花费 '+fmt(offer.total)+' · +'+fmt(lineGain(offer))+'/秒</small><small>约 '+payback(offer)+' 回本</small>'
  return [label,q.qty&&s.gold>=q.total?()=>{spendLine(q);save();factory(i)}:null,'line primary']
 })
 const next=nextProject()
 const info='<p class="industry">金币 '+fmt(s.gold)+'　当地 +'+fmt(autoRate(i))+'/秒<br><small>当地每级 ×1.1，10 / 25 / 50 级额外 ×2 / ×3 / ×5</small></p>'
 const reserve=next?'预留 '+(s.investHalf?'50%':'100%')+' · '+next.title+' '+fmt(next.cost):'已完成当前工程'
 const batches=[1,10,'节点',50].map(n=>[n===50?'最大':n==='节点'?'下一节点':'×'+n,()=>{batch=n;factory(i)},n===batch?'quantity selected':'quantity'])
 const tip=best?['单级回本最快 · '+regions[best.i]+' '+lineNames[best.j]+' · '+payback(best)+' ›',()=>{batch=1;factory(best.i)},'tip']:['暂无可负担的单级升级',null,'tip']
 show(regions[i]+' · 产业',info,[
  ...tabs,tip,...batches,...buttons,...(s.industry?[networkOffer()]:[]),
  ['自动投资 · '+(s.auto?'开':'关'),()=>{s.auto=!s.auto;save();factory(i)}],
  [reserve,next?()=>{s.investHalf=!s.investHalf;save();factory(i)}:null],
  ['继续',()=>{},'primary']])
}
let investTimer=0
function automate(dt){
 if(!s.auto||!s.crystal)return
 investTimer+=dt
 if(investTimer<1)return
 investTimer=0
 const required=nextProject()?.cost||0
 const reserve=!s.investHalf?required:typeof required==='bigint'?required/2n:Math.ceil(required/2)
 const budget=s.gold-reserve
 if(budget<=0)return
 const best=bestLine(budget)
 if(best)spendLine(best)
}
function growthUI(){
 $('#fleet').hidden=!s.independent
 $('#fleet').textContent='自动远征 · '+(s.autoFleet?'开':'关')
 $('#growth').hidden=!s.point
 $('#talent').textContent='✦ 文明 '+spare()
 $('#factory').hidden=!s.crystal
 $('#factory').textContent=s.auto?'产业 · 自动':'产业'
}
document.querySelector('#factory').onclick=()=>factory()
document.querySelector('#talent').onclick=talents

// 从现有产线推导联建进度，旧存档不需要迁移。
function linked(i){return producers(i)>0&&level(i,0)>=10&&level(i,1)>=10}
function networkUnits(){
 return 5+regions.filter((_,i)=>linked(i)).length
}
function networkLabel(){
 const units=networkUnits()
 return '群岛联建 '+(units-5)+'/6 · 工业与远征 ×'+(units/5).toFixed(1)
}
function networkOffer(){
 const plans=[]
 for(const [i] of regions.entries()){
  if(!producers(i)||linked(i))continue
  const lines=[0,1].map(j=>quote(i,j,Math.max(0,10-level(i,j))))
  plans.push({i,lines,cost:lines[0].total+lines[1].total})
 }
 const plan=plans.sort((a,b)=>a.cost-b.cost)[0]
 if(!plan)return [networkLabel()+' · 已完成',null,'network']
 const label=networkLabel()+'<small>补齐'+regions[plan.i]+'双线至 10 级 · '+fmt(plan.cost)+' → ×'+((networkUnits()+1)/5).toFixed(1)+'</small>'
 return [label,s.gold>=plan.cost?()=>{
  for(const q of plan.lines)spendLine(q)
  save();factory(plan.i)
 }:null,'network']
}
