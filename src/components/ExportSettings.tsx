import { MailExportSettings } from './MailExportSettings'
import { LocalReportSettings } from './LocalReportSettings'
import { ObsidianReportSettings } from './ObsidianReportSettings'

export function ExportSettings() {
  return <section className="export-settings-grid" aria-label="导出方式">
    <LocalReportSettings />
    <ObsidianReportSettings />
    <MailExportSettings />
  </section>
}
