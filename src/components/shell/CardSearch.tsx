import { Search } from 'lucide-react'
import { createPortal } from 'react-dom'
import { useEffect, useRef, useState } from 'react'
import type { NavKey } from '../../data/mock'
import { SKIN_PRESETS } from '../../lib/skins'

const groups:[NavKey,string,string[]][]=[
  ['daily','每日',['今日办公总时长','应用分类分布','今日工作记录','时间分布','实时窗口记录','应用时长对比']],
  ['weekly','每周',['每日工作时长分布','本周总工作时长','每日日报详情']],
  ['monthly','每月',['本月总活跃','峰值日','高效时段','有效工作日','本月各周','分类矩阵','智能摘要','活跃日历']],
  ['bricks','总览',['总览']],
  ['models','模型',['供应商','模型地址','API Key','模型 ID']],
  ['prompts','提示词',['AI自动总结提示词','生成日报提示词','生成周报提示词','生成月报提示词']],
  ['time','时间',['AI自动总结','回顾弹窗提醒','生成日报时间','生成周报时间','生成月报时间','保留卡片']],
  ['exports','导出',['本地导出','Obsidian导出','邮箱导出']],
  ['theme','主题',SKIN_PRESETS.filter(s=>!['paper','neon','lavender'].includes(s.key)).map(s=>s.label)],
  ['about','关于',['干啥了','软件更新','主要功能']],
]
const CARD_SEARCH_INDEX=groups.flatMap(([page,pageName,titles])=>titles.map(title=>({page,pageName,title})))
type Result=typeof CARD_SEARCH_INDEX[number]
const clean=(text:string)=>text.toLocaleLowerCase().replace(/[\s：:·]/g,'')
function searchCardTitles(query:string):Result[]{
  const q=clean(query);if(!q)return []
  return CARD_SEARCH_INDEX.map(item=>{
    const title=clean(item.title),index=title.indexOf(q)
    let cursor=0;for(const letter of title)if(letter===q[cursor])cursor++
    return {item,score:title===q?1000:index===0?800-q.length/title.length:index>0?600-index:cursor===q.length?200-title.length:0}
  }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).map(r=>r.item).slice(0,8)
}
function locate(result:Result){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const start=performance.now()
  const find=()=>{
    const headings=[...document.querySelectorAll<HTMLElement>('.gs-page-enter .gs-section-title,.gs-page-enter h2,.gs-page-enter h3,.gs-workspace-title')]
    const target=headings.find(el=>el.getBoundingClientRect().width>0&&clean(el.textContent||'').includes(clean(result.title)))
    if(target){
      const card=target.closest<HTMLElement>('.gs-card')||target
      card.scrollIntoView({block:'nearest',behavior:reduced?'instant':'smooth'})
      card.classList.add('gs-search-target');setTimeout(()=>card.classList.remove('gs-search-target'),1800)
      const prior=target.getAttribute('tabindex');target.setAttribute('tabindex','-1');target.focus({preventScroll:true})
      target.addEventListener('blur',()=>{if(prior===null)target.removeAttribute('tabindex');else target.setAttribute('tabindex',prior)},{once:true})
    }else if(performance.now()-start<1800)requestAnimationFrame(find)
  };requestAnimationFrame(find)
}
export function CardSearch({collapsed,onExpand,onNavigate}:{collapsed:boolean;onExpand:()=>void;onNavigate:(page:NavKey)=>void}){
  const [query,setQuery]=useState(''),[open,setOpen]=useState(false),[selected,setSelected]=useState(0)
  const [position,setPosition]=useState({left:0,top:0,width:280})
  const input=useRef<HTMLInputElement>(null),root=useRef<HTMLDivElement>(null),panel=useRef<HTMLDivElement>(null)
  const pendingFocus=useRef(false)
  const results=searchCardTitles(query)
  useEffect(()=>{if(!collapsed&&pendingFocus.current){pendingFocus.current=false;input.current?.focus()}},[collapsed])
  useEffect(()=>{
    if(!open)return
    const update=()=>{const rect=root.current?.getBoundingClientRect();if(rect)setPosition({left:rect.left,top:rect.bottom+6,width:Math.min(310,window.innerWidth-rect.left-12)})}
    const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node)&&!panel.current?.contains(event.target as Node))setOpen(false)}
    update();window.addEventListener('resize',update);document.addEventListener('scroll',update,true);document.addEventListener('pointerdown',outside)
    return()=>{window.removeEventListener('resize',update);document.removeEventListener('scroll',update,true);document.removeEventListener('pointerdown',outside)}
  },[open])
  const choose=(result:Result)=>{setOpen(false);setQuery('');onNavigate(result.page);locate(result)}
  return <div ref={root} className="gs-card-search">
    {collapsed?<button type="button" title="搜索卡片标题" aria-label="搜索卡片标题" onClick={()=>{pendingFocus.current=true;onExpand()}}><Search size={17} /></button>:<div className="gs-card-search-input"><Search size={14} aria-hidden /><input ref={input} value={query} placeholder="搜索页面、卡片标题…" aria-label="搜索卡片标题" role="combobox" aria-autocomplete="list" aria-expanded={open&&!!query.trim()} aria-controls="gs-card-search-results" aria-activedescendant={open&&results[selected]?`gs-search-option-${selected}`:undefined}
      onChange={event=>{setQuery(event.target.value);setSelected(0);setOpen(true)}} onFocus={()=>setOpen(true)} onKeyDown={event=>{
        if(event.nativeEvent.isComposing)return
        if(event.key==='Escape'){setOpen(false);return}
        if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();setOpen(true);setSelected(n=>results.length?(n+(event.key==='ArrowDown'?1:-1)+results.length)%results.length:0)}
        if(event.key==='Enter'&&results[selected]){event.preventDefault();choose(results[selected])}
      }}/></div>}
    {open&&!collapsed&&query.trim()&&createPortal(<div ref={panel} className="gs-card-search-results" style={position} id="gs-card-search-results" role="listbox" aria-label="匹配卡片">
      {results.length?results.map((result,index)=><div key={`${result.page}:${result.title}`} id={`gs-search-option-${index}`} role="option" aria-selected={selected===index} onMouseEnter={()=>setSelected(index)} onMouseDown={event=>event.preventDefault()} onClick={()=>choose(result)}><span>{result.title}</span><small>{result.pageName}</small></div>):<p>没有匹配的卡片标题</p>}
    </div>,document.body)}
  </div>
}
