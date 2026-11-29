// The right-hand original retains its 1586:992 design coordinate system.
// Extra pixels on the left are outpainted water, not a second sea texture.
export function cityPanoramaCrop(image:HTMLImageElement){
  const height=image.naturalHeight,width=height*1586/992
  return {x:Math.max(0,image.naturalWidth-width),width,height}
}
const layers=new WeakMap<HTMLImageElement,HTMLCanvasElement>()
export function drawCityPanorama(ctx:CanvasRenderingContext2D,image:HTMLImageElement,viewport:{width:number;height:number},frame:{x:number;y:number;width:number;height:number},dark:boolean){
  const crop=cityPanoramaCrop(image),sx=frame.width*1.08/1586,sy=frame.height*1.08/992
  const sourceScale=992/crop.height
  const left=frame.x-frame.width*.04-crop.x*sourceScale*sx
  const top=frame.y-frame.height*.08
  // Same original ocean continues above the content header as well.
  ctx.save();if(dark)ctx.filter='brightness(.7) saturate(.8)'
  ctx.drawImage(image,0,0,image.naturalWidth,crop.height*.27,0,0,viewport.width,viewport.height)
  let layer=layers.get(image)
  if(!layer){layer=document.createElement('canvas');layers.set(image,layer)}
  layer.width=Math.ceil(viewport.width);layer.height=Math.ceil(viewport.height)
  const paint=layer.getContext('2d')!
  paint.drawImage(image,left,top,image.naturalWidth*sourceScale*sx,992*sy)
  // Feather only the outer outpaint edge and header margin, never the sidebar
  // boundary. There is no image edge at the navigation/content divider.
  paint.globalCompositeOperation='destination-in'
  const vertical=paint.createLinearGradient(0,top,0,top+28)
  vertical.addColorStop(0,'transparent');vertical.addColorStop(1,'#000')
  paint.fillStyle=vertical;paint.fillRect(0,0,layer.width,layer.height)
  if(left>0){
    const horizontal=paint.createLinearGradient(left,0,left+28,0)
    horizontal.addColorStop(0,'transparent');horizontal.addColorStop(1,'#000')
    paint.fillStyle=horizontal;paint.fillRect(0,0,layer.width,layer.height)
  }
  ctx.drawImage(layer,0,0);ctx.restore()
}
