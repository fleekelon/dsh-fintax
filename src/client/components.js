// Reusable vector icons (16px, stroke 1.75), confidence badges, threshold meter, drawers, and fail-closed CoverageDetails.

import { ADAPTERS, WALLET_ADAPTERS, BANK_ADAPTERS, DIAGNOSTIC_LABELS } from './constants.js'

export function FinTaxMark({ size = 16 }) {
  return h(
    'svg',
    { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' },
    h('rect', { x: 3.5, y: 4, width: 17, height: 16, rx: 2 }),
    h('path', { d: 'm6.8 14 3.7-3.5 3 2 4-5M7 17h10' }),
  )
}

export function Icon({ kind, size = 16 }) {
  const p = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', style: { flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }, 'aria-hidden': 'true' }
  if (kind === 'book') return h('svg', p, h('path', { d: 'M3.5 4.5c3.4-1.1 6.1-.4 8.5 1.3 2.6-1.7 5-2.3 8.5-1.3v14c-2.9-.8-5.7-.5-8.5 1.4-2.8-1.9-5.6-2.2-8.5-1.4zM12 6v14' }))
  if (kind === 'upload') return h('svg', p, h('path', { d: 'M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3' }))
  if (kind === 'download') return h('svg', p, h('path', { d: 'M12 4v11m-4.5-4.5L12 15l4.5-4.5M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2' }))
  if (kind === 'arrow') return h('svg', p, h('path', { d: 'M4 12h16m-6-6 6 6-6 6' }))
  if (kind === 'chevDown') return h('svg', p, h('path', { d: 'M6 9l6 6 6-6' }))
  if (kind === 'chevRight') return h('svg', p, h('path', { d: 'M9 6l6 6-6 6' }))
  if (kind === 'edit') return h('svg', p, h('path', { d: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z' }))
  if (kind === 'alert') return h('svg', p, h('circle', { cx: 12, cy: 12, r: 9 }), h('path', { d: 'M12 8v4M12 16h.01' }))
  if (kind === 'globe') return h('svg', p, h('circle', { cx: 12, cy: 12, r: 9 }), h('path', { d: 'M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18' }))
  if (kind === 'refresh') return h('svg', p, h('path', { d: 'M20 11a8 8 0 1 0-2 5.3M20 4v7h-7' }))
  if (kind === 'check') return h('svg', p, h('path', { d: 'm5 12.5 4.5 4.5L19 7.5' }))
  if (kind === 'search') return h('svg', p, h('circle', { cx: 11, cy: 11, r: 7 }), h('path', { d: 'm20 20-3.8-3.8' }))
  if (kind === 'calendar') return h('svg', p, h('rect', { x: 3.5, y: 5, width: 17, height: 15, rx: 2 }), h('path', { d: 'M8 3v4m8-4v4M3.5 10h17' }))
  if (kind === 'close') return h('svg', p, h('path', { d: 'M6 6l12 12M18 6 6 18' }))
  return h('svg', p, h('circle', { cx: 12, cy: 12, r: 9 }), h('path', { d: 'M12 8v4l2.5 2' }))
}

export function ConfidenceBadge({ kind, isZh = true }) {
  const dotProps = { width: 8, height: 8, viewBox: '0 0 8 8', 'aria-hidden': 'true', style: { flexShrink: 0 } }
  if (kind === 'sure') {
    return h('span', { className: 'ftx-badge sure' }, h('svg', dotProps, h('circle', { cx: 4, cy: 4, r: 3.4, fill: 'currentColor' })), isZh ? '确定' : 'Verified')
  }
  if (kind === 'est') {
    return h('span', { className: 'ftx-badge est' }, h('svg', dotProps, h('circle', { cx: 4, cy: 4, r: 3.1, fill: 'none', stroke: 'currentColor', strokeWidth: 1.2 }), h('path', { d: 'M4 0.9a3.1 3.1 0 0 0 0 6.2z', fill: 'currentColor' })), isZh ? '估算' : 'Estimated')
  }
  return h('span', { className: 'ftx-badge ref' }, h('svg', dotProps, h('circle', { cx: 4, cy: 4, r: 3.1, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3 })), isZh ? '参考' : 'Reference')
}

export function ThresholdMeter({ label, badgeKind, mainText, subText, pct, warnPct = 80, noteText, isWarn = false, isZh = true }) {
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0))
  const barColor = isWarn || clamped >= warnPct ? 'var(--ftx-p1-bar)' : badgeKind === 'est' ? 'var(--ftx-ink)' : 'var(--ftx-ok-bar)'
  return h(
    'div',
    { className: 'ftx-thr-block' },
    h('div', { className: 'ftx-thr-top' }, h('span', null, label), h(ConfidenceBadge, { kind: badgeKind, isZh })),
    h('div', { className: 'ftx-thr-big' }, mainText, subText && h('span', null, subText)),
    h(
      'div',
      { className: 'ftx-thr-track', role: 'progressbar', 'aria-valuenow': pct == null ? undefined : Math.round(clamped), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': `${label} ${pct == null ? mainText : `${clamped.toFixed(1)}%`}` },
      h('div', { className: 'ftx-thr-fill', style: { width: clamped > 0 ? `${Math.max(clamped, 1.5)}%` : '0%', background: barColor } }),
      warnPct > 0 && warnPct < 100 && h('div', { className: 'ftx-thr-mark', style: { left: `${warnPct}%` } }),
    ),
    noteText && h('div', { style: { fontSize: 13, color: isWarn || clamped >= warnPct ? 'var(--ftx-p1-fg)' : 'var(--ftx-mut)', fontWeight: isWarn || clamped >= warnPct ? 600 : 400 } }, noteText),
  )
}

export function SideDrawer({ open, title, onClose, closeLabel = '关闭', children }) {
  useEffect(() => {
    if (!open || typeof document === 'undefined' || typeof document.addEventListener !== 'function') return undefined
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener?.('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return h(
    'div',
    { className: 'ftx-drawer-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, onClick: (e) => { if (e.target === e.currentTarget) onClose() } },
    h(
      'aside',
      { className: 'ftx-drawer' },
      h(
        'div',
        { className: 'ftx-card-hd', style: { borderBottom: '1px solid var(--ftx-line-in)', paddingBottom: 10 } },
        h('h3', { style: { fontSize: 16, fontWeight: 700 } }, title),
        h('button', { type: 'button', className: 'ftx-btn-sm', onClick: onClose, 'aria-label': closeLabel }, h(Icon, { kind: 'close', size: 14 }), closeLabel),
      ),
      children,
    ),
  )
}

export function CoverageDetails({ coverage }) {
  const index = (value) => Number.isSafeInteger(value) && value > 0
  const lines = []
  for (const file of coverage?.files || []) {
    if (file.status === 'parsed' || !index(file.fileIndex)) continue
    const diagnostics = file.diagnostics?.length ? file.diagnostics : [{ code: file.code }]
    for (const detail of diagnostics) {
      const location = [
        `第 ${file.fileIndex} 份账单`,
        index(detail.entryIndex) && `ZIP 条目 ${detail.entryIndex}`,
        index(detail.sheetIndex) && `工作表 ${detail.sheetIndex}`,
      ].filter(Boolean).join(' / ')
      const candidates = (detail.candidates || []).filter(
        (name) => ADAPTERS.includes(name) || WALLET_ADAPTERS.includes(name) || BANK_ADAPTERS.includes(name),
      )
      const rows = (detail.candidateRows || []).map((row) => (typeof row === 'number' ? row : row?.row)).filter(index)
      const label = DIAGNOSTIC_LABELS.get(detail.code) || '解析待核'
      lines.push(`${location} · ${label}${candidates.length ? `（${candidates.join('、')}）` : ''}${rows.length ? ` · 待核行 ${rows.join('、')}` : ''}`)
    }
  }
  if (!lines.length) return null
  return h(
    'details',
    { className: 'ftx-hist-text', style: { fontSize: 13, color: 'var(--ftx-p1-fg)' } },
    h('summary', { style: { cursor: 'pointer', fontWeight: 600 } }, `详情（${lines.length} 处未完整识别位置）`),
    h(
      'ul',
      { style: { margin: '6px 0 0', paddingInlineStart: 20, maxHeight: 160, overflowY: 'auto' } },
      ...lines.map((line, i) => h('li', { key: i }, line)),
    ),
  )
}
