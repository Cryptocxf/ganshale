const cache=new WeakMap<HTMLImageElement,Map<number,HTMLCanvasElement>>()
export function monthBuildingSprite(image:HTMLImageElement,floors:number){
  let variants=cache.get(image);if(!variants){variants=new Map();cache.set(image,variants)}
  const saved=variants.get(floors);if(saved)return saved
  // Complete low-rise silhouettes retain their own natural perspective.
  const level=Math.min(7,Math.max(1,floors)),index=level-1
  const cw=image.naturalWidth/4,ch=image.naturalHeight/2
  const cell=document.createElement('canvas');cell.width=Math.floor(cw);cell.height=Math.floor(ch)
  const c=cell.getContext('2d',{willReadFrequently:true})!
  c.drawImage(image,index%4*cw,Math.floor(index/4)*ch,cw,ch,0,0,cell.width,cell.height)
  const data=c.getImageData(0,0,cell.width,cell.height).data
  let left=cell.width,right=0,top=cell.height,bottom=0
  for(let y=0;y<cell.height;y++)for(let x=0;x<cell.width;x++)if(data[(y*cell.width+x)*4+3]>128){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}
  const w=right-left+1,h=bottom-top+1
  const result=document.createElement('canvas'),extra=Math.max(0,floors-7),band=Math.round(h*.135),split=Math.round(h*.52)
  result.width=w;result.height=h+extra*band
  const ctx=result.getContext('2d')!
  if(!extra)ctx.drawImage(cell,left,top,w,h,0,0,w,h)
  else{
    // Extend the seven-storey native silhouette by complete room bands, never
    // horizontally stretch it or silently cap long working days at eight.
    ctx.drawImage(cell,left,top,w,split,0,0,w,split)
    for(let floor=0;floor<extra;floor++)ctx.drawImage(cell,left,top+split,w,band,0,split+floor*band,w,band)
    ctx.drawImage(cell,left,top+split,w,h-split,0,split+extra*band,w,h-split)
  }
  variants.set(floors,result);return result
}
