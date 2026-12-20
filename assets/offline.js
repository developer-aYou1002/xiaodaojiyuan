// 只结算存档里的固定产能。时间戳和到账金额一起写回，不重放购买、攻击或远征。
const awayLimit=8*3600
let sleeping=false,receipt=null
function settleAway(now=Date.now()){
 const stamp=s.savedAt
 const elapsed=Number.isSafeInteger(stamp)&&stamp>0?Math.floor((now-stamp)/1000):0
 if(elapsed<=0)return
 const seconds=Math.min(elapsed,awayLimit)
 const gain=s.independent?fleetRate()*BigInt(seconds):passive()*seconds
 if(s.colony&&!s.independent)s.local=(s.local||0)+seconds*colonyRate()
 s.gold+=gain
 save(now)
 if(gain>0&&elapsed>=30)receipt={elapsed,seconds,gain}
 return gain
}
function duration(n){
 const h=Math.floor(n/3600),m=Math.floor(n/60)%60
 return (h?h+' 小时 ':'')+(m?m+' 分 ':'')+(n%60||!m&&!h?n%60+' 秒':'')
}
function reportAway(){
 if(!receipt||modal.open||shot)return
 const {elapsed,seconds,gain}=receipt
 receipt=null
 refresh();draw()
 show('欢迎回来 · 港口账单','<p>离开 '+duration(elapsed)+(elapsed>seconds?' · 已按 8 小时上限结算':'')+'</p><p class="earnings">'+icon(10)+' +'+fmt(gain)+'</p><p>自动生产收益已入账</p><small>按离开时的产量和实际时长计算<br>离线期间没有自动购买或派遣舰队</small>',[['继续航行',()=>{},'primary']])
}
function suspend(){
 if(sleeping)return
 keys.clear();save();sleeping=true
}
function resume(){
 if(!sleeping||document.hidden)return
 sleeping=false;previous=undefined
 settleAway();save()
}
settleAway()
document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume())
window.addEventListener('pagehide',suspend)
window.addEventListener('pageshow',resume)
if(document.hidden)suspend()
