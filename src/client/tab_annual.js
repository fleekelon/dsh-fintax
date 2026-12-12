// Tab 3: Annual Q1-Q4 Summary, 2027-01-31 3-Jurisdiction Filing Check, Entity Reassignment & SHA-256 Backup (Scheme C).

import { callApi, downloadText, getNextFilingDeadline, money, readTextFile, useLatestRequest } from './api.js'
import { ConfidenceBadge, Icon, SideDrawer } from './components.js'

const STATUS_BADGE = {
  ok: { zh: '已达标', en: 'OK', cls: 'ok' },
  warn: { zh: '需留意', en: 'WARN', cls: 'p1' },
  pending_data: { zh: '待补资料', en: 'PENDING DATA', cls: 'p1' },
  danger: { zh: '先处理', en: 'ALERT', cls: 'p0' },
  pending: { zh: '待录', en: 'PENDING', cls: '' },
  not_applicable: { zh: '不适用', en: 'N/A', cls: '' },
}

function buildAnnualQuery(params) {
  return Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&')
}

export function AnnualArchiveTab({ active, localResetNonce = 0, t, isZh, onOpenIma }) {
  const [year, setYear] = useState('2026')
  const [entityKey, setEntityKey] = useState('')
  const [loadedSummary, setSummary] = useState(null)
  const summary = String(loadedSummary?.year) === year &&
    (loadedSummary.filters?.entityKey || '') === entityKey ? loadedSummary : null
  const [historyList, setHistoryList] = useState([])
  const [busy, setBusy] = useState(false)
  const [exportMenuOpen, setExportMenuOpen] = useState(false)
  const [sourceCard, setSourceCard] = useState(null)
  const [exporting, setExporting] = useState(false)
  const [includeAppendix, setIncludeAppendix] = useState(false)
  const [err, setErr] = useState('')
  const [infoMsg, setInfoMsg] = useState('')
  const [reassignTarget, setReassignTarget] = useState(null)
  const [reassignEntity, setReassignEntity] = useState('')
  const [reassignEntityKey, setReassignEntityKey] = useState('')
  const [reassignShop, setReassignShop] = useState('')
  const [reassignEuOrders, setReassignEuOrders] = useState('')
  const [reassignUsTxns, setReassignUsTxns] = useState('')
  const [reassignConflict, setReassignConflict] = useState(null)
  const [reassignBusy, setReassignBusy] = useState(false)
  const [importMode, setImportMode] = useState('merge_skip')
  const [backupBusy, setBackupBusy] = useState(false)
  const [backupMsg, setBackupMsg] = useState('')
  const [startLoad] = useLatestRequest()
  const [startExport] = useLatestRequest()
  const [startReassign] = useLatestRequest()
  const manualYearRef = useRef(false)
  const inferredYearRef = useRef(false)

  const loadAnnual = useCallback(async (targetYear = year, targetEntity = entityKey) => {
    const req = startLoad()
    setBusy(true)
    setErr('')
    try {
      const qs = buildAnnualQuery({ year: String(targetYear), entityKey: targetEntity || undefined })
      const [annualRes, histRes] = await Promise.all([
        callApi(`/history/annual?${qs}`, { signal: req.signal }),
        callApi('/history', { signal: req.signal }),
      ])
      if (!req.isCurrent()) return
      const nextHistory = Array.isArray(histRes?.history) ? histRes.history : []
      setSummary(annualRes?.summary || null)
      setHistoryList(nextHistory)
      if (!inferredYearRef.current && !manualYearRef.current && nextHistory.length > 0) {
        inferredYearRef.current = true
        const months = nextHistory.map((x) => String(x.month || '').trim()).filter((m) => /^\d{4}-\d{2}/.test(m)).sort()
        const latestYear = months.length > 0 ? months[months.length - 1].slice(0, 4) : ''
        if (/^\d{4}$/.test(latestYear) && Number(latestYear) >= 2025 && Number(latestYear) <= 2035 && latestYear !== String(targetYear)) {
          setYear(latestYear)
        }
      }
    } catch (e) {
      if (req.isCurrent()) setErr(e.message || (isZh ? '读取年度汇总失败' : 'Failed to load annual summary'))
    } finally {
      if (req.isCurrent()) setBusy(false)
    }
  }, [year, entityKey, startLoad, isZh])

  useEffect(() => {
    if (!localResetNonce) return
    manualYearRef.current = false
    inferredYearRef.current = false
    setEntityKey(''); setSummary(null); setHistoryList([])
    setReassignTarget(null); setReassignConflict(null); setBackupMsg(''); setInfoMsg(''); setErr('')
    if (active) loadAnnual(year, '')
  }, [localResetNonce, active, year, loadAnnual])

  useEffect(() => {
    if (!active) return
    loadAnnual(year, entityKey)
  }, [active, year, entityKey, loadAnnual])

  const handleExportAnnual = async (format) => {
    const req = startExport()
    setExporting(true)
    setErr('')
    try {
      const qs = buildAnnualQuery({
        year: String(year),
        entityKey: entityKey || undefined,
        format,
        includeResourceAppendix: includeAppendix ? 'true' : 'false',
      })
      const res = await callApi(`/history/annual?${qs}`, { signal: req.signal })
      if (!req.isCurrent()) return
      if (typeof res?.content !== 'string') throw new Error('服务未返回年度报表内容')
      downloadText(res.content, res.filename || `fintax-annual-${year}.${format}`, res.mimeType || (format === 'html' ? 'text/html;charset=utf-8' : 'text/markdown;charset=utf-8'))
      setInfoMsg(isZh ? `已导出 ${year} 年度报表（${format.toUpperCase()}）` : `Exported ${year} annual report (${format.toUpperCase()})`)
    } catch (e) {
      if (req.isCurrent()) setErr(e.message || '导出年度报表失败')
    } finally {
      if (req.isCurrent()) setExporting(false)
    }
  }

  const openReassign = (entry) => {
    setReassignTarget(entry)
    setReassignEntity(entry.entityLabel && entry.entityLabel !== '待认领' ? entry.entityLabel : '')
    setReassignEntityKey('')
    setReassignShop(entry.shopLabel || entry.storeScope || '')
    setReassignEuOrders(entry.euOrderCount != null ? String(entry.euOrderCount) : '')
    setReassignUsTxns(entry.usTransactionCount != null ? String(entry.usTransactionCount) : '')
    setReassignConflict(null)
    setInfoMsg('')
    setErr('')
  }

  const submitReassign = async (force = false) => {
    if (!reassignTarget || !reassignEntity.trim()) return
    const req = startReassign()
    setReassignBusy(true)
    setErr('')
    try {
      const origLabel = reassignTarget.entityLabel || reassignTarget.entityName || ''
      const nextEntityLabel = reassignEntity.trim()
      const explicitKey = reassignEntityKey.trim()
      const sameClaimedEntity = !explicitKey &&
        reassignTarget.ownershipStatus === 'claimed' &&
        Boolean(reassignTarget.entityKey) &&
        nextEntityLabel === origLabel
      const euOrdTrim = reassignEuOrders.trim()
      const usTxnTrim = reassignUsTxns.trim()
      const origEuStr = reassignTarget.euOrderCount != null ? String(reassignTarget.euOrderCount) : ''
      const origUsStr = reassignTarget.usTransactionCount != null ? String(reassignTarget.usTransactionCount) : ''
      const res = await callApi('/history/reassign', {
        method: 'POST',
        signal: req.signal,
        body: JSON.stringify({
          archiveId: reassignTarget.id,
          ...(explicitKey
            ? { entityKey: explicitKey, entityLabel: nextEntityLabel }
            : sameClaimedEntity
              ? { entityKey: reassignTarget.entityKey, entityLabel: nextEntityLabel }
              : { entityLabel: nextEntityLabel }),
          shopLabel: reassignShop.trim() || undefined,
          ...(euOrdTrim !== origEuStr ? { euOrderCount: euOrdTrim === '' ? null : Number(euOrdTrim) } : {}),
          ...(usTxnTrim !== origUsStr ? { usTransactionCount: usTxnTrim === '' ? null : Number(usTxnTrim) } : {}),
          expectedRevision: reassignTarget.revision || undefined,
          force,
        ...(force ? { expectedCollisions: (reassignConflict?.conflicts || []).map(({ id, revision }) => ({ id, revision })) } : {}),
        }),
      })
      if (!req.isCurrent()) return
      setReassignTarget(null)
      setReassignConflict(null)
      setInfoMsg(res.overwritten ? '已覆盖并完成主体重分配' : '已完成主体认领与重分配')
      await loadAnnual(year, entityKey)
    } catch (e) {
      if (!req.isCurrent()) return
      if (e.status === 409 && e.data?.conflict) setReassignConflict(e.data)
      else setErr(e.message || '主体重分配失败')
    } finally {
      if (req.isCurrent()) setReassignBusy(false)
    }
  }

  const handleExportBackup = async () => {
    setBackupBusy(true); setBackupMsg(''); setErr('')
    try {
      const res = await callApi('/history/backup')
      const content = JSON.stringify(res.backup || res, null, 2)
      downloadText(content, res.filename || 'dsh-fintax-history-backup.json', 'application/json;charset=utf-8')
      setBackupMsg(isZh ? `已导出 ${res.backup?.recordCount ?? 0} 条归档备份（含 SHA-256 校验）` : `Exported ${res.backup?.recordCount ?? 0} archived records`)
    } catch (e) {
      setErr(e.message || '导出备份失败')
    } finally {
      setBackupBusy(false)
    }
  }

  const handleImportBackupFile = async (file) => {
    if (!file) return
    setBackupBusy(true); setBackupMsg(''); setErr('')
    try {
      const rawText = await readTextFile(file)
      const parsed = JSON.parse(rawText)
      const res = await callApi('/history/backup', {
        method: 'POST',
        body: JSON.stringify({ backup: parsed, mode: importMode, verifyChecksum: true }),
      })
      setBackupMsg(isZh
        ? `备份导入完成：新增 ${res.imported ?? 0} 条，跳过 ${res.skipped ?? 0} 条，覆盖 ${res.overwritten ?? 0} 条（库内共 ${res.totalInStore ?? 0} 条）`
        : `Import done: +${res.imported ?? 0} / skipped ${res.skipped ?? 0} / overwritten ${res.overwritten ?? 0}`)
      await loadAnnual(year, entityKey)
    } catch (e) {
      setErr(`导入备份失败：${e.message}`)
    } finally {
      setBackupBusy(false)
    }
  }

  const years = [...new Set(['2025', '2026', '2027', ...historyList.map((x) => String(x.month || '').slice(0, 4)).filter((y) => /^\d{4}$/.test(y))])].sort()
  const entities = (String(loadedSummary?.year) === year ? loadedSummary?.availableEntities : null) || []
  const entityLabelCounts = new Map()
  for (const ent of entities) entityLabelCounts.set(ent.entityLabel, (entityLabelCounts.get(ent.entityLabel) || 0) + 1)
  const cards = summary?.threeJurisdictions?.cards || []
  const quarters = summary?.quarters || []
  const byEntity = Array.isArray(summary?.byEntity) ? summary.byEntity : []
  const passedCards = cards.filter((c) => c.status === 'ok' || (c.status === 'not_applicable' && c.dataComplete === true && summary?.annual?.snapshotCount > 0)).length
  const targetDate = summary?.deadlineDate || `${Number(year) + 1}-01-31`
  const annualDeadline = getNextFilingDeadline(targetDate)
  const past = annualDeadline.dateStr !== targetDate

  const displayArchives = historyList
    .filter((it) => {
      if (!String(it.month || '').startsWith(`${year}-`)) return false
      if (entityKey) {
        const itKey = it.entityKey || (it.ownershipStatus === 'unclaimed' ? 'unclaimed' : '')
        return itKey === entityKey
      }
      return true
    })
    .sort((a, b) => {
      const aUncl = a.ownershipStatus === 'unclaimed' || (a.entityLabel || a.entityName || '待认领') === '待认领' ? 0 : 1
      const bUncl = b.ownershipStatus === 'unclaimed' || (b.entityLabel || b.entityName || '待认领') === '待认领' ? 0 : 1
      return aUncl - bUncl
    })
  const isRevisionConflict = Boolean(
    reassignConflict && (
      reassignConflict.reason === 'revision_mismatch' ||
      reassignConflict.reason === 'revision_conflict' ||
      reassignConflict.conflictType === 'revision_conflict' ||
      reassignConflict.code === 'REVISION_CONFLICT'
    ),
  )

  return h(
    'div',
    { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
    // 范围条（规则 1）+ 唯一主按钮导出菜单（规则 2、7）
    h(
      'div',
      { className: 'ftx-scope' },
      h(
        'div',
        { className: 'ftx-scope-fields' },
        h(
          'label',
          { className: 'ftx-chip', style: { gap: 6 } },
          h('small', null, isZh ? '年度' : 'Year'),
          h(
            'select',
            { value: year, onChange: (e) => { manualYearRef.current = true; setYear(e.target.value) }, 'aria-label': '选择自然年', style: { border: 'none', background: 'transparent', color: 'var(--ftx-ink)', fontSize: 13, fontWeight: 500, outline: 'none', cursor: 'pointer' } },
            ...years.map((y) => h('option', { key: y, value: y }, isZh ? `${y} 自然年` : `${y}`)),
          ),
        ),
        year === '2027' &&
          h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => { manualYearRef.current = true; setYear('2026') } }, isZh ? '回看 2026 汇算' : 'Back to 2026'),
        h(
          'label',
          { className: 'ftx-chip', style: { gap: 6 } },
          h('small', null, isZh ? '主体' : 'Entity'),
          h(
            'select',
            { value: entityKey, onChange: (e) => setEntityKey(e.target.value), 'aria-label': '筛选年度主体', style: { border: 'none', background: 'transparent', color: 'var(--ftx-ink)', fontSize: 13, fontWeight: 500, outline: 'none', cursor: 'pointer', maxWidth: 220 } },
            h('option', { value: '' }, t.annualAllEntities),
            ...entities.map((ent) => {
              const dupLabel = (entityLabelCounts.get(ent.entityLabel) || 0) > 1
              return h('option', { key: ent.entityKey, value: ent.entityKey }, `${ent.entityLabel}${dupLabel ? ` [${ent.entityKey}]` : ''}${ent.ownershipStatus === 'unclaimed' ? ' [待认领]' : ''} (${ent.snapshotCount})`)
            }),
          ),
        ),
      ),
      h(
        'div',
        { className: 'ftx-scope-ops' },
        h('button', { type: 'button', className: 'ftx-btn-sec', disabled: busy, onClick: () => loadAnnual(year, entityKey) }, busy ? '刷新中…' : t.annualRefresh),
        h(
          'button',
          { type: 'button', className: 'ftx-btn-pri', disabled: exporting || !summary, onClick: () => setExportMenuOpen((v) => !v) },
          isZh ? '导出年度核对单' : 'Export annual',
          h(Icon, { kind: 'chevDown', size: 14 }),
        ),
        exportMenuOpen && summary &&
          h(
            'div',
            { className: 'ftx-menu', role: 'menu' },
            h('button', { type: 'button', className: 'ftx-menu-item', onClick: () => { setExportMenuOpen(false); handleExportAnnual('html') } }, h('span', null, t.annualExportHtml), h('small', { style: { color: 'var(--ftx-weak)' } }, 'HTML')),
            h('button', { type: 'button', className: 'ftx-menu-item', onClick: () => { setExportMenuOpen(false); handleExportAnnual('md') } }, h('span', null, t.annualExportMd), h('small', { style: { color: 'var(--ftx-weak)' } }, 'MD')),
            h('label', { className: 'ftx-menu-chk' }, h('input', { type: 'checkbox', checked: includeAppendix, onChange: (e) => setIncludeAppendix(e.target.checked) }), '导出时附带参考指引附页'),
          ),
      ),
    ),
    // 结论条（第 9 节：距 2027-01-31 报送还有 N 天 + 自检通过项数）
    h(
      'section',
      { className: 'ftx-card ftx-hero' },
      h('div', { className: `ftx-hero-ico${cards.length > 0 && passedCards === cards.length ? ' ok' : ' info'}` }, h(Icon, { kind: cards.length > 0 && passedCards === cards.length ? 'check' : 'calendar', size: 16 })),
      h(
        'div',
        { className: 'ftx-hero-copy' },
        h('h2', { className: 'ftx-hero-title' }, past ? (isZh ? '报送节点 ' : 'Filing ') : (isZh ? '离 ' : 'Filing '), h('span', { className: 'ftx-nowrap ftx-num' }, targetDate), past ? (isZh ? ' 已过' : ' has passed') : isZh ? ` 报送还有 ${annualDeadline.daysLeft} 天` : ` in ${annualDeadline.daysLeft} days`),
        h('p', { className: 'ftx-hero-sub' }, summary ? (isZh ? `${summary.scopeLabel}，三地报送自检已通过 ${passedCards} / ${cards.length || 3} 项` : `${summary.scopeLabel} · ${passedCards} / ${cards.length || 3} jurisdiction checks passed`) : (isZh ? '按自然年汇总 Q1–Q4 归档与全球三地报送自检' : 'Calendar-year Q1–Q4 summary and 3-jurisdiction filing check')),
      ),
    ),
    err && h('div', { className: 'ftx-notice' }, h('div', { className: 'ftx-notice-row' }, h(Icon, { kind: 'alert', size: 16 }), h('span', null, err))),
    infoMsg && h('div', { className: 'ftx-tip', style: { background: 'var(--ftx-ok-bg)', borderColor: 'var(--ftx-ok-line)', color: 'var(--ftx-ok)' } }, h(Icon, { kind: 'check', size: 15 }), h('span', null, infoMsg)),
    summary?.mixingProtectionWarning && h('div', { className: 'ftx-notice' }, h('div', { className: 'ftx-notice-row' }, h(Icon, { kind: 'alert', size: 16 }), h('span', null, summary.mixingProtectionWarning))),
    summary?.unclaimedWarning && h('div', { className: 'ftx-notice' }, h('div', { className: 'ftx-notice-row' }, h(Icon, { kind: 'alert', size: 16 }), h('span', null, summary.unclaimedWarning))),
    // 年度 4 张数字卡
    summary?.annual &&
      h(
        'section',
        { className: 'ftx-kpi-grid' },
        ...[
          { key: 'gross', label: `${year} 全年参考毛额`, val: money(summary.annual.grossCny), badge: 'ref', note: `按 ${year} 自然年已归档月份的平台报送参考毛额累加汇总（${summary.scopeLabel}），不直接作为正式纳税申报额。` },
          { key: 'net', label: `${year} 全年净销售额`, val: money(summary.annual.netSalesCny), badge: 'sure', note: `按 ${year} 自然年已归档月份的合并净销售额累加汇总，用于核对 500 万滚动登记线与年度营收。` },
          { key: 'payout', label: `${year} 平台放款`, val: money(summary.annual.payoutCny), badge: 'sure', note: `按 ${year} 自然年已归档月份的销售平台实际放款累加汇总。` },
          { key: 'bank', label: `${year} 银行回单实收`, val: money(summary.annual.stage3BankReceivedCny), badge: 'sure', note: `仅统计 ${year} 自然年已归档月份中经国内对公银行回单法定 5 键核销的实收金额。` },
        ].map((c) =>
          h(
            'div',
            { key: c.key, className: 'ftx-kpi' },
            h('div', { className: 'ftx-kpi-lbl' }, c.label),
            h('div', { className: 'ftx-kpi-val' }, c.val),
            h('div', { className: 'ftx-kpi-foot' }, h(ConfidenceBadge, { kind: c.badge, isZh }), h('button', { type: 'button', className: 'ftx-link', onClick: () => setSourceCard(c) }, '来源', h(Icon, { kind: 'chevRight', size: 14 }))),
          ),
        ),
      ),
    // 月度归档条与 Q1-Q4 表格
    summary &&
      h(
        'section',
        { className: 'ftx-card' },
        h('div', { className: 'ftx-card-hd' }, h('h2', null, `${year} 年 Q1–Q4 季度汇总`), summary.missingMonthsNote && h('span', { style: { fontSize: 13, color: summary.missingMonthsCount > 0 ? 'var(--ftx-p1-fg)' : 'var(--ftx-ok)', fontWeight: 600 } }, summary.missingMonthsNote)),
        Array.isArray(summary.monthlySeries) && summary.monthlySeries.length > 0 &&
          h(
            'div',
            { className: 'ftx-m-grid', style: { gridTemplateColumns: 'repeat(auto-fit, minmax(56px, 1fr))' } },
            ...summary.monthlySeries.map((m) =>
              h('span', { key: m.month, className: `ftx-m-cell${m.status === 'missing' ? ' miss' : ''}`, title: `${m.month}: ${m.status === 'missing' ? '缺档' : money(m.netSalesCny)}` }, m.status === 'missing' ? `${Number(m.month.slice(5))} 缺` : `${Number(m.month.slice(5))} 月`),
            ),
          ),
        h(
          'div',
          { style: { overflowX: 'auto' } },
          h(
            'table',
            { className: 'ftx-tbl' },
            h('thead', null, h('tr', null, h('th', null, '季度与汇总'), h('th', null, '报送参考毛额'), h('th', null, '净销售额'), h('th', null, '平台放款'), h('th', null, '结汇通道入账'), h('th', null, '银行回单实收'), h('th', null, '先处理 / 缺月'))),
            h(
              'tbody',
              null,
              ...quarters.map((q) => {
                const emptyQ = q.missingMonths?.length === 3 && Number(q.grossCny || 0) === 0 && Number(q.netSalesCny || 0) === 0 && Number(q.payoutCny || 0) === 0
                return h(
                  'tr',
                  { key: q.quarter },
                  h('td', null, h('strong', null, q.label || q.quarter)),
                  h('td', null, emptyQ ? '—' : money(q.grossCny)),
                  h('td', null, emptyQ ? '—' : money(q.netSalesCny)),
                  h('td', null, emptyQ ? '—' : money(q.payoutCny)),
                  h('td', null, money(q.stage2WalletInboundCny)),
                  h('td', null, money(q.stage3BankReceivedCny)),
                  h('td', { style: { color: (q.p0Count > 0 || q.missingMonths?.length > 0) ? 'var(--ftx-p1-fg)' : 'var(--ftx-ok)' } }, `P0: ${q.p0Count || 0} / 缺 ${q.missingMonths?.length || 0} 月`),
                )
              }),
              summary.annual &&
                h(
                  'tr',
                  { style: { fontWeight: 700, background: 'var(--ftx-card-sub)' } },
                  h('td', null, h('strong', null, `${year} 全年合计${summary.annual.referenceOnly ? '（参考）' : ''}`)),
                  h('td', null, money(summary.annual.grossCny)),
                  h('td', null, money(summary.annual.netSalesCny)),
                  h('td', null, money(summary.annual.payoutCny)),
                  h('td', null, money(summary.annual.stage2WalletInboundCny)),
                  h('td', null, money(summary.annual.stage3BankReceivedCny)),
                  h('td', null, `P0: ${summary.annual.p0Count || 0} / 缺 ${summary.annual.missingMonthCount || 0} 月`),
                ),
            ),
          ),
        ),
      ),
    // 全球三地报送自检卡
    cards.length > 0 &&
      h(
        'section',
        { className: 'ftx-card' },
        h('div', { className: 'ftx-card-hd' }, h('h2', null, `${summary?.deadlineDate || `${(Number(year) || 2026) + 1}-01-31`} 全球三地报送自检卡`), h('span', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, '中国 810 号令、欧盟 DAC7、美国 1099-K')),
        h(
          'div',
          { className: 'ftx-juris-grid' },
          ...cards.map((card) => {
            const st = STATUS_BADGE[card.status] || STATUS_BADGE.pending
            const queryHint = card.jurisdiction === 'CN' ? '810号令 四层口径' : card.jurisdiction === 'EU' ? 'DAC7 欧盟报送' : '1099-K W-8BEN-E'
            const cardAlerts = Array.isArray(card.alerts) ? card.alerts : []
            const cardGaps = Array.isArray(card.dataGaps) ? card.dataGaps : []
            const showStateBadge = card.id === 'us_1099k' && card.metrics?.stateThresholdWarning === true
            return h(
              'article',
              { key: card.id, className: `ftx-juris-card${card.status === 'danger' ? ' danger' : card.status === 'ok' ? ' ok' : ''}` },
              h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 } }, h('strong', { style: { fontSize: 14 } }, card.title), h('span', { className: `ftx-sev ${st.cls}` }, isZh ? st.zh : st.en)),
              h('div', { className: 'ftx-num', style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `${card.policyRef || ''}，截止 ${card.deadline || `${(Number(year) || 2026) + 1}-01-31`}`),
              h('div', { style: { fontSize: 13, color: 'var(--ftx-ink)' } }, card.summary),
              cardGaps.length > 0 && h('div', { className: 'ftx-tip', style: { background: 'var(--ftx-p1-bg)', borderColor: 'var(--ftx-p1-line)', color: 'var(--ftx-p1-fg)', fontSize: 12 } }, h('strong', null, '资料缺口：'), cardGaps.join('；')),
              showStateBadge && h('div', { style: { fontSize: 12, fontWeight: 600, color: 'var(--ftx-p1-fg)' } }, '州级提醒：美国部分州 1099-K 门槛低至 $600（MD/MA/VT/VA）或 $1,000（IL/NJ），建议逐州核对。'),
              cardAlerts.length > 0 && h('ul', { style: { margin: 0, paddingInlineStart: 18, fontSize: 12, color: 'var(--ftx-p0-fg)' } }, ...cardAlerts.map((item, idx) => h('li', { key: `a-${idx}` }, item))),
              Array.isArray(card.checklist) && card.checklist.length > 0 && h('ul', { style: { margin: 0, paddingInlineStart: 18, fontSize: 12, color: 'var(--ftx-mut)' } }, ...card.checklist.map((item, idx) => h('li', { key: `c-${idx}` }, item))),
              typeof onOpenIma === 'function' && h('button', { type: 'button', className: 'ftx-link', style: { alignSelf: 'flex-start', marginTop: 'auto' }, onClick: () => onOpenIma(queryHint) }, t.imaQuickBtn, h('span', { className: 'ftx-badge net', style: { marginLeft: 4 } }, t.netTag)),
            )
          }),
        ),
        summary?.crossEntityMixed && byEntity.length > 1 &&
          h(
            'div',
            { style: { overflowX: 'auto' } },
            h(
              'table',
              { className: 'ftx-tbl' },
              h('thead', null, h('tr', null, h('th', null, '独立法人主体（分主体判定）'), h('th', null, '全年净额'), h('th', null, '中国 810'), h('th', null, '欧盟 DAC7'), h('th', null, '美国 1099-K'))),
              h(
                'tbody',
                null,
                ...byEntity.map((ent) => {
                  const cnSt = STATUS_BADGE[ent.threeJurisdictions?.china810?.status] || STATUS_BADGE.pending
                  const euSt = STATUS_BADGE[ent.threeJurisdictions?.euDac7?.status] || STATUS_BADGE.not_applicable
                  const usSt = STATUS_BADGE[ent.threeJurisdictions?.us1099k?.status] || STATUS_BADGE.not_applicable
                  return h('tr', { key: ent.entityKey }, h('td', null, h('strong', null, ent.entityLabel), h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)', marginLeft: 6 } }, `[${ent.entityKey}]`)), h('td', null, money(ent.annual?.netSalesCny)), h('td', null, isZh ? cnSt.zh : cnSt.en), h('td', null, isZh ? euSt.zh : euSt.en), h('td', null, isZh ? usSt.zh : usSt.en))
                }),
              ),
            ),
          ),
      ),
    // 主体重分配与 SHA-256 备份恢复
    h(
      'div',
      { className: 'ftx-lower' },
      h(
        'section',
        { className: 'ftx-card' },
        h('div', { className: 'ftx-card-hd' }, h('h2', null, t.annualReassignTitle), h('span', { className: 'ftx-num', style: { fontSize: 13, color: 'var(--ftx-mut)' } }, `${displayArchives.length} 份`)),
        reassignTarget &&
          h(
            'div',
            { className: 'ftx-stage3-panel', role: 'region', 'aria-label': '主体重分配表单' },
            h('div', { style: { fontSize: 13, fontWeight: 600 } }, `重分配快照：${reassignTarget.month}，${reassignTarget.entityLabel || reassignTarget.entityName || '待认领'}，${reassignTarget.storeScope || ''}`),
            h(
              'div',
              { style: { display: 'flex', flexWrap: 'wrap', gap: 8 } },
              h('input', { type: 'text', className: 'ftx-input', style: { flex: '1 1 150px' }, value: reassignEntity, placeholder: '目标法人/公司主体名称', onChange: (e) => { setReassignEntity(e.target.value); setReassignConflict(null) } }),
              h('input', { type: 'text', className: 'ftx-input', style: { flex: '1 1 140px' }, value: reassignEntityKey, 'aria-label': '目标主体唯一编码', placeholder: '主体唯一编码/信用代码（可选）', onChange: (e) => { setReassignEntityKey(e.target.value); setReassignConflict(null) } }),
              h('input', { type: 'text', className: 'ftx-input', style: { flex: '1 1 130px' }, value: reassignShop, placeholder: '店铺/范围（可选）', onChange: (e) => { setReassignShop(e.target.value); setReassignConflict(null) } }),
              h('input', { type: 'number', min: 0, step: 1, className: 'ftx-input', style: { flex: '1 1 120px' }, value: reassignEuOrders, 'aria-label': '补录欧盟订单笔数', placeholder: '补录欧盟订单数（可选）', onChange: (e) => setReassignEuOrders(e.target.value) }),
              h('input', { type: 'number', min: 0, step: 1, className: 'ftx-input', style: { flex: '1 1 120px' }, value: reassignUsTxns, 'aria-label': '补录美国交易笔数', placeholder: '补录美国交易笔数（可选）', onChange: (e) => setReassignUsTxns(e.target.value) }),
            ),
            reassignConflict
              ? isRevisionConflict
                ? h(
                    'div',
                    { className: 'ftx-notice' },
                    h('div', null, '该归档快照版本已过期（可能已在别处更新），请刷新最新数据后再提交。'),
                    h('div', { style: { display: 'flex', gap: 8 } }, h('button', { type: 'button', className: 'ftx-btn-sm on', disabled: busy, onClick: async () => { setReassignConflict(null); setReassignTarget(null); await loadAnnual(year, entityKey) } }, '刷新最新数据'), h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => setReassignConflict(null) }, '取消')),
                  )
                : h(
                    'div',
                    { className: 'ftx-notice' },
                    h('div', null, `目标主体、店铺和月份已存在冲突归档（${reassignConflict.conflicts?.length || 1} 份）。确认覆盖现有归档吗？`),
                    h('div', { style: { display: 'flex', gap: 8 } }, h('button', { type: 'button', className: 'ftx-btn-sm on', disabled: reassignBusy, onClick: () => submitReassign(true) }, '确认强制覆盖 (force)'), h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => setReassignConflict(null) }, '取消')),
                  )
              : h('div', { style: { display: 'flex', gap: 8 } }, h('button', { type: 'button', className: 'ftx-btn-sm on', disabled: reassignBusy || !reassignEntity.trim(), onClick: () => submitReassign(false) }, reassignBusy ? '提交中…' : '提交认领 / 重分配'), h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => { setReassignTarget(null); setReassignConflict(null) } }, '取消')),
          ),
        displayArchives.length === 0
          ? h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, `当前筛选范围（${year} 年${entityKey ? `，${entityKey}` : ''}）尚无历史归档，可在「账单体检」页核对完成后归档。`)
          : h(
              'div',
              { style: { display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 240, overflowY: 'auto' } },
              ...displayArchives.map((it) => {
                const ent = it.entityLabel || it.entityName || '待认领'
                const isUnclaimed = it.ownershipStatus === 'unclaimed' || ent === '待认领'
                return h(
                  'div',
                  { key: it.id, className: 'ftx-kv', style: { alignItems: 'center' } },
                  h('div', { className: 'ftx-hist-text', style: { display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' } }, h('span', { className: 'ftx-sev ftx-num' }, String(it.month || '')), h('span', { className: `ftx-sev ${isUnclaimed ? 'p0' : ''}` }, ent), h('strong', null, it.shopLabel || it.storeScope || it.label), h('b', { className: 'ftx-num' }, money(it.netSalesCny))),
                  h('button', { type: 'button', className: `ftx-btn-sm${isUnclaimed ? ' on' : ''}`, onClick: () => openReassign(it) }, t.annualReassignBtn),
                )
              }),
            ),
      ),
      h(
        'section',
        { className: 'ftx-card' },
        h('div', { className: 'ftx-card-hd' }, h('h2', null, t.annualBackupTitle)),
        h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, '导出带 SHA-256 完整性校验的归档 JSON 备份；导入时自动校验防损坏，支持跳过或覆盖合并恢复。'),
        h(
          'div',
          { style: { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' } },
          h('button', { type: 'button', className: 'ftx-btn-sec', disabled: backupBusy, onClick: handleExportBackup }, h(Icon, { kind: 'download', size: 15 }), t.annualBackupExport),
          h(
            'select',
            { value: importMode, onChange: (e) => setImportMode(e.target.value), className: 'ftx-input', 'aria-label': '备份导入模式' },
            h('option', { value: 'merge_skip' }, '合并并跳过已有归档'),
            h('option', { value: 'merge_overwrite' }, '合并并覆盖同档归档'),
          ),
          h(
            'label',
            { className: 'ftx-btn-sec' },
            h(Icon, { kind: 'upload', size: 15 }),
            h('span', null, backupBusy ? '处理中…' : t.annualBackupImport),
            h('input', { type: 'file', accept: '.json,application/json', 'aria-label': '选择备份文件', style: { display: 'none' }, onChange: (e) => { const f = e.target.files?.[0]; if (f) handleImportBackupFile(f); e.target.value = '' } }),
          ),
        ),
        backupMsg && h('div', { style: { fontSize: 13, fontWeight: 600, color: 'var(--ftx-ok)' } }, backupMsg),
      ),
    ),
    h(
      'div',
      { className: 'ftx-foot' },
      h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 6 } }, h('i', { className: 'ftx-dot' }), '归档与备份均存于本机 · 不同主体不自动混算'),
      h('span', { className: 'ftx-num' }, '结果供人工核查'),
    ),
    sourceCard &&
      h(
        SideDrawer,
        { open: true, title: `${sourceCard.label} · 来源`, onClose: () => setSourceCard(null) },
        h('div', { className: 'ftx-kv' }, h('span', null, '当前数值'), h('strong', { className: 'ftx-num' }, sourceCard.val)),
        h('div', { className: 'ftx-kv' }, h('span', null, '口径类型'), h(ConfidenceBadge, { kind: sourceCard.badge, isZh })),
        h('div', { className: 'ftx-kv' }, h('span', null, '统计范围'), h('span', null, `${year} 年 · ${summary?.scopeLabel || '全部主体'}`)),
        h('div', { className: 'ftx-kv' }, h('span', null, '已归档月份'), h('span', { className: 'ftx-num' }, `${12 - (summary?.missingMonthsCount ?? 0)} / 12 个月`)),
        h('div', { style: { fontSize: 13, color: 'var(--ftx-ink)', lineHeight: 1.6 } }, h('strong', null, '口径说明：'), sourceCard.note),
      ),
  )
}
