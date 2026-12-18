// Light changes the existing glass/interior pixels instead of hiding them under
// an opaque tile. Stay inside the glazing so masonry and mullions are untouched.
import { cityPanoramaCrop } from './workCityPanorama'
const materials=new WeakMap<HTMLImageElement,[HTMLCanvasElement,HTMLCanvasElement]>()
function glassMaterials(image:HTMLImageElement){
  const cached=materials.get(image);if(cached)return cached
  const layers=[document.createElement('canvas'),document.createElement('canvas')] as [HTMLCanvasElement,HTMLCanvasElement]
  for(const [index,canvas] of layers.entries()){
    canvas.width=image.naturalWidth;canvas.height=image.naturalHeight
    const context=canvas.getContext('2d',{willReadFrequently:true})!
    context.drawImage(image,0,0)
    const pixels=context.getImageData(0,0,canvas.width,canvas.height),data=pixels.data
    for(let i=0;i<data.length;i+=4){
      const r=data[i],g=data[i+1],b=data[i+2]
      // Warm interior pixels receive the adjustment. Pale masonry/mullions,
      // cool glass reflections and greenery remain the original image pixels.
      const warm=Math.max(0,Math.min(1,(r-b-10)/35))*Math.max(0,Math.min(1,(192-g)/30))
      if(index===0){
        const gray=r*.3+g*.5+b*.2
        data[i]=r*.27+gray*.14;data[i+1]=g*.32+gray*.17;data[i+2]=b*.36+gray*.21
      }else{data[i]=r+(255-r)*.22;data[i+1]=g+(218-g)*.14;data[i+2]=b+(142-b)*.07}
      data[i+3]=Math.round(warm*(index===0?225:150))
    }
    context.putImageData(pixels,0,0)
  }
  materials.set(image,layers);return layers
}
export function paintCityWindowLight(ctx:CanvasRenderingContext2D,image:HTMLImageElement,x:number,y:number,width:number,height:number,lit:boolean){
  const inset=Math.min(.65,width*.08,height*.09)
  ctx.save()
  ctx.beginPath();ctx.roundRect(x+inset,y+inset,width-2*inset,height-2*inset,.45);ctx.clip()
  const crop=cityPanoramaCrop(image),sx=crop.width/1586,sy=crop.height/992
  ctx.drawImage(glassMaterials(image)[lit?1:0],crop.x+x*sx,y*sy,width*sx,height*sy,x,y,width,height)
  // Subtle cool daylight reflection, confined to the same pane, not an outline.
  if(!lit){
    ctx.globalCompositeOperation='screen'
    const reflection=ctx.createLinearGradient(x,y,x+width,y+height)
    reflection.addColorStop(0,'#b9d3e00c');reflection.addColorStop(.32,'#b9d3e006');reflection.addColorStop(.5,'#b9d3e010');reflection.addColorStop(1,'#b9d3e000')
    ctx.fillStyle=reflection;ctx.fillRect(x,y,width,height)
  }
  ctx.restore()
}
