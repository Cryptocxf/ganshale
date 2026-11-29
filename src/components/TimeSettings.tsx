import { ChevronDown, Calendar, CalendarRange, CalendarDays, LayoutGrid } from 'lucide-react'
import { EnableOptions } from './EnableOptions'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  HOUR_OPTIONS,
  loadReportScheduleSettings,
  MONTH_DAY_OPTIONS,
  REPORT_SCHEDULE_SETTINGS_CHANGED_EVENT,
  saveReportScheduleSettings,
  WEEKDAY_OPTIONS,
  type ReportScheduleSettings,
} from '../lib/reportScheduleSettings'
import { WorkRecordGeneralSettings } from './WorkRecordGeneralSettings'
import {
  SETTINGS_FIELD_LABEL_CLASS,
} from './dashboardLayout'

const selectCls =
  'gs-field-input h-9 min-w-[5.5rem] shrink-0 appearance-none rounded-lg py-0 pl-2.5 pr-8 text-xs font-medium tabular-nums shadow-sm disabled:cursor-not-allowed disabled:opacity-50'

function ScheduleOptionPanel({
  disabled,
  className,
  children,
}: {
  disabled?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={[
        'time-schedule-options',
        disabled ? 'pointer-events-none opacity-45' : '',
        className ?? '',
      ].join(' ')}
      aria-disabled={disabled || undefined}
    >
      {children}
    </div>
  )
}

function AutoReportScheduleRow({
  label,
  checked,
  onCheckedChange,
  children,
}: {
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  children: ReactNode
}) {
  const Icon = label.includes('日报') ? Calendar : label.includes('周报') ? CalendarRange : CalendarDays
  return (
    <div className="gs-card time-settings-row">
      <h2 className={SETTINGS_FIELD_LABEL_CLASS}><Icon size={16} aria-hidden />{label}</h2>
      <EnableOptions label={label} enabled={checked} onChange={onCheckedChange} />
      <ScheduleOptionPanel disabled={!checked} className="min-w-[12rem] flex-1">
        {children}
      </ScheduleOptionPanel>
    </div>
  )
}

function SelectField({
  id,
  label,
  value,
  disabled,
  onChange,
  options,
}: {
  id: string
  label: string
  value: number
  disabled?: boolean
  onChange: (value: number) => void
  options: { value: number; label: string }[]
}) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <label htmlFor={id} className="shrink-0 text-xs text-ganshale-muted">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className={selectCls}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ganshale-subtle"
          strokeWidth={2}
          aria-hidden
        />
      </div>
    </div>
  )
}

export function TimeSettings() {
  const [schedule, setSchedule] = useState<ReportScheduleSettings>(() =>
    loadReportScheduleSettings(),
  )

  const syncFromStorage = useCallback(() => {
    setSchedule(loadReportScheduleSettings())
  }, [])

  useEffect(() => {
    window.addEventListener(REPORT_SCHEDULE_SETTINGS_CHANGED_EVENT, syncFromStorage)
    return () =>
      window.removeEventListener(REPORT_SCHEDULE_SETTINGS_CHANGED_EVENT, syncFromStorage)
  }, [syncFromStorage])

  const persistSchedule = (next: ReportScheduleSettings) => {
    setSchedule(next)
    saveReportScheduleSettings(next)
  }


  return (
    <section className="time-settings time-settings-cards w-full">
      <div className="time-card-grid text-xs">
        <WorkRecordGeneralSettings />

        <AutoReportScheduleRow
          label="生成日报时间"
          checked={schedule.dailyReportAutoEnabled}
          onCheckedChange={(dailyReportAutoEnabled) =>
            persistSchedule({ ...schedule, dailyReportAutoEnabled })
          }
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <SelectField
              id="daily-report-hour"
              label="触发时间"
              disabled={!schedule.dailyReportAutoEnabled}
              value={schedule.dailyReportHour}
              options={HOUR_OPTIONS}
              onChange={(hour) =>
                persistSchedule({
                  ...schedule,
                  dailyReportHour: hour,
                  dailyReportMinute: 0,
                })
              }
            />
            <span className="text-[10px] leading-relaxed text-ganshale-subtle">
              本地时间整点，到点自动生成当日日报
            </span>
          </div>
        </AutoReportScheduleRow>

        <AutoReportScheduleRow
          label="生成周报时间"
          checked={schedule.weeklyReportAutoEnabled}
          onCheckedChange={(weeklyReportAutoEnabled) =>
            persistSchedule({ ...schedule, weeklyReportAutoEnabled })
          }
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <SelectField
              id="weekly-report-weekday"
              label="星期"
              disabled={!schedule.weeklyReportAutoEnabled}
              value={schedule.weeklyReportWeekday}
              options={WEEKDAY_OPTIONS}
              onChange={(weekday) =>
                persistSchedule({ ...schedule, weeklyReportWeekday: weekday })
              }
            />
            <SelectField
              id="weekly-report-hour"
              label="时间"
              disabled={!schedule.weeklyReportAutoEnabled}
              value={schedule.weeklyReportHour}
              options={HOUR_OPTIONS}
              onChange={(hour) =>
                persistSchedule({
                  ...schedule,
                  weeklyReportHour: hour,
                  weeklyReportMinute: 0,
                })
              }
            />
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-ganshale-subtle">
            在选定星期的整点，为本周自动生成周报
          </p>
        </AutoReportScheduleRow>

        <AutoReportScheduleRow
          label="生成月报时间"
          checked={schedule.monthlyReportAutoEnabled}
          onCheckedChange={(monthlyReportAutoEnabled) =>
            persistSchedule({ ...schedule, monthlyReportAutoEnabled })
          }
        >
          <label className="mb-3 flex items-center gap-2 text-xs text-ganshale-text">
            <input type="checkbox" checked={Boolean(schedule.monthlyReportLastWorkdayAtTen)}
              disabled={!schedule.monthlyReportAutoEnabled}
              onChange={(event) => persistSchedule({ ...schedule, monthlyReportLastWorkdayAtTen: event.target.checked })} />
            <span title="本月最后一个法定工作日上午十点">月末工作日10点</span>
          </label>
          {schedule.monthlyReportLastWorkdayAtTen ? <p className="mb-3 text-[10px] text-ganshale-subtle">优先使用此规则，替代下方自定义日期与时间。当前已内置中国大陆2026年节假日及调休；其他年份需更新日历后才会触发。客户端需运行且模型已配置。</p> : null}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <SelectField
              id="monthly-report-day"
              label="日期"
              disabled={!schedule.monthlyReportAutoEnabled}
              value={schedule.monthlyReportDayOfMonth}
              options={MONTH_DAY_OPTIONS}
              onChange={(day) =>
                persistSchedule({ ...schedule, monthlyReportDayOfMonth: day })
              }
            />
            <SelectField
              id="monthly-report-hour"
              label="时间"
              disabled={!schedule.monthlyReportAutoEnabled}
              value={schedule.monthlyReportHour}
              options={HOUR_OPTIONS}
              onChange={(hour) =>
                persistSchedule({
                  ...schedule,
                  monthlyReportHour: hour,
                  monthlyReportMinute: 0,
                })
              }
            />
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-ganshale-subtle">
            在每月选定日期的整点，为本月自动生成月报（31 日在短月取当月最后一天）
          </p>
        </AutoReportScheduleRow>

        <article className="gs-card time-reserved-card"><h2 className="gs-section-title"><LayoutGrid size={16} aria-hidden />保留卡片</h2><p className="text-xs text-ganshale-muted">为后续时间设置预留。</p></article>

      </div>
    </section>
  )
}
