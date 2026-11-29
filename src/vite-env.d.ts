/// <reference types="vite/client" />

import type { LiveForegroundSample } from './lib/liveForeground'
import type { AwEvent } from './lib/awTypes'

declare global {
interface ImportMetaEnv {
  readonly VITE_LLM_BASE_URL?: string
  /** 仅 dev：`/__llm` 代理转发的目标（默认 http://127.0.0.1:15678） */
  readonly VITE_LLM_PROXY_TARGET?: string
  readonly VITE_LLM_API_KEY?: string
  /**
   * JSON：按下拉项 `id` 覆盖发给网关的 `model`（如 `{"qwen3.5":"qwen3.5-hy"}`）。
   */
  readonly VITE_LLM_MODEL_MAP?: string
}
}

/** 注册表 Uninstall 归一化后的已安装应用条目 */
interface InstalledAppRow {
  displayName: string
  patternHint: string
  exePath?: string
  iconPath?: string
}

interface GanshaleDesktopBridge {
  exportWorkCityImage?: () => Promise<{ok:boolean;dataUrl?:string;width?:number;height?:number;cssWidth?:number;cssHeight?:number;error?:string}>
  exportBrickImage?: () => Promise<{ ok: boolean; dataUrl?: string; width?: number; height?: number; error?: string }>
  copyBrickImage?: (dataUrl:string) => Promise<{ok:boolean;error?:string}>
  setTitleBarColors?: (color:string,symbolColor:string) => Promise<boolean>
  getUpdateState: () => Promise<{ status: string; message: string; version: string; percent: number; packaged?: boolean }>
  checkUpdate: GanshaleDesktopBridge['getUpdateState']
  downloadUpdate: GanshaleDesktopBridge['getUpdateState']
  installUpdate: () => Promise<{ ok: boolean }>
  platform: string
  windowTrackingSupported: () => Promise<{ supported: boolean; platform: string }>
  startWindowTracking: () => Promise<{
    ok: boolean
    error?: string
    intervalMs?: number
  }>
  stopWindowTracking: () => Promise<{ ok: boolean }>
  getRecordedWindowEvents?: () => Promise<{ events: AwEvent[]; state: { paused: boolean; samples: number; lastSampleAt: number; lastSessionAt: number; pending: number } }>
  acknowledgeRecordedWindowEvents?: (events: AwEvent[]) => Promise<{ ok: boolean }>
  resetRecordingSegment?: () => Promise<{ ok: boolean }>
  onRecordedWindowEvents?: (callback: (events: AwEvent[]) => void) => () => void
  /** 按关键词搜索本机应用（注册表 App Paths、PATH、运行中进程等） */
  searchLocalApps: (query: string) => Promise<{
    ok: boolean
    hits?: { name: string; path?: string }[]
    error?: string
  }>
  /** 与系统「已安装的应用」同源（Windows：Uninstall 注册表） */
  listInstalledApps: () => Promise<{
    ok: boolean
    items?: InstalledAppRow[]
    error?: string
  }>
  /** 打开系统「已安装的应用」界面 */
  openInstalledAppsSettings: () => Promise<{ ok: boolean; error?: string }>
  /** 系统「下载」文件夹路径（导出文件默认落盘位置） */
  getDownloadPath: () => Promise<{ ok: boolean; path?: string; error?: string }>
  /** 在资源管理器中打开目录 */
  openPathInFolder: (targetPath: string) => Promise<{ ok: boolean; error?: string }>
  /** 当前 userData 目录（安装目录下 data） */
  getStoragePath: () => Promise<{ ok: boolean; path?: string; error?: string }>
  getLlmApiKey: () => string
  getPrivateLlmProfile: () => { baseUrl: string; apiKey: string; gatewayModelId: string; models?: { id: string; description: string }[] } | null
  setLlmApiKey: (apiKey: string) => { ok: boolean; error?: string }
  /** 写入 Obsidian Vault 中的 Markdown 报告 */
  chooseLocalReportFolder?: (options?:{draft:boolean}) => Promise<{ok:boolean;path?:string;canceled?:boolean;error?:string}>
  saveLocalReportFolder?: (target:string) => Promise<{ok:boolean;error?:string}>
  getMailAccount?: () => Promise<{ok:boolean;settings?:import('./lib/mailAccountSettings').MailAccountSettings;hasPassword?:boolean;error?:string}>
  sendMailReport?: (payload:{kind:'daily'|'weekly'|'monthly';date:string;content:string}) => Promise<{ok:boolean;skipped?:boolean;duplicate?:boolean;error?:string}>
  verifyMailAccount?: () => Promise<{ok:boolean;error?:string}>
  pauseMailExport?: () => Promise<{ok:boolean;error?:string}>
  saveMailAccount?: (payload:{settings:import('./lib/mailAccountSettings').MailAccountSettings;password:string}) => Promise<{ok:boolean;hasPassword?:boolean;error?:string}>
  writeLocalReport?: (payload:{kind:'daily'|'weekly'|'monthly';date:string;content:string}) => Promise<{ok:boolean;filePath?:string;error?:string}>
  writeObsidianReport?: (payload: {
    vaultPath: string
    relativePath: string
    content: string
  }) => Promise<{ ok: boolean; filePath?: string; error?: string }>
  /** 主进程 `app.getFileIcon`，返回 PNG data URL */
  getFileIcon: (filePath: string) => Promise<string | null>
  /** 主窗口已显示（`ready-to-show` 之后），用于启动页计时 */
  onMainWindowShown?: (cb: () => void) => () => void
  onForegroundWindow: (cb: (payload: LiveForegroundSample | null) => void) => () => void
  /** 最小化回顾弹窗保存后，主进程把记录发到渲染进程 */
  onSessionReflection?: (cb: (payload: Record<string, unknown>) => void) => () => void
  showTodoReminder?: (payload: {
    todoId?: string
    title: string
    body?: string
    priority?: number
  }) => Promise<{ ok: boolean; error?: string }>
  setReflectPromptEnabled?: (enabled: boolean, minutes?: number) => Promise<{ ok: boolean }>
  /** 屏幕锁屏状态变更：锁屏 true / 解锁 false */
  onScreenLockChange?: (cb: (locked: boolean) => void) => () => void
}

declare global {
  /** 构建时由 Vite 从 package.json 注入 */
  const __APP_VERSION__: string

  interface Window {
    ganshaleDesktop?: GanshaleDesktopBridge
  }
}

export {}
