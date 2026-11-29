import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  CalendarRange,
  ChartNoAxesCombined,
  Bot, ScrollText, Clock, LayoutGrid, Info, Download,
} from 'lucide-react'
import { DailyDatePicker } from '../DailyDatePicker'
import { DailyReportHeaderActions } from '../DailyReportHeaderActions'
import { MonthlyDatePicker } from '../MonthlyDatePicker'
import { MonthlyReportHeaderActions } from '../MonthlyReportHeaderActions'
import { WeeklyDatePicker } from '../WeeklyDatePicker'
import { WeeklyReportHeaderActions } from '../WeeklyReportHeaderActions'
import { useGanshaleData } from '../../context/useGanshaleData'
import { useMonthlyReportOptional } from '../../context/MonthlyReportContext'
import { useWeeklyReportOptional } from '../../context/WeeklyReportContext'
import {
  loadWeekKeysWithWeeklyReports,
  WEEKLY_REPORT_HISTORY_CHANGED_EVENT,
} from '../../lib/weeklyReportHistoryStore'
import {
  APP_CHROME_CONTENT_WIDTH_CLASS,
  APP_CHROME_INSET_COMPACT,
  APP_CHROME_INSET_X_COMPACT,
  DAILY_CHROME_HEADER_TOOLBAR_MIN_H_CLASS,
} from '../dashboardLayout'
import { prefetchMonthlyWindowEvents } from '../../lib/monthlyWorktime'
import type { NavKey } from '../../data/mock'
import { isSettingsSection } from '../../data/mock'
import './appDrawer.css'
import { LogoPreview } from '../brand/LogoPreview'
import { TitlebarTodos } from '../todo/TitlebarTodos'
import { CardSearch } from './CardSearch'
import { DrawerNavigation } from './DrawerNavigation'

const nav: { key: NavKey; label: string; icon: typeof Calendar }[] = [
  { key: 'bricks', label: '总览', icon: ChartNoAxesCombined },
  { key: 'daily', label: '每日', icon: Calendar },
  { key: 'weekly', label: '每周', icon: CalendarRange },
  { key: 'monthly', label: '每月', icon: CalendarDays },
  { key: 'models', label: '模型', icon: Bot },
  { key: 'prompts', label: '提示词', icon: ScrollText },
  { key: 'time', label: '时间', icon: Clock },
  { key: 'exports', label: '导出', icon: Download },
  { key: 'theme', label: '主题', icon: LayoutGrid },
  { key: 'about', label: '关于', icon: Info },
]

const pageDescriptions: Partial<Record<NavKey, string>> = {
  daily: '查看当日办公时长、应用使用情况与工作记录，整理并生成日报。',
  weekly: '汇总本周工作投入与每日记录，回顾工作进展并生成周报。',
  monthly: '纵览月度工时与使用趋势，回顾阶段成果并生成月报。',
  bricks: 'BRICK BY BRICK, I CAN BUILD SOMETHING REMARKABLE.',
  models: '配置模型服务地址、密钥与模型，供自动总结和报告生成使用。',
  prompts: '编辑自动总结及日报、周报、月报的提示词，调整生成内容与格式。',
  time: '设置自动总结、回顾提醒，以及日报、周报和月报的生成时间。',
  exports: '管理本地报告导出与 Obsidian 自动导出，查看邮箱导出支持情况。',
  theme: '选择客户端配色与界面风格，预览各主题在每日看板中的呈现效果。',
  about: '查看软件版本、主要功能与更新信息，检查并获取新版本。',
}

function selectSettingsCard(target:EventTarget|null,root:HTMLElement){
  const card=target instanceof Element?target.closest<HTMLElement>('.gs-card'):null
  if(!card||!root.contains(card))return
  root.querySelectorAll('[data-glass-selected]').forEach(node=>node.removeAttribute('data-glass-selected'))
  card.dataset.glassSelected='true'
}

interface AppChromeProps {
  active: NavKey
  onNavigate: (k: NavKey) => void
  pageTitle: string
  children: ReactNode
}

export function AppChrome({
  active,
  onNavigate,
  pageTitle,
  children,
}: AppChromeProps) {
  const [collapsed,setCollapsed]=useState(false)
  const [mailStatus,setMailStatus]=useState('')
  useEffect(()=>{
    let timer:ReturnType<typeof setTimeout>
    const handler=(event:Event)=>{setMailStatus(String((event as CustomEvent).detail).slice(0,240));clearTimeout(timer);timer=setTimeout(()=>setMailStatus(''),6000)}
    window.addEventListener('ganshale-mail-export-status',handler)
    return()=>{clearTimeout(timer);window.removeEventListener('ganshale-mail-export-status',handler)}
  },[])
  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let animations: Animation[] = []
    {
      const cards = [...document.querySelectorAll<HTMLElement>('.gs-page-enter .gs-card, .gs-page-enter .time-settings-row, .about-settings-content section')]
        .filter(card => card.getBoundingClientRect().width > 0 && !card.parentElement?.closest('.gs-card'))
        .sort((a,b) => a.getBoundingClientRect().top-b.getBoundingClientRect().top || a.getBoundingClientRect().left-b.getBoundingClientRect().left)
      animations = cards.map((card,index) => card.animate([
        {opacity:0,translate:'0 8px'}, {opacity:1,translate:'0 0'},
      ], {duration:250,delay:index*50,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}))
    }
    return () => {animations.forEach(animation=>animation.cancel())}
  }, [active])
  useEffect(()=>{
    const sync=()=>{
      const drawer=document.querySelector('.gs-drawer')
      if(!drawer)return
      // Theme tokens may resolve to oklch()/color(), not just rgb(). Let the
      // browser convert the computed color before passing hex to Electron.
      const canvas=document.createElement('canvas');canvas.width=canvas.height=1
      const context=canvas.getContext('2d',{willReadFrequently:true})
      if(!context)return
      context.fillStyle=getComputedStyle(drawer).backgroundColor
      context.fillRect(0,0,1,1)
      const rgb=Array.from(context.getImageData(0,0,1,1).data).slice(0,3)
      const color='#'+rgb.map(value=>Math.round(value).toString(16).padStart(2,'0')).join('')
      const symbol=rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722>140?'#26383b':'#edf4f4'
      void window.ganshaleDesktop?.setTitleBarColors?.(color,symbol).catch(()=>{})
    }
    let frame=0
    const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(sync)}
    schedule()
    const observer=new MutationObserver(schedule)
    observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-skin','data-bg','style','class']})
    const media=matchMedia('(prefers-color-scheme: dark)');media.addEventListener('change',schedule)
    return()=>{cancelAnimationFrame(frame);observer.disconnect();media.removeEventListener('change',schedule)}
  },[])
  const { day, setDay, daysWithTimingData } = useGanshaleData()
  const weeklyReport = useWeeklyReportOptional()
  const monthlyReport = useMonthlyReportOptional()
  const [weeksWithReports, setWeeksWithReports] = useState(() =>
    loadWeekKeysWithWeeklyReports(),
  )

  useEffect(() => {
    const sync = () => setWeeksWithReports(loadWeekKeysWithWeeklyReports())
    window.addEventListener(WEEKLY_REPORT_HISTORY_CHANGED_EVENT, sync)
    return () => window.removeEventListener(WEEKLY_REPORT_HISTORY_CHANGED_EVENT, sync)
  }, [])

  const overviewCompact =
    active === 'daily' || active === 'weekly' || active === 'monthly' || active === 'bricks'
  const settingsPage = active === 'settings' || isSettingsSection(active)
  const glassCardPage = ['daily','weekly','monthly','exports','time','prompts'].includes(active)
  const todosPage = active === 'todos'
  const compactContentPage =
    active === 'bricks' ||
    settingsPage ||
    active === 'weekly' ||
    active === 'monthly' ||
    active === 'todos'
  const chromeInsetX = APP_CHROME_INSET_X_COMPACT

  return (
    <div
      className={[
        'gs-app-bg gs-drawer-layout flex flex-col',
        overviewCompact || settingsPage || todosPage
          ? 'h-dvh max-h-dvh overflow-hidden'
          : 'min-h-dvh',
      ].join(' ')}
      data-drawer-collapsed={collapsed}
    >
      <div className="gs-window-drag" aria-hidden="true"/>
      <div className="gs-titlebar-divider" aria-hidden="true" />
      <button className="gs-drawer-close" aria-label={collapsed?'展开导航':'收起导航'} aria-expanded={!collapsed} aria-controls="gs-drawer-navigation" onClick={()=>setCollapsed(value=>!value)}>{collapsed?<ChevronRight size={18} strokeWidth={3} aria-hidden/>:<ChevronLeft size={18} strokeWidth={3} aria-hidden/>}</button>
      {mailStatus&&<div role="status" className="gs-mail-export-toast">{mailStatus}</div>}
      <aside className="gs-drawer" aria-label="应用导航">
        <div className="gs-drawer-brand">
          <LogoPreview />
          {!collapsed&&<div className="gs-drawer-wordmark">干啥了<small>Didly</small></div>}
        </div>
        <CardSearch collapsed={collapsed} onExpand={()=>setCollapsed(false)} onNavigate={onNavigate} />
                    <div id="gs-drawer-navigation">
              <DrawerNavigation active={active} collapsed={collapsed}>
                {nav.map(({ key, label, icon: Icon }) => {
                  const on = active === key
                  return (
                    <button
                      key={key}
                      aria-label={label}
                      title={collapsed ? label : undefined}
                      aria-current={on ? 'page' : undefined}
                      type="button"
                      onClick={() => onNavigate(key)}
                      onMouseEnter={
                        key === 'monthly' ? () => prefetchMonthlyWindowEvents() : undefined
                      }
                      onFocus={
                        key === 'monthly' ? () => prefetchMonthlyWindowEvents() : undefined
                      }
                      className={[
                        'gs-nav-pill text-ganshale-muted',
                        on ? 'gs-nav-pill--active' : '',
                      ].join(' ')}
                    >
                      <span className="gs-nav-content"><Icon
                        className={['h-4 w-4', on ? 'opacity-100' : 'opacity-90'].join(' ')}
                        strokeWidth={1.65}
                      />
                      {!collapsed && <span className={on ? 'font-bold text-white' : undefined}>{label}</span>}</span>
                    </button>
                  )
                })}
              </DrawerNavigation>
            </div>


        <div className="gs-drawer-todos"><span className="gs-drawer-todos-label">我的待办</span><TitlebarTodos /></div>
      </aside>
      <header className="gs-chrome-header sticky top-0 z-40 shrink-0" data-compact-records={['daily','weekly','monthly','bricks'].includes(active)} data-city-header={active === 'bricks'}>
        <div
          className={[
            APP_CHROME_CONTENT_WIDTH_CLASS,
            chromeInsetX,
            'py-2',
          ].join(' ')}
        >
          <div
            className={[
              'flex flex-col md:flex-row md:items-center md:justify-between',
              DAILY_CHROME_HEADER_TOOLBAR_MIN_H_CLASS,
              'gap-2 md:gap-3',
            ].join(' ')}
          >
            <div className="min-w-0"><h1 className="gs-workspace-title">{active === 'bricks' ? `${new Date().getFullYear()}年 | 我搬砖，也能盖出点名堂` : pageTitle}</h1>{pageDescriptions[active] && <p className="mt-1 text-[11px] leading-relaxed text-ganshale-muted">{pageDescriptions[active]}</p>}</div>

            <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3 md:shrink-0">
              {active === 'models' || active === 'prompts' || active === 'settings' || active === 'bricks' ? <div id="settings-header-actions" /> : null}
              {active === 'bricks' ? <div id="brick-navigation-tools" /> : null}
              {active === 'daily' ? (
                <>
                  <DailyDatePicker
                    day={day}
                    daysWithTimingData={daysWithTimingData}
                    onChange={setDay}
                  />
                </>
              ) : null}
              {active === 'weekly' && weeklyReport ? (
                <WeeklyDatePicker
                  weekStart={weeklyReport.weekStart}
                  weeksWithReports={weeksWithReports}
                  onChange={weeklyReport.setWeekStart}
                />
              ) : null}
              {active === 'monthly' && monthlyReport ? (
                <MonthlyDatePicker
                  monthAnchor={monthlyReport.monthAnchor}
                  onChange={monthlyReport.setMonthAnchor}
                />
              ) : null}
              {active === 'daily' ? <DailyReportHeaderActions /> : null}
              {active === 'weekly' ? <WeeklyReportHeaderActions /> : null}
              {active === 'monthly' ? <MonthlyReportHeaderActions /> : null}
            </div>
          </div>
        </div>
      </header>

      <div
        className={[
          APP_CHROME_CONTENT_WIDTH_CLASS,
          settingsPage || todosPage
            ? [APP_CHROME_INSET_COMPACT, 'flex min-h-0 flex-1 flex-col'].join(' ')
            : [
                chromeInsetX,
                overviewCompact
                  ? 'min-h-0 flex-1 pt-2 pb-2.5 sm:pb-3'
                  : compactContentPage
                    ? 'pt-2 pb-2.5 sm:pb-3'
                    : 'py-6 md:py-8',
              ].join(' '),
        ].join(' ')}
      >
        <div
          data-settings-glass={glassCardPage}
          data-overview-cards={['daily','weekly','monthly'].includes(active)}
          onPointerDownCapture={event=>{if(glassCardPage)selectSettingsCard(event.target,event.currentTarget)}}
          onFocusCapture={event=>{if(glassCardPage)selectSettingsCard(event.target,event.currentTarget)}}
          className={[
            overviewCompact
              ? 'gs-page-enter flex min-h-0 flex-1 flex-col gap-2'
              : todosPage
                ? 'flex min-h-0 flex-1 flex-col'
              : settingsPage
                ? 'gs-page-enter flex min-h-0 flex-1 flex-col'
                : 'gs-page-enter',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
