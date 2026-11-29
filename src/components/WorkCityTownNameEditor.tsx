import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { limitTownName, TOWN_NAME_FONT } from '../lib/workCityTownName'

export function WorkCityTownNameEditor({value,onSave,onClose}:{value:string;onSave:(name:string)=>void;onClose:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null),input=useRef<HTMLInputElement>(null),composing=useRef(false)
  const [draft,setDraft]=useState(value),[error,setError]=useState('')
  useEffect(()=>{const node=dialog.current!;node.showModal();input.current?.select();return()=>node.close()},[])
  const name=draft.trim(),valid=!!name&&Array.from(name).length<=6
  return createPortal(<dialog ref={dialog} className="work-city-name-editor" aria-labelledby="work-city-name-title" onCancel={event=>{event.preventDefault();onClose()}}>
    <form onSubmit={event=>{event.preventDefault();if(!valid||composing.current)return;try{onSave(name)}catch{setError('保存失败，请重试。')}}}>
      <h2 id="work-city-name-title">编辑碑文</h2>
      <div className="work-city-name-preview" style={{fontFamily:TOWN_NAME_FONT}} aria-label="碑文预览">{limitTownName(name)||'请输入碑文'}</div>
      <label htmlFor="work-city-name-input">碑文文字</label>
      <input id="work-city-name-input" ref={input} value={draft} autoComplete="off" aria-describedby="work-city-name-limit" onCompositionStart={()=>{composing.current=true}} onCompositionEnd={event=>{composing.current=false;setDraft(limitTownName(event.currentTarget.value))}} onChange={event=>{setError('');setDraft(composing.current?event.target.value:limitTownName(event.target.value))}} onKeyDown={event=>{if(event.key==='Enter'&&(composing.current||event.nativeEvent.isComposing))event.preventDefault()}}/>
      <p id="work-city-name-limit" aria-live="polite">最多六个字 · {Array.from(draft).length}/6</p>
      {error&&<p role="alert">{error}</p>}
      <footer><button type="button" onClick={onClose}>取消</button><button type="submit" disabled={!valid}>保存</button></footer>
    </form>
  </dialog>,document.body)
}
