export const villaNames=['安静的院子','暖灯初亮','舒适日常','深夜加班','修缮施工','待修养护'] as const
export function villaStage(seconds:number){
  const h=seconds/3600
  return h<123?0:h<158?1:h<194?2:h<220?3:h<=246?4:5
}

// Local design coordinates: the front door meets the garden path at (0, 0).
export function drawVilla(c:CanvasRenderingContext2D,seconds:number,month:number){
  const stage=villaStage(seconds)
  const poly=(pts:number[][],color:string)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill()}
  const rect=(x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const dot=(x:number,y:number,w:number,h:number,color:string)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()}
  const line=(pts:number[][],color:string,width:number)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  c.save();c.lineJoin='round';c.lineCap='round'
  poly([[-86,4],[45,4],[87,-18],[87,-13],[52,11],[-75,14]],'#62614944')
  poly([[-90,4],[40,4],[84,-17],[92,-9],[45,15],[-89,15]],'#dfc9a8')
  poly([[-9,11],[4,11],[-19,45],[-35,45]],'#e6d4b9')
  const snowy=month===0||month===11
  const wing=(x:number,y:number,w:number,h:number,rise:number)=>{
    const wall=c.createLinearGradient(x,y-h,x+w,y)
    wall.addColorStop(0,'#e6dfcc');wall.addColorStop(1,'#acbac0')
    c.fillStyle=wall;c.fillRect(x,y-h,w,h)
    poly([[x+w,y],[x+w+23,y-13],[x+w+23,y-h-13],[x+w,y-h]],'#687f90')
    for(let i=0;i<2;i++){
      const ww=Math.min(22,w*.25),wx=x+w*(i?.74:.26)-ww/2,wy=y-h+8
      rect(wx-2,wy-2,ww+4,h-11,'#f3e8d4')
      rect(wx,wy,ww,h-15,'#526575')
      const glass=c.createLinearGradient(0,wy,0,y-7)
      glass.addColorStop(0,stage===0?'#b4b5ad':stage===1||stage===3?'#ffcc68':'#e2cba0')
      glass.addColorStop(1,stage===0?'#8a9393':stage===3?'#fff6c3':'#fff0c8')
      c.fillStyle=glass;c.fillRect(wx+1,wy+1,ww-2,h-17)
      if(!stage)for(let k=3;k<ww-1;k+=3)line([[wx+k,wy+2],[wx+k, y-9]],'#d0d0c4',1)
      else line([[wx+ww/2,wy],[wx+ww/2,y-7]],'#849096',1)
    }
    const e=y-h,r=x+w*.45
    poly([[x-4,e],[r,e-rise],[x+w+4,e]],'#e0d8c7')
    dot(r,e-rise*.36,4.5,4.5,'#f9efdd');dot(r,e-rise*.36,3.2,3.2,'#60778a')
    poly([[r,e-rise],[r+25,e-rise-14],[x+w+29,e-14],[x+w+4,e]],snowy?'#e6eef1':'#687f97')
    poly([[x-5,e],[x+20,e-14],[r+25,e-rise-14],[r,e-rise]],snowy?'#fbfcf8':'#93a7bb')
    for(let i=1;i<6;i++){const t=i/6,rx=r+(x+w+4-r)*t,ry=e-rise+rise*t;line([[rx,ry],[rx+24,ry-13]],snowy?'#d4dfe5':'#8196aa',.8)}
    line([[x-5,e],[r,e-rise],[x+w+4,e]],'#465e75',3.5)
    line([[x-5,e-1],[r,e-rise-1],[x+w+4,e-1]],'#e9e1d1',1.2)
  }
  // A tall gabled main house and a lower projecting wing share one entrance.
  wing(-44,0,86,62,28+(month%3)*2)
  wing(-84,3,53,32,17)
  poly([[-21,5],[19,5],[15,10],[-26,10]],'#b8a58f')
  poly([[-26,10],[15,10],[12,13],[-30,13]],'#deceb5')
  rect(-20,-25,3,30,'#84694f');rect(14,-25,3,30,'#84694f')
  rect(-9,-24,15,26,'#705b4e');rect(-6,-22,9,15,'#beb6a0');dot(3,-7,1,1,'#f2d893')
  poly([[-25,-25],[-4,-38],[21,-25]],'#ebe2cd')
  poly([[-4,-38],[6,-44],[31,-31],[21,-25]],'#758ba0')
  line([[-25,-25],[-4,-38],[21,-25]],'#596f82',2.5)
  rect(13,-101,8,16,'#987b69');rect(11,-103,12,3,'#665e58')
  if(stage===1||stage===4)for(let i=0;i<(stage===1?4:7);i++)
    dot(17+i*2+Math.sin(i)*2,-105-i*3,2+i*.65,2+i*.5,stage===1?'#faf6ef99':'#454748a8')
  if(stage===0){
    line([[12,4],[12,-10],[19,-10],[19,4]],'#675443',1.8);rect(8,-5,16,16,'#b47d54')
    rect(11,-5,2,16,'#e2b489');dot(11,12,2,2,'#4e4945');dot(21,12,2,2,'#4e4945')
  }
  if(stage===1||stage===2){
    dot(62,9,25,7,'#8eaa6e')
    for(let i=0;i<12;i++)dot(44+(i*13)%37,6+(i*7)%6,2,2,['#f1af8e','#fff2bc','#c7a1bc'][(i+month)%3])
    if(stage===2){rect(-59,12,25,4,'#a78056');rect(-56,16,2,5,'#736752');rect(-39,16,2,5,'#736752');line([[-67,11],[-67,-1],[-36,0]],'#8f8674',1);rect(-58,-1,8,9,'#d2e1df')}
  }
  if(stage===3){
    for(const x of [-76,-43,8,39]){c.shadowColor='#ffbf45';c.shadowBlur=6;dot(x,-25,2.5,3,'#fff2a0')}c.shadowBlur=0
    poly([[53,1],[64,-19],[88,-19],[98,1]],'#81988b');rect(60,1,31,9,'#a3ac93');rect(69,1,10,9,'#5b6e68')
    rect(-61,10,22,4,'#97724c');rect(-57,-4,13,14,'#4c5862');rect(-53,4,7,5,'#eee3cd');rect(-59,14,2,6,'#665749')
  }
  if(stage>=4){
    line([[-76,-25],[-72,-18],[-75,-15],[-69,-9]],'#504f4e',1.6)
    if(stage===4){
      for(const x of [39,57,75])line([[x,-65],[x,9]],'#937347',2)
      for(const y of [-60,-39,-17,4]){line([[37,y],[78,y]],'#cfaa72',3);if(y<0)line([[39,y],[74,y+20]],'#92785b',1.5)}
    }else{
      for(let i=0;i<23;i++){const x=-84+(i*31)%165,y=6+(i*11)%17;line([[x-3,y-6],[x,y],[x+3,y-9]],'#70834a',1.6)}
      line([[28,-57],[22,-48],[26,-44],[20,-39]],'#565353',2)
      rect(52,4,3,21,'#796647');rect(36,-6,38,16,'#e5bd78');c.font='bold 11px sans-serif';c.textAlign='center';c.fillStyle='#604a38';c.fillText('维修',55,6)
      dot(-37,10,5,8,'#637e91');dot(-37,-1,6,6,'#ffe0bb');dot(-36,1,2,2.4,'#735647');line([[-41,8],[-46,2],[-41,-1]],'#e4bf98',2.6)
    }
  }
  c.restore()
}
