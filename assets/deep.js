// 自主远征后用整数金币结算，存档保存十进制字符串，避免转换为无限大的浮点数。
function formatAmount(n){
 if(typeof n!=='bigint')return n>=1e6?n.toExponential(2).replace('e+','e'):Math.floor(n+.000001).toLocaleString('en-US')
 const v=String(n)
 return v.length<7?n.toLocaleString('en-US'):v[0]+'.'+v.slice(1,3)+'e'+(v.length-1)
}
function promote(){
 if(s.independent&&typeof s.gold!=='bigint')s.gold=BigInt(typeof s.gold==='string'?s.gold:Math.floor(s.gold))
}
function debit(amount){
 if(s.gold<amount)return false
 s.gold-=typeof s.gold==='bigint'?BigInt(amount):amount
 return true
}
function fleetIncome(){
 const t=s.tiers||0
 return 2n*10n**32n*BigInt(bonus())*(s.sector===1?3n:2n)/2n*10n**BigInt(t*3)*BigInt(networkUnits())/5n
}
function fleetRate(){
 return fleetIncome()+BigInt(Math.floor(passive()-colonyRate()))
}
function totalDisplay(extra=0){
 if(!s.independent){
  const rate=passive()+extra
  return rate>0&&rate<10?String(+rate.toFixed(2)):fmt(rate)
 }
 return fmt(fleetIncome()+BigInt(Math.floor(passive()+extra-colonyRate())))
}
function expansion(){
 const t=s.tiers||0
 const cost=(mode==='demo'?12n:96n)*2n*10n**BigInt(33+t*3)
 const title=t<9?'星系开拓':t<23?'银河组网':t<56?'星团远征':'宇宙拓展'
 return {k:'fleet',cost,title:title+' '+(t+1),icon:t<23?26:27,desc:'舰队产值 ×1,000'}
}
function deploy(){
 const a=expansion()
 if(!debit(a.cost))return toast('等待造船资金 · '+fmt(a.cost))
 s.tiers=(s.tiers||0)+1
 if(s.tiers===23){s.galaxy=1;remember('galaxy');startFilm('galaxy')}
 if(s.tiers===56){s.cosmos=1;remember('cosmos');startFilm('cosmos')}
 save();tone(988,.12);toast(a.title+' · 已投产')
}
// 把不足一微秒的时间留到下次结算，避免不同刷新率导致长期收入漂移。
let fractions=0
function deposit(dt){
 if(!s.independent){s.gold+=passive()*dt;return}
 fractions+=dt*1e6
 const ticks=Math.floor(fractions)
 fractions-=ticks
 s.gold+=fleetRate()*BigInt(ticks)/1000000n
 if(s.autoFleet&&s.gold>=expansion().cost)deploy()
}
function constellation(){
 const t=s.tiers||0
 for(let j=0;j<Math.min(18,t);j++){
  const a=j*2.4+time*.035,r=215+34*(j%4)
  tile(j%3===0?11:10,452+r*Math.cos(a),476+r*.68*Math.sin(a),38+j%4*10)
 }
 skyText(804,806,'开拓 '+t+' 次　·　舰队 +'+fmt(fleetIncome())+'/秒')
}
