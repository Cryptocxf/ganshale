import { Circle, CircleCheck, Loader2, Sparkles, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { formatDeadlineLabel } from '../../lib/todoCountdown'
import {
  buildTodoHistoryBuckets,
  TODO_HISTORY_PERIOD_TABS,
  TODO_HISTORY_STATUSES,
  type TodoHistoryPeriod,
  type TodoHistoryStatus,
} from '../../lib/todoHistoryView'
import {
  nextTodoSortState,
  sortTodoItems,
  type TodoSortDirection,
  type TodoSortField,
} from '../../lib/todoSort'
import { optimizeAllTodoTitles } from '../../lib/todoTitleOptimize'
import { tagLabel, tagPillClass } from '../../lib/todoTags'
import type { TodoItem } from '../../lib/todoStore'
import {
  DASHBOARD_HEADER_ACTION_BTN_CLASS,
  GS_MODAL_HEADER_DIVIDER_CLASS,
} from '../dashboardLayout'
import { DashboardModalRoot } from '../DashboardModalRoot'
import { TodoSortToolbar } from './TodoSortHeader'
import { TodoStarsReadonly } from './TodoStarRating'

function TodoHistoryItemRow({ item }: { item: TodoItem }) {
  const done = Boolean(item.completedAt)
  return (
    <li className="py-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p
          className={[
            'min-w-0 flex-1 text-sm leading-snug [overflow-wrap:anywhere]',
            done ? 'text-ganshale-muted' : 'font-medium text-ganshale-text',
          ].join(' ')}
        >
          {item.title}
        </p>
        <span
          className={[
            'inline-flex shrink-0 items-center gap-1 text-xs font-medium',
            done
              ? 'text-ganshale-accent'
              : 'text-ganshale-text',
          ].join(' ')}
        >
          {done ? <CircleCheck size={14} aria-hidden /> : <Circle size={14} aria-hidden />}
          {done ? '已完成' : '未完成'}
        </span>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ganshale-muted">
        <span>归属 {item.scheduledDate}</span>
        <span className="inline-flex items-center gap-1">
          优先级 <TodoStarsReadonly value={item.priority} size="sm" />
        </span>
        {item.deadlineAt ? <span>截止 {formatDeadlineLabel(item.deadlineAt)}</span> : null}
        {item.reminderAt ? <span>提醒 {formatDeadlineLabel(item.reminderAt)}</span> : null}
        {item.completedAt ? (
          <span>完成 {formatDeadlineLabel(item.completedAt)}</span>
        ) : null}
      </div>
      {item.tags.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1">
          {item.tags.map((tag) => (
            <span key={tag} className={tagPillClass(tag)}>
              {tagLabel(tag)}
            </span>
          ))}
        </div>
      ) : null}
    </li>
  )
}

export function TodoHistoryModal({
  open,
  onClose,
  items,
  readOnly = false,
}: {
  open: boolean
  onClose: () => void
  items: TodoItem[]
  readOnly?: boolean
}) {
  const [period, setPeriod] = useState<TodoHistoryPeriod>('day')
  const [status, setStatus] = useState<TodoHistoryStatus>('all')
  const [sortField, setSortField] = useState<TodoSortField>('time')
  const [sortDirection, setSortDirection] = useState<TodoSortDirection>('asc')
  const [optimizing, setOptimizing] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const onSortToggle = (field: TodoSortField) => {
    const next = nextTodoSortState(field, sortField, sortDirection)
    setSortField(next.field)
    setSortDirection(next.direction)
  }

  const buckets = useMemo(
    () => buildTodoHistoryBuckets(items, period, status),
    [items, period, status],
  )

  const sortedBuckets = useMemo(
    () =>
      buckets.map((bucket) => ({
        ...bucket,
        pending: sortTodoItems(bucket.pending, sortField, sortDirection, 'deadline'),
        completed: sortTodoItems(bucket.completed, sortField, sortDirection, 'completed'),
      })),
    [buckets, sortField, sortDirection],
  )

  const totalCount = items.length
  const completed = items.filter(item => item.completedAt).length
  const counts = { all: totalCount, pending: totalCount - completed, completed }

  const runOptimize = async () => {
    if (optimizing || totalCount === 0) return
    setOptimizing(true)
    setToast(null)
    try {
      const { updated, total } = await optimizeAllTodoTitles()
      setToast(updated > 0 ? `已优化 ${updated} / ${total} 条待办` : '没有需要更新的条目')
    } catch (e) {
      setToast(e instanceof Error ? e.message : String(e))
    } finally {
      setOptimizing(false)
      window.setTimeout(() => setToast(null), 5000)
    }
  }

  return (
    <DashboardModalRoot
      open={open}
      onClose={onClose}
      dialogClassName="w-full max-w-2xl h-[min(78dvh,680px)]"
      labelledBy="todo-history-modal-title"
      enterAnimation
    >
      <header
        className={[
          GS_MODAL_HEADER_DIVIDER_CLASS,
          'flex shrink-0 items-start justify-between gap-3 px-4 py-3 sm:px-5',
        ].join(' ')}
      >
        <div className="min-w-0">
          <h2
            id="todo-history-modal-title"
            className="font-display text-base font-semibold text-ganshale-text"
          >
            待办历史
          </h2>
          <p className="mt-0.5 text-xs text-ganshale-muted">
            按归属日期分组，最近的排在前面
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {!readOnly && <button
            type="button"
            disabled={optimizing || totalCount === 0}
            onClick={() => void runOptimize()}
            className={[
              DASHBOARD_HEADER_ACTION_BTN_CLASS,
              'inline-flex items-center gap-1 border-cyan-500/30 bg-cyan-500/10 text-cyan-800 hover:bg-cyan-500/15',
            ].join(' ')}
            title="使用设置中的大模型优化全部待办文案"
          >
            {optimizing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
            )}
            一键优化
          </button>}
          <button
            autoFocus
            type="button"
            onClick={onClose}
            className={DASHBOARD_HEADER_ACTION_BTN_CLASS}
            aria-label="关闭"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-ganshale-border px-4 py-2 sm:px-5">
        <div className="flex gap-1" role="group" aria-label="完成状态">
          {TODO_HISTORY_STATUSES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={status === id}
              onClick={() => setStatus(id)}
              className="rounded-lg px-2 py-1.5 text-sm font-medium text-ganshale-muted transition-colors hover:bg-ganshale-page aria-pressed:bg-ganshale-accent/10 aria-pressed:text-ganshale-accent"
            >
              {label} <span className="text-xs tabular-nums">{counts[id]}</span>
            </button>
          ))}
        </div>
        <div role="group" aria-label="历史分组" className="flex gap-1">
          {TODO_HISTORY_PERIOD_TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={period === id}
              className="rounded-md px-2 py-1.5 text-xs text-ganshale-muted hover:bg-ganshale-page aria-pressed:bg-ganshale-page aria-pressed:font-semibold aria-pressed:text-ganshale-text"
              onClick={() => setPeriod(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="shrink-0 border-b border-ganshale-border px-4 py-2 sm:px-5">
        <TodoSortToolbar
          sortField={sortField}
          sortDirection={sortDirection}
          onToggle={onSortToggle}
        />
      </div>

      {toast ? (
        <p className="shrink-0 border-b border-ganshale-border bg-ganshale-page/80 px-4 py-2 text-xs text-ganshale-text sm:px-5">
          {toast}
        </p>
      ) : null}

      <div key={period + status} className="min-h-0 flex-1 overflow-y-auto px-4 py-3 sm:px-5">
        {sortedBuckets.length === 0 ? (
          <p className="py-12 text-center text-sm text-ganshale-muted">
            {status === 'all' ? '暂无待办记录' : status === 'pending' ? '没有未完成的待办' : '暂无已完成的待办'}
          </p>
        ) : sortedBuckets.map(bucket => (
          <section key={bucket.key}>
            <h3 className="flex items-center gap-2 rounded-md bg-ganshale-page px-2 py-1.5 text-sm font-semibold text-ganshale-text">
              {bucket.label}
              <span className="text-xs font-normal text-ganshale-muted">{bucket.sublabel}</span>
              <span className="ml-auto text-xs font-normal text-ganshale-muted">
                {bucket.pending.length + bucket.completed.length} 条
              </span>
            </h3>
            <ul className="divide-y divide-ganshale-border px-2">
              {[...bucket.pending, ...bucket.completed].map(item => (
                <TodoHistoryItemRow key={item.id} item={item} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </DashboardModalRoot>
  )
}
