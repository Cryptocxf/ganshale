import type { SkinKey } from '../lib/skins'

/** 设置页：换上该风格后的客户端界面缩略示意 */
export function SkinPreviewScene({ skin }: { skin: SkinKey }) {
  return (
    <div data-skin={skin} className={`skin-preview-scene skin-preview-scene--${skin}`}>
      <div className="skin-preview-scene__chrome"><small>每日</small>
        <div className="skin-preview-scene__nav">
          <span className="skin-preview-scene__pill" />
          <span className="skin-preview-scene__pill skin-preview-scene__pill--active" />
          <span className="skin-preview-scene__pill" />
        </div>
        <span className="skin-preview-scene__toolbar" />
      </div>
      <div className="skin-preview-scene__body">
        <div className="skin-preview-scene__row">
          <span className="skin-preview-scene__card preview-water"><small>今日办公总时长</small><strong>06:24:18</strong></span>
          <span className="skin-preview-scene__card"><small>应用分类分布</small><i className="preview-donut" /></span>
          <span className="skin-preview-scene__card skin-preview-scene__card--wide"><small>今日工作记录</small><i className="preview-lines" /></span>
        </div>
        <div className="skin-preview-scene__row skin-preview-scene__row--timeline">
          <span className="skin-preview-scene__bar"><small>时间分布</small><i className="preview-timeline" /></span>
        </div>
        <div className="skin-preview-scene__row preview-bottom">
          <span className="skin-preview-scene__card"><small>实时窗口记录</small><i className="preview-lines" /></span>
          <span className="skin-preview-scene__card"><small>应用时长对比</small><i className="preview-lines" /></span>
        </div>
      </div>
    </div>
  )
}
