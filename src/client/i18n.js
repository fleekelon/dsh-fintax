// Bilingual dictionary (zh/en) aligned with Scheme C (Calm Workbench), safe HTML escaping, and host locale subscription.

export const COPY = {
  zh: {
    fourLayers: '依次核对平台报送、财务会计、增值税与出口、企业所得税口径；资金桥接单独核对实际与理论放款。',
    payoutDiff: '放款差额（实际 − 理论）',
    payoutDiffHelp: '正值表示实放较多，负值表示实放较少。',
    salesGap: '申报对比差额（调整后参考额 − 已申报额）',
    salesGapHelp: '正值表示参考额较高，负值表示已申报额较高。',
    assessedGauge: '本年度情景',
    assessedGaugeHelp: '按 4% 核定情景算 · 按主体年度核验',
    unverified: '待核实',
    nav: '财税工作台',
    title: '财税工作台',
    subtitle: 'dsh-fintax',
    tabRadar: '账单体检',
    tabCalc: '确定性算税',
    tabAnnual: '年度汇总与归档',
    tabSettings: '知识库与设置',
    localPill: '本地离线',
    imaConnected: 'IMA 已连接',
    imaUnset: 'IMA 未配置',
    statusReadyFile: 'IMA 已连接',
    statusReadyEnv: 'IMA 已连接（环境变量）',
    statusReadyMixed: 'IMA 已连接（混合凭证）',
    statusMissing: 'IMA 未配置（离线功能可用）',
    defaultKbBound: '已绑定 ',
    defaultKbNone: '未绑定默认库',
    dropTitle: '把本月的账单拖进来',
    dropSub: '支持 11 个销售平台、6 个结汇通道和国内对公银行回单，ZIP 压缩包也可以直接拖入',
    pickFiles: '核对我的账单',
    runSample: '用示例试试',
    parsing: '正在读取账单…',
    recalcBtn: '重算',
    confirmFxBtn: '确认汇率并重算',
    saveFxDefault: '保存为默认汇率',
    resetFxDefault: '清除保存的汇率',
    exportMenu: '导出核对单',
    exportHtml: '老板版核对单',
    exportMd: 'Markdown 报告',
    exportCsv: '财务明细 CSV',
    exportTrendHtml: '12 个月趋势月报',
    declaredLabel: '当期已申报增值税 / 出口销售额（元）',
    platformAuto: '自动识别（17 通道与银行回单）',
    howToHandle: '怎么处理',
    imaQuickBtn: '查出处',
    netTag: '联网',
    markResolved: '标为已处理',
    undoResolve: '撤销',
    imaDrawerTitle: '查法规出处',
    imaDrawerSub: '只把关键词发给 IMA，账单不出本机；单条摘要不超过 160 字。',
    imaDrawerPlaceholder: '输入关键词（例如 欧盟2欧、FIOR、拆单、810号令）',
    imaDrawerSearch: '检索出处',
    imaDrawerSearching: '检索中…',
    imaDrawerUnconfigured: '尚未配置腾讯 IMA 只读凭证。配置后可在工作台内就地核对政策出处与目录位置。',
    imaDrawerGoSettings: '前往知识库与设置',
    imaDrawerEmpty: '未找到匹配摘要，可尝试缩短或更换法规关键词。',
    imaDrawerCopyAsk: '复制提问去对话',
    imaDrawerAskInChat: '去对话追问',
    imaDrawerClose: '关闭',
    annualTitle: '自然年 Q1–Q4 汇总与全球三地报送自检',
    annualExportHtml: '导出年度老板版核对单',
    annualExportMd: '导出年度 Markdown',
    annualRefresh: '刷新年度数据',
    annualAllEntities: '全部主体（自动防串账）',
    annualReassignTitle: '待认领与历史归档主体重分配',
    annualReassignBtn: '认领 / 重分配',
    annualBackupTitle: '归档 JSON 安全备份与恢复',
    annualBackupExport: '导出备份 (.json)',
    annualBackupImport: '导入备份文件',
    updateAvailable: '有新版本',
    credTitle: '1. 腾讯 IMA 只读凭证',
    credDesc: '前往 https://ima.qq.com/agent-interface 获取 Client ID 与 API Key。凭证输入框遮蔽内容，只用于请求官方 ima.qq.com，原始账单绝不上传。',
    cidLabel: 'Client ID',
    keyLabel: 'API Key',
    savedPlaceholder: '已配置（留空保持原值）',
    emptyCidPlaceholder: '粘贴 IMA Client ID',
    emptyKeyPlaceholder: '粘贴 IMA API Key',
    saveBtn: '保存凭证',
    savingBtn: '保存中…',
    testBtn: '测试连接并刷新知识库',
    testingBtn: '拉取中…',
    clearBtn: '清除本地凭证',
    kbTitle: '2. 默认优先检索知识库',
    kbDesc: '绑定默认财税库后，对话工具与「查出处」将优先检索该库。',
    kbManualPlaceholder: '或直接输入知识库 ID（例如 ima_kb_xxx）',
    kbSaveManual: '绑定 ID',
    kbClearDefault: '取消默认',
    kbSetDefault: '设为默认',
    kbCurrentBadge: '当前默认',
    kbEmptyHint: '点击上方「测试连接并刷新知识库」后可直接点选。',
    copied: '已复制',
    savedOk: '凭证已安全保存至 ~/.config/ima/',
    clearedOk: '本地凭证已清除',
    kbBoundOk: '默认知识库已更新',
  },
  en: {
    fourLayers: 'Reconcile platform reporting, accounting, VAT/exports, and corporate income tax separately from actual vs expected payouts.',
    payoutDiff: 'Payout difference (actual − expected)',
    payoutDiffHelp: 'Positive means paid above expected; negative means paid below expected.',
    salesGap: 'Filing difference (adjusted reference − filed sales)',
    salesGapHelp: 'Positive means the reference is higher; negative means filed sales are higher.',
    assessedGauge: 'Annual scenario',
    assessedGaugeHelp: '4% assessed estimate · per-entity annual check',
    unverified: 'Unverified',
    nav: 'FinTax Workbench',
    title: 'FinTax Workbench',
    subtitle: 'dsh-fintax',
    tabRadar: 'Statement Check',
    tabCalc: 'Tax Calculators',
    tabAnnual: 'Annual & Archives',
    tabSettings: 'Knowledge & Settings',
    localPill: 'Local Offline',
    imaConnected: 'IMA Connected',
    imaUnset: 'IMA Unset',
    statusReadyFile: 'IMA Connected',
    statusReadyEnv: 'IMA Connected (Env)',
    statusReadyMixed: 'IMA Connected (Mixed)',
    statusMissing: 'IMA Unset (offline ready)',
    defaultKbBound: 'Bound: ',
    defaultKbNone: 'No default KB',
    dropTitle: 'Drop this month’s statements here',
    dropSub: 'Supports 11 sales platforms, 6 settlement channels, and corporate bank receipts (.zip supported)',
    pickFiles: 'Check my statements',
    runSample: 'Try sample data',
    parsing: 'Reading files…',
    recalcBtn: 'Recalculate',
    confirmFxBtn: 'Confirm FX & recalculate',
    saveFxDefault: 'Save default FX',
    resetFxDefault: 'Clear saved FX',
    exportMenu: 'Export report',
    exportHtml: 'Executive Report (HTML)',
    exportMd: 'Markdown Report',
    exportCsv: 'Finance Details (CSV)',
    exportTrendHtml: '12-Month Trend Report',
    declaredLabel: 'Filed VAT / Export Sales (CNY)',
    platformAuto: 'Auto-detect (17 channels & bank receipts)',
    howToHandle: 'How to handle',
    imaQuickBtn: 'Check source',
    netTag: 'Online',
    markResolved: 'Mark done',
    undoResolve: 'Undo',
    imaDrawerTitle: 'Policy Citations',
    imaDrawerSub: 'Keywords only are sent to IMA; statements never leave your device. Snippets <= 160 chars.',
    imaDrawerPlaceholder: 'Search policy keywords (e.g. EU EUR 2, FIOR, 9810, DAC7)',
    imaDrawerSearch: 'Search',
    imaDrawerSearching: 'Searching…',
    imaDrawerUnconfigured: 'Tencent IMA credentials are not configured yet. Configure them in Settings to verify citations.',
    imaDrawerGoSettings: 'Open Knowledge & Settings',
    imaDrawerEmpty: 'No matching snippets found. Try shorter keywords.',
    imaDrawerCopyAsk: 'Copy prompt',
    imaDrawerAskInChat: 'Ask in chat',
    imaDrawerClose: 'Close',
    annualTitle: 'Annual Q1–Q4 Summary & 3-Jurisdiction Check',
    annualExportHtml: 'Export Annual Report',
    annualExportMd: 'Export Annual Markdown',
    annualRefresh: 'Refresh',
    annualAllEntities: 'All Entities (Safeguard)',
    annualReassignTitle: 'Unclaimed & Archive Reassignment',
    annualReassignBtn: 'Claim / Reassign',
    annualBackupTitle: 'Archive JSON Backup & Restore',
    annualBackupExport: 'Export Backup (.json)',
    annualBackupImport: 'Import Backup JSON',
    updateAvailable: 'Update available',
    credTitle: '1. Tencent IMA Read-Only Credentials',
    credDesc: 'Get Client ID & API Key at https://ima.qq.com/agent-interface. Masked input, sent only to ima.qq.com; raw statements stay local.',
    cidLabel: 'Client ID',
    keyLabel: 'API Key',
    savedPlaceholder: 'Configured (leave blank to keep)',
    emptyCidPlaceholder: 'Paste IMA Client ID',
    emptyKeyPlaceholder: 'Paste IMA API Key',
    saveBtn: 'Save credentials',
    savingBtn: 'Saving…',
    testBtn: 'Test & refresh KBs',
    testingBtn: 'Loading…',
    clearBtn: 'Clear local credentials',
    kbTitle: '2. Default Knowledge Base',
    kbDesc: 'Pin your primary tax KB so citation lookup queries it first.',
    kbManualPlaceholder: 'Or paste KB ID (e.g. ima_kb_xxx)',
    kbSaveManual: 'Bind ID',
    kbClearDefault: 'Clear default',
    kbSetDefault: 'Set default',
    kbCurrentBadge: 'Default',
    kbEmptyHint: 'Click "Test & refresh KBs" above to select from your IMA account.',
    copied: 'Copied',
    savedOk: 'Credentials saved to ~/.config/ima/',
    clearedOk: 'Local IMA credentials cleared',
    kbBoundOk: 'Default knowledge base updated',
  },
}

export function escHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function normalizeLang(raw) {
  return String(raw || 'zh').toLowerCase().startsWith('en') ? 'en' : 'zh'
}

export function getLang(ctx) {
  try {
    const snapshot = typeof ctx?.locale?.getLocale === 'function' ? ctx.locale.getLocale() : ctx?.locale?.getSnapshot?.()
    const raw = snapshot?.active ?? ctx?.locale?.locale ?? document?.documentElement?.lang ?? navigator?.language ?? 'zh'
    return String(raw).toLowerCase().startsWith('zh') ? 'zh' : 'en'
  } catch {
    return 'zh'
  }
}

export function subscribeLang(ctx, onChange) {
  const cleanups = []
  const emit = (maybeLang) => {
    try {
      const next = typeof maybeLang === 'string'
        ? normalizeLang(maybeLang)
        : typeof maybeLang?.active === 'string'
          ? normalizeLang(maybeLang.active)
          : getLang(ctx)
      onChange(next)
    } catch { /* ignore */ }
  }
  try {
    const loc = ctx?.locale
    if (typeof loc?.onLanguageChange === 'function') {
      const off = loc.onLanguageChange(emit)
      if (typeof off === 'function') cleanups.push(off)
    } else if (typeof loc?.onChange === 'function') {
      const off = loc.onChange(emit)
      if (typeof off === 'function') cleanups.push(off)
    } else if (typeof loc?.subscribe === 'function') {
      const off = loc.subscribe(emit)
      if (typeof off === 'function') cleanups.push(off)
    }
  } catch { /* ignore */ }
  try {
    if (typeof MutationObserver === 'function' && typeof document !== 'undefined' && document.documentElement) {
      const obs = new MutationObserver(() => emit(document.documentElement.lang))
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
      cleanups.push(() => obs.disconnect())
    }
  } catch { /* ignore */ }
  return () => {
    for (const fn of cleanups) {
      try { fn() } catch { /* ignore */ }
    }
  }
}
