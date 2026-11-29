import type { CityHit, CityOptions } from './workCityArtwork'
import { cityPalette } from './workCityPalette'
import { drawVilla } from './workVilla'
import { cityFloors } from './workCityDistribution'

/** Upright extruded buildings on a projected ground plane; floor height never depends on sprite cropping. */
export function drawIsometricWorkCity(ctx: CanvasRenderingContext2D, o: CityOptions): CityHit[] {
  const { width: w, height: h, year, month, days, dark, font } = o
  const p = o.palette || cityPalette(dark ? 'dark' : 'default'), hits: CityHit[] = []
  const colors = dark ? { front:'#3e5d70',side:'#263e52',roof:'#8196a0',edge:'#a2b7bc',window:'#e4be7a',empty:'#354c54' } : { front:'#9eb8c6',side:'#6b8d9f',roof:'#d6dfe0',edge:'#eef1e9',window:'#ffe6ac',empty:'#e2e5dc' }
  const poly = (points:number[][],fill:string,stroke?:string,width=1) => { ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()} }
  const box = (x:number,y:number,bw:number,bh:number,r:number,fill:string,stroke?:string) => {ctx.beginPath();ctx.roundRect(x,y,Math.max(.1,bw),Math.max(.1,bh),r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.7;ctx.stroke()}}
  const label=(s:string,x:number,y:number,size:number,color=p.ink,bold=false)=>{ctx.font=`${bold?650:400} ${size}px ${font}`;ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(s,x,y)}
  const line=(a:number[],b:number[],color:string,width=1)=>{ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
  function tree(x:number,y:number,size:number){
    ctx.save();ctx.globalAlpha=.16;ctx.beginPath();ctx.ellipse(x+size*.7,y+2,size*1.1,size*.34,-.15,0,7);ctx.fillStyle=p.ink;ctx.fill();ctx.restore()
    line([x,y],[x,y-size*1.7],dark?'#867b65':'#8f7c5c',Math.max(.8,size*.15))
    for(const [dx,dy,r,a] of [[0,-1.9,.83,1],[-.42,-1.6,.58,.85],[.5,-1.8,.6,.8],[.12,-2.4,.55,.7]]){ctx.save();ctx.globalAlpha=a;ctx.beginPath();ctx.arc(x+dx*size,y+dy*size,r*size,0,7);ctx.fillStyle=p.leaf;ctx.fill();ctx.restore()}
    line([x,y-size*.8],[x-size*.35,y-size*1.5],dark?'#a5a58a':'#c4cc9d',.5)
  }
  function bench(x:number,y:number,s:number){
    poly([[x,y],[x+s*2,y-.3*s],[x+s*2.3,y+.3*s],[x+.3*s,y+.55*s]],'#b39165')
    line([x+.4*s,y+.6*s],[x+.4*s,y+1.15*s],p.muted,.6);line([x+2*s,y+.3*s],[x+2*s,y+.9*s],p.muted,.6)
    line([x,y-.4*s],[x+2*s,y-.7*s],'#b39165',s*.35)
  }
  function lamp(x:number,y:number,s:number){line([x,y],[x,y-s*2.8],p.muted,Math.max(.6,s*.12));ctx.save();ctx.shadowColor='#ffe4a8';ctx.shadowBlur=5;box(x-s*.25,y-s*3,s*.5,s*.6,.5,'#ffe6ae');ctx.restore()}
  function building(x:number,y:number,bw:number,seconds:number,scale:number,seed:number){
    const depth=bw*.38, rise=depth*.55
    if(seconds<=0){poly([[x,y],[x+bw,y],[x+bw+depth,y-rise],[x+depth,y-rise]],colors.empty,p.line,.4);if(seed%4===0)bench(x+bw*.25,y-rise*.35,bw*.13);return}
    const floors=cityFloors(seconds), floorHeight=scale, bh=3+floors*floorHeight
    if(o.tower){
      // Sample the actual office on block 04. Keep its left return, pitched
      // perspective lines and rooftop plant; repeat only the middle storey.
      const sprite=o.tower, sx=bw*1.32/86,sy=Math.min(sx,floorHeight/31)
      const slice=(base:number,points:number[][])=>{
        ctx.save();ctx.translate(x-24*sx,base);ctx.scale(sx,sy)
        ctx.beginPath();points.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath();ctx.clip()
        ctx.drawImage(sprite,1500,135,125,128,0,0,125,128);ctx.restore()
      }
      ctx.save();ctx.globalAlpha=.15;ctx.beginPath();ctx.ellipse(x+bw*.8,y-1,bw*.79,Math.max(1,bw*.11),-.07,0,7);ctx.fillStyle=p.ink;ctx.fill();ctx.restore()
      const base=y-103*sy
      slice(base,[[25,55],[43,70],[109,63],[109,92],[43,103],[25,90]])
      for(let f=1;f<floors;f++)slice(base-(f-1)*31*sy,[[24,24],[43,39],[110,32],[109,64],[43,71],[25,56]])
      slice(base+(2-floors)*31*sy,[[24,24],[44,19],[44,15],[67,12],[78,17],[88,15],[110,28],[110,33],[43,40],[24,28]])
      return
    }
    ctx.save();ctx.globalAlpha=dark?.3:.16
    poly([[x,y],[x+bw,y],[x+bw+depth+bw*.55,y-rise+2],[x+bw*.55,y-rise+2]],p.ink);ctx.restore()
    const face=ctx.createLinearGradient(x,y-bh,x+bw,y);face.addColorStop(0,colors.front);face.addColorStop(1,dark?'#345165':'#89a7b8')
    ctx.fillStyle=face;ctx.fillRect(x,y-bh,bw,bh)
    poly([[x+bw,y],[x+bw+depth,y-rise],[x+bw+depth,y-bh-rise],[x+bw,y-bh]],colors.side)
    poly([[x,y-bh],[x+depth,y-bh-rise],[x+bw+depth,y-bh-rise],[x+bw,y-bh]],colors.roof,colors.edge,.6)
    poly([[x+2,y-bh-.3],[x+depth+1,y-bh-rise+1],[x+bw+depth-2,y-bh-rise+1],[x+bw-1,y-bh-1]],dark?'#5f7a87':'#acbec6')
    const acw=bw*.3, acx=x+bw*.45, acy=y-bh-rise*.45
    box(acx,acy-2,acw,2.7,.4,dark?'#83939c':'#cbd5d6',dark?'#435e6e':'#9bafb7')
    const cols=bw>25?3:2, gap=Math.max(1,bw*.09), ww=(bw-gap*(cols+1))/cols
    for(let f=0;f<floors;f++){
      const yy=y-3-(f+1)*floorHeight, wh=Math.max(.8,floorHeight*.62)
      for(let c=0;c<cols;c++){
        const wx=x+gap+c*(ww+gap),lit=(seed+f+c)%7!==0
        const window=ctx.createLinearGradient(wx,yy,wx,yy+wh);window.addColorStop(0,lit?colors.window:(dark?'#4f788c':'#d6e8e7'));window.addColorStop(1,lit?(dark?'#bb9358':'#f4c97e'):(dark?'#345564':'#b2cccf'))
        ctx.fillStyle=window;ctx.fillRect(wx,yy,ww,wh)
        if(ww>4&&wh>3){line([wx+ww*.5,yy],[wx+ww*.5,yy+wh],colors.front,.6);if((seed+f+c)%3===0){ctx.fillStyle=dark?'#665d50':'#9c967f';ctx.beginPath();ctx.arc(wx+ww*.35,yy+wh*.55,Math.max(.55,ww*.11),0,7);ctx.fill();ctx.fillRect(wx+ww*.26,yy+wh*.65,ww*.2,wh*.25)}}
      }
      line([x,y-3-f*floorHeight],[x+bw,y-3-f*floorHeight],colors.edge,.5)
      line([x+bw+1,yy+wh],[x+bw+depth-1,yy+wh-rise],dark?'#6b8290':'#adc3c9',.5)
    }
    box(x+bw*.4,y-3,bw*.2,3,.2,dark?'#9eafaa':'#d8e3df');line([x,y],[x+bw,y],colors.side,1)
  }
  const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,p.top);bg.addColorStop(1,p.bottom);ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
  const reserve=month===null?0:Math.min(20,h*.04), area=h-reserve
  if(month===null){
    // Compose at the illustration's native aspect ratio. Streets, foliage and
    // facades share one camera and scale, regardless of the window dimensions.
    const atlas=o.tower, pitch=444,rowStep=199,rowShift=84,W=3*pitch+490+2*rowShift,H=650
    const s=Math.min(w/W,h/H),ox=(w-W*s)/2,oy=(h-H*s)/2
    ctx.save();ctx.translate(ox,oy);ctx.scale(s,s)
    // Each lower row starts where the preceding row's slanted side street ends.
    // Draw a single roadbed first so crossings join all four neighbouring parcels.
    const joint=(col:number,row:number)=>[2*rowShift+col*pitch+70-row*rowShift,51+row*rowStep]
    const roadSegments:number[][][]=[]
    for(let row=1;row<=2;row++)roadSegments.push([joint(0,row),joint(4,row)])
    for(let col=1;col<=3;col++)roadSegments.push([joint(col,0),joint(col,3)])
    ctx.save();ctx.lineCap='round'
    for(const [paint,width] of [['#b8a99d',23],['#f2e7da',21],['#cdbfb4',17]] as const)
      for(const [from,to] of roadSegments)line(from,to,paint,width)
    ctx.setLineDash([10,11])
    for(const [from,to] of roadSegments)line(from,to,'#f9f1e7',1.4)
    ctx.setLineDash([]);ctx.lineCap='butt'
    for(let row=1;row<=2;row++)for(let col=1;col<=3;col++){
      const [jx,jy]=joint(col,row)
      ctx.save();ctx.transform(1,0,-rowShift/rowStep,1,jx,jy)
      ctx.fillStyle='#cdbfb4';ctx.fillRect(-9,-9,18,18)
      ctx.fillStyle='#fff8ef'
      for(const side of [-1,1])for(let k=-2;k<=2;k++){
        ctx.fillRect(side*17+k*2.7,-6,1.7,12)
        ctx.fillRect(-6,side*17+k*2.7,12,1.7)
      }
      ctx.restore()
    }
    ctx.restore()
    const parcel=[[14,317],[36,273],[63,220],[91,177],[104,169],[124,165],[136,164],[144,159],[158,158],[171,166],[274,166],[275,155],[284,148],[297,152],[303,164],[397,164],[399,151],[409,143],[424,140],[438,145],[446,159],[445,166],[463,170],[480,181],[485,194],[478,218],[438,308],[424,330],[405,341],[38,347],[17,339]]
    for(let m=0;m<12;m++){
      const row=Math.floor(m/4),x=m%4*pitch+(2-row)*rowShift,y=row*rowStep-107
      const records=days.filter(d=>Number(d.date.slice(5,7))===m+1),seconds=records.reduce((sum,d)=>sum+d.seconds,0)
      ctx.save();ctx.translate(x,y)
      // Retain the park's original outer curb AND its skyline, rather than
      // stretching the lawn into a clipped rectangular card.
      ctx.save();ctx.beginPath();parcel.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.clip()
      if(atlas)ctx.drawImage(atlas,10,139,478,211,10,139,478,211);else {ctx.fillStyle=p.lot;ctx.fillRect(10,139,478,211)}ctx.restore()
      ctx.save();ctx.translate(252,273);drawVilla(ctx,seconds,m);ctx.restore()
      box(145,123,65,31,15,o.hoveredMonth===m?p.accent:'#fff8ef','#c7ad94')
      label(String(m+1).padStart(2,'0'),177,146,20,o.hoveredMonth===m?'#fff':'#302b27',true)
      ctx.restore()
      hits.push({x:ox+(x+23)*s,y:oy+(y+117)*s,w:pitch*s,h:rowStep*s,month:m,seconds:records.reduce((n,d)=>n+d.seconds,0)})
    }
    ctx.restore();return hits
  }
  {
    const first=(new Date(year,month,1).getDay()+6)%7,count=new Date(year,month+1,0).getDate(),rows=Math.ceil((first+count)/7),cw=(w-24)/7,ch=(area-44)/rows
    // The daily parcels share a street surface, just like the twelve annual blocks.
    box(9,32,w-18,rows*ch+6,8,p.road)
    ;['周一','周二','周三','周四','周五','周六','周日'].forEach((s,i)=>label(s,12+(i+.5)*cw,21,12,p.ink,true))
    const maxFloors=5
    for(let d=1;d<=count;d++){
      const n=first+d-1,x=12+n%7*cw,y=35+Math.floor(n/7)*ch,date=`${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,record=days.find(day=>day.date===date),active=o.selected===date
      const sk=Math.min(15,cw*.12)
      poly([[x+sk,y+7],[x+cw-8,y+4],[x+cw-sk-5,y+ch-8],[x+2,y+ch-5]],active?p.active:p.lot,active?p.accent:p.line)
      line([x+2,y+ch-3],[x+cw-sk-5,y+ch-6],p.label,1.5)
      for(let stripe=0;stripe<4;stripe++)line([x+cw-sk+stripe*2,y+ch-6],[x+cw-sk-2+stripe*2,y+ch+3],p.label,1.2)
      const bw=Math.min(45,cw*.38),fh=Math.max(.1,Math.min(8,(ch-29)/maxFloors))
      building(x+cw*.4,y+ch-20,bw,record?.seconds??0,fh,d)
      if(cw>85){tree(x+cw*.78,y+ch-17,3.5);lamp(x+cw*.24,y+ch-16,2.4)}
      box(x+cw*.5-12,y+ch-16,24,14,3,active?p.accent:p.label);label(String(d),x+cw*.5,y+ch-5,10,active?'#fff':p.ink,true)
      hits.push({x,y,w:cw-5,h:ch-1,date,seconds:record?.seconds??0})
    }
  }
  // Foreground boulevard: a shallow projected street instead of a flat horizontal divider.
  const by=area+reserve*.32
  poly([[0,by+8],[w,by-8],[w,h],[0,h]],p.road)
  line([0,by+12],[w,by-4],p.label,1.3);ctx.setLineDash([12,10]);line([0,by+25],[w,by+9],p.label,1);ctx.setLineDash([])
  tree(w*.46,h-10,Math.min(10,reserve*.13));bench(w*.51,h-12,3.5);lamp(w*.58,h-14,4)
  if(o.offices){const image=o.offices,sw=image.naturalWidth,sh=image.naturalHeight,size=Math.min(105,reserve*.95,w*.16),ah=size*sh/(sw*.24);ctx.save();if(dark)ctx.globalAlpha=.8;ctx.drawImage(image,0,0,sw*.24,sh,0,h-ah,size,ah);ctx.drawImage(image,sw*.76,0,sw*.24,sh,w-size,h-ah,size,ah);ctx.restore()}
  return hits
}
