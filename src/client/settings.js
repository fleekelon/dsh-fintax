// Settings tab (Scheme C): Step 1 Read-only IMA Credentials -> Step 2 Default Knowledge Base -> Network boundary & updates.

import { CLIENT_VERSION } from './constants.js'
import { callApi, probeMarketUpdate } from './api.js'
import { Icon } from './components.js'

export function SettingsTab({ t, isZh, status, refreshStatus, marketUpdate, onUpdateProbe, onLocalDataCleared }) {
  const [clientId, setClientId] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [manualKbId, setManualKbId] = useState('')
  const [kbs, setKbs] = useState([])
  const [saving, setSaving] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [testing, setTesting] = useState(false)
  const [probingUpdate, setProbingUpdate] = useState(false)
  const [updateMsg, setUpdateMsg] = useState('')
  const [msg, setMsg] = useState(null)

  const onSaveCreds = async () => {
    setSaving(true); setMsg(null)
    try {
      const data = await callApi('/credentials', { method: 'POST', body: JSON.stringify({ clientId, apiKey }) })
      setClientId(''); setApiKey('')
      setMsg({ ok: true, text: t.savedOk })
      await refreshStatus(data)
    } catch (err) { setMsg({ ok: false, text: err.message }) } finally { setSaving(false) }
  }

  const onClearCreds = async () => {
    setSaving(true); setMsg(null)
    try {
      const data = await callApi('/credentials', { method: 'DELETE' })
      setKbs([]); setMsg({ ok: true, text: t.clearedOk })
      await refreshStatus(data)
    } catch (err) { setMsg({ ok: false, text: err.message }) } finally { setSaving(false) }
  }

  const onTestAndLoadKbs = async () => {
    setTesting(true); setMsg(null)
    try {
      if (clientId.trim() || apiKey.trim()) {
        await callApi('/credentials', { method: 'POST', body: JSON.stringify({ clientId, apiKey }) })
        setClientId(''); setApiKey(''); await refreshStatus()
      }
      const data = await callApi('/kbs?refresh=1')
      setKbs(Array.isArray(data.kbs) ? data.kbs : [])
      setMsg({ ok: true, text: `连接成功，已读取 ${data.kbs?.length || 0} 个知识库` })
    } catch (err) { setMsg({ ok: false, text: err.message }) } finally { setTesting(false) }
  }

  const onBindKb = async (kbId, kbName) => {
    setMsg(null)
    try {
      const data = await callApi('/settings', { method: 'POST', body: JSON.stringify({ defaultKbId: kbId, defaultKbName: kbName }) })
      setManualKbId('')
      setMsg({ ok: true, text: kbId ? `${t.kbBoundOk}：${kbName || kbId}` : '已取消默认知识库绑定' })
      await refreshStatus(data)
    } catch (err) { setMsg({ ok: false, text: err.message }) }
  }

  const onCheckMarketUpdate = async () => {
    setProbingUpdate(true)
    setUpdateMsg('')
    try {
      const ver = status?.version || CLIENT_VERSION
      const res = await probeMarketUpdate(ver)
      if (typeof onUpdateProbe === 'function') onUpdateProbe(res)
      if (!res) setUpdateMsg(isZh ? '当前宿主未启用 dsh-market Update API v1（不影响离线功能）' : 'dsh-market Update API v1 not available on this host')
      else if (res.hasUpdate) setUpdateMsg(isZh ? `有新版本 v${res.latestVersion}（当前 v${ver}），可在 DSH 插件市场更新` : `New version v${res.latestVersion} available (current v${ver})`)
      else if (!res.latestVersion) setUpdateMsg(isZh ? '已连接更新服务，暂未返回 dsh-fintax 版本目录' : 'Connected, no version catalog returned')
      else setUpdateMsg(isZh ? `当前已是最新版本 v${ver}` : `Already on latest version v${ver}`)
    } finally {
      setProbingUpdate(false)
    }
  }

  const verText = status?.version || CLIENT_VERSION
  const channelsCount = status?.supportedChannels || 17
  const enginesCount = status?.calcEngineCount || 14

  if (status?.browserStandalone) {
    const onClearLocalWebData = async () => {
      if (!confirmClear) { setConfirmClear(true); return }
      setConfirmClear(false)
      setSaving(true); setMsg(null)
      try {
        const data = await callApi('/browser/clear-local', { method: 'POST', body: '{}' })
        if (typeof onLocalDataCleared === 'function') onLocalDataCleared()
        setMsg({ ok: true, text: isZh ? '已清除本机浏览器归档、汇率、核对勾选及当前页未导出的内存账单。' : 'Cleared local browser archives, FX rates, and in-memory statements.' })
        await refreshStatus(data?.status || undefined)
      } catch (err) {
        setMsg({ ok: false, text: err.message })
      } finally {
        setSaving(false)
      }
    }
    return h(
      'div',
      { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
      h(
        'section',
        { className: 'ftx-card' },
        h('div', { className: 'ftx-card-hd' }, h('h2', null, isZh ? '1. 纯浏览器本地离线模式' : '1. Browser Local Offline Mode'), h('span', { className: 'ftx-badge ok' }, isZh ? '全程不上传' : 'Zero Upload')),
        status.storagePersistent === false &&
          h('div', { className: 'ftx-notice' }, h('div', { className: 'ftx-notice-row' }, h(Icon, { kind: 'alert', size: 16 }), h('span', null, isZh ? '当前浏览器限制了本地存储：归档与汇率仅留在当前标签页内存，刷新即清空，建议及时在「年度汇总与归档」导出备份。' : 'Local storage is restricted in this session. Export a JSON backup promptly.'))),
        h('div', { style: { fontSize: 14, color: 'var(--ftx-ink)' } }, isZh ? '账单解析、报告导出、14 项算税与年度汇总全部在浏览器本机执行，原始账单不会离开你的电脑。' : 'Parsing, reports, tax calculators, and annual summaries all run locally in your browser.'),
        h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, isZh ? '本地存储仅保存月度汇总、主体标签与默认汇率，绝不写入原始账单明细。' : 'Local storage keeps monthly summaries, entity labels, and default FX only.'),
        h(
          'div',
          { style: { display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' } },
          h('button', { type: 'button', className: 'ftx-btn-sm danger', style: { height: 36, padding: '0 14px' }, disabled: saving, onBlur: () => setConfirmClear(false), onClick: onClearLocalWebData }, saving ? (isZh ? '清理中…' : 'Clearing…') : confirmClear ? (isZh ? '再点一次，清除后无法恢复' : 'Click again to clear permanently') : (isZh ? '清除本机浏览器归档与汇率' : 'Clear Browser Storage')),
          msg && h('span', { style: { fontSize: 13, fontWeight: 600, color: msg.ok ? 'var(--ftx-ok)' : 'var(--ftx-p0-fg)' } }, msg.text),
        ),
      ),
      h(
        'section',
        { className: 'ftx-card' },
        h('div', { className: 'ftx-card-hd' }, h('h2', null, isZh ? '2. 腾讯 IMA 知识库（桌面端能力）' : '2. Tencent IMA Knowledge Base (Desktop)')),
        h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, isZh ? '纯静态网页不保存外部凭证。如需在工作台内直接查政策出处，请在 DeepSeek Harness 桌面端安装插件：' : 'Install the desktop plugin in DeepSeek Harness for local credential storage and IMA lookup:'),
        h('div', { className: 'ftx-tip ftx-num' }, 'dsh plugin --profile desktop add dsh-fintax'),
      ),
      h(
        'section',
        { className: 'ftx-card' },
        h('div', { className: 'ftx-card-hd' }, h('h2', null, isZh ? '3. 本机版本信息' : '3. Version Info'), h('span', { className: 'ftx-num', style: { fontSize: 13, color: 'var(--ftx-mut)' } }, `v${verText}`)),
        h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, isZh ? `支持 ${channelsCount} 个跨境通道与国内对公银行回单，内置 ${enginesCount} 项确定性算税。` : `${channelsCount} channels + bank receipts, ${enginesCount} tax calculators.`),
      ),
    )
  }

  return h(
    'div',
    { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
    h(
      'div',
      { className: 'ftx-scope' },
      h(
        'div',
        { className: 'ftx-scope-fields' },
        h('span', { className: 'ftx-chip', style: { cursor: 'default' } }, h('small', null, isZh ? '知识库' : 'KB'), h('span', null, status.defaultKbName || status.defaultKbId || t.defaultKbNone)),
        h('span', { className: 'ftx-chip', style: { cursor: 'default' } }, h('small', null, isZh ? '版本' : 'Ver'), h('span', { className: 'ftx-num' }, `v${verText}`)),
      ),
    ),
    h(
      'section',
      { className: 'ftx-card' },
      h('div', { className: 'ftx-card-hd' }, h('h2', null, t.credTitle), h('span', { className: 'ftx-badge net' }, isZh ? '按需联网' : 'On-demand network')),
      h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, t.credDesc),
      h(
        'div',
        { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 12 } },
        h('label', { style: { display: 'flex', flexDirection: 'column', gap: 5, fontSize: 13, fontWeight: 500 } }, t.cidLabel, h('input', { type: 'password', autoComplete: 'off', className: 'ftx-input', value: clientId, placeholder: status.clientIdSet ? t.savedPlaceholder : t.emptyCidPlaceholder, onChange: (e) => setClientId(e.target.value) })),
        h('label', { style: { display: 'flex', flexDirection: 'column', gap: 5, fontSize: 13, fontWeight: 500 } }, t.keyLabel, h('input', { type: 'password', autoComplete: 'off', className: 'ftx-input', value: apiKey, placeholder: status.apiKeySet ? t.savedPlaceholder : t.emptyKeyPlaceholder, onChange: (e) => setApiKey(e.target.value) })),
      ),
      h(
        'div',
        { style: { display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' } },
        h('button', { type: 'button', className: 'ftx-btn-pri', disabled: saving || (!clientId.trim() && !apiKey.trim()), onClick: onSaveCreds }, saving ? t.savingBtn : t.saveBtn),
        h('button', { type: 'button', className: 'ftx-btn-sec', disabled: testing, onClick: onTestAndLoadKbs }, testing ? t.testingBtn : t.testBtn),
        status.configured && !status.envOverride && h('button', { type: 'button', className: 'ftx-btn-sec', disabled: saving, onClick: onClearCreds }, t.clearBtn),
      ),
      msg && h('div', { style: { fontSize: 13, fontWeight: 600, color: msg.ok ? 'var(--ftx-ok)' : 'var(--ftx-p0-fg)' } }, msg.text),
    ),
    h(
      'section',
      { className: 'ftx-card' },
      h('div', { className: 'ftx-card-hd' }, h('h2', null, t.kbTitle)),
      h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, t.kbDesc),
      kbs.length > 0
        ? h(
            'div',
            { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
            ...kbs.map((kb) => {
              const isDef = status.defaultKbId && status.defaultKbId === kb.id
              return h(
                'div',
                { key: kb.id, style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 8, border: `1px solid ${isDef ? 'var(--ftx-ink)' : 'var(--ftx-line)'}`, background: 'var(--ftx-card-sub)' } },
                h('div', null, h('div', { style: { fontSize: 14, fontWeight: 600 } }, kb.name), h('div', { className: 'ftx-num', style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `ID: ${kb.id}${kb.count ? `，${kb.count} 篇` : ''}`)),
                isDef ? h('span', { className: 'ftx-badge ok' }, t.kbCurrentBadge) : h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => onBindKb(kb.id, kb.name) }, t.kbSetDefault),
              )
            }),
          )
        : h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, t.kbEmptyHint),
      h(
        'div',
        { style: { display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', borderTop: '1px solid var(--ftx-line-in)', paddingTop: 12 } },
        h('input', { type: 'text', className: 'ftx-input', style: { flex: '1 1 200px', minWidth: 0 }, value: manualKbId, placeholder: t.kbManualPlaceholder, onChange: (e) => setManualKbId(e.target.value) }),
        h('button', { type: 'button', className: 'ftx-btn-sec', style: { height: 34 }, disabled: !manualKbId.trim(), onClick: () => onBindKb(manualKbId.trim(), '') }, t.kbSaveManual),
        status.defaultKbId && status.defaultKbSource !== 'env' && h('button', { type: 'button', className: 'ftx-btn-sec', style: { height: 34 }, onClick: () => onBindKb('', '') }, t.kbClearDefault),
      ),
    ),
    h(
      'section',
      { className: 'ftx-card' },
      h('div', { className: 'ftx-card-hd' }, h('h2', null, isZh ? '3. 联网说明与版本更新' : '3. Network Scope & Updates'), h('span', { className: 'ftx-num', style: { fontSize: 13, color: 'var(--ftx-mut)' } }, `v${verText}`)),
      h('div', { className: 'ftx-kv' }, h('span', null, isZh ? '全程本机离线' : 'Always Offline'), h('span', null, isZh ? '账单体检、14 项算税、导出核对单、年度归档与备份' : 'Statement check, 14 calculators, exports, archives')),
      h('div', { className: 'ftx-kv' }, h('span', null, isZh ? '会联网的操作' : 'Online Actions'), h('span', null, isZh ? '「查出处」（只发关键词）、「测试连接」、「检查插件更新」' : 'Citation search (keywords only), test connection, update check')),
      h(
        'div',
        { style: { display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', paddingTop: 4 } },
        h('button', { type: 'button', className: 'ftx-btn-sec', style: { height: 34 }, disabled: probingUpdate, onClick: onCheckMarketUpdate }, probingUpdate ? (isZh ? '检查中…' : 'Checking…') : (isZh ? '检查插件更新' : 'Check plugin updates')),
        marketUpdate?.hasUpdate && h('span', { className: 'ftx-badge net' }, `${t.updateAvailable} v${marketUpdate.latestVersion}`),
        updateMsg && h('span', { style: { fontSize: 13, color: marketUpdate?.hasUpdate ? 'var(--ftx-info-fg)' : 'var(--ftx-mut)' } }, updateMsg),
      ),
    ),
    h(
      'div',
      { className: 'ftx-foot' },
      h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 6 } }, h('i', { className: 'ftx-dot' }), isZh ? '凭证仅存于本机配置文件，原始账单不出本机' : 'Credentials stored locally only'),
      h('span', { className: 'ftx-num' }, `v${verText}`),
    ),
  )
}
