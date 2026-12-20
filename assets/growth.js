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
let batch=1
function factory(i=s.island){
 const buttons=lineNames.map((name,j)=>{
  const q=quote(i,j,batch),n=level(i,j)
  const label=n===50?'已达上限':q.qty?'升 '+q.qty+' 级 · '+fmt(q.total):'下一级 · '+fmt(unitPrice(i,n))
  return [name+' Lv.'+n+'<small>'+label+'</small><small>自动 +'+fmt(autoRate(i)*(q.factor-1))+'/秒</small>',
   q.qty&&s.gold>=q.total&&producers(i)?()=>{spendLine(q);save();factory(i)}:null,'primary']
 })
 const next=nextProject()
 const info='<p>金币 '+fmt(s.gold)+'　当地 +'+fmt(autoRate(i))+'/秒<br>每级 ×1.1，10 / 25 / 50 级额外 ×2 / ×3 / ×5</p>'
 const reserve=next?next.title+' · '+fmt(next.cost):'已完成当前工程'
 show(regions[i]+' · 产业',info+'<small>全岛自动投资按回本时间排序<br>预留 '+(s.investHalf?'50%':'100%')+' · '+reserve+'</small>',[
  ...buttons,['数量 · '+(batch===50?'最大':batch),()=>{batch=batch===1?10:batch===10?50:1;factory(i)}],
  ['自动投资 · '+(s.auto?'开':'关'),()=>{s.auto=!s.auto;save();factory(i)}],
  [s.investHalf?'优先增收':'优先扩张',()=>{s.investHalf=!s.investHalf;save();factory(i)}],
  ['换岛',chart],['继续',()=>{}]])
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
 let best=null
 for(const [i] of regions.entries()){
  if(!producers(i))continue
  for(let j=0;j<2;j++){
   const q=quote(i,j,1)
   if(!q.qty||q.total>budget)continue
   q.roi=autoRate(i)*(q.factor-1)/q.total
   if(!best||best.roi<q.roi)best=q
  }
 }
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
