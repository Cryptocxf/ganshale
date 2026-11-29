import { ChevronDown, Sparkles, Bell } from 'lucide-react'
import { EnableOptions } from './EnableOptions'
import { useCallback, useEffect, useState } from 'react'
import {
  AI_SUMMARY_PERIOD_OPTIONS,
  WORK_RECORD_SETTINGS_CHANGED_EVENT,
  loadWorkRecordSettings,
  saveWorkRecordSettings,
  reflectPromptMinutes,
  type SystemRecordPeriodId,
  type WorkRecordSettings,
} from '../lib/workRecordSettings'
import { SETTINGS_FIELD_LABEL_CLASS } from './dashboardLayout'

const selectCls =
  'gs-field-input h-8 w-[6.5rem] shrink-0 appearance-none rounded-md py-0 pl-2 pr-7 text-xs shadow-sm disabled:cursor-not-allowed disabled:opacity-50'

export function WorkRecordGeneralSettings() {
  const [settings, setSettings] = useState<WorkRecordSettings>(() => loadWorkRecordSettings())

  const syncFromStorage = useCallback(() => {
    setSettings(loadWorkRecordSettings())
  }, [])

  useEffect(() => {
    window.addEventListener('storage', syncFromStorage)
    window.addEventListener(WORK_RECORD_SETTINGS_CHANGED_EVENT, syncFromStorage)
    return () => {
      window.removeEventListener('storage', syncFromStorage)
      window.removeEventListener(WORK_RECORD_SETTINGS_CHANGED_EVENT, syncFromStorage)
    }
  }, [syncFromStorage])

  const persist = (next: WorkRecordSettings) => {
    setSettings(next)
    saveWorkRecordSettings(next)
  }

  return (
    <div className="time-general-settings text-xs">
      <div className="gs-card time-settings-row">
        <h2 className={SETTINGS_FIELD_LABEL_CLASS}><Sparkles size={16} aria-hidden />AI自动总结</h2>
        <EnableOptions label="AI自动总结" enabled={settings.aiAutoSummaryEnabled}
            onChange={(enabled) => {
              persist({
                ...settings,
                aiAutoSummaryEnabled: enabled,
                systemRecordPeriod:
                  enabled && settings.systemRecordPeriod === 'none'
                    ? '30m'
                    : settings.systemRecordPeriod,
              })
            }}
          />
        <div className="flex items-center gap-2">
          <label htmlFor="work-record-summary-period" className="shrink-0 text-ganshale-muted">
            自动总结间隔
          </label>
          <div className="relative">
            <select
              id="work-record-summary-period"
              className={selectCls}
              value={settings.systemRecordPeriod}
              disabled={!settings.aiAutoSummaryEnabled}
              onChange={(e) =>
                persist({
                  ...settings,
                  systemRecordPeriod: e.target.value as SystemRecordPeriodId,
                })
              }
            >
              {AI_SUMMARY_PERIOD_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ganshale-subtle"
              strokeWidth={2}
              aria-hidden
            />
          </div>
        </div>
      </div>

      <div className="gs-card time-settings-row">
      <h2 className={SETTINGS_FIELD_LABEL_CLASS}><Bell size={16} aria-hidden />回顾弹窗提醒</h2>
      <EnableOptions label="回顾弹窗提醒" enabled={settings.reflectPromptEnabled}
          onChange={(enabled) =>
            persist({
              ...settings,
              reflectPromptEnabled: enabled,
            })
          }
        />
      <div className="flex items-center gap-2">
        <label htmlFor="reflect-prompt-minutes" className="text-ganshale-muted">触发时长</label>
        <input id="reflect-prompt-minutes" type="number" min={1} max={180} step={1}
          className="gs-field-input h-8 w-20 rounded-md px-2 text-xs" disabled={!settings.reflectPromptEnabled}
          value={reflectPromptMinutes(settings)} onChange={event=>{
            if(event.target.value==='')return
            const value=Number(event.target.value)
            if(Number.isFinite(value))persist({...settings,reflectPromptMinutes:Math.min(180,Math.max(1,Math.round(value)))})
          }}/><span className="text-ganshale-muted">分钟</span>
      </div>
      <p className="text-[10px] leading-relaxed text-ganshale-subtle">
        主窗口最小化后，切换应用且单段使用达到 {reflectPromptMinutes(settings)} 分钟时弹出回顾。
      </p>
      </div>
    </div>
  )
}
