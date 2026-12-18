import type { CityHit,CityOptions } from './workCityArtwork'
import { cityPanoramaCrop } from './workCityPanorama'
import { cityIslandLayer } from './workCityBackground'
import { monthCityLots } from './workCityMonthLayout'
import { drawTownInscription } from './workCityTownName'
import { monthBuildingSprite } from './workCityBuildingSprite'
import { cityTimeState, paintCityTime } from './workCityTemporal'
import { cityPalette } from './workCityPalette'

type Point=[number,number]
export function drawMonthCity(ctx:CanvasRenderingContext2D,o:CityOptions):CityHit[]{
  if(o.month===null||!o.integratedCity||!o.monthOffice)return []
  const lots=monthCityLots(o.year,o.month,o.days),sx=o.width*1.08/1586,sy=o.height*1.08/992,ox=-o.width*.04,oy=-o.height*.08
  ctx.save()
  if(!o.baseAlreadyDrawn){
    const crop=cityPanoramaCrop(o.integratedCity)
    ctx.drawImage(cityIslandLayer(o.integratedCity),crop.x,0,crop.width,crop.height,ox,oy,o.width*1.08,o.height*1.08);ctx.filter='none'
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
  for(let row=1;row<4;row++)for(let col=1;col<lots.find(lot=>lot.row===row)!.columns;col++){
    const pitch=1136/lots.find(lot=>lot.row===row)!.columns,x=292+col*pitch-row*40,y=420+row*105
    ctx.save();ctx.transform(1,0,-40/105,1,x,y);ctx.fillStyle='#fff8e9'
    for(let k=-2;k<=2;k++){ctx.fillRect(k*3,-16,1.5,8);ctx.fillRect(k*3,8,1.5,8)}ctx.restore()
  }
  const sprite=o.monthOffice
  const leaf=['#91a798','#8b9a86','#a5b98a','#dbb0be','#7ca87a','#8c91b3','#6e9668','#a6a766','#bdac68','#c7a453','#9b9a88','#6c9078'][o.month]
  const hits:CityHit[]=[],buildingHits:CityHit[]=[]
  const dateLabels:Array<()=>void>=[]
  for(const lot of lots){
    const {x,y,floors,plotWidth}=lot,points:Point[]=[[x,y],[x+plotWidth,y],[x+plotWidth-38,y+99],[x-38,y+99]],active=o.hoveredDate===lot.date||o.selected===lot.date
    const timeState=cityTimeState(o.year,o.month,lot.day),palette=o.palette??cityPalette()
    if(active){ctx.save();ctx.shadowColor='#188e8055';ctx.shadowBlur=9;poly(points,o.dark?'#3e78675c':'#58c6af30','#38a393');ctx.restore()}
    else poly(points,o.dark?'#122f3825':'#fff4d10a')
    // Low planting stays to the sides and in the front garden, never over
    // windows or the date marker. Deterministic layouts do not jump on hover.
    const gardenCenter=x+plotWidth/2-18
    const foundation:Point[]=[[x+8,y+28],[x+plotWidth-18,y+28],[x+plotWidth-40,y+83],[x-14,y+83]]
    if(floors){
      // Same footprint as the former green area, without widening the tower.
      poly([[x-14,y+83],[x+plotWidth-40,y+83],[x+plotWidth-40,y+87],[x-14,y+87]],o.dark?'#56656b':'#929e9e')
      poly([[x+plotWidth-18,y+28],[x+plotWidth-40,y+83],[x+plotWidth-40,y+87],[x+plotWidth-18,y+32]],o.dark?'#46565f':'#a3aeac')
      poly(foundation,o.dark?'#8b999d':'#d2d8d1',o.dark?'#b2c0c2':'#eef0df')
    }else poly(foundation,o.dark?'#59785455':'#a9bd7b66','#b8af8744')
    poly([[gardenCenter-5,y+70],[gardenCenter+5,y+70],[gardenCenter+1,y+87],[gardenCenter-9,y+87]],'#e8dac2')
    const bed=(cx:number,cy:number,w:number)=>{
      ctx.fillStyle='#968c6933';ctx.beginPath();ctx.ellipse(cx+1,cy+2,w+2,5,0,0,Math.PI*2);ctx.fill()
      const green=ctx.createRadialGradient(cx-2,cy-2,1,cx,cy,w)
      green.addColorStop(0,'#b1c578');green.addColorStop(1,'#567c4b')
      ctx.fillStyle=green;ctx.beginPath();ctx.ellipse(cx,cy,w,4.5,-.08,0,Math.PI*2);ctx.fill()
      for(let i=0;i<7;i++){
        const fx=cx-w+3+i*(2*w-6)/6,fy=cy-1+Math.sin(i*2+lot.day)*1.8
        ctx.fillStyle=['#fff1cf','#df9ba9','#c0a9d8'][((lot.day+i)%3)]
        ctx.beginPath();ctx.arc(fx,fy,1.5,0,Math.PI*2);ctx.fill()
        ctx.fillStyle='#f2d37e';ctx.beginPath();ctx.arc(fx,fy,.5,0,Math.PI*2);ctx.fill()
      }
    }
    bed(x-5,y+79,9)
    bed(x+plotWidth-24,y+81,10)
    for(let shrub=0;shrub<3;shrub++){
      const cx=x+plotWidth-18-shrub*7,cy=y+32+shrub*3
      ctx.fillStyle=shrub%2?'#87a46d':'#6d905e';ctx.beginPath();ctx.ellipse(cx,cy,5,3.5,0,0,Math.PI*2);ctx.fill()
    }
    const treeX=x+plotWidth-23
    ctx.fillStyle='#55734b22';ctx.beginPath();ctx.ellipse(treeX+2,y+64,9,3,0,0,Math.PI*2);ctx.fill()
    ctx.strokeStyle='#8e7b60';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(treeX,y+65);ctx.lineTo(treeX,y+49);ctx.stroke()
    for(const [dx,dy,r]of [[0,0,6],[-4,3,4],[4,2,4]] as const){ctx.fillStyle=leaf;ctx.beginPath();ctx.arc(treeX+dx,y+46+dy,r,0,Math.PI*2);ctx.fill()}
    if(floors){
      // Each date has one dominant building, not a tiny tower in a large lot.
      // Low-hour days get a spacious single-storey room; tall days preserve all
      // floors while fitting below the previous row's date markers.
      const building=monthBuildingSprite(sprite,floors)
      const scale=Math.min(76/building.width,94/building.height,(plotWidth*.6)/building.width)
      const bw=building.width*scale,buildingH=building.height*scale,bx=gardenCenter-bw/2,base=y+80
      ctx.save();ctx.globalAlpha=.15;ctx.fillStyle='#28352b';ctx.beginPath();ctx.ellipse(bx+bw*.55,base+1,bw*.52,5,-.06,0,Math.PI*2);ctx.fill();ctx.restore()
      // One broad cutaway window per storey, with visible office people.
      // Atlas bands are calibrated in normalized coordinates; no label or
      // surrounding background is included when modules are stacked.
      ctx.drawImage(building,bx,base-buildingH,bw,buildingH)
      buildingHits.push({x:ox+bx*sx,y:oy+(base-buildingH)*sy,w:bw*sx,h:buildingH*sy,date:lot.date,seconds:lot.seconds,floors})
    }else{
      const parkX=x+plotWidth/2-20
      ctx.fillStyle=o.dark?'#445f4b66':'#c3c99c55';ctx.beginPath();ctx.ellipse(parkX,y+59,25,8,-.07,0,Math.PI*2);ctx.fill()
      ctx.strokeStyle='#ac9067';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(parkX-18,y+67);ctx.lineTo(parkX+9,y+67);ctx.stroke()
    }
    paintCityTime(ctx,points,timeState,palette)
    dateLabels.push(()=>{
    ctx.fillStyle=timeState==='current'?palette.accent:timeState==='future'?'#abb2b7':active?'#e5fff6':'#fff6e4';ctx.strokeStyle=timeState==='current'?palette.accent:'#bda98a';ctx.lineWidth=.6
    const labelX=x+plotWidth/2-20
    ctx.beginPath();ctx.roundRect(labelX-18,y+88,36,17,5);ctx.fill();ctx.stroke()
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`bold 11px ${o.font}`;ctx.fillStyle=timeState==='current'?'#fff':'#274746';ctx.fillText(`${lot.day}日`,labelX,y+97)
    })
    const polygon=points.map(([px,py]):Point=>[ox+px*sx,oy+py*sy])
    hits.push({x:ox+(x-38)*sx,y:oy+y*sy,w:(plotWidth+38)*sx,h:105*sy,polygon,date:lot.date,seconds:lot.seconds,floors})
  }
  for(const drawLabel of dateLabels)drawLabel()
  drawTownInscription(ctx,o.townName)
  const monument:CityHit={x:ox+730*sx,y:oy+875*sy,w:145*sx,h:50*sy,kind:'town-name',seconds:0}
  ctx.restore();return [monument,...buildingHits.reverse(),...hits]
}
