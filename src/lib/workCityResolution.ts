// Keep native window frames/text crisp on ordinary and Retina screens. Limit
// backing-store memory because hover and temporal effects also take snapshots.
export function cityRenderRatio(width:number,height:number,pixelRatio=1){
  const area=Math.max(1,width*height)
  return Math.min(Math.max(2,pixelRatio||1),3,Math.sqrt(12_000_000/area))
}
