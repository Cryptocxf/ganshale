import { useEffect, useRef, useState } from 'react'
import { History, Plus, X } from 'lucide-react'
import { useTodoClockMs, useTodos } from '../../hooks/useTodos'
import { setTodoCompleted, type TodoItem } from '../../lib/todoStore'
import { toYmdLocal, startOfWeekMondayLocal } from '../../lib/timeutil'
import { TodoCreateModal } from './TodoCreateModal'
import { TodoHistoryModal } from './TodoHistoryModal'

type Scope = 'all'|'day'|'week'|'month'|'quarter'|'year'
const periods = [{id:'day',label:'日',name:'今日待办',color:'#dc2626'},{id:'month',label:'月',name:'本月待办',color:'#ea580c'},{id:'year',label:'年',name:'本年待办',color:'#16a34a'}] as const
export function TitlebarTodos(){
  const items=useTodos(),now=useTodoClockMs(),anchor=new Date(now)
  const [scope,setScope]=useState<Scope>('all'),[open,setOpen]=useState(false),[adding,setAdding]=useState(false)
  const root=useRef<HTMLDivElement>(null)
  const historyButton = useRef<HTMLButtonElement>(null)
  const [historyOpen, setHistoryOpen] = useState(false)
  const pending=items.filter(item=>!item.completedAt)
  const matches=(item:TodoItem,period:Scope)=>{
    const date=item.scheduledDate,year=String(anchor.getFullYear()),month=`${year}-${String(anchor.getMonth()+1).padStart(2,'0')}`
    if(period==='all')return true
    if(period==='day')return date===toYmdLocal(anchor)
    if(period==='week'){
      const start=startOfWeekMondayLocal(anchor),end=new Date(start)
      end.setDate(end.getDate()+6)
      return date>=toYmdLocal(start)&&date<=toYmdLocal(end)
    }
    if(period==='month')return date.startsWith(month)
    if(period==='year')return date.startsWith(year+'-')
    return date.startsWith(year+'-')&&Math.floor((Number(date.slice(5,7))-1)/3)===Math.floor(anchor.getMonth()/3)
  }
  const rank=(item:TodoItem)=>periods.findIndex(p=>matches(item,p.id))<0?periods.length:periods.findIndex(p=>matches(item,p.id))
  const rows=pending.filter(item=>matches(item,scope)).sort((a,b)=>rank(a)-rank(b)||a.scheduledDate.localeCompare(b.scheduledDate)||a.createdAt.localeCompare(b.createdAt))
  useEffect(()=>{
    if(!open)return
    const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node)){setOpen(false);setAdding(false)}}
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){setOpen(false);setAdding(false)}}
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape)
    return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
  },[open])
  const show=(value:Scope)=>{setScope(value);setOpen(true);setAdding(false)}
  return <>
    <button
      ref={historyButton}
      type="button"
      className="gs-drawer-todos-label"
      title="查看全部待办历史"
      aria-haspopup="dialog"
      aria-expanded={historyOpen}
      onClick={() => {
        setOpen(false)
        setAdding(false)
        setHistoryOpen(true)
      }}
    >
      <History size={14} aria-hidden />
      我的待办
    </button>
    {historyOpen && (
      <TodoHistoryModal
        open
        readOnly
        items={items}
        onClose={() => {
          setHistoryOpen(false)
          historyButton.current?.focus({ preventScroll: true })
        }}
      />
    )}
    <div ref={root} className="title-todos">
    <div className="title-todo-traffic" role="group" aria-label="待办红绿灯">
    {periods.map(period=>{const count=pending.filter(item=>matches(item,period.id)).length;const description=`${period.name}：${count}`;return <button key={period.id} className="title-todo-period" onClick={()=>show(period.id)} title={description} aria-label={description} aria-haspopup="dialog" aria-controls={open?'title-todo-panel':undefined} aria-pressed={open&&scope===period.id}><span className="title-todo-count" style={{backgroundColor:count===0?'#7b8490':period.color,fontSize:count>999?7:count>99?8:10}}>{count}</span></button>})}
    </div>
    {open&&<section id="title-todo-panel" className="title-todo-panel" role="dialog" aria-label="我的待办">
      <header><strong>{scope==='all'?'全部待办':periods.find(p=>p.id===scope)?.name}</strong><div><button aria-label="添加待办" onClick={()=>setAdding(value=>!value)}><Plus size={16}/></button><button aria-label="关闭待办" onClick={()=>setOpen(false)}><X size={16}/></button></div></header>
      {adding?<TodoCreateModal open embedded onClose={()=>setAdding(false)}/>:<ol>{rows.map((item,index)=><li key={item.id}><span>{index+1}.</span><input type="checkbox" aria-label={`完成 ${item.title}`} onChange={()=>setTodoCompleted(item.id,true)}/><span className="title-todo-name" title={item.title}>{item.title}</span><small>{periods[rank(item)]?.label??'其他'} · {item.scheduledDate}</small></li>)}{!rows.length&&<li className="title-todo-empty">暂无待办</li>}</ol>}
    </section>}
    </div>
  </>
}
