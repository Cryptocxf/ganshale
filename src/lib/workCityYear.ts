import type { CityHit, CityOptions } from './workCityArtwork'
import { cityPalette } from './workCityPalette'
import { drawIntegratedCity } from './workCityIntegrated'

// Coordinates in the approved 1448 x 1086 three-quarter-view illustration.
const columnEdges = [0, 410, 733, 1090, 1448]
const rowEdges = [0, 382, 730, 1086]
const island = { gap:72, rowGap:0, rim:256 }
export function workCityYearPoint(x:number,y:number){
  const col=Math.min(3,columnEdges.findIndex((edge,i)=>i<4&&x>=edge&&x<columnEdges[i+1]))
  const row=Math.min(2,rowEdges.findIndex((edge,i)=>i<3&&y>=edge&&y<rowEdges[i+1]))
  return [x+Math.max(0,col)*island.gap+island.rim,y+Math.max(0,row)*island.rowGap+island.rim]
}
const islandWidth=1448+3*island.gap+2*island.rim
const islandHeight=1086+2*island.rowGap+2*island.rim
// Follow the roofline, garden walls and street edge, never a rounded image card.
const townOutline = [
  [5,308],[21,236],[29,186],[48,147],[58,83],[83,68],[120,16],[174,22],[332,32],[400,56],[399,218],
  [415,208],[425,91],[452,76],[480,30],[533,38],[673,46],[732,68],[735,208],
  [749,220],[761,97],[793,74],[823,36],[881,40],[1011,52],[1087,77],[1088,228],
  [1102,211],[1114,111],[1148,81],[1170,39],[1240,48],[1363,58],[1434,84],
  [1437,303],[1440,342],[1430,400],[1442,481],[1436,656],[1440,700],
  [1438,802],[1443,946],[1425,1034],[1390,1060],[1237,1069],[1102,1052],
  [1040,1068],[876,1071],[732,1057],[679,1074],[493,1071],[382,1055],
  [320,1071],[142,1069],[40,1055],[10,1013],[9,877],[5,751],[13,704],
  [4,601],[7,455],[3,388],
]
function traceTown(ctx:CanvasRenderingContext2D){
  ctx.beginPath();townOutline.forEach(([x,y],i)=>{
    // Leave breathing room above curved eaves instead of trimming roof ridges.
    const top=y<130?Math.max(0,y-35):y
    if(i)ctx.lineTo(x,top);else ctx.moveTo(x,top)
  });ctx.closePath()
}
const facades = [
  {x:[106,139,171,243,272,300],y:[147,176,205,234,281],slope:.07,attic:[91,89,224,34]},
  {x:[465,495,524,578,605,631],y:[144,173,202,231,283],slope:.07,attic:[464,96,170,25]},
  {x:[779,809,839,900,928,956],y:[163,192,221,250,298],slope:.07,attic:[766,100,204,34]},
  {x:[1141,1171,1201,1260,1288,1315],y:[157,186,215,244,288],slope:.07},
  {x:[90,121,152,217,245,272],y:[499,529,559,589,633],slope:.07,attic:[78,448,207,32]},
  {x:[445,475,504,562,590,616],y:[492,521,550,579,622],slope:.07},
  {x:[765,795,824,887,915,941],y:[513,542,571,600,641],slope:.07,attic:[752,461,207,33]},
  {x:[1130,1160,1190,1250,1279,1305],y:[502,531,560,589,633],slope:.07,attic:[1120,449,206,32]},
  {x:[86,115,145,208,235,261],y:[833,862,891,920,963],slope:.07},
  {x:[432,462,492,555,582,608],y:[838,867,896,925,969],slope:.07,attic:[416,784,206,34]},
  {x:[762,792,821,882,910,936],y:[845,874,903,932,973],slope:.07},
  {x:[1121,1151,1181,1244,1271,1298],y:[848,877,906,935,977],slope:.07,attic:[1107,794,209,33]},
]

export function workCityYearHeight(width: number) {
  return width * 992 / 1586
}

export function drawWorkCityYear(ctx: CanvasRenderingContext2D, options: CityOptions, compact: boolean): CityHit[] {
  const { width, height, year, days, yearCourtyards, selected, hoveredDate, hoveredMonth, dark } = options
  const palette = options.palette || cityPalette(dark ? 'dark' : 'default')
  const hits: CityHit[] = []
  ctx.fillStyle = palette.top
  if(!options.baseAlreadyDrawn)ctx.fillRect(0, 0, width, height)
  if(options.integratedCity)return drawIntegratedCity(ctx,options)
  if (!yearCourtyards) return hits

  const secondsByDate = new Map(days.map(day => [day.date, day.seconds]))
  const monthHits: CityHit[] = []
  const tileSize = 388
  const mapWidth = compact ? 2 * tileSize : islandWidth
  const mapHeight = compact ? 6 * tileSize : islandHeight
  const scale = Math.min(width / mapWidth, height / mapHeight)
  if(!compact && options.islandLandscape){
    ctx.save()
    if(dark)ctx.filter='brightness(.63) saturate(.72)'
    // The landscape fills the workspace; office geometry below stays uniformly
    // scaled so a wide window never flattens the facades or their hit regions.
    ctx.drawImage(options.islandLandscape,0,0,width,height)
    ctx.restore()
  }else if(!compact){
    ctx.save();ctx.translate((width-mapWidth*scale)/2,(height-mapHeight*scale)/2);ctx.scale(scale,scale)
    const sea=ctx.createLinearGradient(0,0,0,mapHeight)
    sea.addColorStop(0,dark?'#203a49':'#daeeeb');sea.addColorStop(1,dark?'#122b3d':'#a4cdcf')
    ctx.fillStyle=sea;ctx.fillRect(0,0,mapWidth,mapHeight)
    // One continuous island: narrow sand fringe, soft coastal shelf, central town.
    for(const [inset,color] of [[23,dark?'#48707a':'#badfde'],[34,dark?'#807b66':'#efe0bd'],[46,dark?'#726c59':'#e3cfab'],[52,dark?'#5a6452':'#d3d3ad']] as const){
      ctx.beginPath();ctx.roundRect(inset,inset,mapWidth-inset*2,mapHeight-inset*2,100-inset*.6)
      ctx.fillStyle=color;ctx.fill()
    }
    const plant=(x:number,y:number,size:number,seed:number)=>{
      ctx.fillStyle='#263b3222';ctx.beginPath();ctx.ellipse(x+3,y+2,size, size*.28,0,0,7);ctx.fill()
      ctx.fillStyle='#8f7a53';ctx.fillRect(x-1,y-size,2,size)
      for(let k=0;k<5;k++){
        const a=k*2.4,px=x+Math.cos(a)*size*.42,py=y-size*.9+Math.sin(a)*size*.35
        const leaf=ctx.createRadialGradient(px-2,py-3,1,px,py,size*.65)
        leaf.addColorStop(0,dark?'#92a37b':'#b1c57a');leaf.addColorStop(1,dark?'#455b49':'#6d8c58')
        ctx.fillStyle=leaf;ctx.beginPath();ctx.arc(px,py,size*.62,0,7);ctx.fill()
      }
      for(let k=0;k<7;k++){
        ctx.fillStyle=['#e8c8ae','#ede5c1','#b9abd1'][(seed+k)%3]
        ctx.beginPath();ctx.arc(x-size+((k*11)%31),y+5+(k%3),2.5,0,7);ctx.fill()
      }
    }
    for(let i=0;i<14;i++){
      const x=95+i*(mapWidth-190)/13
      plant(x,69,10,i);plant(x,mapHeight-58,11,i+3)
    }
    ctx.strokeStyle=dark?'#82acb64a':'#fafff9b0';ctx.lineWidth=2
    for(let i=0;i<18;i++){
      const x=40+i*104,y=i%2?mapHeight-18:17
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+14,y+4,x+30,y);ctx.stroke()
    }
    ctx.restore()
  }

  if(!compact && island.gap){
    ctx.save();ctx.translate((width-mapWidth*scale)/2,(height-mapHeight*scale)/2);ctx.scale(scale,scale)
    for(let col=1;col<4;col++){
      const x=island.rim+columnEdges[col]+(col-1)*island.gap,top=island.rim+90,bottom=island.rim+1070
      ctx.fillStyle=dark?'#4c5150':'#a89b92';ctx.fillRect(x,top,island.gap,bottom-top)
      ctx.strokeStyle='#dfd1bd';ctx.lineWidth=3
      for(const side of [2,island.gap-2]){ctx.beginPath();ctx.moveTo(x+side,top);ctx.lineTo(x+side,bottom);ctx.stroke()}
      ctx.strokeStyle='#f6edda';ctx.lineWidth=1.7;ctx.setLineDash([12,13])
      ctx.beginPath();ctx.moveTo(x+island.gap/2,top);ctx.lineTo(x+island.gap/2,bottom);ctx.stroke();ctx.setLineDash([])
      for(const row of [382,730]){
        const y=island.rim+row
        ctx.fillStyle=dark?'#4c5150':'#a89b92';ctx.fillRect(x,y-15,island.gap,30)
        ctx.fillStyle='#f4ead8'
        for(let k=0;k<7;k++){ctx.fillRect(x+8+k*8,y-20,4,10);ctx.fillRect(x+8+k*8,y+10,4,10)}
      }
    }
    ctx.restore()
  }
  for (const [month, facade] of facades.entries()) {
    const col = month % 4, row = Math.floor(month / 4)
    const sourceX = columnEdges[col], sourceY = rowEdges[row]
    const sourceWidth = columnEdges[col + 1] - sourceX, sourceHeight = rowEdges[row + 1] - sourceY
    const tileX = compact ? month % 2 * tileSize + (tileSize - sourceWidth) / 2 : sourceX+col*island.gap+island.rim
    const tileY = compact ? Math.floor(month / 2) * tileSize + (tileSize - sourceHeight) / 2 : sourceY+row*island.rowGap+island.rim
    const x = tileX * scale + (width - mapWidth * scale) / 2
    const y = tileY * scale + (height - mapHeight * scale) / 2
    const count = new Date(year, month + 1, 0).getDate()
    const datePrefix = `${year}-${String(month + 1).padStart(2, '0')}-`
    let monthSeconds = 0

    ctx.save()
    ctx.translate(x, y)
    ctx.scale(scale, scale)
    ctx.translate(-sourceX, -sourceY)
    if(!compact){traceTown(ctx);ctx.clip()}
    // Clip only the outside of the complete town: internal roads remain seamless.
    ctx.beginPath();ctx.rect(sourceX,sourceY,sourceWidth,sourceHeight);ctx.clip()
    ctx.drawImage(yearCourtyards, sourceX, sourceY, sourceWidth, sourceHeight, sourceX, sourceY, sourceWidth, sourceHeight)
    if (dark) {
      ctx.fillStyle = '#1c2b3a58'
      ctx.fillRect(sourceX, sourceY, sourceWidth, sourceHeight)
    }
    const drawPane=(left:number,top:number,w:number,h:number,date:string,seconds:number,skew=0)=>{
      const pts=[[left,top],[left+w,top+skew],[left+w,top+h+skew],[left,top+h]]
      ctx.save();ctx.beginPath();pts.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath()
      ctx.fillStyle=seconds>0?'#ffd58c44':'#10273352'
      ctx.fill()
      if(date===selected||date===hoveredDate){ctx.strokeStyle='#ffe2a0';ctx.lineWidth=2;ctx.stroke()}
      ctx.restore()
      hits.push({x:x+(left-sourceX)*scale,y:y+(top-sourceY)*scale,w:w*scale,h:(h+Math.abs(skew))*scale,date,seconds})
    }
    // The top row contains four/five evenly spaced panes in February.
    let day=1
    for(let row=0;row<5;row++){
      const rowCount=row===0?Math.min(6,count-24):6
      const xs=rowCount===6?facade.x:Array.from({length:rowCount},(_,i)=>facade.x[0]+i*(facade.x[5]-facade.x[0])/(rowCount-1))
      for(const cx of xs){
        const date=datePrefix+String(day++).padStart(2,'0'),seconds=secondsByDate.get(date)??0
        monthSeconds+=seconds
        const cy=facade.y[row]+(cx-facade.x[0])*facade.slope
        drawPane(cx-11,cy-9,22,18,date,seconds,22*facade.slope)
      }
    }
    if(count===31&&facade.attic){
      const [left,top,w,h]=facade.attic,date=datePrefix+'31',seconds=secondsByDate.get(date)??0
      monthSeconds+=seconds
      drawPane(left,top,w,h,date,seconds,w*facade.slope)
    }
    if (hoveredMonth === month) {
      ctx.strokeStyle = '#ffebae'
      ctx.lineWidth = 4
      ctx.strokeRect(sourceX + 4, sourceY + 4, sourceWidth - 8, sourceHeight - 8)
    }
    ctx.restore()
    monthHits.push({ x, y, w: sourceWidth * scale, h: sourceHeight * scale, month, seconds: monthSeconds })
  }
  return [...hits, ...monthHits]
}
