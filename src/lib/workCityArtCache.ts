const files={integratedCity:'work-city-editable-monument-v10.png',monthGround:'work-city-month-island-v1.png',monthOffice:'work-city-month-buildings-v3.png'} as const
export type WorkCityArt=Partial<Record<keyof typeof files,HTMLImageElement>>
let cached:WorkCityArt={}
let pending:Promise<WorkCityArt>|undefined
export function cachedWorkCityArt(){return cached}
export function loadWorkCityArt(){
  pending??=Promise.all(Object.entries(files).map(async([key,file])=>{
    const image=new Image()
    await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(new Error('Failed to load '+file));image.src=import.meta.env.BASE_URL+file})
    await image.decode()
    cached={...cached,[key]:image}
  })).then(()=>cached).catch(error=>{pending=undefined;throw error})
  return pending
}
