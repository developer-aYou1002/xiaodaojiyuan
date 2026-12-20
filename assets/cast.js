// 图集先行后列排列。锚点按帧宽高比例定位守灯人的双脚。
const cast = {
 captain:{name:'海湾小船长',file:'characters/captain',grid:2,first:0,size:70,
  anchors:[[.56,.91],[.49,.90],[.52,.90],[.40,.90]]},
 keeper:{name:'初代守灯人',file:'sprites',grid:4,first:4,size:69,
  anchors:[[.5,.91],[.5,.91],[.5,.91],[.38,.91]]},
 worker:{name:'岛民',file:'characters/worker',grid:2,first:0,size:61,
  anchors:[[.55,.91],[.5,.91],[.51,.90],[.34,.90]]}
}
function drawCharacter(def,pose){
 const image=pictures[art.indexOf(def.file)]
 const tile=image.width/def.grid,row=image.height/def.grid
 const index=def.first+pose, [x,y]=def.anchors[pose]
 ctx.drawImage(image,index%def.grid*tile,Math.floor(index/def.grid)*row,tile,row,
  -x*def.size,-y*def.size,def.size,def.size)
}

const eras=[
 ['engineer','蒸汽工程师','启动钻机','drill'],
 ['director','科技指挥官','五岛通电','powerGrid'],
 ['pilot','宇航员','进入轨道','orbit'],
 ['admiral','星际舰长','建立星际殖民地','colony']
]
eras.forEach(([key,name,goal,flag],i)=>{
 cast[key]={name,goal,flag,file:'characters/ages',grid:4,first:i*4,size:66,
  anchors:[[.57,.95],[.52,.95],[.49,.95],[.36,.95]]}
})
function available(def){
 return def && def!==cast.worker && (!def.flag||s[def.flag])
}
function wardrobe(){
 const choices=Object.entries(cast).filter(([key])=>key!=='worker').map(([key,def])=>{
  const active=available(def)
  const label='<canvas width="120" height="120"></canvas>'+def.name+
   '<small>'+(active?(def===hero?'使用中':'穿戴'):def.goal+'解锁')+'</small>'
  return [label,active?()=>{
   s.costume=key;hero=def;save();toast('已换装 · '+def.name)
  }:null,hero===def?'primary':'']
 })
 show('守灯人衣橱','<p>造型随纪元解锁，换装保留全部能力。</p>',[...choices,['返回设置',options]])
 modal.querySelectorAll('canvas').forEach((preview,index)=>{
  const def=Object.values(cast).filter(x=>x!==cast.worker)[index]
  const image=pictures[art.indexOf(def.file)], w=image.width/def.grid
  preview.getContext('2d').drawImage(image,0,w*def.first/def.grid,w,w,0,0,120,120)
 })
}
