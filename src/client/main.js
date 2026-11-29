// Main workbench shell, dynamic locale subscription, IMA drawer host, and DSH slot registration.

import { CLIENT_VERSION, NS, PANEL_ID, inject } from './constants.js'
import { COPY, getLang, subscribeLang } from './i18n.js'
import { retainStyles } from './styles.js'
import { callApi, probeMarketUpdate, useLatestRequest } from './api.js'
import { FinTaxMark, Icon } from './components.js'
import { ImaQuickDrawer } from './ima_drawer.js'
import { StatementRadarTab } from './tab_audit.js'
import { CalculatorTab } from './tab_calc.js'
import { AnnualArchiveTab } from './tab_annual.js'
import { SettingsTab } from './settings.js'

export function FinTaxWorkbench({ lang, ctx, surface = 'settings', externalResetNonce = 0 }) {
  const [activeLang, setActiveLang] = useState(() => lang || getLang(ctx))
  useEffect(() => {
    if (lang) setActiveLang(lang)
  }, [lang])
  useEffect(() => {
    if (!ctx) return undefined
    return subscribeLang(ctx, (nextLang) => setActiveLang(nextLang))
  }, [ctx])

  const isZh = activeLang !== 'en'
  const t = COPY[isZh ? 'zh' : 'en']
  const [tab, setTab] = useState(surface === 'sidebar' ? 'radar' : 'settings')
  const [status, setStatus] = useState({ loading: true, configured: false, source: 'none', defaultKbId: '', defaultKbName: '', version: '' })
  const [marketUpdate, setMarketUpdate] = useState(null)
  const [copiedKey, setCopiedKey] = useState('')
  const [copyErrorMsg, setCopyErrorMsg] = useState('')
  const [calcSeed, setCalcSeed] = useState(null)
  const [localResetNonce, setLocalResetNonce] = useState(0)
  const effectiveResetNonce = localResetNonce + (Number(externalResetNonce) || 0)
  const [imaDrawer, setImaDrawer] = useState({ open: false, query: '', nonce: 0 })
  const [startStatus] = useLatestRequest()
  const [startCopy] = useLatestRequest()
  const [startUpdateProbe] = useLatestRequest()

  useEffect(retainStyles, [])

  const onJumpToCalc = useCallback((scenario, values, autoRun = true) => {
    setCalcSeed({ scenario, values, autoRun, nonce: Date.now() })
    setTab('calc')
  }, [])

  const onOpenIma = useCallback((queryText) => {
    setImaDrawer({ open: true, query: String(queryText || '').trim(), nonce: Date.now() })
  }, [])

  const refreshStatus = useCallback(async (direct) => {
    const request = startStatus()
    try {
      const data = direct || (await callApi('/status', { signal: request.signal }))
      if (request.isCurrent()) setStatus({ loading: false, ...data })
    } catch {
      if (request.isCurrent()) setStatus((prev) => ({ ...prev, loading: false }))
    }
  }, [startStatus])

  useEffect(() => { refreshStatus() }, [refreshStatus])
  useEffect(() => {
    if (externalResetNonce) refreshStatus()
  }, [externalResetNonce, refreshStatus])

  // Passive read-only dsh-market Update API v1 probe (only runs when backend advertises capability; fails silently).
  useEffect(() => {
    if (!status?.capabilities?.dshMarketUpdateV1) return
    const req = startUpdateProbe()
    probeMarketUpdate(status.version || CLIENT_VERSION, req.signal).then((res) => {
      if (req.isCurrent() && res) setMarketUpdate(res)
    }).catch(() => { /* silent */ })
  }, [status?.capabilities?.dshMarketUpdateV1, status?.version, startUpdateProbe])

  const copyTimerRef = useRef(null)
  useEffect(() => () => { if (copyTimerRef.current) clearTimeout(copyTimerRef.current) }, [])

  const onCopyText = async (key, text) => {
    const request = startCopy()
    setCopyErrorMsg('')
    const showCopyFailure = () => {
      if (!request.isCurrent()) return
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      setCopiedKey('')
      setCopyErrorMsg(isZh ? '当前浏览器禁止自动复制，请手动选中文本复制。' : 'Clipboard unavailable — please select and copy manually.')
      copyTimerRef.current = setTimeout(() => { if (request.isCurrent()) setCopyErrorMsg('') }, 3200)
    }
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
      showCopyFailure()
      return
    }
    try {
      await navigator.clipboard.writeText(text)
      if (!request.isCurrent()) return
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      setCopiedKey(key)
      copyTimerRef.current = setTimeout(() => { if (request.isCurrent()) setCopiedKey('') }, 1800)
    } catch {
      showCopyFailure()
    }
  }

  const onSendToChat = useCallback((promptText) => {
    try {
      if (typeof ctx?.conversation?.insertInput === 'function') {
        ctx.conversation.insertInput(promptText)
        return
      }
      if (typeof ctx?.chat?.send === 'function') {
        ctx.chat.send(promptText)
        return
      }
    } catch { /* fallback to clipboard */ }
    onCopyText('drawer-chat', promptText)
  }, [ctx])

  const credLabel = status.browserStandalone
    ? (isZh ? '纯浏览器本地离线 · 0 字节上传' : 'Browser Local-First · 0 Bytes Uploaded')
    : status.configured
      ? status.defaultKbId
        ? `IMA 知识库 · ${t.defaultKbBound}${status.defaultKbName || status.defaultKbId}`
        : status.source === 'env' ? t.statusReadyEnv : status.source === 'mixed' ? t.statusReadyMixed : t.statusReadyFile
      : t.statusMissing

  return h(
    'div',
    { className: 'ftx-host-wrap' },
    h(
      'div',
      { className: 'ftx-root', style: { maxWidth: surface === 'sidebar' ? 'min(100%, 1220px)' : 'min(100%, 900px)', width: '100%', margin: surface === 'sidebar' ? '0 auto' : 0, padding: surface === 'sidebar' ? '16px 20px 22px' : '14px 16px 24px', display: 'flex', flexDirection: 'column', gap: 13, minHeight: surface === 'sidebar' ? '100%' : 'auto' } },
      h(
        'header',
        { className: 'ftx-top' },
        h('h1', { className: 'ftx-h1' }, t.title, h('span', null, `· ${t.subtitle}${status.version ? ` v${status.version}` : ''}`)),
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', maxWidth: '100%' } },
          marketUpdate?.hasUpdate && h('span', { className: 'ftx-upd-pill', title: marketUpdate.notes || '' }, `${t.updateAvailable} v${marketUpdate.latestVersion}`),
          h('div', { className: 'ftx-kb-pill', title: credLabel }, h(Icon, { kind: 'book', size: 15 }), h('span', { className: 'ftx-kb-dot', style: { background: status.configured || status.browserStandalone ? 'var(--ftx-ok)' : 'var(--ftx-orange)' } }), h('span', { className: 'ftx-kb-pill-txt' }, credLabel)),
        ),
      ),
      h(
        'div',
        { className: 'ftx-tabs' },
        h('button', { type: 'button', className: `ftx-tab${tab === 'radar' ? ' is-active' : ''}`, onClick: () => setTab('radar') }, t.tabRadar),
        h('button', { type: 'button', className: `ftx-tab${tab === 'calc' ? ' is-active' : ''}`, onClick: () => setTab('calc') }, t.tabCalc),
        h('button', { type: 'button', className: `ftx-tab${tab === 'annual' ? ' is-active' : ''}`, onClick: () => setTab('annual') }, t.tabAnnual),
        h('button', { type: 'button', className: `ftx-tab${tab === 'settings' ? ' is-active' : ''}`, onClick: () => setTab('settings') }, t.tabSettings),
        h('span', { className: 'ftx-local-tag' }, h('i', null), t.localPill),
      ),
      copyErrorMsg && h('div', { className: 'ftx-gap', role: 'status', 'aria-live': 'polite' }, h('i', { className: 'att' }, '!'), h('span', null, copyErrorMsg)),
      h('div', { style: { display: tab === 'radar' ? 'block' : 'none', minWidth: 0, maxWidth: '100%' } }, h(StatementRadarTab, { active: tab === 'radar', localResetNonce: effectiveResetNonce, t, status, refreshStatus, onCopyText, copiedKey, onJumpToCalc, onOpenIma })),
      h('div', { style: { display: tab === 'calc' ? 'block' : 'none', minWidth: 0, maxWidth: '100%' } }, h(CalculatorTab, { t, isZh, onCopyText, copiedKey, calcSeed, onOpenIma })),
      h('div', { style: { display: tab === 'annual' ? 'block' : 'none', minWidth: 0, maxWidth: '100%' } }, h(AnnualArchiveTab, { active: tab === 'annual', localResetNonce: effectiveResetNonce, t, isZh, onOpenIma })),
      h('div', { style: { display: tab === 'settings' ? 'block' : 'none', minWidth: 0, maxWidth: '100%' } }, h(SettingsTab, { t, isZh, status, refreshStatus, marketUpdate, onUpdateProbe: setMarketUpdate, onLocalDataCleared: () => setLocalResetNonce((n) => n + 1) })),
      h(ImaQuickDrawer, {
        open: imaDrawer.open,
        initialQuery: imaDrawer.query,
        status,
        t,
        isZh,
        onClose: () => setImaDrawer((prev) => ({ ...prev, open: false })),
        onGoSettings: () => setTab('settings'),
        onCopyText,
        copiedKey,
        onSendToChat,
      }),
      h(
        'footer',
        { style: { marginTop: 'auto', paddingTop: 10, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: 11, color: 'var(--ftx-mut)' } },
        h('span', null, '本地离线初筛 · 结果供人工核查'),
        h('span', { className: 'ftx-mono', style: { letterSpacing: '0.8px' } }, `DSH / FINTAX${status.version ? ` ${status.version}` : ''}`),
      ),
    ),
  )
}

export function createPluginEntry() {
  const apply = (ctx) => {
    try {
      const t = ctx.locale.bind(NS)
      ctx.effect(() => ctx.locale.register(NS, { zh: COPY.zh, en: COPY.en }), 'fintax: dictionaries')

      ctx.slots.inject('sidebar.panellist', () => {
        const offPanel = ctx.slots.register(
          { name: 'main', key: PANEL_ID, locale: NS },
          () => h('div', { style: { height: '100%', width: '100%', maxWidth: '100%', minWidth: 0, flex: '1 1 0%', overflowY: 'auto', overflowX: 'hidden', boxSizing: 'border-box' } }, h(FinTaxWorkbench, { ctx, lang: getLang(ctx), surface: 'sidebar' })),
        )
        const offRow = ctx.slots.register(
          { name: 'sidebar.panellist', id: PANEL_ID, order: 22, label: () => t('nav'), locale: NS },
          (owner = {}) => h(FinTaxMark, { size: owner?.size ?? 16 }),
        )
        return () => {
          if (typeof offRow === 'function') offRow()
          if (typeof offPanel === 'function') offPanel()
        }
      })

      ctx.slots.inject('settings.section.icon', () => {
        const off = ctx.slots.register(
          { name: 'settings.section.icon', id: 'fintax' },
          (owner = {}) => h(FinTaxMark, { size: owner?.size ?? 16 }),
        )
        return typeof off === 'function' ? off : () => {}
      })

      ctx.slots.inject('settings.section', () =>
        ctx.slots.register(
          { name: 'settings.section', id: 'fintax', order: 38, label: () => t('nav'), locale: NS },
          (props) => h(FinTaxWorkbench, { ...props, ctx, lang: getLang(ctx), surface: 'settings' }),
        ),
      )
    } catch (err) {
      console.error('[dsh-fintax] client mount failed cleanly without crashing host:', err)
    }
  }
  return {
    name: 'fintax',
    inject,
    apply,
    activate(ctx) { return apply(ctx) },
  }
}
