// 只记录里程碑第一次发生的游戏时刻，旧存档没有时刻时保留为空。
const events={workers:'第一位岛民',light:'灯塔初明',ship:'渡船出海',drill:'双岛联动',powerGrid:'五岛通电',factory:'无人制造',orbit:'首次入轨',colony:'异星港落成',independent:'远方的回信',galaxy:'银河组网',cosmos:'宇宙拓展'}
function remember(key){
 if(!events[key])return
 s.journal??={}
 s.journal[key]??=Math.floor(s.played||0)
}
function milestones(){
 return Object.entries(events).filter(([k])=>s[k]).map(([k,name])=>{
  const t=s.journal?.[k]
  return '<div>'+name+'<b>'+(t===undefined?'已完成':Math.floor(t/60)+' 分 '+t%60+' 秒')+'</b></div>'
 }).join('')||'招募第一位岛民，开始记录里程碑。'
}
function logbook(){
 show('航海日志','<section class="log">'+milestones()+'</section><small>按游戏时间记录，倍速会加快计时。</small>',[
  ['返回',()=>{}],...Object.keys(reels).filter(k=>s[k==='home'?'independent':k]).map(k=>['重看'+reels[k][0],()=>startFilm(k,true)])])
}
function feedback(){
 show('操控与反馈','<p>效果音量与画面反馈会保存在本机。</p>',[
  ['音量 '+Math.round(volume*100)+'%',()=>{volume=volume>=1?.25:volume+.25;storage.write('volume',volume);tone(660,.22);feedback()}],
  ['数字跳字 '+(numbers?'开':'关'),()=>{numbers=!numbers;storage.write('numbers',numbers?'on':'off');feedback()}],
  ['范围提示 '+(rings?'开':'关'),()=>{rings=!rings;storage.write('rings',rings?'on':'off');feedback()}],
  ['返回设置',options]])
}
let volume=Number(storage.read('volume'))||.75
let numbers=storage.read('numbers')!=='off',rings=storage.read('rings')!=='off'
function guide(){
 if(!rings||!moving)return
 ctx.save();ctx.strokeStyle='#ffffccbf';ctx.setLineDash([6,8])
 ctx.lineWidth=2;ctx.beginPath();ctx.arc(s.x,s.y,radius(),0,Math.PI*2);ctx.stroke()
 for(const t of targets())ellipse(t.x,t.y,23,7,'#ffe36694')
 ctx.restore()
}
