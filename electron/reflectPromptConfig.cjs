function normalizeReflectMinutes(value){return typeof value==='number'&&Number.isFinite(value)?Math.min(180,Math.max(1,Math.round(value))):10}
function shouldReflectForDuration(seconds,minutes){return Number.isFinite(seconds)&&seconds>=normalizeReflectMinutes(minutes)*60}
module.exports={normalizeReflectMinutes,shouldReflectForDuration}
