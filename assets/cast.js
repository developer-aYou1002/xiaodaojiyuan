// 图集先行后列排列。锚点按帧宽高比例定位守灯人的双脚。
const cast = {
 captain:{name:'海湾小船长',file:'characters/captain',grid:2,first:0,size:70,
  anchors:[[.56,.91],[.49,.90],[.52,.90],[.40,.90]]},
 keeper:{name:'初代守灯人',file:'sprites',grid:4,first:4,size:69,
  anchors:[[.5,.91],[.5,.91],[.5,.91],[.38,.91]]},
 worker:{name:'岛民',file:'sprites',grid:4,first:4,size:56,
  anchors:[[.5,.91],[.5,.91],[.5,.91],[.36,.91]]}
}
function drawCharacter(def,pose){
 const image=pictures[art.indexOf(def.file)]
 const tile=image.width/def.grid,row=image.height/def.grid
 const index=def.first+pose, [x,y]=def.anchors[pose]
 ctx.drawImage(image,index%def.grid*tile,Math.floor(index/def.grid)*row,tile,row,
  -x*def.size,-y*def.size,def.size,def.size)
}
