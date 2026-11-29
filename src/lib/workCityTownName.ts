export const DEFAULT_TOWN_NAME='我的工时小镇'
export const TOWN_NAME_KEY='ganshale.workCity.townName.v1'
export const TOWN_NAME_FONT='KaiTi, STKaiti, "Kaiti SC", serif'
export function limitTownName(value:string){return Array.from(value.replace(/[\r\n\t]/g,'')).slice(0,6).join('')}
export function loadTownName(){
  try{
    const value=localStorage.getItem(TOWN_NAME_KEY)?.trim()
    return value&&Array.from(value).length<=6?value:DEFAULT_TOWN_NAME
  }catch{return DEFAULT_TOWN_NAME}
}
export function drawTownInscription(ctx:CanvasRenderingContext2D,name=DEFAULT_TOWN_NAME){
  ctx.save();ctx.translate(802,897);ctx.transform(1,-.015,.04,1,0,0)
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`bold 19px ${TOWN_NAME_FONT}`
  // A light lower lip and dark recessed face keep editable text carved in stone.
  ctx.fillStyle='#fff5d6a6';ctx.fillText(name,.6,.8,119)
  ctx.shadowColor='#6d5b4555';ctx.shadowBlur=.5;ctx.shadowOffsetY=-.5
  ctx.fillStyle='#234c4b';ctx.fillText(name,0,0,119);ctx.restore()
}
