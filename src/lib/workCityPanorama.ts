export function cityPanoramaCrop(image:HTMLImageElement){
  const height=image.naturalHeight,width=height*1586/992
  return {x:Math.max(0,image.naturalWidth-width),width,height}
}
// One stationary sea for the WHOLE window. Only transparent island art zooms.
export function drawCityPanorama(ctx:CanvasRenderingContext2D,image:HTMLImageElement,viewport:{width:number;height:number}){
  ctx.drawImage(image,0,0,image.naturalWidth,image.naturalHeight*.27,0,0,viewport.width,viewport.height)
}
