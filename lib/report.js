// Node.js report entrypoint: re-exports browser-safe report_core.js and adds local disk exportDiagnosticReport.

import { writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { VERSION } from './version.js'
import { renderAnomaliesCsv, renderDiagnosticReportHtml, renderDiagnosticReportMd } from './report_core.js'

export * from './report_core.js'

function resolveExportTarget(exportPath, firstInputPath) {
  const raw = String(exportPath ?? '').trim()
  if (!raw) return null
  const isDemo = !firstInputPath || /^demo(?::|$)/i.test(firstInputPath)
  const baseDir = isDemo ? tmpdir() : dirname(resolve(firstInputPath))
  const stem = isDemo ? 'dsh_fintax_demo' : basename(firstInputPath, extname(firstInputPath))

  if (['auto', 'auto.html', 'html'].includes(raw.toLowerCase())) {
    return join(baseDir, `${stem}_税务初筛体检单.html`)
  }
  if (['auto.md', 'md', 'markdown'].includes(raw.toLowerCase())) {
    return join(baseDir, `${stem}_税务初筛体检单.md`)
  }
  if (['auto.csv', 'csv'].includes(raw.toLowerCase())) {
    return join(baseDir, `${stem}_异常排雷清单.csv`)
  }
  return resolve(raw)
}

export function exportDiagnosticReport({ summaries, consolidated, coverage, exportPath, firstInputPath, version = VERSION, includeResourceAppendix = false }) {
  const target = resolveExportTarget(exportPath, firstInputPath)
  if (!target) return null
  const suffix = extname(target).toLowerCase()
  if (!['.csv', '.md', '.html'].includes(suffix)) {
    throw Object.assign(new Error('仅支持导出 HTML、Markdown 或 CSV 报告'), { code: 'REPORT_FORMAT_UNSUPPORTED' })
  }
  const options = { summaries, consolidated, coverage, version, includeResourceAppendix }
  const content = suffix === '.csv' ? renderAnomaliesCsv(options)
    : suffix === '.md' ? renderDiagnosticReportMd(options) : renderDiagnosticReportHtml(options)
  try {
    writeFileSync(target, content, { encoding: 'utf8', flag: 'wx', mode: 0o600 })
  } catch (err) {
    if (err.code === 'EEXIST') throw Object.assign(new Error('导出目标已存在，请使用新文件名'), { code: 'REPORT_ALREADY_EXISTS' })
    throw Object.assign(new Error('无法写入报告，请检查目标文件夹和权限'), { code: 'REPORT_WRITE_FAILED' })
  }
  return target
}
