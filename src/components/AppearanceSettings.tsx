import { useAppearance } from '../context/AppearanceProvider'
import { SKIN_PRESETS, type SkinKey } from '../lib/skins'
import { SkinPreviewScene } from './SkinPreviewScene'
import type { CSSProperties } from 'react'
import { Palette, Flame, Square, Moon, Sparkles, Waves, Trees, ScrollText, Flower2, Zap, Sunset, Cloud, Check, type LucideIcon } from 'lucide-react'

const themeIcons: Record<SkinKey, LucideIcon> = {
  default: Palette, ember: Flame, minimal: Square, dark: Moon,
  aurora: Sparkles, ocean: Waves, forest: Trees, paper: ScrollText,
  sakura: Flower2, neon: Zap, sunset: Sunset, lavender: Cloud,
}
const themeDetails: Record<SkinKey, [string,string,string,string]> = {
  default:['#ebeaf0','#18181b','#71717a','Times / 微软雅黑'],
  ember:['#f5eadd','#713e22','#a94c17','Georgia / 宋体'],
  minimal:['#ffffff','#171717','#737373','Outfit / 中文无衬线'],
  dark:['#0c1423','#e2e8f0','#8b9bb0','Outfit / 中文无衬线'],
  aurora:['#f3f0ff','#31215b','#77639e','Outfit / 中文无衬线'],
  ocean:['#e0f2fe','#075985','#44778e','Outfit / 中文无衬线'],
  forest:['#ecfdf5','#14532d','#4d7c65','Outfit / 中文无衬线'],
  paper:['#f1eee6','#38352c','#787163','霞鹜文楷 / 系统回退'],
  sakura:['#fff1f6','#831843','#a65b7c','Outfit / 中文无衬线'],
  neon:['#09090f','#f5eaff','#b99bc2','Outfit / 中文无衬线'],
  sunset:['#fff7ed','#9a3412','#a66a40','Outfit / 中文无衬线'],
  lavender:['#f5f3ff','#5b21b6','#8a73b1','Outfit / 中文无衬线'],
}

export function AppearanceSettings() {
  const { config, setSkin } = useAppearance()

  return (
    <section aria-label="主题选择">
      <div className="grid grid-cols-3 gap-5 p-1">
        {SKIN_PRESETS.filter(skin => !(['paper', 'neon', 'lavender'] as readonly string[]).includes(skin.key)).map((skin) => {
          const on = config.skin === skin.key
          const Icon = themeIcons[skin.key]
          const [background,text,muted,font] = themeDetails[skin.key]
          return (
            <button
              key={skin.key}
              style={{color:text,'--theme-glass-base':background,'--theme-glass-tint':muted,'--color-ganshale-surface':background,'--color-ganshale-text':text,'--color-ganshale-muted':muted,'--color-ganshale-accent':text,'--color-ganshale-border':`${muted}55`} as CSSProperties}
              type="button"
              onClick={() => setSkin(skin.key as SkinKey)}
              className={[
                'gs-card theme-glass-card flex min-w-0 flex-col items-start gap-5 rounded-xl border border-ganshale-border p-6 text-left transition focus-visible:outline-2 focus-visible:outline-ganshale-accent',
                on ? 'bg-ganshale-accent/5 ring-1 ring-ganshale-accent/25' : 'hover:bg-ganshale-elevated',
              ].join(' ')}
              aria-label={`${skin.label}：${skin.description}`}
              aria-pressed={on}
            >
              <span className="theme-card-check" data-checked={on} aria-hidden="true">
                {on && <Check size={12} strokeWidth={3} />}
              </span>
              <span
                className={[
                  'gs-section-title flex w-full items-center gap-2 pr-6 text-left',
                ].join(' ')}
              >
                <Icon size={16} strokeWidth={1.8} className="shrink-0 text-ganshale-accent" aria-hidden />
                {skin.label}
              </span>
              <span className="theme-card-content grid w-full min-w-0 grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-center gap-4">
              <span className="theme-card-preview min-w-0"><SkinPreviewScene skin={skin.key} /></span>
              <span className="min-w-0 space-y-2 break-words text-left text-[11px] leading-relaxed text-ganshale-muted">
                <span className="block">· 底色：{skin.description.split('、')[0]}</span>
                <span className="block">· 字体：{font}</span>
                <span className="block">· 风格：{skin.description.split('、').slice(1).join('、') || skin.label}</span>
              </span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
