// Tab 1: Calm Statement Check Workbench (Scheme C: 12 rules, 6 states, source drawer, check-off progress, threshold meters).

import { DEMO_FX, MAX_UPLOAD_FILES, MAX_UPLOAD_BYTES } from './constants.js'
import { callApi, contentFingerprint, downloadText, fileToBase64, getNextFilingDeadline, money, numericFxRates, useLatestRequest } from './api.js'
import { ConfidenceBadge, CoverageDetails, Icon, SideDrawer, ThresholdMeter } from './components.js'
import { renderStage3FundChainPanel } from './stage3_panel.js'
import { buildUnifiedIssues, renderCheckResultCard, renderOriginReconcilePanel } from './audit_tables.js'

const RESOLVED_STORE_KEY = 'dsh_fintax_resolved_issues_v1'
const NET_CONSENT_KEY = 'dsh_fintax_net_consent_v1'

function safeReadJson(key, fallback) {
  try {
    if (typeof localStorage === 'undefined') return fallback
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function safeWriteJson(key, value) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(value))
  } catch { /* ignore restricted storage */ }
}

function fmtWan(cny, isZh = true) {
  const n = Number(cny)
  if (!Number.isFinite(n)) return '—'
  if (isZh) {
    if (Math.abs(n) >= 10000) return `${(n / 10000).toFixed(1).replace(/\.0$/, '')} 万`
    return `¥${Math.round(n).toLocaleString()}`
  }
  return `¥${Math.round(n).toLocaleString()}`
}

function fmtSecLabel(elapsed, isZh = true) {
  const val = Number(elapsed)
  if (!Number.isFinite(val) || val <= 0) return isZh ? '不到 1 秒核完' : 'Done in <1s'
  const sec = val / 1000
  if (isZh) return sec < 1 ? '不到 1 秒核完' : `用时 ${Math.round(sec)} 秒`
  return sec < 1 ? 'Done in <1s' : `Done in ${Math.round(sec)}s`
}

function collectFailedFileNames(rawMsg, uploadedNames = [], coverage = null) {
  const names = []
  const failedFromCov = (coverage?.files || []).filter((f) => f.status !== 'parsed')
  for (const f of failedFromCov) {
    const idx = Number(f.fileIndex)
    const hit = Number.isSafeInteger(idx) && idx > 0 ? uploadedNames[idx - 1] : ''
    if (hit && !names.includes(hit)) names.push(hit)
  }
  if (!names.length) {
    const matches = String(rawMsg || '').match(/([A-Za-z0-9_\-\u4e00-\u9fa5.]+\.(?:csv|tsv|txt|xlsx|xlsm|zip))/gi) || []
    for (const m of matches) {
      if (!names.includes(m)) names.push(m)
    }
  }
  if (!names.length && uploadedNames.length > 0 && uploadedNames.length <= 5) {
    for (const n of uploadedNames) {
      if (n && !names.includes(n)) names.push(n)
    }
  }
  return names
}

// 空文件和重复文件不是格式问题，单独说明原因，避免让人去重新导出模板。
function describeSkippedFiles(uploadedNames = [], coverage = null, isZh = true) {
  const skipped = (coverage?.files || []).filter((f) => f.code === 'EMPTY_FILE' || f.code === 'DUPLICATE_FILE')
  const nameOf = (idx) => uploadedNames[Number(idx) - 1] || (isZh ? `第 ${idx} 份` : `file ${idx}`)
  return skipped.map((f) => f.code === 'EMPTY_FILE'
    ? (isZh ? `「${nameOf(f.fileIndex)}」是空文件。` : `"${nameOf(f.fileIndex)}" is empty.`)
    : (isZh
      ? `「${nameOf(f.fileIndex)}」和「${nameOf(f.duplicateOf)}」内容完全相同，只计入一次。`
      : `"${nameOf(f.fileIndex)}" is identical to "${nameOf(f.duplicateOf)}" and was counted once.`)).join('')
}

function friendlyParseError(rawMsg, uploadedNames = [], coverage = null, isZh = true) {
  const msg = String(rawMsg || '')
  const failedFiles = (coverage?.files || []).filter((f) => f.status !== 'parsed')
  if (failedFiles.length && failedFiles.every((f) => f.code === 'EMPTY_FILE')) {
    return describeSkippedFiles(uploadedNames, coverage, isZh) + (isZh ? '请重新导出账单后再导入。' : ' Export the statement again and re-import.')
  }
  const failedNames = collectFailedFileNames(msg, uploadedNames, coverage)
  const isFmtErr = /表头|未识别|无法识别|格式|模板|空/.test(msg)
  if (isFmtErr || !msg) {
    if (failedNames.length > 1) {
      return isZh
        ? `以下 ${failedNames.length} 份文件没认出来（${failedNames.join('、')}），可能是旧模板。请从平台后台重新导出 CSV 再拖进来。`
        : `${failedNames.length} files were not recognized (${failedNames.join(', ')}). Re-export raw CSV from your platform and drop again.`
    }
    const lead = failedNames.length === 1 ? (isZh ? `「${failedNames[0]}」` : `"${failedNames[0]}" `) : (isZh ? '这份文件' : 'This file ')
    return isZh
      ? `${lead}没认出来，可能是旧模板。从平台后台重新导出 CSV，再拖进来。`
      : `${lead}was not recognized. Re-export the raw CSV from your platform and drop it again.`
  }
  if (failedNames.length && !failedNames.some((n) => msg.includes(n))) {
    return `${failedNames.join('、')}：${msg}`
  }
  return msg
}

export function StatementRadarTab({ active = true, localResetNonce = 0, t, isZh = true, status, refreshStatus, onCopyText, copiedKey, onJumpToCalc, onOpenIma, onJumpToAnnual, onBatchChanged }) {
  const [dragging, setDragging] = useState(false)
  const [platform, setPlatform] = useState('auto')
  const [source, setSource] = useState(null)
  const [lastUploadedNames, setLastUploadedNames] = useState([])
  const [reportPayload, setReportPayload] = useState(null)
  const [cacheToken, setCacheToken] = useState(null)
  const [fxMap, setFxMap] = useState({})
  const fxEditVersion = useRef(0)
  const fxSaveLock = useRef(false)
  const [startFxSave] = useLatestRequest()
  const [fxSaving, setFxSaving] = useState(false)
  const [fxSaveMsg, setFxSaveMsg] = useState('')
  const [declaredCny, setDeclaredCny] = useState('')
  const [busy, setBusy] = useState(false)
  const [parseProgress, setParseProgress] = useState(null)
  const [err, setErr] = useState('')
  const [showErrDetail, setShowErrDetail] = useState(false)
  const [failedCoverage, setFailedCoverage] = useState(null)
  const [data, setData] = useState(null)
  const [startParse, invalidateParse] = useLatestRequest()
  const [startReportExport, invalidateReportExport] = useLatestRequest()
  const [reportExporting, setReportExporting] = useState(false)
  const [inputsChanged, setInputsChanged] = useState(false)
  const [sevFilter, setSevFilter] = useState('ALL')
  const [anomalyPage, setAnomalyPage] = useState(0)
  const [expandedGuideId, setExpandedGuideId] = useState(null)
  const [showDoneList, setShowDoneList] = useState(false)
  const [resolvedStore, setResolvedStore] = useState(() => safeReadJson(RESOLVED_STORE_KEY, {}))
  const [netConsent, setNetConsent] = useState(() => Boolean(safeReadJson(NET_CONSENT_KEY, false)))
  const [pendingNetQuery, setPendingNetQuery] = useState('')
  const [viewMode, setViewMode] = useState('auto') // auto | working | done
  const [activeDrawer, setActiveDrawer] = useState(null) // null | 'entity' | 'month' | 'fx' | 'files' | 'archive' | 'history' | 'net-consent' | 'source:xxx'
  const [exportMenuOpen, setExportMenuOpen] = useState(false)
  const [folds, setFolds] = useState({ more: false, chain: false, origin: false, declare: false })
  const [histState, setHistState] = useState({ history: [], rolling12m: null })
  const [historyRevision, setHistoryRevision] = useState(0)
  const [historyPage, setHistoryPage] = useState(0)
  const [pendingDeleteId, setPendingDeleteId] = useState('')
  const [historyError, setHistoryError] = useState('')
  const [startHistory, invalidateHistory] = useLatestRequest()
  const [startHistoryDelete] = useLatestRequest()
  const [startTrend, invalidateTrend] = useLatestRequest()
  const [startSnapshot, invalidateSnapshot] = useLatestRequest()
  const [snapSaving, setSnapSaving] = useState(false)
  const snapshotSaveLock = useRef(false)
  const [activeEntityFilter, setActiveEntityFilter] = useState('')
  const [snapEntity, setSnapEntity] = useState('')
  const [snapEntityKey, setSnapEntityKey] = useState('')
  const [snapDistinctNewEntity, setSnapDistinctNewEntity] = useState(false)
  const [snapKeyRenamed, setSnapKeyRenamed] = useState(false)
  const [snapKeyOwner, setSnapKeyOwner] = useState('')
  const [snapStore, setSnapStore] = useState('')
  const [snapVatType, setSnapVatType] = useState('unknown')
  const [snapCitMode, setSnapCitMode] = useState('unknown')
  const [snapZeroSales, setSnapZeroSales] = useState(false)
  const [snapConflict, setSnapConflict] = useState(null)
  const [snapLabel, setSnapLabel] = useState('')
  const [snapMonth, setSnapMonth] = useState('')
  const [snapMsg, setSnapMsg] = useState('')
  const [justArchivedMonth, setJustArchivedMonth] = useState('')
  const [includeAppendix, setIncludeAppendix] = useState(false)
  const fileInputRef = useRef(null)

  // 换一批账单就可能换了一家公司：上一家的主体、编码、纳税身份和已申报额都不能带过来。
  const resetBatchOwner = () => {
    setDeclaredCny('')
    setSnapEntity(''); setSnapEntityKey(''); setSnapDistinctNewEntity(false); setSnapKeyRenamed(false); setSnapKeyOwner('')
    setSnapVatType('unknown'); setSnapCitMode('unknown')
  }

  useEffect(() => {
    if (!localResetNonce) return
    invalidateParse(); invalidateReportExport(); invalidateSnapshot(); invalidateHistory(); invalidateTrend()
    setSource(null); setReportPayload(null); setCacheToken(null); setData(null)
    setBusy(false); setParseProgress(null); setReportExporting(false); setSnapSaving(false)
    setErr(''); setShowErrDetail(false); setFailedCoverage(null); setInputsChanged(false)
    setFxMap({}); fxEditVersion.current = 0; setFxSaveMsg(''); setDeclaredCny('')
    setSnapConflict(null); setSnapMsg(''); setSnapMonth(''); setSnapLabel(''); setJustArchivedMonth('')
    setActiveEntityFilter(''); setHistState({ history: [], rolling12m: null })
    setViewMode('auto'); setActiveDrawer(null); setExportMenuOpen(false)
    resetBatchOwner(); setSnapStore(''); setSnapZeroSales(false); setLastUploadedNames([])
    setResolvedStore({}); setNetConsent(false); setPendingNetQuery('')
    setHistoryRevision((prev) => prev + 1)
  }, [localResetNonce, invalidateParse, invalidateReportExport, invalidateSnapshot, invalidateHistory, invalidateTrend])

  useEffect(() => {
    if (fxEditVersion.current !== 0 || !status?.customFxRates) return
    setFxMap(numericFxRates(status.customFxRates))
  }, [status?.customFxRates])

  const refreshHistory = useCallback(() => {
    invalidateHistory()
    setHistoryRevision((previous) => previous + 1)
  }, [invalidateHistory])

  useEffect(() => {
    if (!active) return
    const request = startHistory()
    const qs = activeEntityFilter ? `?entity=${encodeURIComponent(activeEntityFilter)}` : ''
    setHistoryError('')
    callApi(`/history${qs}`, { signal: request.signal }).then((res) => {
      if (!request.isCurrent()) return
      setHistState({ entity: activeEntityFilter, history: res.history || [], rolling12m: res.rolling12m || null })
    }).catch((e) => {
      if (request.isCurrent()) setHistoryError(`读取归档失败：${e.message}`)
    })
  }, [active, activeEntityFilter, historyRevision, startHistory])

  const selectEntity = (entity) => {
    invalidateHistory(); invalidateTrend(); setActiveEntityFilter(entity); setHistoryPage(0)
  }

  const markInputsChanged = () => {
    invalidateParse(); invalidateReportExport(); invalidateSnapshot()
    setReportExporting(false); setSnapSaving(false); setBusy(false); setParseProgress(null)
    setCacheToken(null)
    setInputsChanged(Boolean(source || data))
    setSnapConflict(null); setSnapMsg('')
  }

  const beginParse = (progressObj = null) => {
    invalidateReportExport(); setReportExporting(false)
    invalidateSnapshot(); setSnapSaving(false)
    setData(null); setReportPayload(null); setCacheToken(null)
    setBusy(true); setParseProgress(progressObj); setErr(''); setShowErrDetail(false); setFailedCoverage(null)
    setSnapMsg(''); setSnapConflict(null); setInputsChanged(false); setViewMode('auto'); setExportMenuOpen(false)
    return startParse()
  }

  const runParse = async (batch, options = {}) => {
    const { request = beginParse(), declared = declaredCny, isNew = false, confirmFx = false } = options
    try {
      const fxRates = numericFxRates(batch.demo ? { ...DEMO_FX, ...fxMap } : fxMap)
      const declNum = declared !== '' && Number.isFinite(Number(declared)) ? Number(declared) : undefined
      const payload = {
        platform, fxRates, fxConfirmed: Boolean(batch.demo) || confirmFx, declaredVatSalesCny: declNum,
        ...(batch.demo ? { demo: batch.demo } : { files: batch.files }),
      }
      const res = await callApi('/parse', {
        method: 'POST', body: JSON.stringify({ ...payload, reportFormat: 'data' }),
        timeout: 45000, signal: request.signal,
      })
      if (!request.isCurrent()) return
      setData(res)
      setReportPayload(payload)
      setCacheToken(typeof res?.cacheToken === 'string' && res.cacheToken ? res.cacheToken : null)
      setSevFilter('ALL'); setAnomalyPage(0); setExpandedGuideId(null)
      setFolds((prev) => ({ ...prev, chain: false, origin: false, declare: false }))
      if (!isNew) return
      const summaries = res.summaries || []
      const plats = [...new Set(summaries.map((s) => s.platform).filter(Boolean))]
      const sales = summaries.filter((s) => s.role !== 'settlement_wallet' && s.role !== 'bank_receipt')
      const salesPlats = [...new Set(sales.map((s) => s.platform).filter(Boolean))]
      const periods = new Set((sales.length ? sales : summaries).map((s) => s.period))
      const period = periods.values().next().value
      const firstPeriod = periods.size === 1 && /^\d{4}-(?:0[1-9]|1[0-2])$/.test(period) ? period : ''
      setSnapMonth(res.archiveMonth || firstPeriod)
      setSnapStore((salesPlats.length ? salesPlats : plats).join('+'))
      setSnapLabel(`${firstPeriod} ${plats.join('+')} 月结核对`.trim())
      setSnapZeroSales(false)
    } catch (e) {
      if (request.isCurrent()) {
        if (isNew) setSource(null)
        setErr(e.message || '无法识别文件表头')
        setFailedCoverage(e.data?.coverage || null)
      }
    } finally {
      if (request.isCurrent()) { setBusy(false); setParseProgress(null) }
    }
  }

  const handlePersistFxRates = async (reset) => {
    if (fxSaveLock.current) return
    const request = startFxSave()
    const draftVersion = ++fxEditVersion.current
    fxSaveLock.current = true; setFxSaving(true); setFxSaveMsg('')
    try {
      const res = await callApi('/settings', {
        method: 'POST', signal: request.signal,
        body: JSON.stringify({ customFxRates: reset ? null : numericFxRates(fxMap) }),
      })
      if (!request.isCurrent()) return
      refreshStatus(res)
      if (fxEditVersion.current !== draftVersion) { setFxSaveMsg('已更新默认汇率，保留当前未保存输入'); return }
      if (reset) { markInputsChanged(); setFxMap({}) }
      setFxSaveMsg(reset ? '已清除保存的汇率' : '已保存为默认汇率')
    } catch (e) {
      if (request.isCurrent()) setFxSaveMsg(`保存失败：${e.message}`)
    } finally {
      fxSaveLock.current = false
      if (request.isCurrent()) setFxSaving(false)
    }
  }

  const handleExportTrendReport = async () => {
    const request = startTrend()
    setExportMenuOpen(false)
    try {
      const qs = activeEntityFilter ? `?entity=${encodeURIComponent(activeEntityFilter)}` : ''
      const res = await callApi(`/history/report${qs}`, { signal: request.signal })
      if (request.isCurrent() && res?.reportHtml) downloadText(res.reportHtml, '跨境财税12个月趋势月报.html', 'text/html;charset=utf-8')
    } catch (e) {
      if (request.isCurrent()) setErr(`导出趋势月报失败：${e.message}`)
    }
  }

  const handleFiles = async (fileList) => {
    const arr = Array.from(fileList || [])
    if (!arr.length) return
    setLastUploadedNames(arr.map((f) => f.name).filter(Boolean))
    const request = beginParse({ idx: 1, total: arr.length, name: arr[0].name })
    setSource(null)
    resetBatchOwner()
    onBatchChanged?.()
    if (activeEntityFilter) selectEntity('')
    if (arr.length > MAX_UPLOAD_FILES || arr.reduce((sum, file) => sum + file.size, 0) > MAX_UPLOAD_BYTES) {
      setErr(`本次选择 ${arr.length} 份账单，超过单批 24 份或 20 MiB 上限。尚未读取任何文件，请分批选择。`)
      setBusy(false); setParseProgress(null); return
    }
    try {
      const encoded = []
      for (let i = 0; i < arr.length; i++) {
        const f = arr[i]
        setParseProgress({ idx: i + 1, total: arr.length, name: f.name })
        encoded.push({ name: f.name, dataBase64: await fileToBase64(f, request.signal) })
      }
      if (!request.isCurrent()) return
      const batch = { files: encoded, fingerprint: contentFingerprint(encoded) }
      setSource(batch)
      await runParse(batch, { request, declared: '', isNew: true })
    } catch (e) {
      if (request.isCurrent()) { setErr(e.message); setBusy(false); setParseProgress(null) }
    }
  }

  const handleDemo = async (modeKey = 'v9') => {
    setLastUploadedNames([])
    const batch = { demo: modeKey }
    setSource(batch)
    resetBatchOwner()
    onBatchChanged?.()
    const presetDeclared = modeKey === 'v7' ? '330000' : modeKey === 'v9' ? '400000' : '580000'
    setDeclaredCny(presetDeclared)
    const request = beginParse(modeKey === 'v9' ? { idx: 1, total: 7, name: 'Amazon_US_2026-11.csv' } : null)
    await runParse(batch, { request, declared: presetDeclared, isNew: true, confirmFx: true })
  }

  const handleExportReport = async (format) => {
    if (!canExport || reportExporting) return
    setExportMenuOpen(false)
    const request = startReportExport()
    const fields = { html: 'reportHtml', csv: 'anomaliesCsv', md: 'reportMd' }
    const names = { html: '跨境月结核对单.html', csv: '财务明细核对清单.csv', md: '跨境月结核对单.md' }
    const mime = { html: 'text/html', csv: 'text/csv', md: 'text/markdown' }
    // 同月的两家公司会导出同名文件，填了主体就写进文件名；示例单独标明。
    const owner = source?.demo ? (isZh ? '示例' : 'demo') : snapEntity.trim().replace(/[\\/:*?"<>|\p{Cc}\p{Cf}]/gu, '').slice(0, 40).trim()
    const withOwner = (name) => (owner ? name.replace(/(\.[a-z]+)$/i, `-${owner}$1`) : name)
    setReportExporting(true)
    try {
      if (cacheToken) {
        try {
          const cachedRes = await callApi('/parse/export', {
            method: 'POST', timeout: 30000, signal: request.signal,
            body: JSON.stringify({ cacheToken, format, includeResourceAppendix: includeAppendix }),
          })
          if (!request.isCurrent()) return
          if (typeof cachedRes?.content === 'string') {
            downloadText(cachedRes.content, withOwner(cachedRes.filename || names[format]), cachedRes.mimeType || `${mime[format]};charset=utf-8`)
            return
          }
        } catch (cacheErr) {
          if (!request.isCurrent()) return
          if (cacheErr?.status === 404 || cacheErr?.data?.error === 'CACHE_EXPIRED') setCacheToken(null)
          else throw cacheErr
        }
      }
      const res = await callApi('/parse', {
        method: 'POST', timeout: 45000, signal: request.signal,
        body: JSON.stringify({ ...reportPayload, reportFormat: format, includeResourceAppendix: includeAppendix }),
      })
      if (!request.isCurrent()) return
      if (typeof res?.cacheToken === 'string' && res.cacheToken) setCacheToken(res.cacheToken)
      const content = res?.[fields[format]]
      if (typeof content !== 'string') throw new Error('服务未返回导出内容')
      downloadText(content, withOwner(names[format]), `${mime[format]};charset=utf-8`)
    } catch (e) {
      if (request.isCurrent()) setErr(`导出失败：${e.message}`)
    } finally {
      if (request.isCurrent()) setReportExporting(false)
    }
  }

  const normalizedEntity = (name) => String(name || '待认领').trim().toLowerCase().replace(/\s+/g, ' ')

  const findKeyOwner = (entries, name, key) => {
    if (!String(key).trim() || !String(name).trim()) return ''
    const labels = (entries || []).filter((it) => it.ownershipStatus === 'claimed' && normalizedEntity(it.entityKey) === normalizedEntity(key))
      .map((it) => it.entityLabel || it.entityName || '').filter(Boolean)
    return labels.length && !labels.some((label) => normalizedEntity(label) === normalizedEntity(name)) ? labels[0] : ''
  }

  const handleSaveSnapshot = async (conflictMode = 'check', target = null) => {
    if (!canArchive || snapshotSaveLock.current) return
    const trimmedName = snapEntity.trim()
    const trimmedKey = snapEntityKey.trim()
    if (trimmedName && trimmedName !== '待认领' && !trimmedKey) {
      const normDesired = normalizedEntity(trimmedName)
      const matchedKeys = new Set(
        (histState.history || [])
          .filter((it) => it.ownershipStatus === 'claimed' && it.entityKey && it.entityKey !== 'unclaimed' &&
            normalizedEntity(it.entityLabel || it.entityName) === normDesired)
          .map((it) => it.entityKey),
      )
      if (snapDistinctNewEntity || matchedKeys.size > 1 || (matchedKeys.size === 1 && [...matchedKeys][0] !== normDesired)) {
        setSnapMsg('失败：已存在同名独立主体或勾选了新建同名法人，请点击复用已有主体编码或填写统一社会信用代码（entityKey）后再归档')
        return
      }
    }
    const request = startSnapshot()
    snapshotSaveLock.current = true; setSnapSaving(true); setSnapMsg('')
    try {
      if (trimmedKey && !snapKeyRenamed) {
        // 列表可能正按某一家筛选，核对编码要看全部归档。
        const entries = activeEntityFilter ? (await callApi('/history', { signal: request.signal })).history : histState.history
        if (!request.isCurrent()) return
        const owner = findKeyOwner(entries, trimmedName, trimmedKey)
        if (owner) {
          setSnapKeyOwner(owner)
          setSnapMsg(`失败：编码 ${trimmedKey} 已归在「${owner}」名下。请改用本公司的编码；确实是同一家公司改名，请先勾选确认`)
          return
        }
      }
      const plats = [...new Set((data.summaries || []).map((s) => s.platform).filter(Boolean))]
      const res = await callApi('/history', {
        method: 'POST', signal: request.signal,
        body: JSON.stringify({
          archiveToken: data.archiveToken, month: snapMonth, entityName: trimmedName || '待认领',
          ...(trimmedKey ? { entityKey: trimmedKey } : {}),
          ...(snapDistinctNewEntity ? { distinctNewEntity: true } : {}),
          storeScope: snapStore.trim() || plats.join('+'), vatTaxpayerType: snapVatType, citAssessedMode: snapCitMode,
          zeroSalesConfirmed: snapZeroSales, conflictMode,
          ...(target ? { targetId: target.id, expectedRevision: target.revision } : {}),
          filterEntity: activeEntityFilter, label: snapLabel,
        }),
      })
      if (!request.isCurrent()) return
      setSnapConflict(null)
      setData((current) => ({ ...current, archiveToken: undefined }))
      setJustArchivedMonth(snapMonth)
      refreshHistory()
      setSnapMsg(res.deduplicated ? '已覆盖更新原档' : conflictMode === 'append' ? '已作为补充另存' : '本月已归档')
    } catch (e) {
      if (!request.isCurrent()) return
      if (e.status === 409 && e.data?.conflict) {
        const isRev = e.data.code === 'REVISION_CONFLICT' || e.data.conflictType === 'revision_conflict' || e.data.reason === 'revision_mismatch'
        const candidates = e.data.candidates?.length ? e.data.candidates : [e.data.existing].filter(Boolean)
        setSnapConflict(candidates.length ? {
          candidates,
          targetId: (!isRev && candidates.length === 1) ? candidates[0].id : '',
          conflictType: isRev ? 'revision_conflict' : 'source_key_collision',
        } : null)
        if (isRev) refreshHistory()
        setSnapMsg(candidates.length ? '' : '原归档已不存在，请重新提交。')
      } else {
        setSnapMsg(`失败：${e.message}`)
      }
    } finally {
      snapshotSaveLock.current = false
      if (request.isCurrent()) setSnapSaving(false)
    }
  }

  const handleDeleteSnapshot = async (id) => {
    const request = startHistoryDelete()
    try {
      const qs = activeEntityFilter ? `?entity=${encodeURIComponent(activeEntityFilter)}` : ''
      await callApi(`/history/${encodeURIComponent(id)}${qs}`, { method: 'DELETE', signal: request.signal })
      if (request.isCurrent()) refreshHistory()
    } catch (e) {
      if (request.isCurrent()) setErr(e.message)
    }
  }

  const confirmedFxRates = useMemo(() => {
    if (!data?.consolidated?.ready || data?.fxConfirmationNeeded || !reportPayload?.fxRates) return null
    if (!source?.demo && !reportPayload?.fxConfirmed) return null
    return reportPayload.fxRates
  }, [data, reportPayload, source])
  const unifiedIssues = useMemo(() => buildUnifiedIssues(data, confirmedFxRates, isZh), [data, confirmedFxRates, isZh])
  const batchKey = useMemo(() => {
    if (!data?.summaries?.length || !source) return ''
    // 两户的平台、月份、行数可能完全相同，须带上账单内容指纹，换客户后才不会沿用上一户的勾选。
    const batchId = source.demo ? `demo-${source.demo}` : source.fingerprint
    return [batchId, ...data.summaries.map((s) => `${s.platform || s.bankLabel}:${s.period}:${s.rawRowCount || 0}`)].join('|')
  }, [data, source])
  const resolvedSet = useMemo(() => new Set(Array.isArray(resolvedStore[batchKey]) ? resolvedStore[batchKey] : []), [resolvedStore, batchKey])
  const onToggleResolve = (issueId, isDone) => {
    if (!batchKey) return
    const next = new Set(resolvedSet)
    if (isDone) next.add(issueId)
    else next.delete(issueId)
    const nextStore = { ...resolvedStore, [batchKey]: [...next] }
    setResolvedStore(nextStore)
    safeWriteJson(RESOLVED_STORE_KEY, nextStore)
    if (isDone && unifiedIssues.length > 0 && next.size >= unifiedIssues.length) setViewMode('done')
  }

  const onAskSource = (queryText) => {
    if (typeof onOpenIma !== 'function') return
    if (!netConsent) {
      setPendingNetQuery(queryText)
      setActiveDrawer('net-consent')
      return
    }
    onOpenIma(queryText)
  }

  const totalRows = (data?.summaries || []).reduce((acc, s) => acc + (s.rawRowCount || 0), 0)
  const sheetCcys = [...new Set((data?.summaries || []).map((s) => s.currency).filter((c) => /^[A-Z]{3}$/.test(c) && c !== 'RMB' && c !== 'CNY'))]
  const activeCcys = data ? sheetCcys : [...new Set(['USD', 'EUR', 'GBP', 'AUD', 'MYR', 'SGD', ...Object.keys(fxMap)])]
  const r12 = histState.entity === activeEntityFilter ? histState.rolling12m : null
  const hasHistory = Boolean(r12?.snapshotCount || (histState?.history || []).length)
  const currentResult = Boolean(data && !busy && !inputsChanged)
  const hasPartialCoverage = data?.coverage?.complete === false
  const needsRecalc = Boolean(inputsChanged || (data?.fxConfirmationNeeded && !hasPartialCoverage))
  const canExport = Boolean(currentResult && reportPayload && !hasPartialCoverage && !data.fxConfirmationNeeded)
  const consTotals = data?.consolidated?.ready ? data.consolidated.totals : null
  const canArchive = Boolean(currentResult && consTotals && data.archiveToken && !data.fxConfirmationNeeded && !hasPartialCoverage && snapMonth)
  const fundChain = data?.consolidated?.fundChain || null
  const mixedSheets = data?.consolidated?.mixedCurrencySheets || []
  const isWalletOnly = Boolean(data?.summaries?.length && data.summaries.every((item) => item.role === 'settlement_wallet' || item.role === 'bank_receipt'))
  const resultIncomplete = Boolean(hasPartialCoverage || (data?.consolidated?.ready === false && !isWalletOnly))
  const thresholdsApplicable = Boolean(activeEntityFilter && r12?.thresholdApplicable === true)
  const matchingClaimedEntities = useMemo(() => {
    const trimmed = snapEntity.trim()
    if (!trimmed || normalizedEntity(trimmed) === normalizedEntity('待认领')) return []
    const normDesired = normalizedEntity(trimmed)
    const map = new Map()
    for (const it of histState.history || []) {
      const lbl = it.entityLabel || it.entityName || ''
      if (it.ownershipStatus === 'claimed' && it.entityKey && it.entityKey !== 'unclaimed' && normalizedEntity(lbl) === normDesired) {
        if (!map.has(it.entityKey)) map.set(it.entityKey, { entityKey: it.entityKey, entityLabel: lbl })
      }
    }
    return [...map.values()]
  }, [histState.history, snapEntity])
  // 编码决定归到哪家公司。同一编码配了不同名称，多半是上一家的编码没改。
  const keyOwnerName = findKeyOwner(histState.history, snapEntity, snapEntityKey) || snapKeyOwner
  const historyList = activeEntityFilter ? histState.history.filter((entry) => normalizedEntity(entry.entityName) === normalizedEntity(activeEntityFilter)) : histState.history
  const lastHistoryPage = Math.max(0, Math.ceil(historyList.length / 12) - 1)
  const visibleHistoryPage = Math.min(historyPage, lastHistoryPage)
  const currentTarget = snapConflict?.candidates.find((item) => item.id === snapConflict.targetId)
  const declDiag = data?.consolidated?.ready && !isWalletOnly ? data.consolidated.reconcile?.declarationDiagnosis : null
  const deadline = getNextFilingDeadline(r12?.deadlineDate)

  const primaryFxCcy = sheetCcys[0] || 'USD'
  const primaryFxVal = fxMap[primaryFxCcy] ?? (source?.demo ? DEMO_FX[primaryFxCcy] : status?.customFxRates?.[primaryFxCcy])
  const primaryFxLabel = primaryFxVal
    ? `${primaryFxCcy} ${Number(primaryFxVal).toFixed(2)}`
    : (isZh ? '待确认' : 'Unset')
  const displayEntity = activeEntityFilter || snapEntity.trim() || (isZh ? '全部主体' : 'All entities')
  const displayMonth = snapMonth
    ? (isZh ? `${snapMonth.slice(0, 4)} 年 ${Number(snapMonth.slice(5, 7))} 月` : snapMonth)
    : (histState.history[0]?.month ? `${isZh ? '上次 ' : 'Last '}${histState.history[0].month}` : (isZh ? '选择月份' : 'Select month'))

  const openIssues = unifiedIssues.filter((it) => !resolvedSet.has(it.id))
  const p0OpenCount = openIssues.filter((it) => it.sev === 'P0').length
  const showDoneScreen = Boolean(data && !busy && !needsRecalc && !hasPartialCoverage && data.consolidated?.ready !== false && (viewMode === 'done' || (viewMode === 'auto' && unifiedIssues.length > 0 && openIssues.length === 0)))
  const bankReviewText = (() => {
    const hasWallet = (data?.summaries || []).some((s) => s.role === 'settlement_wallet')
    const status = fundChain?.stage3?.stage3Status
    if (!(data?.summaries || []).some((s) => s.role === 'bank_receipt')) return isZh ? '未导入银行回单，资金到账未核对' : 'No bank receipts imported — receipt of funds not checked'
    if (status === 'matched') return isZh ? '银行回单已全部核销' : 'Bank receipts fully matched'
    if (status === 'partial') return isZh ? '银行回单只核销了一部分' : 'Bank receipts only partly matched'
    return hasWallet ? (isZh ? '银行回单已导入，尚未核销' : 'Bank receipts imported but not matched') : (isZh ? '银行回单已导入，缺结汇流水，未核销' : 'Bank receipts imported; no wallet statement to match against')
  })()
  const payoutKpiText = consTotals ? (consTotals.payoutEvidenceCount === 0 ? (isZh ? '待补凭证' : 'Evidence missing') : money(consTotals.payoutCny)) : null
  const rawAnomalyCount = (data?.summaries || []).reduce((acc, s) => acc + (s.anomalies?.length || 0), 0)

  const salesFileList = (data?.summaries || []).filter((s) => s.role !== 'settlement_wallet' && s.role !== 'bank_receipt')
  const feeRatio = consTotals && consTotals.grossCny > 0 ? `${((consTotals.feesCny / consTotals.grossCny) * 100).toFixed(1)}%` : ''
  const walletInboundTotal = fundChain && fundChain.stage2WalletInboundCny != null ? (Number(fundChain.stage2WalletInboundCny || 0) + Number(fundChain.stage2OtherInboundCny || 0)) : null

  const kpiCards = isWalletOnly
    ? [
        { key: 'w_in', label: isZh ? '结汇入账折合' : 'Wallet Inbound', value: walletInboundTotal != null ? money(walletInboundTotal) : '—', badge: 'ref', footLink: isZh ? '来源' : 'Source', formula: isZh ? '统计导入的结汇通道平台入账折合人民币，不计入销售收入。' : 'Converted wallet inbound from imported payout channels; excluded from sales.' },
        { key: 'w_corp', label: isZh ? '转出企业户' : 'Corporate Payout', value: fundChain?.stage3CorporateRepatriatedCny != null ? money(fundChain.stage3CorporateRepatriatedCny) : '—', badge: 'sure', footLink: isZh ? '来源' : 'Source', formula: isZh ? '按结汇通道提现至企业对公户的流水逐笔折算汇总。' : 'Sum of wallet withdrawals routed to corporate bank accounts.' },
        { key: 'w_fee', label: isZh ? '结汇通道手续费' : 'Wallet Fees', value: fundChain?.walletFeesCny != null ? money(fundChain.walletFeesCny) : '—', badge: 'sure', footLink: isZh ? '来源' : 'Source', formula: isZh ? '按结汇通道明细中的手续费列逐笔汇总。' : 'Sum of fee entries across settlement wallet statements.' },
        { key: 'w_bank', label: isZh ? '对公银行实收' : 'Bank Verified', value: fundChain?.stage3?.stage3MatchedCny != null ? money(fundChain.stage3.stage3MatchedCny) : '—', badge: 'sure', footLink: isZh ? '怎么算的' : 'Formula', formula: isZh ? '仅统计与国内对公银行回单完成法定 5 键核销的实收金额。' : 'Only includes domestic corporate bank receipts verified via statutory 5-key match.' },
      ]
    : [
        { key: 'gross', label: isZh ? '合并报送参考毛额' : 'Gross Reporting Ref.', value: consTotals ? money(consTotals.grossCny) : '—', badge: 'ref', footLink: isZh ? '来源' : 'Source', formula: isZh ? `来自 ${salesFileList.length} 份销售平台结算账单按汇率折合人民币汇总（结汇与回单不重复计入）。不能直接作为正式申报数。` : `Converted gross sum from ${salesFileList.length} sales statements (wallets/bank excluded). Reference only.` },
        { key: 'net', label: isZh ? '合并净销售额' : 'Net Sales', value: consTotals ? money(consTotals.netSalesCny) : '—', badge: 'sure', footLink: isZh ? '来源' : 'Source', formula: consTotals ? (isZh ? `合并参考毛额 ${money(consTotals.grossCny)} 减去退款 ${money(consTotals.refundCny)} 等于 ${money(consTotals.netSalesCny)}。` : `Gross ${money(consTotals.grossCny)} − refunds ${money(consTotals.refundCny)} = ${money(consTotals.netSalesCny)}.`) : (isZh ? '导入账单后自动计算。' : 'Calculated after import.') },
        { key: 'fees', label: isZh ? '平台佣金及履约费' : 'Platform Fees', value: consTotals ? money(consTotals.feesCny) : '—', pct: feeRatio, badge: 'sure', footLink: isZh ? '来源' : 'Source', formula: consTotals ? (isZh ? `汇总各销售账单佣金与履约费 ${money(consTotals.feesCny)}，占参考毛额 ${feeRatio || '—'}。` : `Total commissions & fulfillment fees ${money(consTotals.feesCny)} (${feeRatio || '—'} of gross).`) : (isZh ? '导入账单后自动计算。' : 'Calculated after import.') },
        { key: 'payout', label: isZh ? '当期平台放款' : 'Platform Payout', value: payoutKpiText ?? '—', badge: consTotals?.payoutEvidenceCount === 0 ? 'ref' : 'sure', footLink: isZh ? '怎么算的' : 'Formula', formula: consTotals?.payoutEvidenceCount === 0 ? (isZh ? '账单里没有放款记录，请补平台放款凭证后再核对。' : 'No payout records in the statements — add platform payout evidence.') : consTotals ? (isZh ? `合并净销售额 ${money(consTotals.netSalesCny)} − 佣金及履约费 ${money(consTotals.feesCny)} + 平台补贴 ${money(consTotals.subsidyCny)} = 平台实际放款 ${money(consTotals.payoutCny)}。` : `Net sales ${money(consTotals.netSalesCny)} − fees ${money(consTotals.feesCny)} + subsidies ${money(consTotals.subsidyCny)} = ${money(consTotals.payoutCny)}.`) : (isZh ? '导入账单后自动计算。' : 'Calculated after import.') },
      ]
  // 混币种时合计无法计算：写明未汇总，不留「—」或 0，也不标「确定」。
  if (mixedSheets.length) {
    for (const card of kpiCards) {
      card.value = isZh ? '未汇总' : 'Not totalled'
      card.badge = 'ref'
      card.formula = isZh ? '账单混有多个币种，不能直接相加。请按币种拆分后重新导入。' : 'Statements mix currencies and cannot be added. Split by currency and re-import.'
    }
  }

  const jumpBridge = () => {
    if (isWalletOnly) { setErr('当前仅导入结汇与银行回单（不含销售报送额），请合并导入销售账单后再带入四层桥接精算。'); return }
    if (!consTotals) return onJumpToCalc('platform_tax_reconcile', {})
    onJumpToCalc('platform_tax_reconcile', {
      reportedGrossRevenue: String(consTotals.grossCny), reportedGrossSource: 'statement_reference',
      refunds: String(Math.max(consTotals.refundCny, 0)), refundReversal: String(Math.max(-consTotals.refundCny, 0)),
      marketplaceWithheldTax: '0', cutoffAndFxDiff: '0',
      platformFees: String(Math.max(consTotals.feesCny, 0)), platformFeeRebate: String(Math.max(-consTotals.feesCny, 0)),
      subsidies: String(Math.max(consTotals.subsidyCny, 0)), subsidyReversal: String(Math.max(-consTotals.subsidyCny, 0)),
      subsidiesIncludedInGross: false, withheldTaxIncludedInGross: false,
      selfRemitTaxNet: String(consTotals.selfRemitTaxCny), reserveChange: String(consTotals.reserveCny),
      actualPayout: consTotals.payoutEvidenceCount ? String(consTotals.payoutCny) : '', declaredVatSales: declaredCny || '',
    })
  }

  const renderThresholdSidebar = (isEmpty) => {
    const rollingSales = thresholdsApplicable ? Number(r12.totalNetSalesCny || 0) : (consTotals ? Number(consTotals.netSalesCny || 0) : null)
    const gap5m = rollingSales != null ? Math.max(0, 5000000 - rollingSales) : null
    const pct5m = thresholdsApplicable ? Number(r12.threshold5mPct || 0) : (rollingSales != null ? (rollingSales / 5000000) * 100 : null)
    const pct75m = thresholdsApplicable ? Number(r12.taxYearCliff75mPct ?? r12.cliff75mPct ?? 0) : (rollingSales != null ? (rollingSales / 75000000) * 100 : null)
    const savedMonths = new Set((historyList || []).map((it) => String(it.month || '')).filter(Boolean))
    if (justArchivedMonth) savedMonths.add(justArchivedMonth)
    const baseYear = snapMonth ? Number(snapMonth.slice(0, 4)) : new Date().getFullYear()
    const savedYearNums = [...savedMonths]
      .filter((ym) => ym.startsWith(`${baseYear}-`))
      .map((ym) => Number(ym.slice(5, 7)))
      .filter((n) => n >= 1 && n <= 12)
    const minSavedM = savedYearNums.length ? Math.min(...savedYearNums) : null
    const maxSavedM = savedYearNums.length ? Math.max(...savedYearNums) : null
    const monthCells = Array.from({ length: 12 }, (_, idx) => {
      const m = idx + 1
      const ym = `${baseYear}-${String(m).padStart(2, '0')}`
      const hasRec = savedMonths.has(ym)
      const isGapBetweenSaved = !hasRec && minSavedM !== null && maxSavedM !== null && m > minSavedM && m < maxSavedM
      return { m, ym, status: hasRec ? 'rec' : isGapBetweenSaved ? 'miss' : 'wait' }
    })
    const missList = monthCells.filter((x) => x.status === 'miss').map((x) => x.m)

    return h(
      'aside',
      { className: 'ftx-card', 'aria-label': isZh ? '登记线提醒' : 'Threshold Monitor' },
      h(
        'div',
        { className: 'ftx-card-hd' },
        h('h2', null, r12?.snapshotCount ? (isZh ? `登记线提醒（${r12.snapshotCount} 份归档）` : `Threshold Monitor (${r12.snapshotCount} archived)`) : (isZh ? '登记线提醒' : 'Threshold Monitor')),
        hasHistory && h('button', { type: 'button', className: 'ftx-link', onClick: () => setActiveDrawer('history') }, isZh ? '管理归档' : 'Manage archives', h(Icon, { kind: 'chevRight', size: 14 })),
      ),
      historyError && h('div', { style: { fontSize: 13, color: 'var(--ftx-p1-fg)' } }, historyError),
      h(ThresholdMeter, {
        label: isEmpty ? (isZh ? '历史累计登记参考' : 'Archived 12m Ref.') : (thresholdsApplicable ? (isZh ? '滚动 12 个月' : 'Rolling 12 Months') : (isZh ? '当前批与 500 万对照' : 'Batch vs ¥5M Ref.')),
        badgeKind: 'ref',
        isZh,
        mainText: rollingSales != null ? fmtWan(rollingSales, isZh) : '—',
        subText: isZh ? ' / 500 万' : ' / ¥5M',
        pct: pct5m,
        warnPct: 80,
        noteText: rollingSales == null
          ? mixedSheets.length ? (isZh ? '账单混有多个币种，拆分后再计算' : 'Mixed currencies — split the file first') : (isZh ? '导入账单或选择已归档主体后自动计算' : 'Calculated after importing statements or selecting an entity')
          : (gap5m > 0
            ? (isZh ? `还差 ${fmtWan(gap5m, true)}${thresholdsApplicable ? '' : '（选择已归档单一主体查看完整 12 个月）'}` : `${fmtWan(gap5m, false)} below threshold${thresholdsApplicable ? '' : ' (select one entity for full 12m)'}`)
            : (isZh ? '已达 500 万登记参考额，建议提前核对应税口径' : 'Reached ¥5M reference — verify general taxpayer status')),
        isWarn: pct5m >= 80,
      }),
      !isEmpty &&
        h(ThresholdMeter, {
          label: h('span', null, isZh ? '本年度情景' : 'Annual Scenario', h('span', { className: 'ftx-nowrap' }, isZh ? '（7,500 万等值）' : ' (¥75M equiv.)')),
          badgeKind: 'est',
          isZh,
          mainText: pct75m == null ? '—' : `${pct75m.toFixed(1)}%`,
          subText: isZh ? ' · 按 4% 算' : ' · 4% est.',
          pct: pct75m,
          warnPct: 73.3,
          noteText: r12?.taxYear
            ? (isZh ? `${r12.taxYear} 年已归档 ${r12.taxYearMonthCount || r12.monthCount} 个月` : `${r12.taxYearMonthCount || r12.monthCount} months archived in ${r12.taxYear}`)
            : h('span', null, isZh ? '按 4% 核定情景估算，距 ' : '4% assessed estimate · ', h('span', { className: 'ftx-nowrap ftx-num' }, deadline.dateStr), isZh ? ` 报送还有 ${deadline.daysLeft} 天` : ` filing in ${deadline.daysLeft}d`),
          isWarn: pct75m >= 73.3,
        }),
      !isEmpty &&
        h(
          'div',
          { className: 'ftx-thr-block' },
          h(
            'div',
            { className: 'ftx-thr-top' },
            h('span', null, isZh ? `${baseYear} 年 12 个月归档` : `${baseYear} Monthly Archives`),
            h('span', null, savedYearNums.length === 0 ? (isZh ? '尚未归档' : 'None yet') : missList.length ? (isZh ? `中间缺 ${missList.length} 个月` : `${missList.length} gap(s)`) : (savedYearNums.length === 12 ? (isZh ? '已齐' : 'Complete') : (isZh ? `已归档 ${savedYearNums.length} 个月` : `${savedYearNums.length} archived`))),
          ),
          h(
            'div',
            { className: 'ftx-m-grid' },
            ...monthCells.map((cell) => h('span', { key: cell.ym, className: `ftx-m-cell ${cell.status === 'miss' ? 'miss' : cell.status === 'wait' ? 'wait' : ''}`, title: `${cell.ym} ${cell.status === 'rec' ? (isZh ? '已归档' : 'Archived') : cell.status === 'miss' ? (isZh ? '中间缺档' : 'Missing gap') : (isZh ? '未归档' : 'Not archived')}` }, cell.status === 'miss' ? (isZh ? '缺' : '!') : String(cell.m))),
          ),
          savedYearNums.length === 0
            ? h('div', { style: { marginTop: 8, fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '核完一个月，点「归档本月」就点亮一格' : 'Archive a checked month to light up a cell')
            : missList.length > 0 &&
              h('div', { style: { marginTop: 8 } }, h('button', { type: 'button', className: 'ftx-link', onClick: () => fileInputRef.current?.click() }, isZh ? `补齐缺的 ${missList.length} 个月` : `Fill ${missList.length} missing month(s)`, h(Icon, { kind: 'chevRight', size: 14 }))),
        ),
    )
  }

  const renderArchiveForm = () =>
    h(
      'div',
      { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
      h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, '归档后将自动计入该主体的 12 个月滚动登记线与年度汇总，仅保存月度汇总数字与主体标签。'),
      h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 } }, '归档月份', h('input', { type: 'month', value: snapMonth, disabled: snapSaving, readOnly: Boolean(data?.archiveMonth), onChange: (e) => { setSnapMonth(e.target.value); setSnapConflict(null) }, className: 'ftx-input' })),
      h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 } }, '公司主体', h('input', { type: 'text', value: snapEntity, disabled: snapSaving, onChange: (e) => { setSnapEntity(e.target.value); setSnapKeyRenamed(false); setSnapKeyOwner(''); setSnapConflict(null) }, placeholder: '公司主体(防串账)', className: 'ftx-input' })),
      h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 } }, '主体唯一编码 / 信用代码（同名必填）', h('input', { type: 'text', value: snapEntityKey, disabled: snapSaving, 'aria-label': '主体唯一编码', onChange: (e) => { setSnapEntityKey(e.target.value); setSnapKeyRenamed(false); setSnapKeyOwner(''); setSnapConflict(null) }, placeholder: '信用代码/entityKey(同名必填)', className: 'ftx-input' })),
      keyOwnerName &&
        h(
          'div',
          { 'data-testid': 'entity-key-owner', className: 'ftx-notice', role: 'alert', style: { padding: '10px 12px', fontSize: 13 } },
          h('div', null, `这个编码已归在「${keyOwnerName}」名下，继续归档会把两家的数字合到一起。`),
          h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer', fontSize: 12 } }, h('input', { type: 'checkbox', checked: snapKeyRenamed, onChange: (e) => setSnapKeyRenamed(e.target.checked) }), '是同一家公司改了名称'),
        ),
      matchingClaimedEntities.length > 0 && !snapEntityKey.trim() &&
        h(
          'div',
          { 'data-testid': 'entity-key-guard', className: 'ftx-notice', style: { padding: '10px 12px', fontSize: 13 } },
          h('div', null, `库内已有同名主体（${matchingClaimedEntities.length} 个编码），请复用已有主体编码或填写统一社会信用代码：`),
          h(
            'div',
            { style: { display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' } },
            ...matchingClaimedEntities.map((ent) =>
              h('button', { key: ent.entityKey, type: 'button', className: 'ftx-btn-sm', onClick: () => { setSnapEntityKey(ent.entityKey); setSnapDistinctNewEntity(false); setSnapMsg('') } }, `复用 [${ent.entityKey}]`),
            ),
            h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer', fontSize: 12 } }, h('input', { type: 'checkbox', checked: snapDistinctNewEntity, onChange: (e) => setSnapDistinctNewEntity(e.target.checked) }), '新建同名独立法人(须填新信用代码)'),
          ),
        ),
      h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 } }, '店铺 / 范围', h('input', { type: 'text', value: snapStore, disabled: snapSaving, onChange: (e) => { setSnapStore(e.target.value); setSnapConflict(null) }, placeholder: '店铺/范围', className: 'ftx-input' })),
      h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 } }, '显示备注', h('input', { type: 'text', value: snapLabel, onChange: (e) => setSnapLabel(e.target.value), placeholder: '显示备注（改名不改归档身份）', className: 'ftx-input' })),
      h(
        'div',
        { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 } },
        h('select', { value: snapVatType, onChange: (e) => setSnapVatType(e.target.value), className: 'ftx-input', title: '增值税纳税人身份' }, h('option', { value: 'unknown' }, '增值税：未设'), h('option', { value: 'small_scale' }, '小规模纳税人'), h('option', { value: 'general' }, '一般纳税人')),
        h('select', { value: snapCitMode, onChange: (e) => setSnapCitMode(e.target.value), className: 'ftx-input', title: '企业所得税核定状态' }, h('option', { value: 'unknown' }, '所得税：未设'), h('option', { value: 'assessed_4pct' }, '4% 核定情景'), h('option', { value: 'audit_actual' }, '查账征收')),
      ),
      consTotals && consTotals.grossCny <= 0 && consTotals.netSalesCny <= 0 &&
        h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' } }, h('input', { type: 'checkbox', checked: snapZeroSales, onChange: (e) => setSnapZeroSales(e.target.checked) }), '确认本月为零收入月份'),
      snapConflict &&
        h(
          'div',
          { className: 'ftx-notice', style: { fontSize: 13 } },
          h('div', null, snapConflict.conflictType === 'revision_conflict' ? '目标归档快照版本已过期（REVISION_CONFLICT），请刷新后重试。' : `此主体、店铺和月份已有 ${snapConflict.candidates.length} 份归档，请选择处理方式：`),
          h('select', { className: 'ftx-input', value: snapConflict.targetId, onChange: (e) => { const targetId = e.target.value; setSnapConflict((prev) => ({ ...prev, targetId })) }, 'aria-label': '选择要覆盖的归档' }, h('option', { value: '' }, '选择要覆盖的归档'), ...snapConflict.candidates.map((item) => h('option', { key: item.id, value: item.id }, `${item.month} · ${item.label || item.storeScope} · ${money(item.netSalesCny)} · ${item.savedAt}`))),
          h(
            'div',
            { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
            snapConflict.conflictType === 'revision_conflict' && h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => refreshHistory() }, '刷新归档列表'),
            h('button', { type: 'button', className: 'ftx-btn-sm on', disabled: !canArchive || !currentTarget || snapSaving, onClick: () => handleSaveSnapshot('replace', currentTarget) }, '覆盖替换原档'),
            h('button', { type: 'button', className: 'ftx-btn-sm', disabled: !canArchive || snapSaving, onClick: () => handleSaveSnapshot('append') }, '作为补充另存'),
            h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => setSnapConflict(null) }, '取消'),
          ),
        ),
      h(
        'div',
        { style: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' } },
        h('button', { type: 'button', className: 'ftx-btn-pri', disabled: !canArchive || snapSaving, onClick: () => handleSaveSnapshot('check') }, snapSaving ? '归档中…' : '归档'),
        data?.archiveBlockReason && !canArchive && h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, data.archiveBlockReason),
      ),
      snapMsg && h('div', { style: { fontSize: 13, fontWeight: 600, color: snapMsg.includes('失败') ? 'var(--ftx-p0-fg)' : 'var(--ftx-ok)' } }, snapMsg),
    )

  const renderDrawerContent = () => {
    if (!activeDrawer) return null
    if (activeDrawer === 'net-consent') {
      return h(
        SideDrawer,
        { open: true, title: '联网查询说明', onClose: () => setActiveDrawer(null) },
        h('p', { style: { margin: 0, color: 'var(--ftx-mut)', fontSize: 14 } }, '点击「查出处」会向已绑定的 IMA 知识库检索政策条文。', h('strong', { style: { color: 'var(--ftx-ink)' } }, '只发送关键词，原始账单和金额绝不出本机。')),
        h(
          'div',
          { style: { display: 'flex', gap: 8, marginTop: 8 } },
          h('button', { type: 'button', className: 'ftx-btn-pri', onClick: () => { setNetConsent(true); safeWriteJson(NET_CONSENT_KEY, true); setActiveDrawer(null); if (pendingNetQuery) onOpenIma(pendingNetQuery) } }, '知道了，继续查出处'),
          h('button', { type: 'button', className: 'ftx-btn-sec', onClick: () => setActiveDrawer(null) }, '取消'),
        ),
      )
    }
    if (typeof activeDrawer === 'string' && activeDrawer.startsWith('source:')) {
      const k = activeDrawer.slice(7)
      const card = kpiCards.find((c) => c.key === k)
      if (!card) return null
      return h(
        SideDrawer,
        { open: true, title: `${card.label} · 来源`, onClose: () => setActiveDrawer(null) },
        h('div', { className: 'ftx-kv' }, h('span', null, '当前数值'), h('strong', { className: 'ftx-num' }, card.value)),
        h('div', { className: 'ftx-kv' }, h('span', null, '口径类型'), h(ConfidenceBadge, { kind: card.badge })),
        h(
          'div',
          { style: { display: 'flex', flexDirection: 'column', gap: 6, padding: '8px 0', borderBottom: '1px solid var(--ftx-line-in)' } },
          h('span', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, `使用文件（${(data?.summaries || []).length} 份）`),
          h(
            'div',
            { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
            ...(data?.summaries || []).map((s, idx) =>
              h('span', { key: idx, className: 'ftx-pill ftx-num', style: { whiteSpace: 'nowrap' } }, `${s.platform || s.bankLabel || '对公银行'}（${s.rawRowCount || 0} 行）`),
            ),
          ),
        ),
        h('div', { className: 'ftx-kv' }, h('span', null, '总行数'), h('span', { className: 'ftx-num' }, `${totalRows} 行`)),
        h('div', { className: 'ftx-kv' }, h('span', null, '采用汇率'), h('span', { className: 'ftx-num' }, primaryFxLabel)),
        h('div', { style: { fontSize: 13, color: 'var(--ftx-ink)', lineHeight: 1.6 } }, h('strong', null, '计算说明：'), card.formula),
      )
    }
    if (activeDrawer === 'fx') {
      return h(
        SideDrawer,
        { open: true, title: '汇率设置', onClose: () => setActiveDrawer(null) },
        h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, '修改汇率后需要重算，确保导出和归档使用的是同一口径。'),
        ...activeCcys.map((ccy) =>
          h(
            'label',
            { key: ccy, style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 } },
            `${ccy} 折人民币汇率`,
            h('input', { type: 'number', step: 'any', min: 0, value: fxMap[ccy] ?? (source?.demo ? DEMO_FX[ccy] ?? '' : ''), onChange: (e) => { const value = e.target.value; fxEditVersion.current++; markInputsChanged(); setFxMap((prev) => ({ ...prev, [ccy]: value })) }, className: 'ftx-input' }),
          ),
        ),
        h(
          'div',
          { style: { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 } },
          h('button', { type: 'button', className: 'ftx-btn-pri', disabled: busy || !source, onClick: () => { setActiveDrawer(null); runParse(source, { confirmFx: true }) } }, !source?.demo && sheetCcys.length > 0 ? t.confirmFxBtn : t.recalcBtn),
          h('button', { type: 'button', className: 'ftx-btn-sec', disabled: fxSaving, onClick: () => handlePersistFxRates(false) }, t.saveFxDefault),
          h('button', { type: 'button', className: 'ftx-btn-sec', disabled: fxSaving, onClick: () => handlePersistFxRates(true) }, t.resetFxDefault),
        ),
        fxSaveMsg && h('div', { style: { fontSize: 13, fontWeight: 600, color: fxSaveMsg.includes('失败') ? 'var(--ftx-p0-fg)' : 'var(--ftx-ok)' } }, fxSaveMsg),
      )
    }
    if (activeDrawer === 'entity' || activeDrawer === 'archive' || activeDrawer === 'month') {
      return h(
        SideDrawer,
        { open: true, title: activeDrawer === 'archive' ? '归档本月' : '主体与月份设置', onClose: () => setActiveDrawer(null) },
        Boolean(histState.rolling12m?.entities?.length) &&
          h(
            'label',
            { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 } },
            '按公司主体查看 12 个月登记线',
            h(
              'select',
              { value: activeEntityFilter, onChange: (e) => selectEntity(e.target.value), className: 'ftx-input', title: '按公司主体筛选滚动口径，防止多主体串账' },
              h('option', { value: '' }, `全部主体 (${histState.history.length})`),
              ...histState.rolling12m.entities.map((ent) => h('option', { key: ent.name, value: ent.name }, `${ent.name}${ent.unclaimed ? ' [旧档]' : ''} (${ent.count})`)),
            ),
          ),
        data && consTotals
          ? renderArchiveForm()
          : h('div', { className: 'ftx-tip' }, '导入本月账单并核对完成后，可在此设置主体并将本月归档。'),
      )
    }
    if (activeDrawer === 'files') {
      return h(
        SideDrawer,
        { open: true, title: `已识别文件（${data?.summaries?.length || 0} 份）`, onClose: () => setActiveDrawer(null) },
        h(
          'label',
          { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 } },
          '手动指定通道格式（默认自动识别）',
          h(
            'select',
            { value: platform, onChange: (e) => { markInputsChanged(); setPlatform(e.target.value) }, className: 'ftx-input' },
            h('option', { value: 'auto' }, t.platformAuto),
            h('option', { value: 'amazon' }, 'Amazon'), h('option', { value: 'tiktok' }, 'TikTok Shop'), h('option', { value: 'temu' }, 'Temu'),
            h('option', { value: 'aliexpress' }, '速卖通 AliExpress'), h('option', { value: 'shopee' }, 'Shopee 虾皮'), h('option', { value: 'shopify' }, 'Shopify'),
            h('option', { value: 'paypal' }, 'PayPal'), h('option', { value: 'stripe' }, 'Stripe'), h('option', { value: 'shein' }, 'SHEIN 希音'),
            h('option', { value: 'walmart' }, 'Walmart 沃尔玛'), h('option', { value: 'lazada' }, 'Lazada'),
            h('option', { value: 'worldfirst' }, '万里汇 WorldFirst'), h('option', { value: 'payoneer' }, '派安盈 Payoneer'),
            h('option', { value: 'airwallex' }, '空中云汇 Airwallex'), h('option', { value: 'lianlian' }, '连连国际 LianLian'),
            h('option', { value: 'pingpong' }, 'PingPong'), h('option', { value: 'sunrate' }, '寻汇 SUNRATE'),
            h('option', { value: 'bank_receipt' }, '国内对公银行回单（招行/中行/工农建交）'),
          ),
        ),
        ...(data?.summaries || []).map((s, i) =>
          h('div', { key: i, className: 'ftx-kv' }, h('span', null, `${s.platform || s.bankLabel || '对公银行'}（${s.site || 'CN'}）`), h('span', { className: 'ftx-num' }, `${s.period} · ${s.rawRowCount || 0} 行`)),
        ),
        h(
          'div',
          { style: { display: 'flex', gap: 10, paddingTop: 6, borderTop: '1px solid var(--ftx-line-in)' } },
          h('button', { type: 'button', className: 'ftx-btn-sec', onClick: () => { setActiveDrawer(null); fileInputRef.current?.click() } }, '重新导入文件'),
          h('button', { type: 'button', className: 'ftx-link', onClick: () => { setActiveDrawer(null); handleDemo('v9') } }, t.runSample),
        ),
      )
    }
    if (activeDrawer === 'history') {
      return h(
        SideDrawer,
        { open: true, title: `已归档月份（${historyList.length} 份）`, onClose: () => setActiveDrawer(null) },
        h(
          'div',
          { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
          h('button', { type: 'button', className: 'ftx-btn-sm on', onClick: handleExportTrendReport }, t.exportTrendHtml),
          h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => { setActiveDrawer(null); onJumpToCalc('vat_taxpayer_threshold', {}, false) } }, '核对 500 万登记'),
          h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => { setActiveDrawer(null); onJumpToCalc('cbec_assessed_cit', {}, false) } }, '试算 4% 核定'),
        ),
        ...historyList.slice(visibleHistoryPage * 12, (visibleHistoryPage + 1) * 12).map((it) => {
          const ent = it.entityName || '待认领'
          return h(
            'div',
            { key: it.id, className: 'ftx-kv', style: { alignItems: 'center' } },
            h('div', { className: 'ftx-hist-text' }, h('strong', null, `${it.month} · ${ent}`), h('div', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `${it.storeScope || it.label || ''}${it.zeroSalesConfirmed ? ' [零收入]' : ''} · ${money(it.netSalesCny)}`)),
            h('button', { type: 'button', className: `ftx-btn-sm${pendingDeleteId === it.id ? ' danger' : ''}`, onBlur: () => setPendingDeleteId(''), onClick: () => { if (pendingDeleteId !== it.id) { setPendingDeleteId(it.id); return } setPendingDeleteId(''); handleDeleteSnapshot(it.id) } }, pendingDeleteId === it.id ? '确认删除' : '删除'),
          )
        }),
        lastHistoryPage > 0 &&
          h(
            'div',
            { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 } },
            h('button', { type: 'button', className: 'ftx-btn-sm', disabled: visibleHistoryPage === 0, onClick: () => setHistoryPage(visibleHistoryPage - 1) }, '上一页'),
            h('span', { className: 'ftx-num', style: { fontSize: 13 } }, `${visibleHistoryPage + 1} / ${lastHistoryPage + 1} 页`),
            h('button', { type: 'button', className: 'ftx-btn-sm', disabled: visibleHistoryPage === lastHistoryPage, onClick: () => setHistoryPage(visibleHistoryPage + 1) }, '下一页'),
          ),
      )
    }
    return null
  }

  const renderScopeBar = () =>
    h(
      'div',
      { className: 'ftx-scope' },
      h(
        'div',
        { className: 'ftx-scope-fields' },
        h('button', { type: 'button', className: 'ftx-chip', 'aria-label': '设置主体', onClick: () => setActiveDrawer('entity') }, h('small', null, isZh ? '主体' : 'Entity'), h('span', null, displayEntity), h(Icon, { kind: 'chevDown', size: 14 })),
        h('button', { type: 'button', className: 'ftx-chip', 'aria-label': '设置月份', onClick: () => setActiveDrawer('month') }, h('small', null, isZh ? '月份' : 'Month'), h('span', { className: 'ftx-num' }, displayMonth), h(Icon, { kind: 'chevDown', size: 14 })),
        h('button', { type: 'button', className: 'ftx-chip', 'aria-label': '设置汇率', onClick: () => setActiveDrawer('fx') }, h('small', null, source?.demo ? (isZh ? '示例汇率' : 'Sample FX') : (isZh ? '汇率' : 'FX')), h('span', { className: 'ftx-num' }, primaryFxLabel), h(Icon, { kind: 'edit', size: 14 })),
        data && h('button', { type: 'button', className: 'ftx-chip', 'aria-label': '查看已识别文件', onClick: () => setActiveDrawer('files') }, h('small', null, isZh ? '文件' : 'Files'), h('span', { className: 'ftx-num' }, isZh ? `${data.summaries.length} 份已识别` : `${data.summaries.length} parsed`), h(Icon, { kind: 'chevDown', size: 14 })),
      ),
      h(
        'div',
        { className: 'ftx-scope-ops' },
        !data && !busy && h('button', { type: 'button', className: 'ftx-btn-sec', onClick: () => handleDemo('v9') }, t.runSample),
        data && !showDoneScreen && h('button', { type: 'button', className: 'ftx-btn-sec ftx-reimport-btn', onClick: () => fileInputRef.current?.click() }, isZh ? '再导入' : 'Re-import'),
        data && !showDoneScreen &&
          h(
            'button',
            { type: 'button', className: needsRecalc ? 'ftx-btn-sec' : 'ftx-btn-pri', disabled: !canExport || reportExporting, title: needsRecalc ? (isZh ? '口径已修改或汇率待确认，请先重算后再导出' : 'Confirm FX and recalculate before exporting') : '', onClick: () => setExportMenuOpen((v) => !v) },
            t.exportMenu,
            h(Icon, { kind: 'chevDown', size: 14 }),
          ),
        exportMenuOpen && canExport &&
          h(
            'div',
            { className: 'ftx-menu', role: 'menu' },
            h('button', { type: 'button', className: 'ftx-menu-item', onClick: () => handleExportReport('html') }, h('span', null, t.exportHtml), h('small', { style: { color: 'var(--ftx-weak)' } }, 'HTML')),
            h('button', { type: 'button', className: 'ftx-menu-item', disabled: rawAnomalyCount === 0, onClick: () => handleExportReport('csv') }, h('span', null, t.exportCsv), h('small', { style: { color: 'var(--ftx-weak)' } }, 'CSV')),
            h('button', { type: 'button', className: 'ftx-menu-item', onClick: () => handleExportReport('md') }, h('span', null, t.exportMd), h('small', { style: { color: 'var(--ftx-weak)' } }, 'MD')),
            hasHistory && h('button', { type: 'button', className: 'ftx-menu-item', onClick: handleExportTrendReport }, h('span', null, t.exportTrendHtml), h('small', { style: { color: 'var(--ftx-weak)' } }, 'HTML')),
            h('label', { className: 'ftx-menu-chk' }, h('input', { type: 'checkbox', checked: includeAppendix, onChange: (e) => setIncludeAppendix(e.target.checked) }), isZh ? '导出时附带参考指引附页' : 'Include reference appendix'),
          ),
      ),
    )

  const renderDoneView = () => {
    const doneYear = snapMonth ? Number(snapMonth.slice(0, 4)) : new Date().getFullYear()
    const curMonthNum = snapMonth ? Number(snapMonth.slice(5, 7)) : (new Date().getMonth() + 1)
    const savedSet = new Set((historyList || []).filter((it) => String(it.month || '').startsWith(`${doneYear}-`)).map((it) => Number(String(it.month).slice(5, 7))))
    if (justArchivedMonth && justArchivedMonth.startsWith(`${doneYear}-`)) savedSet.add(Number(justArchivedMonth.slice(5, 7)))
    const litCount = savedSet.size
    return h(
      'div',
      { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
      h(
        'section',
        { className: 'ftx-card ftx-done' },
        h('div', { className: 'ftx-done-circle' }, h(Icon, { kind: 'edit', size: 24 })),
        h('div', { style: { fontSize: 18, fontWeight: 700 } }, isZh ? `${curMonthNum} 月事项已全部标记，待复核` : `Month ${curMonthNum}: all items marked, pending review`),
        h('div', { style: { fontSize: 14, color: 'var(--ftx-mut)' } }, isZh ? `${data.summaries.length} 份账单检出 ${unifiedIssues.length} 件事项，均由你手动标为已处理。系统没有收到或核验处理凭证，不代表问题已经解决。` : `${unifiedIssues.length} item(s) across ${data.summaries.length} files were marked done by you. No supporting evidence was received or verified by the system.`),
        h('div', { style: { fontSize: 14, color: 'var(--ftx-mut)' } }, isZh ? `${bankReviewText}。提交老板或用于申报前，请财务对照原始凭证复核。` : `${bankReviewText}. Have your accountant check the source documents before sharing or filing.`),
        consTotals && h('div', { className: 'ftx-num', style: { fontSize: 14, color: 'var(--ftx-mut)' } }, isZh ? `毛额 ${money(consTotals.grossCny)}，净销售额 ${money(consTotals.netSalesCny)}，平台放款 ${payoutKpiText}` : `Gross ${money(consTotals.grossCny)} · Net ${money(consTotals.netSalesCny)} · Payout ${payoutKpiText}`),
        h(
          'div',
          { style: { display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 } },
          h('button', { type: 'button', className: 'ftx-btn-pri', disabled: !canExport || reportExporting, onClick: () => handleExportReport('html') }, isZh ? '导出老板版核对单' : t.exportHtml),
          h('button', { type: 'button', className: 'ftx-btn-sec', disabled: !canExport || reportExporting || rawAnomalyCount === 0, onClick: () => handleExportReport('csv') }, isZh ? '导出财务明细 CSV' : t.exportCsv),
        ),
        h(
          'div',
          { style: { display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 } },
          h('button', { type: 'button', className: 'ftx-link', onClick: () => setActiveDrawer('archive') }, justArchivedMonth === snapMonth ? (isZh ? '本月已归档（修改归档）' : 'Archived (edit)') : (isZh ? '归档本月' : 'Archive this month')),
          h('button', { type: 'button', className: 'ftx-link', onClick: () => setViewMode('working') }, isZh ? '查看体检明细与原币表' : 'View check details', h(Icon, { kind: 'chevRight', size: 14 })),
        ),
        h(
          'div',
          { className: 'ftx-yr', 'aria-label': isZh ? `${doneYear} 年 12 个月归档格子` : `${doneYear} monthly archive grid` },
          ...Array.from({ length: 12 }, (_, i) => {
            const m = i + 1
            const isLit = savedSet.has(m)
            const isJust = justArchivedMonth === `${doneYear}-${String(m).padStart(2, '0')}`
            return h('span', { key: m, className: `ftx-yr-cell${isJust ? ' lit' : isLit ? '' : ' wait'}` }, String(m))
          }),
        ),
        h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, isZh ? `归档后点亮本月，${doneYear} 年 12 格已点亮 ${litCount} 格` : `${litCount} of 12 months archived for ${doneYear}`),
      ),
      h(
        'div',
        { className: 'ftx-tip', style: { justifyContent: 'space-between' } },
        h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' } }, h('i', { className: 'ftx-dot' }), isZh ? '下一件事：离 ' : 'Next: ', h('span', { className: 'ftx-nowrap ftx-num' }, deadline.dateStr), isZh ? ` 报送还有 ${deadline.daysLeft} 天` : ` filing in ${deadline.daysLeft} days`),
        typeof onJumpToAnnual === 'function' && h('button', { type: 'button', className: 'ftx-link', onClick: onJumpToAnnual }, isZh ? '去年度汇总看看' : 'Open Annual & Archives', h(Icon, { kind: 'chevRight', size: 14 })),
      ),
    )
  }

  return h(
    'div',
    {
      style: { display: 'flex', flexDirection: 'column', gap: 14 },
      onDragOver: (e) => { e.preventDefault(); setDragging(true) },
      onDragLeave: () => setDragging(false),
      onDrop: (e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer?.files) },
    },
    h('input', { ref: fileInputRef, type: 'file', multiple: true, accept: '.csv,.tsv,.txt,.xlsx,.xlsm,.zip', style: { display: 'none' }, onChange: (e) => { handleFiles(e.target.files); e.target.value = '' } }),
    renderScopeBar(),
    // 规则 5：出错给办法（包含出错文件名与不完整解析位置详情）
    (err || hasPartialCoverage || mixedSheets.length > 0 || data?.consolidated?.missingCurrencies?.includes('待确认币种')) &&
      h(
        'div',
        { className: 'ftx-notice', role: 'alert' },
        h(
          'div',
          { className: 'ftx-notice-row' },
          h(Icon, { kind: 'alert', size: 16 }),
          h('div', { style: { flex: 1, minWidth: 220 } },
            err
              ? friendlyParseError(err, lastUploadedNames, failedCoverage, isZh)
              : hasPartialCoverage
                ? (() => {
                    const skipped = describeSkippedFiles(lastUploadedNames, data.coverage, isZh)
                    const broken = data.coverage.files.filter((f) => f.status !== 'parsed' && f.code !== 'EMPTY_FILE' && f.code !== 'DUPLICATE_FILE')
                    if (!broken.length) return skipped + (isZh ? '请去掉这些文件后重新导入，才能导出和归档。' : ' Remove them and re-import to export or archive.')
                    const failedNames = collectFailedFileNames('', lastUploadedNames, { files: broken })
                    const cnt = broken.length
                    const namePart = failedNames.length ? `（${failedNames.join(isZh ? '、' : ', ')}）` : ''
                    return isZh
                      ? `${skipped}本批有 ${cnt} 份文件${namePart}未完整识别。请从平台重新导出 CSV，再整批导入。下方只含已识别的内容，补齐前不能导出或归档。`
                      : `${skipped}${cnt} file(s)${namePart} were partially parsed. Re-export raw CSV and re-import the whole batch. Results below cover recognized data only; export and archive stay locked.`
                  })()
                : mixedSheets.length > 0
                  ? (isZh
                    ? `${mixedSheets.map((m) => `${m.platform}（${m.currencies.join('、')}）`).join('；')} 混有多个币种，不能直接相加，已停止合计和人民币汇总。请按币种拆成多份后重新导入。`
                    : `${mixedSheets.map((m) => `${m.platform} (${m.currencies.join(', ')})`).join('; ')} mixes currencies, so totals and the CNY summary are withheld. Split by currency and re-import.`)
                : (isZh ? '账单中有未确认的币种，请在原表核对币种后重新导入。' : 'Unrecognized currency detected — verify currency column and re-import.'),
          ),
          h(
            'div',
            { style: { display: 'inline-flex', gap: 12, flexShrink: 0 } },
            h('button', { type: 'button', className: 'ftx-link', onClick: () => fileInputRef.current?.click() }, isZh ? '重新选择' : 'Choose again'),
            err && h('button', { type: 'button', className: 'ftx-link', onClick: () => { setErr(''); setFailedCoverage(null) } }, isZh ? '先跳过' : 'Dismiss'),
            err && h('button', { type: 'button', className: 'ftx-link', onClick: () => setShowErrDetail((v) => !v) }, showErrDetail ? (isZh ? '收起详情' : 'Hide details') : (isZh ? '详情' : 'Details')),
          ),
        ),
        showErrDetail && err &&
          h(
            'div',
            { style: { display: 'flex', flexDirection: 'column', gap: 6, padding: '8px 12px', borderRadius: 8, background: 'var(--ftx-card)', border: '1px solid var(--ftx-p1-line)', color: 'var(--ftx-mut)', fontSize: 13 } },
            h('div', null, err),
            h(CoverageDetails, { coverage: failedCoverage }),
          ),
        !err && hasPartialCoverage && h(CoverageDetails, { coverage: data.coverage }),
      ),
    // 解析中状态
    busy &&
      h(
        'section',
        { className: 'ftx-card', style: { padding: '24px 20px' } },
        h(
          'div',
          { className: 'ftx-hero' },
          h('div', { className: 'ftx-hero-ico info' }, h(Icon, { kind: 'refresh', size: 16 })),
          h('div', { className: 'ftx-hero-copy' },
            h('h2', { className: 'ftx-hero-title' }, parseProgress ? (isZh ? `正在读取 ${parseProgress.idx} / ${parseProgress.total}：${parseProgress.name}` : `Reading ${parseProgress.idx} / ${parseProgress.total}: ${parseProgress.name}`) : t.parsing),
            h('p', { className: 'ftx-hero-sub' }, isZh ? '全程在本机内存计算，原始账单不会离开你的电脑' : 'Computed locally in memory — raw statements never leave your device'),
          ),
          h('button', { type: 'button', className: 'ftx-btn-sec', onClick: () => { invalidateParse(); setBusy(false); setParseProgress(null) } }, isZh ? '取消' : 'Cancel'),
        ),
        h('div', { className: 'ftx-prog-track', style: { height: 8 } }, h('div', { className: 'ftx-prog-fill', style: { width: parseProgress ? `${Math.round((parseProgress.idx / Math.max(1, parseProgress.total)) * 100)}%` : '60%', background: 'var(--ftx-ink)' } })),
      ),
    // 打开时（空态）
    !busy && !data &&
      h(
        'div',
        { className: 'ftx-two' },
        h(
          'section',
          { className: 'ftx-card' },
          h('div', { style: { fontSize: 16, fontWeight: 700 } }, t.dropTitle),
          h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, t.dropSub),
          h(
            'div',
            { className: `ftx-drop${dragging ? ' is-drag' : ''}` },
            h('span', { style: { color: 'var(--ftx-mut)' } }, h(Icon, { kind: 'upload', size: 22 })),
            h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, isZh ? '把文件拖到这里，或者' : 'Drop files here, or'),
            h('button', { type: 'button', className: 'ftx-btn-pri', onClick: () => fileInputRef.current?.click() }, t.pickFiles),
            h('div', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '全程在本机，不上传' : 'Local only — never uploaded'),
          ),
          hasHistory &&
            h('div', { className: 'ftx-tip' }, h('i', { className: 'ftx-dot' }), isZh ? `上次核到 ${histState.history[0]?.month || '近期月份'}，历史结果在「年度汇总与归档」里` : `Last archived: ${histState.history[0]?.month || 'recent'} — view history in Annual & Archives`),
          h('div', { style: { fontSize: 14, fontWeight: 600, marginTop: 4 } }, isZh ? '体检会查这些' : 'What gets checked'),
          h(
            'div',
            { className: 'ftx-chk-list' },
            h('span', null, h('i', null), isZh ? '结汇有没有进个人账户' : 'Payouts to personal accounts'),
            h('span', null, h('i', null), isZh ? '两种模式有没有混在一张表' : 'Mixed managed & self-operated modes'),
            h('span', null, h('i', null), isZh ? '余额有没有直接付海外广告' : 'Direct ad/expense spend from balance'),
            h('span', null, h('i', null), isZh ? '2027 FBA 新费用项' : '2027 FBA fee items'),
            h('span', null, h('i', null), isZh ? '银行回单对不对得上' : 'Corporate bank receipt 5-key match'),
          ),
        ),
        renderThresholdSidebar(true),
      ),
    // 完成态
    showDoneScreen && renderDoneView(),
    // 处理中 / 汇率已改态
    !busy && data && !showDoneScreen &&
      h(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
        // 规则 3、4：结论条（或汇率修改重算条）
        needsRecalc
          ? h(
              'section',
              { className: 'ftx-card ftx-hero', style: { borderColor: 'var(--ftx-p1-line)' } },
              h('div', { className: 'ftx-hero-ico' }, h(Icon, { kind: 'alert', size: 16 })),
              h('div', { className: 'ftx-hero-copy' },
                h('h2', { className: 'ftx-hero-title' }, data?.fxConfirmationNeeded && !inputsChanged ? (isZh ? '请先确认汇率再重算' : 'Confirm FX rates to recalculate') : (isZh ? '汇率或口径改了，数字要重算' : 'FX or inputs changed — recalculate')),
                h('p', { className: 'ftx-hero-sub' }, isZh ? '重算完成前暂时不能导出或归档，避免出现旧口径数字' : 'Export and archive are paused until recalculated with updated rates'),
              ),
              h(
                'div',
                { style: { display: 'flex', gap: 8, flexShrink: 0, flexWrap: 'wrap' } },
                data?.fxConfirmationNeeded && !inputsChanged &&
                  h('button', { type: 'button', className: 'ftx-btn-sec', onClick: () => setActiveDrawer('fx') }, isZh ? '填写汇率' : 'Edit FX'),
                h('button', { type: 'button', className: 'ftx-btn-pri', disabled: busy || !source, onClick: () => runParse(source, { confirmFx: true }) }, !source?.demo && sheetCcys.length > 0 ? t.confirmFxBtn : t.recalcBtn),
              ),
            )
          : h(
              'section',
              { className: 'ftx-card ftx-hero' },
              h('div', { className: `ftx-hero-ico${p0OpenCount === 0 && !mixedSheets.length && !resultIncomplete ? ' ok' : ''}` }, h(Icon, { kind: p0OpenCount === 0 && !mixedSheets.length && !resultIncomplete ? 'check' : 'alert', size: 16 })),
              h('div', { className: 'ftx-hero-copy' },
                h('h2', { className: 'ftx-hero-title' }, mixedSheets.length ? (isZh ? '账单混有多个币种，先拆分再导入' : 'Mixed currencies — split the file and re-import') : p0OpenCount > 0 ? (isZh ? `还有 ${p0OpenCount} 件要先处理` : `${p0OpenCount} priority item(s) to handle first`) : resultIncomplete ? (isZh ? '账单还没识别全，暂时没有核对结论' : 'Import incomplete — no conclusion yet') : (openIssues.length > 0 ? (isZh ? `没有待标记的先处理事项，还有 ${openIssues.length} 件可留意` : `No open priority items — ${openIssues.length} note(s) left`) : unifiedIssues.length > 0 ? (isZh ? '事项已全部标记，待人工复核' : 'All items marked — pending review') : (isZh ? '未检出需要处理的事项' : 'No items to handle found'))),
                h('p', { className: 'ftx-hero-sub' }, mixedSheets.length ? (isZh ? '拆分前不出合计，离 ' : 'No totals until split · ') : p0OpenCount > 0 ? (isZh ? '请先处理并留好凭证，离 ' : 'Handle these and keep evidence · ') : resultIncomplete ? (isZh ? '先按上面的提示补齐再看结果，离 ' : 'Complete the import first · ') : (isZh ? '核对单供人工复核，离 ' : 'Report is for manual review · '), h('span', { className: 'ftx-nowrap ftx-num' }, deadline.dateStr), isZh ? ` 报送还有 ${deadline.daysLeft} 天` : ` filing in ${deadline.daysLeft}d`),
              ),
              unifiedIssues.length > 0 &&
                h(
                  'div',
                  { className: 'ftx-hero-prog' },
                  h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ftx-mut)', marginBottom: 4 } }, h('span', null, isZh ? '标记进度' : 'Marked'), h('span', { className: 'ftx-num' }, isZh ? `已标记 ${unifiedIssues.length - openIssues.length} / ${unifiedIssues.length}` : `${unifiedIssues.length - openIssues.length} / ${unifiedIssues.length}`)),
                  h('div', { className: 'ftx-prog-track' }, h('div', { className: 'ftx-prog-fill', style: { width: `${Math.round(((unifiedIssues.length - openIssues.length) / unifiedIssues.length) * 100)}%` } })),
                ),
            ),
        // 4 张核心数字卡（规则 6、7）
        h(
          'section',
          { className: 'ftx-kpi-grid', 'aria-label': isZh ? '核心汇总数字' : 'Key Summary Figures' },
          ...kpiCards.map((c) =>
            h(
              'div',
              { key: c.key, className: 'ftx-kpi' },
              h('div', { className: 'ftx-kpi-lbl' }, c.label),
              h('div', { className: 'ftx-kpi-val' }, h('span', { className: 'ftx-nowrap' }, c.value), c.pct && h('span', { className: 'ftx-kpi-pct ftx-nowrap' }, c.pct)),
              h('div', { className: 'ftx-kpi-foot' }, c.value !== '—' && h(ConfidenceBadge, { kind: c.badge, isZh }), h('button', { type: 'button', className: 'ftx-link', onClick: () => setActiveDrawer(`source:${c.key}`) }, c.footLink, h(Icon, { kind: 'chevRight', size: 14 }))),
            ),
          ),
        ),
        // 「更多数字」折叠区
        fundChain &&
          h(
            'div',
            { className: 'ftx-fold' },
            h('button', { type: 'button', className: 'ftx-fold-btn', 'aria-expanded': folds.more, onClick: () => setFolds((f) => ({ ...f, more: !f.more })) },
              h('span', null, isZh ? '更多数字' : 'More Figures'),
              h('span', { className: 'ftx-fold-meta ftx-num' }, isZh ? `结汇入账折合 ${fundChain.stage2WalletInboundCny != null ? money(fundChain.stage2WalletInboundCny) : '—'}，转出企业户 ${fundChain.stage3CorporateRepatriatedCny != null ? money(fundChain.stage3CorporateRepatriatedCny) : '—'}` : `Wallet ${fundChain.stage2WalletInboundCny != null ? money(fundChain.stage2WalletInboundCny) : '—'} · Corporate ${fundChain.stage3CorporateRepatriatedCny != null ? money(fundChain.stage3CorporateRepatriatedCny) : '—'}`),
              h(Icon, { kind: 'chevDown', size: 15 }),
            ),
            folds.more &&
              h(
                'div',
                { className: 'ftx-fold-body' },
                h(
                  'div',
                  { className: 'ftx-chain-grid ftx-num' },
                  h('div', { className: 'ftx-chain-cell' }, h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '结汇通道入账折合（不计入销售）' : 'Wallet Inbound (excl. sales)'), h('b', { style: { fontSize: 17 } }, fundChain.stage2WalletInboundCny != null ? money(fundChain.stage2WalletInboundCny) : '—')),
                  h('div', { className: 'ftx-chain-cell' }, h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '钱包转出企业户' : 'Corporate Withdrawals'), h('b', { style: { fontSize: 17 } }, fundChain.stage3CorporateRepatriatedCny != null ? money(fundChain.stage3CorporateRepatriatedCny) : '—')),
                  h('div', { className: 'ftx-chain-cell' }, h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '结汇通道手续费 / 平台退款' : 'Wallet Fees / Refunds'), h('b', { style: { fontSize: 17 } }, `${fundChain.walletFeesCny != null ? money(fundChain.walletFeesCny) : '—'} / ${consTotals ? money(consTotals.refundCny) : '—'}`)),
                ),
              ),
          ),
        // 左 2/3 体检结果 + 右 1/3 登记线提醒
        h(
          'div',
          { className: 'ftx-two' },
          renderCheckResultCard({
            t, isZh, issues: unifiedIssues, resolvedSet, onToggleResolve, expandedGuideId,
            onToggleGuide: (id) => setExpandedGuideId((cur) => (cur === id ? null : id)),
            showDoneList, onToggleDoneList: () => setShowDoneList((v) => !v),
            page: anomalyPage, onPageChange: setAnomalyPage, pageSize: 5,
            sevFilter, onSeverityFilter: (lv) => { setSevFilter(lv); setAnomalyPage(0) },
            onAskSource, onCopyGuide: onCopyText, copiedKey, hasPartialCoverage,
            onEnterDone: data.consolidated?.ready === false ? undefined : () => setViewMode('done'),
          }),
          renderThresholdSidebar(false),
        ),
        // 下方 3 个折叠区：三段资金链核对 / 原币对账明细 / 申报对比
        fundChain &&
          h(
            'div',
            { className: 'ftx-fold' },
            h('button', { type: 'button', className: 'ftx-fold-btn', 'aria-expanded': folds.chain, onClick: () => setFolds((f) => ({ ...f, chain: !f.chain })) },
              h('span', null, isZh ? '三段资金链核对' : 'Three-Step Fund Chain'),
              h('span', { className: 'ftx-fold-meta ftx-num' }, fundChain.stage3?.stage3MatchedCny != null ? (isZh ? `已核销银行实收 ${money(fundChain.stage3.stage3MatchedCny)}，在途 ${money(fundChain.stage3.inTransitUnmatchedCny)}` : `Verified ${money(fundChain.stage3.stage3MatchedCny)} · In-transit ${money(fundChain.stage3.inTransitUnmatchedCny)}`) : (isZh ? '平台放款 → 结汇通道入账 → 银行回单' : 'Payout → Wallet → Corporate Bank')),
              h(Icon, { kind: 'chevDown', size: 15 }),
            ),
            folds.chain && h('div', { className: 'ftx-fold-body' }, renderStage3FundChainPanel({ fc: fundChain })),
          ),
        h(
          'div',
          { className: 'ftx-fold' },
          h('button', { type: 'button', className: 'ftx-fold-btn', 'aria-expanded': folds.origin, onClick: () => setFolds((f) => ({ ...f, origin: !f.origin })) },
            h('span', null, isZh ? '原币对账明细' : 'Original-Currency Breakdown'),
            h('span', { className: 'ftx-fold-meta ftx-num' }, isZh ? `${data.summaries.length} 份账单（共 ${totalRows} 行）` : `${data.summaries.length} files (${totalRows} rows)`),
            h(Icon, { kind: 'chevDown', size: 15 }),
          ),
          folds.origin && h('div', { className: 'ftx-fold-body' }, renderOriginReconcilePanel({ t, isZh, data, isWalletOnly, busy, inputsChanged, hasPartialCoverage, consTotals, onJumpBridge: jumpBridge })),
        ),
        !isWalletOnly &&
          h(
            'div',
            { className: 'ftx-fold' },
            h('button', { type: 'button', className: 'ftx-fold-btn', 'aria-expanded': folds.declare, onClick: () => setFolds((f) => ({ ...f, declare: !f.declare })) },
              h('span', null, isZh ? '申报对比' : 'Filing Comparison'),
              h('span', { className: 'ftx-fold-meta ftx-num' }, declDiag ? (isZh ? `已申报 ${declaredCny ? money(Number(declaredCny)) : '—'}，差额 ${money(declDiag.unexplainedSalesGap)}` : `Filed ${declaredCny ? money(Number(declaredCny)) : '—'} · Diff ${money(declDiag.unexplainedSalesGap)}`) : (isZh ? '输入当期已申报额进行对比' : 'Enter filed sales to compare')),
              h(Icon, { kind: 'chevDown', size: 15 }),
            ),
            folds.declare &&
              h(
                'div',
                { className: 'ftx-fold-body' },
                h(
                  'div',
                  { style: { display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' } },
                  h('label', { style: { fontSize: 13, color: 'var(--ftx-mut)', display: 'inline-flex', alignItems: 'center', gap: 8 } }, t.declaredLabel, h('input', { type: 'number', placeholder: isZh ? '例如 400000' : 'e.g. 400000', value: declaredCny, onChange: (e) => { markInputsChanged(); setDeclaredCny(e.target.value) }, className: 'ftx-input', style: { width: 150 } })),
                  h('button', { type: 'button', className: 'ftx-btn-sec', disabled: busy || !source, onClick: () => runParse(source, { confirmFx: true }) }, t.recalcBtn),
                  declDiag && h('span', { className: 'ftx-num', style: { fontSize: 13, color: 'var(--ftx-p1-fg)', fontWeight: 600 } }, `${t.salesGap}：${money(declDiag.unexplainedSalesGap)}（${declDiag.nettingTrapDetected ? (isZh ? '需核对是否按净回款报税' : 'Check if filed on net payout') : (isZh ? '需核对跨口径差额' : 'Review cross-basis difference')}）`),
                ),
              ),
          ),
      ),
    // 规则 12：安静底栏（用秒，不用 ms 和 Token）
    h(
      'div',
      { className: 'ftx-foot' },
      h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 6 } }, h('i', { className: 'ftx-dot' }), data ? (isZh ? `本机计算，${fmtSecLabel(data.elapsedMs, true)} · 换一批账单需重填主体` : `Local compute, ${fmtSecLabel(data.elapsedMs, false)} · Entity resets per batch`) : (isZh ? '本机离线计算 · 换一批账单需重填主体' : 'Local offline compute · Entity resets per batch')),
      h('span', { className: 'ftx-num' }, isZh ? '结果供人工核查' : 'For manual verification'),
    ),
    renderDrawerContent(),
  )
}
