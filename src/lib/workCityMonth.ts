import type { CityHit,CityOptions } from './workCityArtwork'
import { cityPanoramaCrop } from './workCityPanorama'
import { monthCityLots } from './workCityMonthLayout'
import { drawTownInscription } from './workCityTownName'

type Point=[number,number]
export function drawMonthCity(ctx:CanvasRenderingContext2D,o:CityOptions):CityHit[]{
  if(o.month===null||!o.integratedCity||!o.monthOffice)return []
  const lots=monthCityLots(o.year,o.month,o.days),sx=o.width*1.08/1586,sy=o.height*1.08/992,ox=-o.width*.04,oy=-o.height*.08
  ctx.save()
  if(!o.baseAlreadyDrawn){
    const crop=cityPanoramaCrop(o.integratedCity)
    if(o.dark)ctx.filter='brightness(.7) saturate(.8)'
    ctx.drawImage(o.integratedCity,crop.x,0,crop.width,crop.height,ox,oy,o.width*1.08,o.height*1.08);ctx.filter='none'
  }
  ctx.translate(ox,oy);ctx.scale(sx,sy)
  const poly=(points:Point[],fill:string,stroke?:string)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.8;ctx.stroke()}}
  const road=(a:Point,b:Point)=>{
    ctx.save();ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b)
    for(const [color,width]of [['#b8aa96',20],['#f0e7d6',18],['#9b9a91',13]]as const){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
    ctx.setLineDash([9,9]);ctx.lineWidth=.8;ctx.strokeStyle='#fff9ed';ctx.stroke();ctx.restore()
  }
  for(let row=1;row<4;row++)road([300-row*40,420+row*105],[1440-row*40,420+row*105])
  for(let row=0;row<4;row++){
    const columns=lots.find(lot=>lot.row===row)!.columns,pitch=1136/columns
    for(let col=1;col<columns;col++)road([292+col*pitch-row*40,420+row*105],[252+col*pitch-row*40,525+row*105])
  }
  for(let row=1;row<4;row++)for(let col=1;col<8;col++){
    const x=292+col*142-row*40,y=420+row*105
    ctx.save();ctx.transform(1,0,-40/105,1,x,y);ctx.fillStyle='#fff8e9'
    for(let k=-2;k<=2;k++){ctx.fillRect(k*3,-16,1.5,8);ctx.fillRect(k*3,8,1.5,8)}ctx.restore()
  }
  const maxFloors=Math.max(8,...lots.map(lot=>lot.floors)),unit=Math.min(9,70/Math.max(7,maxFloors-1))
  const sprite=o.monthOffice,imageScaleX=sprite.naturalWidth/1312,imageScaleY=sprite.naturalHeight/1199
  const leaf=['#91a798','#8b9a86','#a5b98a','#dbb0be','#7ca87a','#8c91b3','#6e9668','#a6a766','#bdac68','#c7a453','#9b9a88','#6c9078'][o.month]
  const hits:CityHit[]=[],buildingHits:CityHit[]=[]
  for(const lot of lots){
    const {x,y,floors,plotWidth}=lot,points:Point[]=[[x,y],[x+plotWidth,y],[x+plotWidth-38,y+99],[x-38,y+99]],active=o.hoveredDate===lot.date||o.selected===lot.date
    if(active){ctx.save();ctx.shadowColor='#188e8055';ctx.shadowBlur=9;poly(points,o.dark?'#3e78675c':'#58c6af30','#38a393');ctx.restore()}
    else poly(points,o.dark?'#122f3825':'#fff4d10a')
    // A few small garden details frame the building without hiding its facade.
    const treeX=x+plotWidth-23
    ctx.fillStyle='#55734b22';ctx.beginPath();ctx.ellipse(treeX+2,y+64,9,3,0,0,Math.PI*2);ctx.fill()
    ctx.strokeStyle='#8e7b60';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(treeX,y+65);ctx.lineTo(treeX,y+49);ctx.stroke()
    for(const [dx,dy,r]of [[0,0,6],[-4,3,4],[4,2,4]] as const){ctx.fillStyle=leaf;ctx.beginPath();ctx.arc(treeX+dx,y+46+dy,r,0,Math.PI*2);ctx.fill()}
    if(floors){
      const bx=x+(plotWidth-86)/2-18,base=y+84,bw=86,baseH=14,roofH=18,buildingH=baseH+(floors-1)*unit+roofH
      ctx.save();ctx.globalAlpha=.15;ctx.fillStyle='#28352b';ctx.beginPath();ctx.ellipse(bx+bw*.55,base+1,bw*.52,5,-.06,0,Math.PI*2);ctx.fill();ctx.restore()
      if(o.dark)ctx.filter='brightness(.8) saturate(.85)'
      const band=(sourceY:number,sourceH:number,dy:number,dh:number)=>ctx.drawImage(sprite,200*imageScaleX,sourceY*imageScaleY,930*imageScaleX,sourceH*imageScaleY,bx,dy,bw,dh)
      band(1065,134,base-baseH,baseH)
      for(let floor=1;floor<floors;floor++)band(417,107,base-baseH-floor*unit,unit)
      band(0,210,base-buildingH,roofH);ctx.filter='none'
      buildingHits.push({x:ox+bx*sx,y:oy+(base-buildingH)*sy,w:bw*sx,h:buildingH*sy,date:lot.date,seconds:lot.seconds,floors})
    }else{
      const parkX=x+plotWidth/2-20
      ctx.fillStyle=o.dark?'#445f4b66':'#c3c99c55';ctx.beginPath();ctx.ellipse(parkX,y+59,25,8,-.07,0,Math.PI*2);ctx.fill()
      ctx.strokeStyle='#ac9067';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(parkX-18,y+67);ctx.lineTo(parkX+9,y+67);ctx.stroke()
    }
    ctx.fillStyle=active?'#e5fff6':'#fff6e4';ctx.strokeStyle='#bda98a';ctx.lineWidth=.6
    const labelX=x+plotWidth/2-20
    ctx.beginPath();ctx.roundRect(labelX-18,y+88,36,17,5);ctx.fill();ctx.stroke()
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`bold 11px ${o.font}`;ctx.fillStyle='#274746';ctx.fillText(`${lot.day}日`,labelX,y+97)
    const polygon=points.map(([px,py]):Point=>[ox+px*sx,oy+py*sy])
    hits.push({x:ox+(x-38)*sx,y:oy+y*sy,w:(plotWidth+38)*sx,h:105*sy,polygon,date:lot.date,seconds:lot.seconds,floors})
  }
  drawTownInscription(ctx,o.townName)
  const monument:CityHit={x:ox+730*sx,y:oy+875*sy,w:145*sx,h:50*sy,kind:'town-name',seconds:0}
  ctx.restore();return [monument,...buildingHits.reverse(),...hits]
}
