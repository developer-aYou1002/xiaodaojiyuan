// 光点总在普通攻击范围外，站桩不消耗也不叠加奖励。跨岛后重新选择目标。
const tide={target:null,chain:0,deadline:0,origin:null,wave:null}
function startTide(){
 tide.chain=0;tide.target=null;tide.wave=null;tide.origin=null
}
function clearRoute(t){
 for(let i=1;i<=12;i++){
  if(!inside(s.x+(t.x-s.x)*i/12,s.y+(t.y-s.y)*i/12))return false
 }
 return true
}
function beaconStep(){
 if(s.space||!s.power)return
 if(tide.chain&&time>tide.deadline)tide.chain=0
 if(tide.target&&!tide.target.dead&&dist(tide.target)<440&&(!moving||clearRoute(tide.target)))return
 const last=tide.origin||s
 const pool=lands[s.island].filter(t=>!t.dead&&dist(t)>radius()+22&&dist(t)<380&&inside(t.x,t.y))
 pool.sort((a,b)=>score(a)-score(b))
 function score(t){
  const from=Math.hypot(t.x-last.x,t.y-last.y)
  return Math.abs(dist(t)-198)+(from<130?300:0)
 }
 tide.target=pool.find(clearRoute)
}
function collectBeacon(t,base){
 if(t!==tide.target)return 0
 tide.origin=t;tide.target=null;destination=null
 tide.deadline=time+9*speed
 const full=++tide.chain===3
 const extra=base*(full?9:2)
 tide.wave={x:t.x,y:t.y,full,at:time}
 if(full)tide.chain=0
 tone(full?1320:880,.26)
 return extra
}
function drawTide(){
 const t=tide.target
 ctx.save()
 if(t){
  const y=t.y-t.size*.8-13+Math.sin(time*4)*4
  ellipse(t.x,y,20,20,'#132643db')
  tile(14,t.x,y+15,36)
  ctx.strokeStyle='#fff19d';ctx.lineWidth=3
  ctx.beginPath();ctx.ellipse(t.x,t.y,32,10,0,0,7);ctx.stroke()
 }
 const wave=tide.wave
 if(wave){
  const age=(time-wave.at)/speed
  if(age<.8){
   ctx.globalAlpha=1-age/.8
   const r=25+age*(wave.full?180:90)
   for(let i=0;i<12;i++){
    const angle=i*Math.PI/6+age
    sprite(10,wave.x+Math.cos(angle)*r,wave.y-25+Math.sin(angle)*r*.7,18)
   }
   if(wave.full)floatText(wave.x-60,wave.y-120,'满潮 ×10')
  }
 }
 ctx.restore()
}
function tideUI(){
 const el=$('#tide')
 el.hidden=!s.power||s.space||!tide.target
 if(el.hidden)return
 const n=tide.chain
 el.textContent='★ '.repeat(n)+'☆ '.repeat(3-n)+(n?'  '+Math.ceil((tide.deadline-time)/speed)+' 秒 · 下次 ×'+(n===2?10:3):'  追星采集 ×3')
}
