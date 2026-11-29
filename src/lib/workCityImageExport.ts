function loadImage(source:string){
  return new Promise<HTMLImageElement>((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('无法读取导出图片或水印'));image.src=source})
}
export async function watermarkWorkCityCapture(dataUrl:string,cssWidth:number,font:string,dark:boolean){
  const [capture,logo]=await Promise.all([loadImage(dataUrl),loadImage(`${import.meta.env.BASE_URL}ganshale-logo-app.png`)])
  const output=document.createElement('canvas');output.width=capture.naturalWidth;output.height=capture.naturalHeight
  const ctx=output.getContext('2d')!
  ctx.drawImage(capture,0,0)
  const scale=output.width/cssWidth,inset=24*scale,size=28*scale,gap=9*scale
  ctx.save();ctx.globalAlpha=.28;ctx.font=`600 ${17*scale}px ${font}`;ctx.fillStyle=dark?'#e6f7f4':'#244c4c'
  const label='干啥了 · Didly',textWidth=ctx.measureText(label).width,right=output.width-inset,bottom=output.height-inset
  if(dark)ctx.filter='invert(1)'
  ctx.drawImage(logo,right-textWidth-gap-size,bottom-size,size,size);ctx.filter='none'
  ctx.textBaseline='middle';ctx.fillText(label,right-textWidth,bottom-size/2);ctx.restore()
  return output
}
