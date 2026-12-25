// Main workbench shell (Scheme C), dynamic locale subscription, IMA drawer host, and DSH slot registration.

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
  const [batchResetNonce, setBatchResetNonce] = useState(0)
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
      setCopyErrorMsg(isZh ? '当前浏览器不允许自动复制，请手动选中文本复制。' : 'Clipboard unavailable — please select and copy manually.')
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

  const imaTitle = status.configured
    ? (status.defaultKbId ? `${t.defaultKbBound}${status.defaultKbName || status.defaultKbId}` : t.statusReadyFile)
    : t.statusMissing
  const verLabel = `v${status.version || CLIENT_VERSION}`

  return h(
    'div',
    { className: 'ftx-host-wrap' },
    h(
      'div',
      {
        className: 'ftx-root',
        style: {
          maxWidth: surface === 'sidebar' ? 'min(100%, 1160px)' : 'min(100%, 920px)',
          width: '100%',
          margin: surface === 'sidebar' ? '0 auto' : 0,
          padding: surface === 'sidebar' ? '18px 20px 26px' : '16px 18px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          minHeight: surface === 'sidebar' ? '100%' : 'auto',
        },
      },
      h(
        'header',
        { className: 'ftx-top' },
        h('h1', { className: 'ftx-h1' }, t.title, h('span', null, verLabel)),
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', maxWidth: '100%' } },
          !status.browserStandalone &&
            h(
              'span',
              { className: 'ftx-pill', title: imaTitle },
              h('i', { className: 'ftx-dot', style: { background: status.configured ? 'var(--ftx-ok-bar)' : 'var(--ftx-weak)' } }),
              h('span', { className: 'ftx-pill-txt' }, status.configured ? t.imaConnected : t.imaUnset),
            ),
          h(
            'span',
            { className: 'ftx-pill', title: isZh ? '原始账单留在本机内存计算，不上传' : 'Statements stay local in memory' },
            h('i', { className: 'ftx-dot' }),
            h('span', { className: 'ftx-pill-txt' }, status.browserStandalone ? (isZh ? '本地离线（纯浏览器）' : 'Local Offline (Browser)') : t.localPill),
          ),
        ),
      ),
      h(
        'nav',
        { className: 'ftx-tabs', role: 'tablist', 'aria-label': t.title },
        h('button', { type: 'button', role: 'tab', 'aria-selected': tab === 'radar', className: `ftx-tab${tab === 'radar' ? ' is-active' : ''}`, onClick: () => setTab('radar') }, t.tabRadar),
        h('button', { type: 'button', role: 'tab', 'aria-selected': tab === 'calc', className: `ftx-tab${tab === 'calc' ? ' is-active' : ''}`, onClick: () => setTab('calc') }, t.tabCalc),
        h('button', { type: 'button', role: 'tab', 'aria-selected': tab === 'annual', className: `ftx-tab${tab === 'annual' ? ' is-active' : ''}`, onClick: () => setTab('annual') }, t.tabAnnual),
        h(
          'button',
          { type: 'button', role: 'tab', 'aria-selected': tab === 'settings', className: `ftx-tab${tab === 'settings' ? ' is-active' : ''}`, onClick: () => setTab('settings'), title: marketUpdate?.hasUpdate ? `${t.updateAvailable} v${marketUpdate.latestVersion}` : '' },
          t.tabSettings,
          marketUpdate?.hasUpdate && h('span', { className: 'ftx-badge net', style: { marginLeft: 4 } }, `${t.updateAvailable} v${marketUpdate.latestVersion}`),
        ),
      ),
      copyErrorMsg && h('div', { className: 'ftx-notice', role: 'status', 'aria-live': 'polite' }, h('div', { className: 'ftx-notice-row' }, h(Icon, { kind: 'alert', size: 16 }), h('span', null, copyErrorMsg))),
      h('div', { style: { display: tab === 'radar' ? 'block' : 'none', minWidth: 0, maxWidth: '100%' } }, h(StatementRadarTab, { active: tab === 'radar', localResetNonce: effectiveResetNonce, t, isZh, status, refreshStatus, onCopyText, copiedKey, onJumpToCalc, onOpenIma, onJumpToAnnual: () => setTab('annual'), onBatchChanged: () => { setCalcSeed(null); setBatchResetNonce((n) => n + 1) } })),
      h('div', { style: { display: tab === 'calc' ? 'block' : 'none', minWidth: 0, maxWidth: '100%' } }, h(CalculatorTab, { localResetNonce: effectiveResetNonce + batchResetNonce, t, isZh, onCopyText, copiedKey, calcSeed, onOpenIma })),
      h('div', { style: { display: tab === 'annual' ? 'block' : 'none', minWidth: 0, maxWidth: '100%' } }, h(AnnualArchiveTab, { active: tab === 'annual', localResetNonce: effectiveResetNonce, t, isZh, onOpenIma })),
      h('div', { style: { display: tab === 'settings' ? 'block' : 'none', minWidth: 0, maxWidth: '100%' } }, h(SettingsTab, { t, isZh, status, refreshStatus, marketUpdate, onUpdateProbe: setMarketUpdate, onLocalDataCleared: () => { setCalcSeed(null); setLocalResetNonce((n) => n + 1) } })),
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
