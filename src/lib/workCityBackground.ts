// Only border-connected water is replaced; buildings and inland features keep
// their original pixels. Cache the cutout and each theme across route changes.
const keys=['default','ember','minimal','dark','aurora','ocean','forest','paper','sakura','neon','sunset','lavender']
const cutouts=new WeakMap<HTMLImageElement,HTMLCanvasElement>()
const islandLayers=new WeakMap<HTMLImageElement,HTMLCanvasElement>()
const results=new WeakMap<HTMLImageElement,Map<string,Promise<HTMLImageElement>>>()
const ready=new WeakMap<HTMLImageElement,Map<string,HTMLImageElement>>()
let atlasPromise:Promise<HTMLImageElement>|undefined
function load(src:string){return new Promise<HTMLImageElement>((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=src})}
function land(image:HTMLImageElement){
  const existing=cutouts.get(image);if(existing)return existing
  const canvas=document.createElement('canvas'),w=image.naturalWidth,h=image.naturalHeight
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})!
  ctx.drawImage(image,0,0)
  const pixels=ctx.getImageData(0,0,w,h),data=pixels.data,seen=new Uint8Array(w*h),queue=new Int32Array(w*h)
  let head=0,tail=0
  const visit=(p:number)=>{
    if(seen[p])return
    seen[p]=1
    const i=p*4,r=data[i],g=data[i+1],b=data[i+2]
    const water=(g>r+4&&b>r+2&&b>g-40)||(Math.min(r,g,b)>210&&Math.max(r,g,b)-Math.min(r,g,b)<40)
    if(water){queue[tail++]=p;data[i+3]=0}
  }
  for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x)}
  for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1)}
  while(head<tail){const p=queue[head++],x=p%w;if(x)visit(p-1);if(x<w-1)visit(p+1);if(p>=w)visit(p-w);if(p<w*(h-1))visit(p+w)}
  ctx.putImageData(pixels,0,0)
  const edge=document.createElement('canvas');edge.width=w;edge.height=h
  const smooth=edge.getContext('2d')!
  smooth.filter='blur(.7px)';smooth.drawImage(canvas,0,0);smooth.filter='none'
  // Feather alpha only: original land RGB stays untouched, even on dark seas.
  smooth.globalCompositeOperation='source-in';smooth.drawImage(image,0,0)
  cutouts.set(image,edge);return edge
}
export function cityIslandLayer(image:HTMLImageElement){return islandLayers.get(image)??land(image)}
export function cachedCityBackground(image:HTMLImageElement|undefined,skin:string){return image&&(skin==='forest'?image:ready.get(image)?.get(skin))}
export function themeCityBackground(image:HTMLImageElement,skin:string):Promise<HTMLImageElement>{
  if(skin==='forest')return Promise.resolve(image)
  let cached=results.get(image);if(!cached){cached=new Map();results.set(image,cached)}
  const existing=cached.get(skin);if(existing)return existing
  const result=(async()=>{
    atlasPromise??=load(import.meta.env.BASE_URL+'work-city-theme-textures-v1.png')
    const atlas=await atlasPromise,index=Math.max(0,keys.indexOf(skin)),tw=atlas.naturalWidth/4,th=atlas.naturalHeight/3
    const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight
    const ctx=canvas.getContext('2d')!
    // A single continuous surface is shared by sidebar, heading and island.
    ctx.drawImage(atlas,index%4*tw+2,Math.floor(index/4)*th+2,tw-4,th-4,0,0,canvas.width,canvas.height)
    ctx.drawImage(land(image),0,0)
    const themed=await load(canvas.toDataURL('image/png'))
    islandLayers.set(themed,land(image))
    let themes=ready.get(image);if(!themes){themes=new Map();ready.set(image,themes)}
    themes.set(skin,themed)
    return themed
  })()
  cached.set(skin,result);return result
}
